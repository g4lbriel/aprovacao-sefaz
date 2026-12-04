const {chromium}=require('playwright');
const {B,sleep,TOK,preparar,iniciar,tipos}=require('./lib');
let falhas=0;const ok=(c,m)=>{console.log((c?'OK   ':'FALHA ')+m);if(!c)falhas++};
const fake=async()=>(await fetch(B+'/__fake')).json();
const ia=async()=>(await fetch(B+'/__ia')).json();
const iaTrans=(v)=>fetch(B+'/__iatransfalhar?v='+v);

// Microfone real: ditado (Web Speech API falsa), gravação offline (MediaRecorder falso e, no fim, o de verdade
// com dispositivo falso do Chromium), áudio no IndexedDB, transcrição no servidor (OpenAI falsa).
const FALSOS=`(function(){
 window.__sr=[];window.__mr=[];window.__fala=null;window.__gumErro=null;window.__nfala=0;
 class FakeSR{constructor(){this.ativo=false;window.__sr.push(this)}
  start(){this.ativo=true;setTimeout(()=>this.onstart&&this.onstart(),0)}
  stop(){if(!this.ativo)return;setTimeout(()=>{this.ativo=false;this.onend&&this.onend()},10)}
  abort(){this.stop()}
  __res(l){const results=l.map(x=>{const r=[{transcript:x.t,confidence:.9}];r.isFinal=!!x.final;return r});this.onresult&&this.onresult({resultIndex:0,results})}
  __err(c){this.onerror&&this.onerror({error:c});setTimeout(()=>{this.ativo=false;this.onend&&this.onend()},5)}
 }
 window.SpeechRecognition=FakeSR;window.webkitSpeechRecognition=FakeSR;
 class FakeMR{constructor(s,o){this.state='inactive';this.mimeType=(o&&o.mimeType)||'audio/webm';window.__mr.push(this)}
  static isTypeSupported(t){return /webm/.test(t)}
  start(){this.state='recording'}
  stop(){if(this.state==='inactive')return;this.state='inactive';
   const f=typeof window.__fala==='function'?window.__fala():(window.__fala||'fala de teste');
   const bytes=new TextEncoder().encode('AUDIO-FALSO:'+f+'\\u0000'+'x'.repeat(1500));
   const b=new Blob([bytes],{type:this.mimeType});
   setTimeout(()=>{this.ondataavailable&&this.ondataavailable({data:b});this.onstop&&this.onstop()},5)}
 }
 window.MediaRecorder=FakeMR;
 const gum=async()=>{if(window.__gumErro){const e=new Error('x');e.name=window.__gumErro;throw e}return {getTracks:()=>[{stop(){}}]}};
 if(navigator.mediaDevices)navigator.mediaDevices.getUserMedia=gum;
})();`;

