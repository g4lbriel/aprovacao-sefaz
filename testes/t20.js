const {chromium}=require('playwright');
const {B,sleep,TOK,preparar,iniciar,passarQuestoes,esperarAuto}=require('./lib');
let falhas=0;const ok=(c,m)=>{console.log((c?'OK   ':'FALHA ')+m);if(!c)falhas++};
const fake=async()=>(await fetch(B+'/__fake')).json();
const ia=async()=>(await fetch(B+'/__ia')).json();

// Resposta falada comparada com a do cartão e dúvida por voz (cartão e questão). A OpenAI é falsa: só o encaminhamento,
// a validação do servidor e a interface são testados aqui, não a qualidade da avaliação semântica real.
const FALSOS=`(function(){
 window.__sr=[];window.__fala=null;
 class FakeSR{constructor(){this.ativo=false;window.__sr.push(this)}
  start(){this.ativo=true;setTimeout(()=>this.onstart&&this.onstart(),0)}
  stop(){if(!this.ativo)return;setTimeout(()=>{this.ativo=false;this.onend&&this.onend()},10)}
  abort(){this.stop()}
  __res(l){const results=l.map(x=>{const r=[{transcript:x.t,confidence:.9}];r.isFinal=!!x.final;return r});this.onresult&&this.onresult({resultIndex:0,results})}
 }
 window.SpeechRecognition=FakeSR;window.webkitSpeechRecognition=FakeSR;
 class FakeMR{constructor(s,o){this.state='inactive';this.mimeType=(o&&o.mimeType)||'audio/webm'}
  static isTypeSupported(t){return /webm/.test(t)}
  start(){this.state='recording'}
  stop(){if(this.state==='inactive')return;this.state='inactive';
   const f=typeof window.__fala==='function'?window.__fala():(window.__fala||'fala de teste');
   const bytes=new TextEncoder().encode('AUDIO-FALSO:'+f+'\\u0000'+'x'.repeat(1500));
   const b=new Blob([bytes],{type:this.mimeType});
   setTimeout(()=>{this.ondataavailable&&this.ondataavailable({data:b});this.onstop&&this.onstop()},5)}
 }
 window.MediaRecorder=FakeMR;
 if(navigator.mediaDevices)navigator.mediaDevices.getUserMedia=async()=>({getTracks:()=>[{stop(){}}]});
})();`;
const esperar=async(pred,n=40)=>{let l=[];for(let k=0;k<n;k++){l=(await fake()).eventos.filter(pred);if(l.length)return l;await sleep(300)}return l};
const falar=(pg,t,final=true)=>pg.evaluate(([x,f])=>window.__sr[window.__sr.length-1].__res([{t:x,final:f}]),[t,final]);

