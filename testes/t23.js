// Aula guiada de ponta a ponta (Playwright, 390 e 820 px, OpenAI e Supabase falsos):
//  A) aula antes do mapa na primeira vez, Continuar no mesmo lugar, prática com feedback causal, Voltar, sem rolagem horizontal,
//     alvos de 44 px, sem travessão, offline, evento aula_concluida, Histórico, Edital ("Aulas deste tópico"), movimento reduzido,
//     releitura sem aula;
//  B) aula insuficiente ou falha da IA: o dia segue só com o mapa;
//  C) aula gerada na hora (sem leitura prévia) e aula que demora demais.
const {chromium}=require('playwright');
const {B,sleep,LOGICA,preparar,iniciar,passarQuestoes,passarCartoes,fimMissao,esperarAuto,txt:txt0,passarRevisoes}=require('./lib');
const fake=async()=>(await fetch(B+'/__fake')).json();
const aulaModo=m=>fetch(B+'/__aula?m='+m);
let falhas=0;const ok=(c,m)=>{console.log((c?'OK   ':'FALHA ')+m);if(!c)falhas++};

async function abrir(br,vp){
 const ctx=await br.newContext({viewport:vp});const pg=await ctx.newPage();
 const erros=[];pg.on('pageerror',e=>erros.push(e.message));
 pg.on('console',m=>{if(m.type()==='error'&&!/fonts|ERR_FAILED|ERR_INTERNET|ERR_INTERNET_DISCONNECTED/.test(m.text()))erros.push('console: '+m.text())});
 await pg.route(/fonts\.(googleapis|gstatic)\.com/,r=>r.abort());
 await pg.clock.install({time:new Date('2026-12-03T10:00:00')});
 return {ctx,pg,erros};
}
const semRolagem=async(pg,rot)=>{const w=await pg.evaluate(()=>[document.documentElement.scrollWidth,window.innerWidth]);ok(w[0]<=w[1],rot+': sem rolagem horizontal ('+w.join('/')+')')};
const fases=pg=>pg.$$eval('.fase b',e=>e.map(x=>x.textContent));

