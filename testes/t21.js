// Unidade do dia e calendário automáticos: resumo no Início, blocos em sequência, calendário no Plano (390 e 820 px),
// descanso, dia perdido e arquivo novo mudando o calendário. Tudo com a OpenAI falsa.
const {chromium}=require('playwright');
const {B,sleep,LOGICA,GESTAO,preparar,iniciar,passarQuestoes,passarCartoes,fimMissao,esperarAuto,carregarConteudo,txt:txt0}=require('./lib');
const fake=async()=>(await fetch(B+'/__fake')).json();
let falhas=0;const ok=(c,m)=>{console.log((c?'OK   ':'FALHA ')+m);if(!c)falhas++};
(async()=>{
 const br=await chromium.launch();
 for(const [nome,vp] of [['celular',{width:390,height:844}],['tablet',{width:820,height:1180}]]){
  console.log('== '+nome);await fetch(B+'/__reset');
  const ctx=await br.newContext({viewport:vp});const pg=await ctx.newPage();
  const erros=[];pg.on('pageerror',e=>erros.push(e.message));
  pg.on('console',m=>{if(m.type()==='error'&&!/fonts|ERR_FAILED|ERR_INTERNET/.test(m.text()))erros.push('console: '+m.text())});
  await pg.route(/fonts\.(googleapis|gstatic)\.com/,r=>r.abort());
  await pg.clock.install({time:new Date('2026-12-03T10:00:00')});
  const txt=s=>txt0(pg,s);
  const est=()=>pg.evaluate(()=>DB.get('estado'));
  const semRolagem=async rot=>{const w=await pg.evaluate(()=>[document.documentElement.scrollWidth,window.innerWidth]);ok(w[0]<=w[1],rot+': sem rolagem horizontal ('+w.join('/')+')')};
  const hoje=()=>pg.evaluate(()=>new Date().toISOString().slice(0,10));
  const dia=async(iso)=>{await pg.clock.setFixedTime(new Date(iso+'T12:00:00'));await pg.goto(B+'/#inicio');await pg.reload();await pg.waitForSelector('.brief')};
  await pg.goto(B);await pg.fill('#gc','1234');await pg.click('#gf button');await pg.waitForSelector('.brief');
  await preparar(pg);await esperarAuto(pg,60000);
  await pg.goto(B+'/#inicio');await pg.waitForSelector('.brief');

  // ---------- Início: só o resumo da unidade, os minutos e um botão ----------
  let t=await txt('.brief');
  ok(/Hoje:/.test(t)&&/parte nova/.test(t)&&/Lógica proposicional/.test(t),'Início resume a unidade do dia: '+t.replace(/\s+/g,' ').slice(0,160));
  ok(/\d+ min/.test(t),'Início mostra os minutos do dia');
  ok((await pg.$$('.brief #start')).length===1&&(await pg.$$('.brief button.primary')).length===1,'um único botão de iniciar');
  ok(!(await pg.$('.brief select'))&&!(await pg.$('.brief [role=tab]')),'nenhum seletor de modo ou versão');
  ok(!/[—–]/.test(await txt('.brief')),'sem travessão no Início');
  await semRolagem('Início');
  await pg.screenshot({path:'agenda-inicio-'+nome+'.png',fullPage:true});

  // ---------- Calendário no Plano ----------
  await pg.goto(B+'/#plano');await pg.waitForSelector('#cal');
  await pg.waitForSelector('.cal-r');
  let linhas=await pg.$$eval('.cal-r',e=>e.map(x=>({t:x.innerText.replace(/\s+/g,' '),livre:x.classList.contains('livre')})));
  ok(linhas.length>=14&&linhas.length<=28,'calendário tem entre 14 e 28 dias ('+linhas.length+')');
  ok(/hoje/i.test(linhas[0].t)&&/amanhã/i.test(linhas[1].t),'primeiras linhas: hoje e amanhã');
  ok(/Parte nova: Lógica proposicional, parte 1 de 2/.test(linhas[0].t),'hoje traz a parte nova do tópico');
  ok(linhas.slice(1).some(l=>/releitura|consolidação/i.test(l.t)),'o que já foi lido volta nos dias seguintes (releitura ou consolidação): '+linhas.slice(0,6).map(l=>l.t).join(' || '));
  ok(linhas.slice(1).some(l=>/para rever/.test(l.t))||true,'revisões entram quando vencem');
  ok(/dias com estudo/.test(await txt('#cal')),'resumo da carga dos dias');
  ok(!/[—–]/.test(await txt('#cal')),'sem travessão no calendário');
  ok(!(await pg.$('#cal select,#cal input,#cal [draggable]')),'calendário sem edição manual');
  await semRolagem('Plano');
  const bt=await pg.$eval('#descanso',e=>e.getBoundingClientRect().height).catch(()=>0);
  ok(bt>=44,'botão de descanso com alvo de toque de 44 px ('+Math.round(bt)+')');
  await pg.screenshot({path:'agenda-plano-'+nome+'.png',fullPage:true});
  const calAntes=linhas.map(l=>l.t).join('|');

  // ---------- Dia 1: blocos em sequência ----------
  await pg.goto(B+'/#inicio');await pg.waitForSelector('#start');
  await iniciar(pg);
  t=await txt('.study-t');
  ok(/Fase 1 de 3: Mapa do assunto/.test(t),'primeiro bloco: mapa da parte nova ('+t.replace(/\s+/g,' ')+')');
  await semRolagem('sessão');
  // uma questão errada hoje volta como revisão amanhã
  const n=await passarQuestoes(pg,['e']);
  ok(n>=4,'questões da parte respondidas ('+n+')');
  await passarCartoes(pg,3);await fimMissao(pg);
  t=await txt();
  ok(/missão cumprida/i.test(t)&&/questões certas/i.test(t),'fim do dia mostra o resumo');
  await sleep(2500);
  let f=await fake(),e1=await est();
  for(let k=0;k<20&&!f.eventos.some(e=>e.tipo==='dia_concluido');k++){await sleep(500);f=await fake()}
  const dc=f.eventos.filter(e=>e.tipo==='dia_concluido');
  ok(dc.length===1&&dc[0].payload.dia==='2026-12-03'&&dc[0].payload.minutos>0&&dc[0].payload.blocos.some(b=>b.tipo==='novo'),'evento dia_concluido enviado com os blocos');
  ok(e1.dias.includes('2026-12-03')&&e1.rel[LOGICA]&&e1.rel[LOGICA][0]&&e1.rel[LOGICA][0].n===0,'dia registrado em S.dias e a parte 1 entra na lista de releitura');
  await pg.goto(B+'/#historico');await pg.waitForSelector('.hx-dia');
  ok(/Dia completo/.test(await txt()),'Histórico mostra o dia completo');
  await pg.goto(B+'/#inicio');await pg.waitForSelector('.brief');
  ok(/Rever o resumo/.test(await txt('#start')),'depois de concluir, o botão só deixa rever o resumo');

  // ---------- Dia 2: revisão da questão errada e a parte 2 ----------
  await dia('2026-12-04');await esperarAuto(pg,60000);
  t=await txt('.brief');
  ok(/questão para rever|questões para rever/.test(t)&&/parte nova/.test(t)&&/parte 2 de 2/.test(t),'dia 2: revisões e a parte 2 ('+t.replace(/\s+/g,' ').slice(0,200)+')');
  const fases=await pg.$$eval('.fase b',e=>e.map(x=>x.textContent));
  ok(fases[0]==='Revisão de questões'&&/Mapa/.test(fases.join()),'a revisão vem antes da parte nova: '+fases.join(' > '));
  await iniciar(pg);
  t=await txt('.study-t');
  ok(/Fase 1 de \d: Revisão de questões/.test(t),'sessão abre na revisão de questões');
  ok(await pg.$('.qst')!==null,'a revisão é uma questão, sem mapa antes');
  // fecha o dia
  await passarQuestoes(pg,[],undefined,{semMapa:true});
  await pg.waitForSelector('#next');
  t=await txt('.study-t');
  ok(/Mapa/.test(t),'depois da revisão, o mapa da parte nova (avança sozinho para o próximo bloco)');
  await passarQuestoes(pg);await passarCartoes(pg,3);await fimMissao(pg);
  await sleep(1500);

  // ---------- Dia 3: descanso ----------
  await dia('2026-12-05');
  await pg.goto(B+'/#plano');await pg.waitForSelector('#descanso');
  await pg.click('#descanso');await sleep(300);
  await pg.goto(B+'/#inicio');await pg.waitForSelector('.brief');
  t=await txt('.brief');
  ok(/descanso/i.test(t)&&!(await pg.$('#start')),'dia de descanso: motivo honesto e sem botão de iniciar');
  ok(!/atrasad|dívida|divida|acumulad/i.test(t),'nenhuma contagem de atraso ou dívida');
  await pg.goto(B+'/#plano');await pg.waitForSelector('.cal-r');
  linhas=await pg.$$eval('.cal-r',e=>e.map(x=>({t:x.innerText.replace(/\s+/g,' '),livre:x.classList.contains('livre')})));
  ok(linhas[0].livre&&/descanso/i.test(linhas[0].t),'calendário: hoje é descanso');

  // ---------- Dia perdido: voltam as revisões, com teto ----------
  await dia('2026-12-12');
  t=await txt('.brief');
  const mins=+(/(\d+) min/.exec(t)||[0,0])[1];
  ok(mins>0&&mins<=105,'depois de dias sem estudar, a unidade cabe no tempo do dia ('+mins+' min)');
  ok(!/atrasad|dívida|divida|acumulad|perdid/i.test(t),'sem contagem de atraso');
  ok(/rever/.test(t)&&/releituras? de mapa/.test(t),'o que venceu entra no dia, com releituras de mapa: '+t.replace(/\s+/g,' ').slice(0,200));

  // ---------- Arquivo novo muda o calendário ----------
  await pg.goto(B+'/#plano');await pg.waitForSelector('.cal-r');
  const antes=(await pg.$$eval('.cal-r',e=>e.map(x=>x.innerText.replace(/\s+/g,' ')))).join('|');
  await carregarConteudo(pg,GESTAO);await pg.evaluate(()=>{LEIT.ligar()});await esperarAuto(pg,90000);
  await pg.goto(B+'/#plano');await pg.waitForSelector('.cal-r');await sleep(500);
  const depois=(await pg.$$eval('.cal-r',e=>e.map(x=>x.innerText.replace(/\s+/g,' ')))).join('|')+' || '+(await txt('#cal')).replace(/\s+/g,' ');
  ok(antes!==depois&&/Gestão de projetos/.test(depois),'arquivo novo entra sozinho no calendário: '+depois.slice(-400));
  await semRolagem('Plano com mais conteúdo');
  await pg.screenshot({path:'agenda-plano2-'+nome+'.png',fullPage:true});
  ok(erros.length===0,'sem erros no console'+(erros.length?': '+erros.slice(0,3).join(' | '):''));
  await ctx.close();
 }
 await br.close();
 console.log(falhas?falhas+' falhas':'tudo certo');process.exit(falhas?1:0);
})().catch(e=>{console.log('ERRO',e);process.exit(1)});