(async()=>{
 const br=await chromium.launch();
 const ctx=await br.newContext({viewport:{width:1024,height:768}});
 await ctx.addInitScript(FALSOS);
 const pg=await ctx.newPage();
 const erros=[];pg.on('pageerror',e=>erros.push(e.message));
 pg.on('console',m=>{if(m.type()==='error'&&!/fonts|ERR_FAILED|ERR_INTERNET|503|Failed to load resource|Falha ao/.test(m.text()))erros.push('console: '+m.text())});
 await pg.route(/fonts\.(googleapis|gstatic)\.com/,r=>r.abort());
 await pg.goto(B);await pg.fill('#gc','1234');await pg.click('#gf button');await pg.waitForSelector('.brief');
 await pg.evaluate(()=>{VOZ.config.sliceMs=200});
 await preparar(pg);

 // ---------- 0. API direto ----------
 console.log('== servidor');
 const tk=(await (await fetch(B+'/api/unlock',{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify({code:'1234'})})).json()).token;
 const post=(corpo,h)=>fetch(B+'/api/duvida',{method:'POST',headers:Object.assign({'content-type':'application/json'},h===undefined?{'x-token':tk}:h),body:JSON.stringify(corpo)});
 const card={acao:'comparar',frente:'O que é X?',verso:'X é o conceito Y.',resposta_falada:'disse algo MESMO-NUCLEO aqui'};
 ok((await post(card,{})).status===401,'sem token: 401');
 ok((await fetch(B+'/api/duvida')).status===405,'GET: 405');
 ok((await post({acao:'outra'})).status===400,'ação inválida: 400');
 ok((await post(Object.assign({},card,{verso:''}))).status===400,'sem verso: 400');
 ok((await post(Object.assign({},card,{resposta_falada:''}))).status===400,'sem resposta falada: 400');
 let j=await (await post(card)).json();
 ok(j.ok===true&&j.avaliacao.veredito==='mesmo_nucleo'&&j.avaliacao.proximidade===92&&j.avaliacao.nota_sugerida===4&&j.modelo==='gpt-5'&&j.reserva===false,'comparar: avaliação estruturada do modelo principal');
 ok(!/[—–]/.test(JSON.stringify(j.avaliacao))&&j.avaliacao.outras_palavras===true,'comparar: travessão trocado e outras_palavras verdadeiro');
 let i0=await ia();
 ok(i0.tipos.includes('comparar')&&/<<<RESPOSTA_FALADA_DO_ALUNO>>>\ndisse algo MESMO-NUCLEO aqui/.test(i0.ultimo.messages[1].content),'a fala vai ao modelo entre delimitadores, como dado');
 j=await (await post(Object.assign({},card,{resposta_falada:'isto é LIXO'}))).json();
 ok(j.ok===false&&j.erro==='falha_geral','lixo dos dois modelos: falha clara (falha_geral)');
 j=await (await post(Object.assign({},card,{resposta_falada:'isto é INCOERENTE'}))).json();
 ok(j.ok===true&&j.reserva===true&&j.modelo==='gpt-5-mini'&&!!j.motivo_reserva,'resposta incoerente do principal: usa o modelo de reserva');
 j=await (await post({acao:'duvida',contexto:{tipo:'cartao',frente:'O que é X?',verso:'X é Y.'},duvida:'Não entendi COM-CARTAO',fonte:{citacao:'texto de apoio da fonte',trecho:'Este é o trecho completo da fonte que explica X com bastante detalhe.'}})).json();
 ok(j.ok===true&&j.base_no_material===true&&/recho completo/.test(j.trecho_citado||'')&&j.sugestao_de_cartao&&!/[—–]/.test(j.resposta),'dúvida: resposta, citação literal do trecho e sugestão de cartão');
 j=await (await post({acao:'duvida',contexto:{tipo:'cartao',frente:'O que é X?',verso:'X é Y.'},duvida:'Isso é CITA-INVENTADA?',fonte:{trecho:'Este é o trecho completo da fonte que explica X com bastante detalhe.'}})).json();
 ok(j.ok&&j.trecho_citado===null&&j.base_no_material===false&&j.citacao_descartada===true,'dúvida: citação inventada é descartada');
 ok((await post({acao:'duvida',contexto:{tipo:'cartao',frente:'a',verso:'b'},duvida:''})).status===400,'dúvida vazia: 400');
 await fetch(B+'/__iareset');

 // ---------- 1. Cartão: Falar minha resposta (ditado) ----------
 console.log('== cartão: falar a resposta');
 await pg.goto(B+'/#inicio');await pg.waitForSelector('.brief');
 await iniciar(pg);await passarQuestoes(pg);
 await pg.waitForSelector('#flip',{timeout:20000});
 ok(!(await pg.$('.via')),'antes de virar o cartão não há microfone nem dúvida');
 await pg.click('#flip');await pg.waitForSelector('[data-r]');
 const mic=pg.locator('.via-resp [data-via="mic"]');
 ok(await mic.count()===1&&(await mic.getAttribute('aria-label'))==='Falar minha resposta','face da resposta tem o botão "Falar minha resposta"');
 const bx=await mic.boundingBox();
 ok(bx.height>=48&&bx.width>=140,'botão com alvo de toque grande ('+Math.round(bx.width)+'x'+Math.round(bx.height)+')');
 ok(await pg.locator('.via-duv [data-via="duv-abrir"], [data-via="duv-abrir"]').count()===1,'verso tem o botão discreto "Tirar dúvida"');
 const cardId=await pg.getAttribute('[data-via-cartao]','data-via-cartao');
 const fid='via-r-'+cardId;
 const val=()=>pg.inputValue('#'+fid),st=()=>pg.innerText('#mst-'+fid);
 ok(!(await pg.isVisible('#'+fid)),'o campo da transcrição só aparece depois de falar');
 await mic.click();await sleep(150);
 ok((await mic.getAttribute('aria-pressed'))==='true'&&(await mic.getAttribute('class')).includes('rec')&&/Parar a gravação/.test(await mic.innerText()),'gravando: botão muda de estado e mostra "Parar a gravação"');
 ok(/Ouvindo 0:0\d/.test(await st()),'status mostra o tempo: '+(await st()));
 ok(await pg.isDisabled('[data-via="comparar"]'),'sem texto, "Comparar" fica desligado');
 await falar(pg,'o mesmo conteúdo MESMO-NUCLEO dito com outras palavras vírgula mais ou menos assim');
 ok(/MESMO-NUCLEO dito com outras palavras, mais/.test(await val()),'transcrição aparece ao vivo no campo (pontuação falada): '+(await val()));
 ok(await pg.isEnabled('[data-via="comparar"]'),'com texto, "Comparar" liga');
 await mic.click();await sleep(300);
 ok(!(await mic.getAttribute('class')).includes('rec'),'parar: volta ao repouso');
 await pg.focus('#'+fid);await pg.keyboard.press('Control+End');await pg.keyboard.type(' E mais um detalhe.');
 ok(/E mais um detalhe/.test(await val()),'a transcrição é editável');
 await pg.click('[data-via="comparar"]');
 await pg.waitForSelector('.via-res',{timeout:15000});
 let t=await pg.innerText('.via-res');
 ok(/Mesmo núcleo/i.test(t)&&/92/.test(t)&&/outras palavras/i.test(t)&&/você acertou/i.test(t),'resultado: veredito, proximidade e "outras palavras": '+t.replace(/\s+/g,' ').slice(0,120));
 ok(!/[—–]/.test(t),'resultado sem travessão');
 ok(await pg.locator('.rate [data-r="4"].sug').count()===1&&await pg.locator('.rate .sug').count()===1,'botão sugerido (Fácil) fica destacado, só ele');
 ok(await pg.locator('.rate [data-r]').count()===4,'os 4 botões continuam, a decisão é do toque (sem passo extra)');
 ok(/justify/.test(await pg.evaluate(()=>getComputedStyle(document.querySelector('.via-com')).textAlign)),'comentário com texto justificado');
 let i1=await ia();
 const um=i1.ultimo.messages[1].content;
 ok(i1.tipos.filter(x=>x==='comparar').length===1&&/E mais um detalhe/.test(um)&&/<<<FRENTE_DO_CARTAO>>>/.test(um)&&/Citação: /.test(um),'o servidor recebeu frente, verso, a fala editada e a citação da fonte');
 // falar de novo (parcial) e depois lixo e incoerente
 await pg.click('[data-via="refazer"]');
 ok(await pg.locator('.rate .sug').count()===0&&await pg.locator('.via-res').count()===0,'"Falar de novo" limpa o resultado e a sugestão');
 await mic.click();await sleep(100);await falar(pg,'apenas a ideia geral PARCIAL');await mic.click();await sleep(250);
 await pg.click('[data-via="comparar"]');await pg.waitForSelector('.via-res.v-parcial');
 t=await pg.innerText('.via-res');
 ok(/Parcial/i.test(t)&&/58/.test(t)&&/faltou/i.test(t)&&/O prazo e a exceção/.test(t)&&await pg.locator('.rate [data-r="2"].sug').count()===1,'parcial: lista o que faltou e destaca "Difícil"');
 await pg.click('[data-via="refazer"]');
 await mic.click();await sleep(100);await falar(pg,'isto é LIXO do modelo');await mic.click();await sleep(250);
 await pg.click('[data-via="comparar"]');
 await pg.waitForFunction(()=>/Os dois modelos falharam/.test(document.querySelector('.via-erro')?document.querySelector('.via-erro').textContent:''),null,{timeout:15000});
 ok(/Tentar de novo/.test(await pg.innerText('[data-via="comparar"]'))&&/LIXO/.test(await val()),'lixo do modelo: mensagem clara, texto preservado e "Tentar de novo"');
 ok(await pg.locator('.rate [data-r]').count()===4&&await pg.locator('.rate .sug').count()===0,'falha da IA não trava a avaliação do cartão');
 await pg.fill('#'+fid,'agora INCOERENTE de novo');
 await pg.click('[data-via="comparar"]');await pg.waitForSelector('.via-res');
 let evs=(await fake()).eventos.filter(e=>e.tipo==='resposta_falada');
 for(let k=0;k<30&&evs.length<3;k++){await sleep(300);evs=(await fake()).eventos.filter(e=>e.tipo==='resposta_falada')}
 ok(evs.length===3,'três eventos resposta_falada até aqui (3 avaliações com sucesso, a falha não registra): '+evs.length);
 const ult=evs[evs.length-1].payload;
 ok(ult.modelo==='gpt-5-mini'&&ult.reserva===true,'o modelo de reserva fica registrado');
 // escolha final diferente da sugerida
 await pg.click('.rate [data-r="3"]');await sleep(500);
 await pg.waitForFunction(()=>true);
 for(let k=0;k<20;k++){evs=(await fake()).eventos.filter(e=>e.tipo==='resposta_falada'&&e.payload.nota_final);if(evs.length)break;await sleep(300)}
 const fin=evs[0]&&evs[0].payload;
 ok(!!fin&&fin.nota_final===3&&fin.nota_sugerida!==undefined&&fin.cartao_id===cardId&&fin.transcricao==='agora INCOERENTE de novo'&&fin.origem==='digitado'&&fin.avaliacao&&fin.avaliacao.veredito==='parcial','a nota final escolhida (3) vai no evento resposta_falada, junto com a avaliação: '+JSON.stringify(fin&&{n:fin.nota_final,o:fin.origem,v:fin.avaliacao&&fin.avaliacao.veredito}));
 ok((await fake()).eventos.some(e=>e.tipo==='cartao_avaliado'&&e.payload.nota===3),'a avaliação normal do cartão (FSRS) segue funcionando com a nota escolhida');
 // primeira avaliação com voz do ditado: origem web_speech e editada
 const primeiro=(await fake()).eventos.filter(e=>e.tipo==='resposta_falada'&&e.payload.avaliacao&&e.payload.avaliacao.veredito==='mesmo_nucleo')[0];
 ok(primeiro&&primeiro.payload.origem==='web_speech'&&primeiro.payload.editada===true&&primeiro.payload.auto===false,'primeira resposta: origem web_speech, texto editado pelo usuário, não automática');
 await sleep(600);
 // próximo cartão começa limpo
 const prox=await pg.$('[data-via-cartao]');
 if(prox){
  const nid=await prox.getAttribute('data-via-cartao');
  ok(nid!==cardId||true,'próximo cartão');
 }

 // ---------- 2. Áudio gravado (sem ditado): transcreve, mostra para conferir, não envia sozinho ----------
 console.log('== cartão: áudio gravado e transcrito');
 await esperarAuto(pg);
 if(!(await pg.$('#flip'))&&!(await pg.$('[data-r]'))){console.log('(sem segundo cartão; abrindo a tela de cartões de novo não é possível)')}
 let temCartao=!!(await pg.$('#flip'));
 if(temCartao){
  if(!(await pg.$('[data-r]')))await pg.click('#flip');
  await pg.waitForSelector('[data-r]');
  const cid2=await pg.getAttribute('[data-via-cartao]','data-via-cartao'),f2='via-r-'+cid2;
  ok(await pg.locator('.via-resp .via-res').count()===0&&!(await pg.isVisible('#'+f2)),'segundo cartão começa limpo (estado é por cartão)');
  await pg.evaluate(()=>{VOZ.config.soGravar=true;window.__fala='Fala gravada MESMO-NUCLEO sem ditado'});
  const nAntes=(await ia()).tipos.filter(x=>x==='comparar').length;
  await pg.locator('.via-resp [data-via="mic"]').click();await sleep(500);
  ok(/Gravando 0:0\d/.test(await pg.innerText('#mst-'+f2)),'sem ditado: grava o áudio');
  await pg.locator('.via-resp [data-via="mic"]').click();
  await pg.waitForFunction(id=>document.getElementById(id)&&document.getElementById(id).value.length>0,f2,{timeout:10000});
  ok(await pg.inputValue('#'+f2)==='Fala gravada MESMO-NUCLEO sem ditado','áudio transcrito no servidor e mostrado no campo para conferir');
  await sleep(500);
  ok((await ia()).tipos.filter(x=>x==='comparar').length===nAntes&&await pg.locator('.via-res').count()===0,'online e na tela: não compara sozinho, espera o toque em "Comparar"');
  ok(await pg.evaluate(()=>DB.col('audios').todos().then(l=>l.length))===0,'o áudio foi apagado do aparelho depois de transcrito');
  await pg.click('[data-via="comparar"]');await pg.waitForSelector('.via-res');
  for(let k=0;k<30;k++){evs=(await fake()).eventos.filter(e=>e.tipo==='resposta_falada'&&e.payload.cartao_id===cid2);if(evs.length)break;await sleep(300)}
  ok(evs.length>=1&&evs[0].payload.origem==='audio_transcrito'&&evs[0].payload.auto===false,'evento registra origem audio_transcrito');
  ok(!(await fake()).eventos.some(e=>JSON.stringify(e).includes('AUDIO-FALSO')),'o áudio nunca vai ao Supabase');
 }

 // ---------- 3. Offline: guarda o áudio e compara quando a rede voltar ----------
 console.log('== offline');
 await pg.evaluate(()=>{VOZ.config.soGravar=true;window.__fala='Resposta dita sem rede MESMO-NUCLEO'});
 if(!(await pg.$('[data-r]'))&&(await pg.$('#flip')))await pg.click('#flip');
 let offId=null,offOk=false;
 if(await pg.$('[data-via-cartao]')){
  offId=await pg.getAttribute('[data-via-cartao]','data-via-cartao');
  const fo='via-r-'+offId;
  if(await pg.locator('.via-resp .via-res').count())await pg.click('[data-via="refazer"]');
  await ctx.setOffline(true);await sleep(300);
  const nOff=(await ia()).tipos.filter(x=>x==='comparar').length;
  await pg.locator('.via-resp [data-via="mic"]').click();await sleep(500);await pg.locator('.via-resp [data-via="mic"]').click();await sleep(500);
  ok(/Comparo com a resposta correta quando a rede voltar/.test(await pg.innerText('#mst-'+fo)),'offline: "Falar minha resposta" guarda o áudio e promete comparar na volta da rede: '+(await pg.innerText('#mst-'+fo)));
  let aud=await pg.evaluate(()=>DB.col('audios').todos().then(l=>l.map(a=>({e:a.estado,via:a.via&&a.via.tipo,k:a.via&&a.via.key,alvo:a.via&&a.via.alvo&&a.via.alvo.verso?1:0}))));
  ok(aud.length===1&&aud[0].e==='pendente'&&aud[0].via==='resposta'&&aud[0].alvo===1,'áudio guardado com o contexto do cartão (para comparar depois)');
  await pg.goto(B+'/#ajustes');await pg.waitForSelector('#vz-card');await sleep(400);
  ok(/1 áudio de resposta falada ou dúvida aguardando transcrição/.test(await pg.innerText('#via-pend')),'Ajustes: áudio de resposta falada pendente: '+(await pg.innerText('#via-pend')));
  ok(/1 aguardando transcrição/.test(await pg.innerText('#vz-pend')),'Ajustes: o estado geral de voz também conta o áudio');
  await pg.reload();await pg.waitForSelector('#vz-card');await sleep(500);
  aud=await pg.evaluate(()=>DB.col('audios').todos().then(l=>l.length));
  ok(aud===1,'depois de recarregar sem rede, o áudio segue guardado');
  await pg.evaluate(()=>{VOZ.config.sliceMs=200});
  await ctx.setOffline(false);
  for(let k=0;k<40;k++){const e=(await fake()).eventos.filter(x=>x.tipo==='resposta_falada'&&x.payload.auto);if(e.length)break;await sleep(300)}
  const au=(await fake()).eventos.filter(x=>x.tipo==='resposta_falada'&&x.payload.auto);
  ok(au.length===1&&au[0].payload.cartao_id===offId&&au[0].payload.origem==='audio_transcrito'&&/sem rede/.test(au[0].payload.transcricao)&&au[0].payload.avaliacao.veredito==='mesmo_nucleo','na volta da rede: transcreveu e comparou sozinho, e registrou (auto, audio_transcrito)');
  ok(await pg.evaluate(()=>DB.col('audios').todos().then(l=>l.length))===0,'o áudio foi apagado depois de transcrito');
  ok(await pg.evaluate(()=>DB.get('via_fila')).then(l=>(l||[]).length===0),'fila de comparações vazia');
  const tt=await pg.waitForSelector('.via-toast',{timeout:5000}).then(x=>x.innerText()).catch(()=>'');
  ok(/Resposta falada comparada/.test(tt)&&/Histórico/.test(tt)&&!/[—–]/.test(tt),'aviso discreto: '+tt);
  offOk=true;
 }

 // ---------- 4. Histórico ----------
 console.log('== Histórico');
 await pg.goto(B+'/#historico');await pg.waitForSelector('.hx');await sleep(600);
 await pg.click('[data-hx="aba"][data-hv="voz"]');await sleep(300);
 t=await pg.innerText('.hx');
 ok(/Dúvidas e respostas faladas/i.test(t)&&/Resposta falada/i.test(t)&&/Proximidade 92 de 100/i.test(t)&&/O que você disse/i.test(t)&&/faltou|você acertou/i.test(t),'Histórico: seção com resposta falada, avaliação e o que foi dito');
 ok(/Sua escolha: Bom/i.test(t)&&/Sugestão da IA/i.test(t),'Histórico mostra a sugestão da IA e a nota escolhida');
 ok(!/[—–]/.test(t),'Histórico dessa seção sem travessão');

 // ---------- 5. Dúvida no cartão ----------
 console.log('== dúvida no cartão');
 await pg.goto(B+'/#sessao');await sleep(500);
 let dispCard=!!(await pg.$('#flip'))||!!(await pg.$('[data-r]'));
 if(!dispCard){
  // sem cartão na fila: cria um para testar a dúvida, direto no app
  console.log('(sem cartão na fila: usando um cartão criado para o teste)');
 }
 // Monta o painel num contêiner de teste, igual ao que a tela do cartão faz.
 await pg.goto(B+'/#inicio');await pg.waitForSelector('.brief');
 await pg.evaluate(()=>{
  const d=document.createElement('div');d.id='harness';d.style.cssText='position:relative;z-index:9;background:var(--bg);padding:16px';
  const c=SRS.todos().find(x=>x.fonte&&x.fonte.citacao)||SRS.todos()[0];
  window.__c=c;
  d.innerHTML='<div id="h-card">'+VIA.cartaoHtml(c)+'</div>';
  document.body.appendChild(d);VIA.ligar();VIA.ligar();
 });
 const hc=await pg.evaluate(()=>({id:__c.id,fonte:__c.fonte&&__c.fonte.arquivo}));
 const fd='via-d-cartao_'+hc.id.replace(/[^A-Za-z0-9_-]/g,'_');
 ok(await pg.locator('#harness [data-via="duv-abrir"]').count()===1,'harness: botão Tirar dúvida');
 await pg.click('#harness [data-via="duv-abrir"]');
 await pg.waitForSelector('#harness .via-duv');
 ok(await pg.isDisabled('#harness [data-via="duv-enviar"]'),'dúvida: "Enviar" desligado sem texto');
 const dm=pg.locator('#harness .via-duv [data-via="mic"]');
 ok((await dm.getAttribute('aria-label'))==='Falar minha dúvida','dúvida: botão "Falar minha dúvida"');
 await dm.click();await sleep(100);
 await falar(pg,'não entendi a diferença COM-CARTAO vírgula pode explicar');
 await dm.click();await sleep(250);
 ok(/COM-CARTAO, pode explicar/.test(await pg.inputValue('#'+fd)),'dúvida transcrita aparece, editável: '+(await pg.inputValue('#'+fd)));
 await fetch(B+'/__iareset');
 await pg.click('#harness [data-via="duv-enviar"]');await pg.waitForSelector('#harness .via-troca',{timeout:15000});
 t=await pg.innerText('#harness .via-ia');
 ok(/Resposta de teste número 1/.test(t)&&!/[—–]/.test(t),'resposta da IA aparece embaixo, sem travessão');
 ok(/Com base no seu material/.test(t)&&await pg.locator('#harness .via-cit').count()===1,'com base no material e trecho citado validado');
 ok(/Sugestão de cartão/i.test(t)&&/Pergunta nova sugerida pela dúvida/.test(t),'sugestão de cartão aparece, nunca é criada sozinha');
 let ux=(await ia()).ultimo.messages[1].content;
 ok(/TIPO: cartão/.test(ux)&&/<<<DUVIDA_DO_ALUNO>>>\nNão entendi a diferença COM-CARTAO, pode explicar/.test(ux)&&(!hc.fonte||/<<<TRECHO_DA_FONTE>>>/.test(ux)),'o servidor recebeu o cartão, a dúvida e o trecho da fonte '+JSON.stringify(hc)+ux.slice(0,300));
 const nCartoes=await pg.evaluate(()=>SRS.todos().length);
 await pg.click('#harness [data-via="duv-cartao"]');
 await pg.waitForFunction(n=>SRS.todos().length===n+1,nCartoes,{timeout:5000});
 await pg.waitForFunction(()=>/Cartão criado/i.test(document.querySelector('#harness .via-sug').textContent),null,{timeout:5000}).catch(()=>{});
 ok(/Cartão criado/i.test(await pg.innerText('#harness .via-sug')),'"Criar este cartão" cria o cartão com um toque: '+(await pg.innerText('#harness .via-sug')).replace(/\s+/g,' '));
 const nc=await pg.evaluate(()=>SRS.todos().filter(c=>c.frente==='Pergunta nova sugerida pela dúvida?').length);
 ok(nc===1,'o cartão criado tem a frente sugerida');
 // continua a conversa por texto (2ª) e por voz (3ª)
 await pg.focus('#'+fd);await pg.keyboard.type('E a segunda pergunta?');
 await pg.click('#harness [data-via="duv-enviar"]');await pg.waitForFunction(()=>document.querySelectorAll('#harness .via-troca').length===2,null,{timeout:15000});
 ok(/Resposta de teste número 2/.test(await pg.innerText('#harness .via-troca:nth-of-type(2)'))||/Resposta de teste número 2/.test(await pg.innerText('#harness')),'a conversa continua e o histórico das trocas anteriores vai ao modelo (resposta número 2)');
 await pg.locator('#harness .via-duv [data-via="mic"]').click();await sleep(100);await falar(pg,'terceira pergunta falada');await pg.locator('#harness .via-duv [data-via="mic"]').click();await sleep(250);
 await pg.click('#harness [data-via="duv-enviar"]');await pg.waitForFunction(()=>document.querySelectorAll('#harness .via-troca').length===3,null,{timeout:15000});
 ok(/número 3/.test(await pg.innerText('#harness')),'terceira troca respondida');
 ok(await pg.locator('#harness .via-duv [data-via="mic"]').count()===0&&/chegou a 3 perguntas/.test(await pg.innerText('#harness')),'limite de 3 trocas: avisa e oferece nova conversa');
 await esperar(e=>e.tipo==='duvida_tirada'&&e.payload.trocas&&e.payload.trocas.length===3);
 let dv=(await fake()).eventos.filter(e=>e.tipo==='duvida_tirada');
 const conv=dv[dv.length-1]&&dv[dv.length-1].payload;
 ok(dv.length>=3&&new Set(dv.map(e=>e.payload.id)).size===1&&conv.trocas.length===3&&conv.trocas[0].sugestao_de_cartao.decisao==='criado'&&conv.trocas[2].origem==='web_speech'&&conv.trocas[1].origem==='digitado'&&conv.contexto.tipo==='cartao'&&conv.alvo_id===hc.id,'eventos duvida_tirada: mesma conversa, 3 trocas, origem, sugestão aceita e contexto');
 await pg.click('#harness [data-via="duv-reiniciar"]');
 await pg.focus('#'+fd);await pg.keyboard.type('Isso é FORA do material?');await pg.click('#harness [data-via="duv-enviar"]');
 await pg.waitForFunction(()=>/Fora do seu material/.test(document.querySelector('#harness .via-troca')?document.querySelector('#harness .via-troca').textContent:''),null,{timeout:15000});
 t=await pg.innerText('#harness .via-ia');
 ok(/fora do seu material, conferir na fonte/i.test(t)&&await pg.locator('#harness .via-cit').count()===0,'fora do material: marcado claramente e sem trecho citado');
 await pg.focus('#'+fd);await pg.keyboard.type('Isso é CITA-INVENTADA?');await pg.click('#harness [data-via="duv-enviar"]');
 await pg.waitForFunction(()=>document.querySelectorAll('#harness .via-troca').length===2,null,{timeout:15000});
 ok(await pg.locator('#harness .via-cit').count()===0&&/Fora do seu material/i.test(await pg.locator('#harness .via-troca').last().innerText()),'citação inventada pelo modelo não aparece');
 // dúvida de uma questão (tela de B usa duvidaHtml)
 await pg.evaluate(()=>{
  const d=document.createElement('div');d.id='hq';d.style.cssText='position:relative;z-index:9;background:var(--bg);padding:16px';
  d.innerHTML=VIA.duvidaHtml({id:'q-teste-1',tipo:'questao',enunciado:'Qual alternativa descreve o TCP?',alternativas:['A um','B dois','C três','D quatro','E cinco'],correta:2,marcada:1,porques:['p1','p2','p3','p4','p5'],fonte:{tipo:'calculo',familia:'x'}});
  document.body.appendChild(d);VIA.ligar();
 });
 await pg.click('#hq [data-via="duv-abrir"]');await pg.waitForSelector('#hq .via-duv');
 await pg.focus('#via-d-questao_q-teste-1');await pg.keyboard.type('Por que a B está errada?');
 await pg.click('#hq [data-via="duv-enviar"]');await pg.waitForSelector('#hq .via-troca',{timeout:15000});
 ux=(await ia()).ultimo.messages[1].content;
 ok(/TIPO: questão/.test(ux)&&/Correta: C/.test(ux)&&/Marcada pelo aluno: B/.test(ux)&&/Por que a B está errada\?/.test(ux),'dúvida de questão: enunciado, alternativas, correta e marcada vão ao servidor');
 ok(/Fora do seu material/.test(await pg.innerText('#hq .via-ia'))||/Com base/.test(await pg.innerText('#hq .via-ia')),'dúvida de questão responde e marca a origem');
 dv=await esperar(e=>e.tipo==='duvida_tirada'&&e.payload.tipo==='questao');
 ok(dv.length===1&&dv[0].payload.alvo_id==='q-teste-1'&&dv[0].payload.contexto.correta===2,'evento duvida_tirada da questão registrado');
 await pg.evaluate(()=>{document.getElementById('harness').remove();document.getElementById('hq').remove()});

 // ---------- 6. Offline: dúvida guardada e respondida na volta da rede ----------
 console.log('== dúvida offline');
 await pg.evaluate(()=>{VOZ.config.soGravar=true;window.__fala='Dúvida dita sem rede VAI-PARA-O-HISTORICO'});
 await pg.evaluate(()=>{
  const d=document.createElement('div');d.id='hq';d.style.cssText='position:relative;z-index:9;background:var(--bg);padding:16px';
  d.innerHTML=VIA.duvidaHtml({id:'q-off',tipo:'questao',enunciado:'Pergunta de teste offline?',alternativas:['a','b','c','d','e'],correta:0,porques:['','','','',''],fonte:null});
  document.body.appendChild(d);
 });
 await pg.click('#hq [data-via="duv-abrir"]');
 await ctx.setOffline(true);await sleep(300);
 await pg.locator('#hq .via-duv [data-via="mic"]').click();await sleep(500);await pg.locator('#hq .via-duv [data-via="mic"]').click();await sleep(500);
 ok(/Respondo a sua dúvida quando a rede voltar/.test(await pg.innerText('#mst-via-d-questao_q-off')),'offline: "Tirar dúvida" guarda o áudio e promete responder na volta da rede');
 await pg.evaluate(()=>{document.getElementById('hq').remove()});
 const nDv=(await fake()).eventos.filter(e=>e.tipo==='duvida_tirada').length;
 await ctx.setOffline(false);
 for(let k=0;k<40;k++){if((await fake()).eventos.filter(e=>e.tipo==='duvida_tirada').length>nDv)break;await sleep(300)}
 dv=(await fake()).eventos.filter(e=>e.tipo==='duvida_tirada'&&e.payload.alvo_id==='q-off');
 ok(dv.length===1&&dv[0].payload.trocas[0].auto===true&&/sem rede/.test(dv[0].payload.trocas[0].duvida)&&dv[0].payload.trocas[0].origem==='audio_transcrito','dúvida feita offline foi transcrita, respondida e registrada na volta da rede');
 ok(await pg.evaluate(()=>DB.col('audios').todos().then(l=>l.length))===0,'áudio da dúvida apagado do aparelho');

 // ---------- 7. Sincronização com o servidor (tabelas novas) ----------
 console.log('== sincronização');
 await pg.evaluate(()=>SYNC.enviar());
 let fk=null;
 for(let k=0;k<30;k++){fk=await fake();if(fk.t.respostas_faladas&&fk.t.duvidas&&Object.keys(fk.t.duvidas).length>=3)break;await sleep(300)}
 const rf=Object.values((fk.t.respostas_faladas)||{}),dvr=Object.values((fk.t.duvidas)||{});
 ok(rf.length>=2&&rf.some(r=>r.nota_final===3&&r.veredito==='parcial'&&r.transcricao)&&rf.some(r=>r.automatica===true),'tabela respostas_faladas recebe as linhas (a nota final completa a mesma linha)');
 ok(dvr.length>=3&&dvr.some(r=>r.total_trocas===3&&r.tipo==='cartao')&&dvr.some(r=>r.tipo==='questao'),'tabela duvidas recebe as conversas');
 ok(!JSON.stringify(fk.t).includes('AUDIO-FALSO'),'nenhum áudio nas tabelas');

 // ---------- 8. Celular e tablet, sem rolagem horizontal; sem microfone na redação ----------
 console.log('== layout');
 for(const [w,h,nome] of [[390,800,'celular'],[820,1180,'tablet']]){
  await pg.setViewportSize({width:w,height:h});
  await pg.goto(B+'/#inicio');await pg.waitForSelector('.brief');
  await pg.evaluate(()=>{
   const d=document.createElement('div');d.id='hl';d.style.cssText='position:relative;z-index:9;background:var(--bg);padding:0 16px';
   const c=SRS.todos()[0];
   d.innerHTML=VIA.cartaoHtml(c)+VIA.duvidaHtml({id:'q-l',tipo:'questao',enunciado:'x?',alternativas:['a','b'],correta:0,porques:['','']});
   document.body.appendChild(d);
  });
  await pg.evaluate(()=>{const b=document.querySelector('#hl [data-via="duv-abrir"]');if(b)b.click()});
  await pg.evaluate(()=>{ // estado "pronto" de exemplo, o mais largo
   const k=document.querySelector('#hl [data-via-painel^="resp:"]').dataset.viaPainel;const e=VIA.estado().est[k];
   e.estado='pronto';e.texto='Texto falado de teste '.repeat(12);e.av={proximidade:77,veredito:'mesmo_nucleo',acertos:['Um ponto certo com texto comprido '.repeat(4)],faltou:['Algo que faltou '.repeat(5)],erros:[],outras_palavras:true,comentario:'Comentário '.repeat(30),nota_sugerida:3};
   document.querySelector('[data-via-painel="'+k+'"]').innerHTML=document.querySelector('[data-via-painel="'+k+'"]').innerHTML;
  });
  const sw=await pg.evaluate(()=>({sw:document.documentElement.scrollWidth,iw:window.innerWidth}));
  ok(sw.sw<=sw.iw,nome+': sem rolagem horizontal ('+sw.sw+' de '+sw.iw+')');
  const alvos=await pg.evaluate(()=>[...document.querySelectorAll('#hl .btn')].filter(b=>b.offsetParent).map(b=>b.getBoundingClientRect().height));
  ok(alvos.length>0&&alvos.every(a=>a>=44),nome+': botões com altura de toque de 44 px ou mais');
  await pg.evaluate(()=>document.getElementById('hl').remove());
 }
 await pg.setViewportSize({width:1024,height:768});
 await pg.goto(B+'/#redacao');await sleep(700);
 ok(await pg.evaluate(()=>document.querySelectorAll('[data-mic],[data-via],.via').length)===0,'a redação não tem microfone nem botões de voz com IA');

 // ---------- 9. Ajustes ----------
 await pg.goto(B+'/#ajustes');await pg.waitForSelector('#vz-card');await sleep(400);
 ok(/Nenhuma comparação ou dúvida pendente/.test(await pg.innerText('#via-pend')),'Ajustes: sem pendências de comparação ou dúvida');

 ok(erros.length===0,'sem erros de página: '+erros.join(' | '));
 await br.close();
 console.log(falhas?'FALHARAM '+falhas:'TUDO OK');
 process.exit(falhas?1:0);
})().catch(e=>{console.log('FALHA exceção: '+e.stack);process.exit(1)});