(async()=>{
 // ---------- 0. /api/transcrever direto ----------
 console.log('== servidor');
 const tk=(await (await fetch(B+'/api/unlock',{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify({code:'1234'})})).json()).token;
 const post=(corpo,h)=>fetch(B+'/api/transcrever',{method:'POST',headers:Object.assign({'content-type':'application/json'},h===undefined?{'x-token':tk}:h),body:JSON.stringify(corpo)});
 const b64=t=>Buffer.from('AUDIO-FALSO:'+t+'\0'+'x'.repeat(300)).toString('base64');
 ok((await post({audio:b64('a'),mime:'audio/webm'},{})).status===401,'sem token: 401');
 ok((await post({audio:b64('a'),mime:'audio/webm'},{'x-token':'errado'})).status===401,'token errado: 401');
 let r=await post({audio:b64('a'),mime:'audio/webm',duracao:3});
 let j=await r.json();
 ok(j.ok===false&&j.erro==='sem_token','sem token da IA salvo: pede para cadastrar em Ajustes');
 ok((await fetch(B+'/api/transcrever')).status===405,'GET: 405');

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

 j=await (await post({audio:b64('Olá do servidor'),mime:'audio/webm;codecs=opus',duracao:3})).json();
 ok(j.ok===true&&j.texto==='Olá do servidor'&&j.modelo==='gpt-4o-mini-transcribe'&&j.reserva===false,'servidor transcreve com o modelo principal e devolve só {ok, texto}');
 let i1=await ia();
 ok(i1.transcricoes.length===1&&i1.transcricoes[0].idioma==='pt','idioma pt enviado à OpenAI');
 ok((await post({audio:b64('a'),mime:'video/mp4'})).status===400,'tipo de arquivo não aceito: 400');
 ok((await post({audio:'x'.repeat(4000001),mime:'audio/webm'})).status===413,'acima de 4 MB: 413 com mensagem');
 ok((await post({mime:'audio/webm'})).status===400,'sem áudio: 400');
 await iaTrans('principal');
 j=await (await post({audio:b64('reserva'),mime:'audio/webm'})).json();
 ok(j.ok&&j.texto==='reserva'&&j.reserva===true&&j.modelo==='whisper-1','modelo principal falha: usa o de reserva (whisper-1)');
 await iaTrans('todos');
 j=await (await post({audio:b64('x'),mime:'audio/webm'})).json();
 ok(j.ok===false&&j.erro==='falha_geral','os dois falham: erro claro');
 await iaTrans('');
 await fetch(B+'/__iareset');

 // ---------- 1. Ajustes mostra o estado real ----------
 console.log('== Ajustes');
 await pg.goto(B+'/#ajustes');await pg.waitForSelector('#vz-card');await sleep(300);
 let t=await pg.innerText('#vz-card');
 ok(/Ditado do navegador/.test(t)&&/Disponível/.test(await pg.innerText('#vz-ditado')),'Ajustes: ditado disponível (com a API falsa)');
 ok(/Disponível/.test(await pg.innerText('#vz-grav')),'Ajustes: gravação disponível');
 ok(/Nenhum áudio pendente/.test(await pg.innerText('#vz-pend')),'Ajustes: nenhum áudio pendente');
 ok(/permissão|Permissão/.test(t)&&!/Ligado/.test(t),'Ajustes: permissão do microfone listada, sem o "Ligado" fixo');
 ok(!!(await pg.$('#reset')),'Ajustes: "Refazer a missão de hoje" continua no cartão');

 // ---------- 2. Questão: ditado ----------
 console.log('== ditado');
 await pg.goto(B+'/#inicio');await pg.waitForSelector('.brief');
 await iniciar(pg);
 await pg.click('#next');await pg.waitForSelector('[data-o]');
 await pg.click('summary[data-opc="why"]');await pg.waitForSelector('#why');
 const mic=pg.locator('[data-mic="why"]'),st=()=>pg.innerText('#mst-why'),val=()=>pg.inputValue('#why');
 const box=await pg.locator('[data-mic="why"]').boundingBox();
 ok(box.width>=48&&box.height>=48,'botão do microfone com alvo de toque de 48 px ou mais');
 ok((await mic.getAttribute('aria-label'))==='Gravar áudio'&&(await mic.getAttribute('aria-pressed'))==='false','mic: aria-label e aria-pressed em repouso');
 ok(!(await pg.$('.mic-aviso')),'com ditado disponível, não há aviso de falta de suporte');
 await mic.click();await sleep(150);
 ok((await mic.getAttribute('class')).includes('rec')&&(await mic.getAttribute('aria-pressed'))==='true'&&(await mic.getAttribute('aria-label'))==='Parar a gravação','mic: estado "gravando" e rótulo para parar');
 ok(/Ouvindo 0:0\d/.test(await st()),'status mostra o tempo real: '+(await st()));
 await pg.evaluate(()=>window.__sr[window.__sr.length-1].__res([{t:'o termo de abertura',final:false}]));
 ok(await val()==='O termo de abertura'&&true,'resultado parcial aparece ao vivo no campo');
 await pg.evaluate(()=>window.__sr[window.__sr.length-1].__res([{t:'o termo de abertura autoriza o projeto vírgula',final:true},{t:'por isso',final:false}]));
 ok(await val()==='O termo de abertura autoriza o projeto, por isso','resultado final e parcial juntos, com "vírgula" falada virando pontuação');
 await mic.click();await sleep(300);
 ok(!(await mic.getAttribute('class')).includes('rec')&&/Texto inserido/.test(await st()),'parar: volta ao repouso e avisa que o texto foi inserido');
 const nSr=await pg.evaluate(()=>window.__sr.length);
 await mic.click();await sleep(150);
 ok(await pg.evaluate(()=>window.__sr.length)===nSr+1,'continuar: o segundo toque abre nova escuta');
 await pg.evaluate(()=>window.__sr[window.__sr.length-1].__res([{t:'fica na iniciação ponto final',final:true}]));
 ok(await val()==='O termo de abertura autoriza o projeto, por isso fica na iniciação.','continuar acrescenta ao texto que já estava no campo');
 await mic.click();await sleep(300);
 ok(await pg.evaluate(()=>VOZ.origem('why'))==='web_speech','origem do texto: web_speech');
 // o navegador encerra sozinho depois de uma frase: o ditado continua
 await mic.click();await sleep(100);
 await pg.evaluate(()=>{const s=window.__sr[window.__sr.length-1];s.__res([{t:'mais uma frase',final:true}]);s.ativo=false;s.onend()});
 await sleep(200);
 ok(await pg.evaluate(()=>window.__sr.length)===nSr+3&&/Mais uma frase$/.test(await val()),'o navegador encerra sozinho depois de falar: o ditado reinicia e continua no mesmo campo');
 await mic.click();await sleep(300);
 // responder leva a origem "voz" para o evento
 await pg.click('[data-o="0"]');
 let ev=null;
 for(let k=0;k<30&&!ev;k++){await sleep(300);ev=(await fake()).eventos.find(e=>e.tipo==='questao_respondida'&&e.payload.voz)}
 ok(!!ev&&ev.payload.voz===true&&ev.payload.voz_origem==='web_speech'&&/termo de abertura/.test(ev.payload.porque),'evento questao_respondida leva voz:true, voz_origem web_speech e o texto');
 ok(await pg.evaluate(()=>VOZ.origem('why'))===null,'depois de responder, a origem é zerada');

 // ---------- 3. Erros do ditado ----------
 console.log('== erros do ditado');
 await pg.waitForSelector('#next:not([disabled])');await pg.click('#next');
 await pg.waitForSelector('[data-o]');await pg.waitForSelector('#why');
 await mic.click();await sleep(100);
 await pg.evaluate(()=>window.__sr[window.__sr.length-1].__err('not-allowed'));await sleep(200);
 ok(/Permissão do microfone negada/.test(await st())&&!(await mic.getAttribute('class')).includes('rec'),'permissão negada: mensagem clara e sem travar');
 await mic.click();await sleep(100);
 await pg.evaluate(()=>window.__sr[window.__sr.length-1].__err('no-speech'));await sleep(250);
 ok(/Não ouvi nada/.test(await st())&&!(await mic.getAttribute('class')).includes('rec'),'no-speech: avisa e para');
 await mic.click();await sleep(100);
 await pg.evaluate(()=>window.__sr[window.__sr.length-1].__err('audio-capture'));await sleep(250);
 ok(/Não encontrei um microfone/.test(await st()),'audio-capture: avisa que não há microfone');
 ok(await pg.evaluate(()=>!!document.querySelector('[data-o]')),'a interface segue funcionando depois dos erros');

 // ---------- 4. Erro de rede no ditado: grava o áudio e transcreve ----------
 console.log('== erro de rede do ditado vira gravação');
 await fetch(B+'/__iareset');
 await pg.evaluate(()=>{window.__fala='Fala gravada depois do erro de rede'});
 await mic.click();await sleep(100);
 await pg.evaluate(()=>window.__sr[window.__sr.length-1].__err('network'));await sleep(300);
 ok(/Gravando 0:0\d/.test(await st())&&(await mic.getAttribute('class')).includes('rec'),'erro de rede: passa a gravar o áudio: '+(await st()));
 await sleep(500);
 await mic.click();
 await pg.waitForFunction(()=>document.getElementById('why').value.length>0,null,{timeout:10000});
 ok(await val()==='Fala gravada depois do erro de rede','o áudio foi transcrito no servidor e o texto entrou no campo');
 ok(await pg.evaluate(()=>DB.col('audios').todos().then(l=>l.length))===0,'depois de transcrito, o áudio é apagado do aparelho');
 let i2=await ia();
 ok(i2.transcricoes.length===1&&i2.transcricoes[0].modelo==='gpt-4o-mini-transcribe','a OpenAI falsa recebeu uma transcrição com o modelo padrão');
 ok(await pg.evaluate(()=>VOZ.origem('why'))==='audio_transcrito','origem do texto: audio_transcrito');
 ok(!(await fake()).eventos.some(e=>JSON.stringify(e).includes('AUDIO-FALSO')),'o áudio não vai para o Supabase');

 // ---------- 5. Offline: grava, guarda, sobrevive ao recarregar, transcreve ao voltar a rede ----------
 console.log('== offline');
 await pg.fill('#why','');await pg.evaluate(()=>{VOZ.limpar('why')});
 await fetch(B+'/__iareset');
 await pg.evaluate(()=>{window.__fala='Texto falado sem rede'});
 await ctx.setOffline(true);await sleep(300);
 await mic.click();await sleep(100);
 ok(/Gravando/.test(await st())&&await pg.evaluate(()=>window.__sr.length)>0,'offline: grava o áudio em vez de usar o ditado');
 const nSrOff=await pg.evaluate(()=>window.__sr.length);
 await sleep(400);await mic.click();await sleep(400);
 ok(await st()==='Áudio guardado, transcrição quando a rede voltar','offline: o campo mostra "Áudio guardado, transcrição quando a rede voltar"');
 ok(await pg.evaluate(()=>window.__sr.length)===nSrOff,'offline: o ditado do navegador nem foi tentado');
 let aud=await pg.evaluate(()=>DB.col('audios').todos().then(l=>l.map(a=>({estado:a.estado,campo:a.campo,tem:!!a.blob&&a.blob.size>0,dur:typeof a.duracao,em:!!a.em,id:!!a.id}))));
 ok(aud.length===1&&aud[0].estado==='pendente'&&aud[0].campo==='why'&&aud[0].tem&&aud[0].dur==='number'&&aud[0].em&&aud[0].id,'áudio no IndexedDB com id, campo, duração, data e estado pendente');
 await pg.goto(B+'/#ajustes');await pg.waitForSelector('#vz-card');await sleep(300);
 ok(/1 aguardando transcrição/.test(await pg.innerText('#vz-pend'))&&/Sem rede/.test(await pg.innerText('#vz-pend')),'Ajustes conta 1 áudio pendente e avisa que está sem rede');
 ok(!!(await pg.$('#vz-agora')),'Ajustes oferece "Transcrever agora"');
 // recarrega sem rede: o áudio continua lá
 await pg.reload();await pg.waitForSelector('#vz-card');await sleep(500);
 aud=await pg.evaluate(()=>DB.col('audios').todos().then(l=>l.map(a=>({estado:a.estado,n:a.blob&&a.blob.size}))));
 ok(aud.length===1&&aud[0].estado==='pendente'&&aud[0].n>0,'depois de recarregar a página, o áudio segue guardado e pendente');
 ok(/1 aguardando/.test(await pg.innerText('#vz-pend')),'Ajustes depois de recarregar ainda mostra o áudio');
 await pg.evaluate(()=>{VOZ.config.sliceMs=200});
 // volta para o campo e liga a rede
 await pg.evaluate(()=>{location.hash='#sessao'});
 await pg.waitForSelector('[data-o]',{timeout:15000}).catch(()=>{});
 const temCampo=await pg.$('summary[data-opc="why"]');
 if(temCampo)await pg.click('summary[data-opc="why"]');
 await ctx.setOffline(false);
 for(let k=0;k<30&&await pg.evaluate(()=>DB.col('audios').todos().then(l=>l.length))>0;k++)await sleep(300);
 ok(await pg.evaluate(()=>DB.col('audios').todos().then(l=>l.length))===0,'ao voltar a rede, o áudio foi transcrito e apagado do aparelho');
 let ondeFoi='';
 if(await pg.$('#why')){await sleep(400);ondeFoi=await pg.inputValue('#why')}
 ok(ondeFoi==='Texto falado sem rede','o texto entrou no campo de destino (mesmo contexto) depois de recarregar e voltar a rede: "'+ondeFoi+'"');

 // ---------- 6. Falha do servidor: tentativas, "Tentar de novo" e texto sem campo ----------
 console.log('== falhas e texto sem campo');
 await pg.evaluate(()=>{VOZ.limpar('why');VOZ.config.soGravar=true;VOZ.config.retryMs=120});
 await pg.fill('#why','');
 await fetch(B+'/__iareset');await iaTrans('todos');
 await pg.evaluate(()=>{window.__fala='Texto que demora'});
 await mic.click();await sleep(700);await mic.click();
 for(let k=0;k<40;k++){const e=await pg.evaluate(()=>VOZ.estado().lista.map(a=>a.estado));if(e.length&&e.every(x=>x==='falhou'))break;await sleep(250)}
 let est=await pg.evaluate(()=>VOZ.estado().lista.map(a=>({e:a.estado,t:a.tentativas})));
 ok(est.length===1&&est[0].e==='falhou'&&est[0].t===3,'servidor falhando: 3 tentativas e o áudio fica "falhou" (continua guardado)');
 ok(/Não consegui transcrever/.test(await st()),'o campo avisa que não conseguiu transcrever');
 await pg.evaluate(()=>{location.hash='#ajustes'});await pg.waitForSelector('#vz-card');await sleep(300);
 ok(/Falha na transcrição/.test(await pg.innerText('#vz-corpo'))&&!!(await pg.$('[data-vz^="tentar:"]')),'Ajustes lista a falha com "Tentar de novo"');
 await iaTrans('');
 await pg.click('[data-vz^="tentar:"]');
 await pg.waitForFunction(()=>VOZ.estado().lista.every(a=>a.estado==='transcrito')&&VOZ.estado().lista.length===1,null,{timeout:10000});
 ok(/Texto que demora/.test(await pg.innerText('.vz-texto'))&&!!(await pg.$('[data-vz^="copiar:"]'))&&!!(await pg.$('[data-vz^="descartar:"]')),'fora do campo: o texto fica guardado em Ajustes, com Copiar e Descartar');
 await pg.evaluate(()=>{location.hash='#sessao'});await pg.waitForSelector('#why',{timeout:8000}).catch(()=>{});
 if(!(await pg.$('#why'))){await pg.click('summary[data-opc="why"]')}
 await pg.waitForFunction(()=>document.getElementById('why')&&document.getElementById('why').value.length>0,null,{timeout:8000}).catch(()=>{});
 ok(await val()==='Texto que demora','ao voltar para a mesma pergunta, o texto guardado entra sozinho no campo');
 // outra pergunta: o texto não deve ir para o campo errado
 await pg.evaluate(()=>{VOZ.limpar('why')});await pg.fill('#why','');
 await iaTrans('todos');await pg.evaluate(()=>{VOZ.config.retryMs=600000;window.__fala='Fala da pergunta anterior'});
 await mic.click();await sleep(700);await mic.click();await sleep(800);
 await pg.click('[data-o="0"]');await pg.waitForSelector('#next:not([disabled])');await pg.click('#next');
 await pg.waitForSelector('[data-o]');
 await iaTrans('');
 await pg.evaluate(()=>VOZ.processar());
 await pg.waitForFunction(()=>VOZ.estado().lista.some(a=>a.estado==='transcrito'),null,{timeout:10000});
 await sleep(300);
 ok(await pg.evaluate(()=>(document.getElementById('why')||{value:''}).value)==='','pergunta diferente: o texto transcrito NÃO é jogado no campo da pergunta nova');
 await pg.evaluate(()=>{location.hash='#ajustes'});await pg.waitForSelector('#vz-card');await sleep(300);
 ok(/Fala da pergunta anterior/.test(await pg.innerText('.vz-texto')),'o texto sem campo aparece em Ajustes para o usuário usar');
 await pg.click('[data-vz^="descartar:"]');await sleep(400);
 ok(!(await pg.$('.vz-texto'))&&/Nenhum áudio pendente/.test(await pg.innerText('#vz-pend')),'Descartar remove o texto guardado');

 // ---------- 7. Gravação em segmentos ----------
 console.log('== segmentos');
 await pg.evaluate(()=>{location.hash='#sessao'});await pg.waitForSelector('[data-o]');
 if(!(await pg.$('#why')))await pg.click('summary[data-opc="why"]');
 await pg.waitForSelector('#why');
 await pg.evaluate(()=>{VOZ.limpar('why');VOZ.config.segMs=450;VOZ.config.retryMs=500;window.__nfala=0;window.__fala=()=>'parte '+(++window.__nfala)});
 await pg.fill('#why','');await fetch(B+'/__iareset');
 await mic.click();await sleep(1500);await mic.click();
 await pg.waitForFunction(()=>document.getElementById('why').value.split(' ').length>=6,null,{timeout:15000}).catch(()=>{});
 const vseg=await val();
 ok(/^Parte 1 parte 2 parte 3/.test(vseg),'áudio longo é dividido em segmentos e o texto volta na ordem: "'+vseg+'"');
 ok((await ia()).transcricoes.length>=3,'cada segmento foi uma chamada de transcrição (cada uma abaixo do limite de tamanho)');
 await pg.evaluate(()=>{VOZ.config.segMs=150000;window.__fala='fala de teste'});

 // ---------- 8. Permissão do microfone negada (gravação) ----------
 console.log('== permissão negada na gravação');
 await pg.evaluate(()=>{window.__gumErro='NotAllowedError';VOZ.limpar('why')});await pg.fill('#why','');
 await mic.click();await sleep(300);
 ok(/Permissão do microfone negada/.test(await st())&&!(await mic.getAttribute('class')).includes('rec'),'gravação sem permissão: mensagem clara');
 await pg.evaluate(()=>{location.hash='#ajustes'});await pg.waitForSelector('#vz-card');await sleep(300);
 ok(/Negada/.test(await pg.innerText('#vz-perm')),'Ajustes mostra a permissão como negada');
 await pg.evaluate(()=>{window.__gumErro=null});

 // ---------- 9. Navegador sem ditado ----------
 console.log('== sem ditado');
 await pg.evaluate(()=>{window.SpeechRecognition=undefined;window.webkitSpeechRecognition=undefined;VOZ.config.soGravar=false});
 await pg.evaluate(()=>{location.hash='#sessao'});await pg.waitForSelector('[data-o]');
 if(!(await pg.$('#why')))await pg.click('summary[data-opc="why"]');
 await pg.waitForSelector('#why');
 ok(/não tem ditado/.test(await pg.innerText('.mic-aviso')),'sem ditado: aviso discreto no campo');
 await pg.evaluate(()=>{window.__fala='Falei sem ditado do navegador'});
 await mic.click();await sleep(700);
 ok(/Gravando/.test(await st()),'sem ditado: o microfone grava o áudio direto');
 await mic.click();
 await pg.waitForFunction(()=>document.getElementById('why').value.length>0,null,{timeout:10000});
 ok(await val()==='Falei sem ditado do navegador','sem ditado: o servidor transcreve e o texto entra no campo');
 await pg.evaluate(()=>{location.hash='#ajustes'});await pg.waitForSelector('#vz-card');await sleep(300);
 ok(/Indisponível/.test(await pg.innerText('#vz-ditado')),'Ajustes mostra o ditado como indisponível');

 // ---------- 10. Celular ----------
 console.log('== celular');
 await pg.setViewportSize({width:390,height:844});
 await pg.evaluate(()=>{location.hash='#sessao'});await pg.waitForSelector('[data-o]');
 if(!(await pg.$('#why')))await pg.click('summary[data-opc="why"]');
 await pg.waitForSelector('#why');
 const larg=await pg.evaluate(()=>document.documentElement.scrollWidth<=window.innerWidth+1);
 ok(larg,'celular: sem rolagem horizontal com o microfone no campo');
 const bx=await pg.locator('[data-mic="why"]').boundingBox();
 ok(bx&&bx.width>=48&&bx.x+bx.width<=390,'celular: botão do microfone inteiro na tela e grande o bastante');
 ok(erros.length===0,'sem erros de página ou console'+(erros.length?': '+erros.slice(0,3).join(' | '):''));
 await ctx.close();

 // ---------- 11. MediaRecorder de verdade (dispositivo falso do Chromium) ----------
 console.log('== MediaRecorder real (dispositivo falso)');
 const br2=await chromium.launch({args:['--use-fake-device-for-media-stream','--use-fake-ui-for-media-stream']});
 const c2=await br2.newContext({viewport:{width:1024,height:768},permissions:['microphone']});
 await c2.addInitScript(()=>{window.SpeechRecognition=undefined;window.webkitSpeechRecognition=undefined});
 const p2=await c2.newPage();
 const er2=[];p2.on('pageerror',e=>er2.push(e.message));
 await p2.route(/fonts\.(googleapis|gstatic)\.com/,r=>r.abort());
 await p2.goto(B);await p2.fill('#gc','1234');await p2.click('#gf button');await p2.waitForSelector('.brief');
 await p2.evaluate(()=>{VOZ.config.sliceMs=300;document.body.insertAdjacentHTML('beforeend','<div id="area-x"><textarea id="x"></textarea><div class="mst" id="mst-x"></div><button type="button" data-mic="x" class="mic">mic</button></div>')});
 await fetch(B+'/__iareset');
 ok(await p2.evaluate(()=>VOZ.suporte().gravacao&&!VOZ.suporte().ditado),'Chromium com dispositivo falso: gravação disponível e ditado ausente');
 await p2.click('[data-mic="x"]');await sleep(1500);
 ok(/Gravando 0:0\d/.test(await p2.innerText('#mst-x')),'gravação real em andamento: '+(await p2.innerText('#mst-x')));
 // salvamento parcial: o registro já existe no banco enquanto grava
 const parc=await p2.evaluate(()=>DB.col('audios').todos().then(l=>l.map(a=>({e:a.estado,n:a.blob&&a.blob.size}))));
 ok(parc.length===1&&parc[0].e==='gravando'&&parc[0].n>0,'enquanto grava, o áudio parcial já está no IndexedDB');
 await p2.reload();await p2.waitForFunction(()=>window.VOZ&&VOZ.estado().lista.length>=0,null,{timeout:10000});
 await p2.waitForFunction(()=>VOZ.estado().lista.some(a=>a.estado==='transcrito'),null,{timeout:15000}).catch(()=>{});
 const rec=await p2.evaluate(()=>VOZ.estado().lista.map(a=>({e:a.estado,t:a.texto,r:a.recuperado})));
 ok(rec.length===1&&rec[0].e==='transcrito'&&rec[0].t==='Transcrição de teste do servidor.','recarregar durante a gravação não perde o áudio: ele é recuperado e transcrito');
 const ia3=await ia();
 ok(ia3.transcricoes.length===1&&ia3.transcricoes[0].bytes>1000,'o servidor recebeu o áudio webm real (' +(ia3.transcricoes[0]&&ia3.transcricoes[0].bytes)+' bytes)');
 await p2.evaluate(()=>{VOZ.config.sliceMs=300;document.body.insertAdjacentHTML('beforeend','<div><textarea id="x"></textarea><div class="mst" id="mst-x"></div><button type="button" data-mic="x" class="mic">mic</button></div>');VOZ.estado().lista.forEach(()=>0)});
 // offline com gravação real
 await fetch(B+'/__iareset');
 await p2.evaluate(()=>{const l=VOZ.estado().lista;return Promise.all(l.map(a=>DB.col('audios').del(a.id)))});
 await c2.setOffline(true);await sleep(300);
 await p2.click('[data-mic="x"]');await sleep(1200);await p2.click('[data-mic="x"]');await sleep(600);
 const off=await p2.evaluate(()=>DB.col('audios').todos().then(l=>l.map(a=>({e:a.estado,n:a.blob.size,m:a.mime}))));
 ok(off.length===1&&off[0].e==='pendente'&&off[0].n>500&&/webm|mp4|ogg/.test(off[0].m),'offline com gravação real: áudio pendente no banco ('+JSON.stringify(off[0])+')');
 ok(await p2.innerText('#mst-x')==='Áudio guardado, transcrição quando a rede voltar','offline com gravação real: mensagem do campo');
 await c2.setOffline(false);
 for(let k=0;k<40&&await p2.evaluate(()=>DB.col('audios').todos().then(l=>l.length))>0;k++)await sleep(300);
 ok(await p2.evaluate(()=>DB.col('audios').todos().then(l=>l.length))===0,'rede de volta: o áudio real foi enviado, transcrito e apagado');
 ok(er2.length===0,'sem erros de página no teste com dispositivo falso'+(er2.length?': '+er2[0]:''));
 await br2.close();await br.close();
 console.log(falhas?'\n'+falhas+' falha(s)':'\nOK');
 process.exit(falhas?1:0);
})().catch(e=>{console.log('FALHA exceção: '+e.stack);process.exit(1)});