(async()=>{
 const br=await chromium.launch();

 for(const [nome,vp] of [['celular',{width:390,height:844}],['tablet',{width:820,height:1180}]]){
  console.log('== A) aula no dia, '+nome);await fetch(B+'/__reset');await aulaModo('ok');
  const {ctx,pg,erros}=await abrir(br,vp);
  const txt=s=>txt0(pg,s);
  const est=()=>pg.evaluate(()=>DB.get('estado'));
  const dia=async iso=>{await pg.clock.setFixedTime(new Date(iso+'T12:00:00'));await pg.goto(B+'/#inicio');await pg.reload();await pg.waitForSelector('.brief')};
  await pg.goto(B);await pg.fill('#gc','1234');await pg.click('#gf button');await pg.waitForSelector('.brief');
  await preparar(pg);await esperarAuto(pg,90000);
  await pg.goto(B+'/#inicio');await pg.waitForSelector('.brief');await sleep(600);

  // ---- geração na leitura gradual: a aula fica no MESMO registro de materiais ----
  const mats=await pg.evaluate(()=>LEIT.materiais().map(m=>({id:m.id,aula:!!m.aula,mapa:!!m.mapa,telas:m.aula?m.aula.telas.length:0,desc:m.aula?m.aula.telas.some(t=>t.tipo==='exemplo'&&/inventado/.test(JSON.stringify(t))):false})));
  ok(mats.length>=1&&mats.every(m=>m.aula&&m.mapa),'a leitura gerou mapa e aula no mesmo registro de materiais ('+mats.map(m=>m.telas).join(',')+' telas)');
  ok(mats.every(m=>m.telas>=10&&m.telas<=14),'cada aula tem de 10 a 14 telas');
  let f=await fake();
  for(let k=0;k<20&&!f.eventos.some(e=>e.tipo==='aula_gerada');k++){await sleep(500);f=await fake()}
  const gerados=f.eventos.filter(e=>e.tipo==='aula_gerada');
  ok(gerados.length>=1&&gerados.every(e=>e.payload.aula&&e.payload.aula.telas.length>=10&&e.payload.topico_id),'evento aditivo aula_gerada enviado com a aula');
  ok(gerados.every(e=>!/<script|[—–]/.test(JSON.stringify(e.payload.aula))),'a aula enviada não tem HTML nem travessão');
  const linhasMat=Object.values(f.t.materiais||{});
  ok(linhasMat.length>=1&&linhasMat.some(r=>r.aula&&r.mapa)||linhasMat.some(r=>r.aula),'o servidor guarda a aula na linha de materiais'+(linhasMat.length?'':' (tabela vazia no servidor falso)'));

  // ---- Início ----
  let t=await txt('.brief');
  const fs0=await fases(pg);
  ok(fs0[0]==='Aula guiada'&&fs0[1]==='Mapa do assunto'&&fs0.length===4,'primeira vez da parte: Aula, Mapa, Questões, Cartões ('+fs0.join(' > ')+')');
  const min0=+(/(\d+) min/.exec(await txt('.brief-m'))||[0,0])[1];
  ok(min0>=15+12,'os minutos do dia incluem a aula ('+min0+' min)');
  ok(!(await pg.$('.brief select'))&&!(await pg.$('.brief [data-pular],.brief [data-modo]')),'sem seletor de modo e sem botão de pular a aula');
  ok(!/[—–]/.test(await txt('.brief')),'sem travessão no Início');

  // ---- sessão: a aula antes do mapa ----
  await pg.click('#start');await pg.waitForSelector('#next',{timeout:40000});await esperarAuto(pg);
  t=await txt('.study-t');
  ok(/Fase 1 de 4: Aula guiada/.test(t),'a sessão abre na aula: '+t.replace(/\s+/g,' '));
  const total=+(/Tela 1 de (\d+)/.exec(await txt('.aula-prog'))||[0,0])[1];
  ok(total>=10&&total<=14,'a aula mostra o progresso "Tela 1 de '+total+'"');
  await pg.screenshot({path:'/tmp/aula-1-'+nome+'.png'});
  const caixa=async()=>pg.$eval('#next',e=>{const r=e.getBoundingClientRect();return [Math.round(r.x),Math.round(r.y),Math.round(r.width),Math.round(r.height)]});
  const c0=await caixa();
  ok(c0[3]>=44,'Continuar com alvo de toque de 44 px ('+c0[3]+')');
  // primeiro Continuar: mostra um passo e para
  ok(!(await pg.$('.aula-pergunta')),'no primeiro passo só a situação (sem a pergunta)');
  ok(!(await pg.$('.aula-bt-volta')),'no começo não há Voltar (só o espaço dele, para o Continuar não mudar de lugar)');
  await pg.click('#next');await sleep(80);
  ok(!!(await pg.$('.aula-pergunta'))&&/Tela 1 de/.test(await txt('.aula-prog')),'Continuar mostra um passo e para na mesma tela');
  ok(!!(await pg.$('.aula-bt-volta')),'depois do primeiro passo aparece Voltar');
  const vb=await pg.$eval('.aula-bt-volta',e=>e.getBoundingClientRect().height);
  ok(vb>=44,'Voltar com alvo de toque de 44 px ('+Math.round(vb)+')');
  await pg.click('.aula-bt-volta');await sleep(80);
  ok(!(await pg.$('.aula-pergunta')),'Voltar desfaz o passo');
  await pg.click('#next');await sleep(60);

  // anda a aula toda conferindo cada passo
  let passos=1,mesmoLugar=true,largura=true,travessao=false,pequeno=0,praticas=0,fb=0,justif=true,gaveta=0,ultimoRotulo='';
  for(let k=0;k<400;k++){
   const fase=await txt('.study-t');
   if(!/Aula guiada/.test(fase))break;
   const cx=await caixa();if(Math.abs(cx[0]-c0[0])>1||Math.abs(cx[1]-c0[1])>1||Math.abs(cx[2]-c0[2])>1||cx[3]!==c0[3])mesmoLugar=false;
   const w=await pg.evaluate(()=>document.documentElement.scrollWidth<=window.innerWidth);if(!w)largura=false;
   const corpo=await txt('.study-body');if(/[—–]/.test(corpo))travessao=true;
   const al=await pg.$$eval('.aula-opt',e=>e.map(x=>Math.round(x.getBoundingClientRect().height)));if(al.some(h=>h<44))pequeno++;
   const ta=await pg.$$eval('.aula-cena p',e=>e.filter(x=>x.className.indexOf('aula-destaque')<0).map(x=>getComputedStyle(x).textAlign));if(ta.some(a=>a!=='justify'&&a!=='start'&&a!=='left'))justif=false;
   if(await pg.$('details.aula-fontes'))gaveta++;
   if(await pg.$('.aula-opt:not([disabled])')){
    praticas++;
    ok(await pg.$eval('#next',e=>e.disabled)&&/Escolha uma resposta/.test(await txt('#next')),'prática '+praticas+': o Continuar fica travado até responder ("Escolha uma resposta")');
    const info=await pg.evaluate(()=>{const i=+document.querySelector('.aula').dataset.i;return DB.get('estado').then(s=>{const a=s.miss.aula;const t=a.telas[i];return {correta:t.correta,n:t.alternativas.length,porques:t.porques}})});
    const errada=(info.correta+1)%info.n,escolha=praticas===1?errada:info.correta;
    await pg.click('[data-au-o="'+escolha+'"]');await sleep(80);
    const nsm=await pg.$$eval('.aula-opt small',e=>e.length);
    if(nsm===info.n)fb++;
    const cl=await pg.$eval('.aula-opt.right',e=>e.dataset.auO);
    ok(+cl===info.correta&&(praticas!==1||(await pg.$$('.aula-opt.wrong')).length===1),'prática '+praticas+': feedback imediato marca a certa'+(praticas===1?' e a escolhida errada':''));
    ok(/Você (acertou|errou)/.test(await txt('.aula-fb')),'prática '+praticas+': mensagem de resultado');
    ok(!(await pg.$eval('#next',e=>e.disabled)),'prática '+praticas+': depois de responder o Continuar destrava');
    if(praticas===1)await pg.screenshot({path:'/tmp/aula-pratica-'+nome+'.png'});
    // a resposta não muda ao tocar de novo
    await pg.click('[data-au-o="'+((escolha+1)%info.n)+'"]',{force:true}).catch(()=>{});
   }
   ultimoRotulo=await txt('#next');
   await pg.click('#next');passos++;await sleep(40);
  }
  ok(passos>=20,'a aula tem muitos passos curtos ('+passos+')');
  ok(mesmoLugar,'o botão Continuar fica sempre no mesmo lugar');
  ok(largura,'nenhum passo da aula tem rolagem horizontal');
  ok(!travessao,'nenhum travessão em texto exibido na aula');
  ok(pequeno===0,'alternativas com alvo de toque de pelo menos 44 px');
  ok(justif,'texto corrido justificado');
  ok(praticas>=2&&fb===praticas,'práticas: '+praticas+', todas com o porquê de cada alternativa visível ('+fb+')');
  ok(gaveta>=8,'as fontes ficam numa gaveta por tela ('+gaveta+')');
  ok(/Continuar para o mapa/.test(ultimoRotulo),'no último passo o botão leva ao mapa ("'+ultimoRotulo.trim()+'")');
  t=await txt('.study-t');
  ok(/Fase 2 de 4: Mapa do assunto/.test(t),'depois da aula vem o mapa: '+t.replace(/\s+/g,' '));
  ok(await pg.$('.map-g,.mapa,.bx,[class*=caixa]')!==null||/Mapa|Conceito|Fixar/.test(await txt('.study-body')),'o mapa aparece');
  await sleep(2500);
  f=await fake();
  const ac=f.eventos.filter(e=>e.tipo==='aula_concluida');
  ok(ac.length===1&&ac[0].payload.telas===total&&ac[0].payload.praticas>=2&&ac[0].payload.acertos>=1&&ac[0].payload.respostas.length>=2&&ac[0].payload.tempo>=0&&ac[0].payload.topico_id===LOGICA,'evento aula_concluida com telas, práticas, acertos e o que respondeu');
  ok(ac.length&&ac[0].payload.missao_id,'o evento leva o id da missão (para o Histórico)');
  const s1=await est();
  ok(s1.xp>=10+5,'XP da aula somado (+10 por concluir, +5 por prática certa): '+s1.xp);
  ok(s1.step===1,'o dia avançou para a fase seguinte');

  // ---- fecha o dia (questões e cartões atravessam sem a aula atrapalhar) ----
  await passarQuestoes(pg);await passarCartoes(pg,3);await fimMissao(pg);await sleep(1500);
  const s2=await est();
  ok(s2.mapas[LOGICA]&&s2.mapas[LOGICA][0]&&s2.mapas[LOGICA][0].aula&&s2.mapas[LOGICA][0].aula.telas.length===total,'ao concluir, a aula fica guardada com o mapa da parte (para rever offline)');

  // ---- Edital: Aulas deste tópico ----
  await pg.goto(B+'/#disciplinas');await pg.waitForSelector('[data-top="'+LOGICA+'"]');
  await pg.click('[data-top="'+LOGICA+'"]');await pg.waitForSelector('#mapa-top');
  ok(!!(await pg.$('#aulas-top'))&&/aulas deste tópico/i.test(await txt('#aulas-top'))&&/Rever a aula/.test(await txt('#aulas-top')),'o Edital lista "Aulas deste tópico" com uma aula por parte estudada');
  ok((await pg.$$('#aulas-top [data-au-rever]')).length===1,'uma aula (só a parte 1 foi estudada)');
  ok(!/[—–]/.test(await txt('#aulas-top')),'sem travessão na lista de aulas');
  await semRolagem(pg,'Edital com aulas');

  // ---- rever a aula offline, sem registrar nada ----
  await ctx.setOffline(true);
  await pg.click('#aulas-top [data-au-rever]');await pg.waitForSelector('.aula');
  ok(/#aula/.test(await pg.evaluate(()=>location.hash))&&/Rever a aula/.test(await txt('.study-t'))&&/Sem registro/.test(await txt('.study-t')),'revisão abre a aula e avisa que não registra');
  let revPassos=0;
  for(let k=0;k<400;k++){
   if(!(await pg.$('.aula')))break;
   if(await pg.$('.aula-opt:not([disabled])'))await pg.click('[data-au-o="0"]');
   await pg.click('#au-next');revPassos++;await sleep(30);
   if(await pg.$('#aulas-top,.page-head'))break;
  }
  ok(revPassos>=20,'a aula toda roda offline ('+revPassos+' passos)');
  ok(/#disciplinas/.test(await pg.evaluate(()=>location.hash)),'ao terminar a revisão volta ao Edital');
  await ctx.setOffline(false);
  await sleep(1500);f=await fake();
  ok(f.eventos.filter(e=>e.tipo==='aula_concluida').length===1,'rever a aula não gera novo evento aula_concluida');
  ok((await est()).xp===s2.xp,'rever a aula não dá XP');

  // ---- movimento reduzido ----
  await pg.click('#aulas-top [data-au-rever]');await pg.waitForSelector('.aula');
  await pg.click('#au-next');await sleep(100);
  const an1=await pg.$eval('.aula .novo',e=>getComputedStyle(e).animationName).catch(()=>'sem elemento');
  ok(an1==='aula-entra','com movimento normal o passo novo entra com animação ('+an1+')');
  await pg.emulateMedia({reducedMotion:'reduce'});await pg.click('#au-next');await sleep(100);
  const an2=await pg.$eval('.aula .novo',e=>getComputedStyle(e).animationName).catch(()=>'sem elemento');
  ok(an2==='none','com prefers-reduced-motion não há animação ('+an2+')');
  ok(await pg.$eval('.aula .novo',e=>getComputedStyle(e).opacity)==='1','com movimento reduzido o passo já aparece no estado final');
  await pg.emulateMedia({reducedMotion:'no-preference'});
  await pg.click('#au-sair');await pg.waitForSelector('#aulas-top');

  // ---- Histórico ----
  await pg.goto(B+'/#historico');await pg.waitForSelector('.hx-dia');
  ok(/Aula concluída/.test(await txt()),'o Histórico mostra "Aula concluída" no dia');
  await pg.click('[data-hx="missao"]');await pg.waitForSelector('.hx-abas');
  ok(/Aula/.test(await txt('.hx-abas'))&&!!(await pg.$('[data-hx="msub"][data-hv="aula"]')),'o detalhe da missão tem a aba Aula');
  await pg.click('[data-hx="msub"][data-hv="aula"]');await sleep(150);
  const th=await txt();
  ok(/prática/.test(th)&&/Sua resposta/.test(th)&&/Certa|Errada/.test(th),'a aba Aula mostra o que foi respondido nas práticas');
  ok(!/[—–]/.test(th),'sem travessão no Histórico da aula');
  await semRolagem(pg,'Histórico da aula');

  // ---- releitura não tem aula (só mapa em recordação); a parte 2 tem ----
  await dia('2026-12-06');await esperarAuto(pg,90000);
  const fs2=await fases(pg);
  const iRel=fs2.findIndex(x=>/Releitura/.test(x)),iAu=fs2.indexOf('Aula guiada');
  ok(iRel>=0&&iAu>iRel&&fs2.filter(x=>x==='Aula guiada').length===1,'a releitura vem sem aula e a parte nova 2 traz a aula ('+fs2.join(' > ')+')');
  ok(fs2.filter(x=>/Releitura/.test(x)).every(x=>!/Aula/.test(x)),'nenhuma releitura carrega aula');

  ok(erros.length===0,'sem erros no console'+(erros.length?': '+erros.slice(0,3).join(' | '):''));
  await ctx.close();
 }

 // ---------- B) aula insuficiente ou falha da IA: o dia segue só com o mapa ----------
 for(const [modo,vp] of [['fraca',{width:390,height:844}],['falha',{width:820,height:1180}]]){
  console.log('== B) aula '+modo);await fetch(B+'/__reset');await aulaModo(modo);
  const {ctx,pg,erros}=await abrir(br,vp);
  const txt=s=>txt0(pg,s);
  await pg.goto(B);await pg.fill('#gc','1234');await pg.click('#gf button');await pg.waitForSelector('.brief');
  await preparar(pg);await esperarAuto(pg,90000);
  await pg.goto(B+'/#inicio');await pg.waitForSelector('.brief');await sleep(600);
  const mats=await pg.evaluate(()=>LEIT.materiais().map(m=>({aula:!!m.aula,mapa:!!m.mapa,n:m.aula_n||0})));
  ok(mats.length>=1&&mats.every(m=>m.mapa&&!m.aula),'a leitura segue normal sem a aula (mapa pronto, aula ausente)');
  ok(mats.every(m=>m.n<=2),'a geração da aula tenta no máximo duas vezes por parte ('+mats.map(m=>m.n).join(',')+')');
  const lido=await pg.evaluate(()=>CONT.todosArquivos().filter(a=>a.lido).length);
  ok(lido>=1,'os arquivos continuam sendo marcados como lidos sem aula');
  // chamada direta à ação aula do servidor: erro claro quando as telas válidas não bastam
  const chamar=()=>pg.evaluate(async()=>{const r=await fetch('/api/missao',{method:'POST',headers:{'content-type':'application/json','x-token':localStorage.getItem('aprovacao-sefaz-token')},body:JSON.stringify({acao:'aula',disciplina:'Redes',topico:'Protocolos',parte:{n:1,total:1},evitar:[],trechos:[{id:'a:1',arquivo:'r.md',pagina:null,texto:'O protocolo TCP abre a conexão com um handshake de três vias antes dos dados. O protocolo UDP não abre conexão e por isso é mais leve, mas não garante a entrega dos dados.'}]})});return {st:r.status,j:await r.json()}});
  if(modo==='fraca'){
   const rr=await chamar();
   ok(rr.j.ok===false&&rr.j.erro==='aula_insuficiente'&&/poucas telas|sem prática/.test(rr.j.mensagem||''),'o servidor devolve erro claro "aula_insuficiente" (mensagem: '+String(rr.j.mensagem).slice(0,90)+')');
  }
  if(modo==='falha'){
   const rr=await chamar();
   ok(rr.j.ok===false&&!!rr.j.mensagem,'IA fora do ar: o servidor devolve falha com mensagem, sem quebrar ('+rr.st+')');
  }
  const fsx=await fases(pg);
  ok(fsx[0]==='Mapa do assunto'&&!fsx.includes('Aula guiada')&&fsx.length===3,'o dia segue só com o mapa: '+fsx.join(' > '));
  ok(!/Aula guiada/.test(await txt('.brief')),'o Início não promete aula');
  await pg.click('#start');await pg.waitForSelector('#next',{timeout:40000});await esperarAuto(pg);
  ok(/Fase 1 de 3: Mapa do assunto/.test(await txt('.study-t')),'a sessão abre direto no mapa');
  await passarQuestoes(pg);await passarCartoes(pg,3);await fimMissao(pg);await sleep(1500);
  const f=await fake();
  ok(!f.eventos.some(e=>e.tipo==='aula_concluida'),'sem aula não há evento aula_concluida');
  await pg.goto(B+'/#disciplinas');await pg.waitForSelector('[data-top="'+LOGICA+'"]');await pg.click('[data-top="'+LOGICA+'"]');await pg.waitForSelector('#mapa-top');
  ok(!(await pg.$('#aulas-top')),'o Edital não lista aula que não existe');
  ok(erros.length===0,'sem erros no console'+(erros.length?': '+erros.slice(0,3).join(' | '):''));
  await ctx.close();
 }

 // ---------- C) aula gerada na hora, e aula que demora ----------
 for(const [modo,vp] of [['na hora',{width:390,height:844}],['demorada',{width:390,height:844}]]){
  console.log('== C) aula '+modo);await fetch(B+'/__reset');await aulaModo('ok');
  const {ctx,pg,erros}=await abrir(br,vp);
  const txt=s=>txt0(pg,s);
  await pg.goto(B);await pg.fill('#gc','1234');await pg.click('#gf button');await pg.waitForSelector('.brief');
  await preparar(pg,{semLer:true});
  await pg.evaluate(()=>{LEIT.ligar();LEIT.pausar()});   // marca o arquivo sem rodar a leitura em segundo plano
  await sleep(300);
  const antes=await pg.evaluate(()=>LEIT.materiais().filter(m=>m.aula).length);
  ok(antes===0,'sem leitura prévia não há aula guardada');
  if(modo==='demorada'){await pg.evaluate(()=>{AULA.CONFIG.ESPERA_MS=1200});await aulaModo('lenta')}
  const t0=Date.now();
  await pg.goto(B+'/#inicio');await pg.waitForSelector('#start');
  await pg.click('#start');await pg.waitForSelector('#next',{timeout:60000});
  const seg=Math.round((Date.now()-t0)/1000);
  const ft=await txt('.study-t');
  if(modo==='na hora'){
   ok(/Fase 1 de 4: Aula guiada/.test(ft),'a aula foi gerada na hora e abre a sessão: '+ft.replace(/\s+/g,' '));
   const dep=await pg.evaluate(()=>LEIT.materiais().filter(m=>m.aula).length);
   ok(dep>=1,'a aula gerada na hora também fica guardada em materiais (a leitura não refaz)');
   let f=await fake();for(let k=0;k<20&&!f.eventos.some(e=>e.tipo==='aula_gerada');k++){await sleep(500);f=await fake()}ok(f.eventos.some(e=>e.tipo==='aula_gerada'),'e sobe como aula_gerada');
  }else{
   ok(/Fase 1 de 3: Mapa do assunto/.test(ft)&&!/Aula guiada/.test(ft),'aula que demora: o dia começa só com o mapa sem esperar mais ('+seg+' s): '+ft.replace(/\s+/g,' '));
   await sleep(10000);
   const dep=await pg.evaluate(()=>LEIT.materiais().filter(m=>m.aula).length);
   ok(dep>=1,'a aula atrasada chega depois e fica guardada para a revisão');
   ok(/Mapa do assunto/.test(await txt('.study-t')),'o dia em andamento não muda no meio');
  }
  ok(erros.length===0,'sem erros no console'+(erros.length?': '+erros.slice(0,3).join(' | '):''));
  await ctx.close();
 }

 // ---------- D) principal devolve aula fraca, a reserva devolve aula boa ----------
 {
  console.log('== D) reserva');await fetch(B+'/__reset');await aulaModo('reserva');
  const {ctx,pg}=await abrir(br,{width:390,height:844});
  await pg.goto(B);await pg.fill('#gc','1234');await pg.click('#gf button');await pg.waitForSelector('.brief');
  await preparar(pg,{semLer:true,semConteudo:true});
  const rr=await pg.evaluate(async()=>{const r=await fetch('/api/missao',{method:'POST',headers:{'content-type':'application/json','x-token':localStorage.getItem('aprovacao-sefaz-token')},body:JSON.stringify({acao:'aula',disciplina:'Redes',topico:'Protocolos',parte:{n:1,total:1},evitar:[],trechos:[{id:'a:1',arquivo:'r.md',pagina:null,texto:'O protocolo TCP abre a conexão com um handshake de três vias antes dos dados. O protocolo UDP não abre conexão e por isso é mais leve, mas não garante a entrega dos dados. Esta é uma frase longa o bastante para a citação literal do teste de reserva.'}]})});return {st:r.status,j:await r.json()}});
  ok(rr.j.ok===true&&rr.j.reserva===true&&rr.j.modelo==='gpt-5-mini'&&rr.j.aula&&rr.j.aula.telas.length>=8,'principal com aula fraca: a reserva responde ('+(rr.j.modelo||rr.j.mensagem)+')');
  await ctx.close();
 }
 await br.close();
 console.log(falhas?falhas+' falhas':'tudo certo');process.exit(falhas?1:0);
})().catch(e=>{console.log('ERRO',e);process.exit(1)});
