// Questões no estilo Cesgranrio (banco QB): leitura de uma parte, porquês e pegadinha, erro que vira revisão no dia seguinte,
// nenhuma repetição entre dias, offline com o banco local, Histórico e Raio-X. Sem V ou F e sem simulado.
const {chromium}=require('playwright');
const {B,sleep,LOGICA,preparar,iniciar,passarQuestoes,passarCartoes,fimMissao,esperarAuto,tipos,txt:txt0}=require('./lib');
const fake=async()=>(await fetch(B+'/__fake')).json();
let falhas=0;const ok=(c,m)=>{console.log((c?'OK   ':'FALHA ')+m);if(!c)falhas++};
const PEG=['absoluta','vizinho','quem','inverteu','numero','nao_responde','sigla','generaliza','excecao','norma'];
(async()=>{
 const br=await chromium.launch();
 for(const [nome,vp] of [['tablet',{width:1024,height:768}],['celular',{width:390,height:844}]]){
  console.log('== '+nome);await fetch(B+'/__reset');
  const ctx=await br.newContext({viewport:vp});const pg=await ctx.newPage();
  const erros=[];pg.on('pageerror',e=>erros.push(e.message));
  pg.on('console',m=>{if(m.type()==='error'&&!/fonts|ERR_FAILED|ERR_INTERNET/.test(m.text()))erros.push('console: '+m.text())});
  await pg.route(/fonts\.(googleapis|gstatic)\.com/,r=>r.abort());
  await pg.clock.install({time:new Date('2026-12-03T10:00:00')});
  const txt=s=>txt0(pg,s);
  const est=()=>pg.evaluate(()=>DB.get('estado'));
  const banco=()=>pg.evaluate(()=>QB.todas().map(q=>({id:q.id,tid:q.topico_id,janela:q.janela,en:q.enunciado,alt:q.alternativas,c:q.correta,pq:q.porques,tq:q.truque,fonte:q.fonte,vista:q.vista,due:q.due,origem:q.origem,ult:q.ultima})));
  await pg.goto(B);await pg.fill('#gc','1234');await pg.click('#gf button');await pg.waitForSelector('.brief');
  await preparar(pg);
  let t=await txt();
  ok(!/V ou F|Pré-teste|Simulado/i.test(t),'Início sem V ou F nem simulado');
  ok((await pg.$$('.fase')).length===3,'missão de uma parte tem 3 fases: mapa, questões, cartões');
  ok(/Questões da parte/.test(t),'a fase se chama Questões da parte');

  // ---------- dia 1: parte 1 ----------
  await iniciar(pg);
  const tp=await tipos();
  ok(tp.filter(x=>x==='questoes').length>=1,'as questões saem do endpoint novo, em lotes ('+tp.filter(x=>x==='questoes').length+' chamadas)');
  await pg.click('#next');await pg.waitForSelector('.qst');
  t=await txt();
  ok(/Questão 1 de 6/.test(t),'6 questões na parte');
  ok(!(await pg.$('[data-v]'))&&!/Verdadeiro|Falso/.test(t),'nenhum botão de verdadeiro ou falso');
  ok((await pg.$$('[data-o]')).length===5,'cinco alternativas, A a E');
  ok(!/[—–]/.test(await txt('.study-body')),'sem travessão no que é exibido');
  const q1=await pg.evaluate(()=>{const t=document.querySelector('.qst').textContent,q=QB.todas().find(x=>x.enunciado===t);return {c:q.correta,id:q.id}});
  const errada=(q1.c+1)%5;
  await pg.click('[data-o="'+errada+'"]');
  t=await txt();
  ok(/Você errou/.test(t)&&/Pegadinha da banca nesta questão/.test(t)&&/Fonte:/.test(t),'questão errada mostra a pegadinha da banca e a fonte');
  ok((await pg.$$eval('.opt small',e=>e.filter(x=>x.textContent.length>10).length))===5,'o porquê de cada uma das cinco alternativas aparece');
  ok(!!(await pg.$('.opt.right'))&&!!(await pg.$('.opt.wrong')),'marca a certa e a errada');
  ok(!!(await pg.$('summary[data-opc^="clf:"]')),'"Por que errou?" fica recolhido, opcional');
  await pg.screenshot({path:'q-'+nome+'.png',fullPage:true});
  await pg.click('#next');
  // o resto: todas certas. A primeira (errada) já foi respondida.
  const resto=await passarQuestoes(pg,[],undefined,{semMapa:true});
  ok(resto===5,'as outras 5 questões ('+resto+')');
  await passarCartoes(pg);await fimMissao(pg);
  t=await txt();
  ok(/Missão cumprida/i.test(t)&&/Questões certas/.test(t)&&/5\/6/.test(t),'resumo: 5 de 6 questões certas');
  await esperarAuto(pg,60000);
  let b=await banco();
  const meta=18;
  ok(b.length>=12,'o banco da janela cresceu em segundo plano ('+b.length+' questões, meta '+meta+')');
  ok(b.every(q=>q.alt.length===5&&new Set(q.alt).size===5&&q.c>=0&&q.c<5&&q.pq.length===5&&q.pq.every(x=>x&&x.length>5)),'toda questão tem 5 alternativas distintas, uma correta e o porquê de cada');
  ok(b.every(q=>q.fonte&&q.fonte.citacao&&q.fonte.citacao.length>=20),'toda questão traz fonte com citação conferida');
  ok(b.every(q=>PEG.includes(q.tq)),'a pegadinha de cada questão é uma das 10 da lista fechada');
  ok(new Set(b.map(q=>q.c)).size>=4,'a letra da correta varia: '+[0,1,2,3,4].map(i=>b.filter(q=>q.c===i).length).join('/'));
  ok(!b.some(q=>/[—–]|undefined|NaN/.test(q.en+q.alt.join(' ')+q.pq.join(' '))),'nenhuma questão com travessão, undefined ou NaN');
  const jac=await pg.evaluate(()=>{const l=QB.todas(),u=QB.util;let m=0;for(let i=0;i<l.length;i++)for(let j=i+1;j<l.length;j++){const x=u.jaccard(u.palavras(l[i].enunciado),u.palavras(l[j].enunciado));if(x>m)m=x}return m});
  ok(jac<0.6,'nenhum par de enunciados parecido demais no banco (maior semelhança '+jac.toFixed(2)+')');
  const frentes=await pg.evaluate(()=>SRS.todos().map(c=>c.frente));
  ok(!b.some(q=>frentes.includes(q.en)),'nenhuma questão repete a frente de um cartão');
  // a parte é o começo da chave (a missão grava com #v2 e as lacunas com #lac)
  const parte=j=>String(j).split('#')[0];
  const j1=parte(b.find(q=>q.id===q1.id).janela),vistasD1=new Set(b.filter(q=>q.vista>0).map(q=>q.id));
  ok(vistasD1.size===6&&b.filter(q=>q.vista>0).every(q=>parte(q.janela)===j1),'as 6 questões respondidas são da mesma janela de leitura');
  // servidor: eventos e tabela
  await sleep(2500);
  let f=await fake();
  const resp=f.eventos.filter(e=>e.tipo==='questao_respondida');
  ok(resp.length===6&&resp.every(e=>e.payload.enunciado&&e.payload.alternativas.length===5&&e.payload.porques.length===5&&e.payload.missao_id&&typeof e.payload.tempo_ms==='number'),'6 eventos questao_respondida com enunciado, alternativas, porquês, missão e tempo');
  ok(f.eventos.some(e=>e.tipo==='questao_criada'),'lotes questao_criada enviados');
  ok(!f.eventos.some(e=>e.tipo==='vf_resposta'||e.tipo==='sim_resposta'),'nenhum evento antigo de V ou F ou simulado');
  const tq=Object.values(f.t.questoes||{}),rs=Object.values(f.t.respostas||{}).filter(r=>r.tipo==='questao');
  ok(tq.length>=12&&tq.every(r=>r.enunciado&&r.alternativas&&r.fonte),'tabela questoes recebeu o banco ('+tq.length+')');
  ok(rs.length===6&&rs.filter(r=>r.correta===false).length===1,'tabela respostas: 6 respostas do tipo questao, 1 errada');
  const mi=Object.values(f.t.missoes||{})[0];
  ok(mi&&Array.isArray(mi.q)&&mi.q.length>=4&&!mi.vf&&!mi.sim,'missão salva guarda os ids das questões, sem V ou F nem simulado');
  let e1=await est();
  ok(e1.erros.length===1&&e1.erros[0].tipo==='q'&&e1.erros[0].enunciado,'caderno de erros tem a questão errada');
  ok(e1.resp.filter(r=>r.tipo==='q').length===6&&e1.resp.every(r=>r.tq),'respostas registradas com a pegadinha de cada questão');

  // ---------- Raio-X ----------
  await pg.goto(B+'/#raiox');await pg.waitForSelector('#rx-q');
  t=await txt('#rx-q');
  ok(/Acerto por tópico/.test(t)&&/Lógica proposicional/.test(t)&&/Acerto por pegadinha da banca/.test(t),'Raio-X: acerto por tópico e por pegadinha');
  ok((await pg.$$('#rx-tq .row')).length>=3,'Raio-X lista as pegadinhas respondidas');
  await pg.click('[data-rx=erros]');await pg.waitForSelector('.erro');
  ok(/questão/i.test(await txt('.erro'))&&/O que eu pensei/i.test(await txt('.erro')),'Caderno de erros funciona com a questão nova');
  await pg.screenshot({path:'q-raiox-'+nome+'.png',fullPage:true});

  // ---------- Histórico ----------
  await pg.goto(B+'/#historico');await pg.waitForSelector('.hx-item');
  t=await txt();
  ok(/Questões 5\/6/.test(t)&&!/V ou F|Simulado/.test(t),'Histórico do dia mostra Questões 5/6');
  await pg.click('.hx-item');await pg.waitForSelector('.hx-abas');
  ok(!!(await pg.$('[data-hv="q"]'))&&!(await pg.$('[data-hv="vf"]'))&&!(await pg.$('[data-hv="sim"]')),'detalhe da missão tem a aba Questões, sem V ou F nem simulado');
  await pg.click('[data-hv="q"]');await pg.waitForSelector('.hx-resp');
  t=await txt();
  ok((await pg.$$('.hx-resp')).length===6&&/sua resposta/.test(t)&&/correta/.test(t)&&/Pegadinha:/.test(t)&&/Fonte:/.test(t),'Histórico mostra cada questão com marcada, correta, porquê, pegadinha e fonte');
  ok((await pg.$$('.hx-alt small')).length>=30,'o porquê de cada alternativa aparece no Histórico');
  await pg.screenshot({path:'q-hist-'+nome+'.png',fullPage:true});

  // ---------- dia 2: parte 2 e a revisão da questão errada ----------
  await pg.clock.setFixedTime(new Date('2026-12-04T12:00:00'));
  await pg.goto(B+'/#inicio');await pg.reload();await pg.waitForSelector('.brief');
  t=await txt();
  ok(/parte 2 de 2/.test(t),'dia 2: parte 2');
  const antesIds=vistasD1;
  await iniciar(pg);
  // a revisão da questão errada ontem é um bloco próprio, antes da parte nova
  await pg.waitForSelector('.qst');
  t=await txt();
  ok(/Questão 1 de 1/.test(t)&&/revisão/i.test(t)&&/Revisão de questões/.test(await txt('.study-t')),'dia 2: a revisão da questão errada vem primeiro, como bloco próprio: '+(t.match(/Questão \d+ de \d+/)||[''])[0]+' | '+(await txt('.study-t')).replace(/\s+/g,' '));
  const dia2=[];
  const lerQ=()=>pg.evaluate(()=>{const t=document.querySelector('.qst').textContent,q=QB.todas().find(x=>x.enunciado===t);return {id:q.id,c:q.correta,rev:/revisão/.test(document.querySelector('.study-body .eyebrow').textContent),vista:q.vista}});
  dia2.push(await lerQ());
  await pg.click('[data-o="'+dia2[0].c+'"]');await pg.click('#next');
  await pg.waitForSelector('.sheet');
  await pg.click('#next');await pg.waitForSelector('.qst');
  t=await txt();
  ok(/Questão 1 de 6/.test(t),'dia 2: depois, as 6 questões da parte nova: '+(t.match(/Questão \d+ de \d+/)||[''])[0]);
  for(let i=0;i<6;i++){
   await pg.waitForSelector('.qst');
   const info=await lerQ();
   dia2.push(info);
   await pg.click('[data-o="'+info.c+'"]');await pg.click('#next');await sleep(150);
  }
  const rev=dia2.filter(x=>x.rev);
  ok(rev.length===1&&rev[0].id===q1.id,'a questão errada ontem voltou como revisão, marcada na tela');
  ok(dia2.filter(x=>!x.rev).every(x=>!antesIds.has(x.id)),'as 6 questões da parte 2 são novas: nenhuma repete as de ontem');
  ok(dia2.filter(x=>!x.rev).length===6,'6 questões novas');
  const qa=(await banco()).find(q=>q.id===q1.id);
  ok(qa.vista===2&&new Date(qa.due)>new Date('2026-12-05T12:00:00'),'acertando a revisão, o próximo vencimento fica mais longe ('+qa.due.slice(0,10)+')');
  await passarCartoes(pg);await fimMissao(pg);
  await esperarAuto(pg,60000);

  // ---------- dia 3: consolidação, offline com o banco local ----------
  await pg.clock.setFixedTime(new Date('2026-12-05T12:00:00'));
  await pg.goto(B+'/#inicio');await pg.reload();await pg.waitForSelector('.brief');
  b=await banco();
  const naoVistas=b.filter(q=>!q.vista&&parte(q.janela)===j1).length;
  ok(naoVistas>=6,'o banco da parte 1 ainda tem questões que nunca saíram ('+naoVistas+')');
  // prepara a missão de modo que só falte escolher as questões, e fica sem rede
  await pg.evaluate(async()=>{const e=await DB.get('estado');if(e.prox){e.prox.q=null}await DB.set('estado',e)});
  await pg.reload();await pg.waitForSelector('.brief');
  await ctx.setOffline(true);await sleep(300);
  const antesIA=(await tipos()).length;
  await pg.click('#start');await pg.waitForSelector('#next',{timeout:20000});
  ok((await tipos()).length===antesIA,'offline: nenhuma chamada à IA');
  t=await txt();
  ok(/Mapa|Revisão de questões/i.test(await txt('.study-t')),'offline: abre no mapa que já estava preparado (ou na revisão que vem antes dele)');
  const off=[];
  for(let i=0;i<14;i++){
   if(await pg.$('.sheet')&&!(await pg.$('.qst')))await pg.click('#next');
   const tem=await pg.waitForSelector('.qst',{timeout:i?1200:3000}).catch(()=>null);if(!tem)break;
   const info=await pg.evaluate(()=>{const t=document.querySelector('.qst').textContent,q=QB.todas().find(x=>x.enunciado===t);return {id:q.id,c:q.correta,vista:q.vista,rev:/revisão/.test(document.querySelector('.study-body .eyebrow').textContent)}});
   off.push(info);
   const pos=await pg.$eval('.study-body .eyebrow',e=>e.textContent);
   await pg.click('[data-o="'+info.c+'"]');await pg.click('#next');
   await pg.waitForFunction(p=>{const e=document.querySelector('.study-body .eyebrow');return !document.querySelector('.qst')||(e&&e.textContent!==p)},pos);
  }
  console.log('  offline:',JSON.stringify(off.map(x=>[x.id.slice(0,4),x.vista,x.rev])));
  ok(off.length>=6,'offline: questões do banco local ('+off.length+')');
  ok(off.filter(x=>!x.rev).every(x=>x.vista===0),'offline: as questões da parte vêm do banco, ainda não vistas');
  ok(!off.some(x=>dia2.some(d=>d.id===x.id&&!x.rev)),'offline: nada repetido do dia 2 fora das revisões');
  await passarCartoes(pg);await fimMissao(pg);
  const fila=await pg.evaluate(()=>DB.contar());
  ok(fila>=off.length,'offline: respostas ficaram na fila ('+fila+')');
  await ctx.setOffline(false);await sleep(3000);
  ok(await pg.evaluate(()=>DB.contar())===0,'ao voltar a rede a fila esvazia');
  f=await fake();
  ok(f.eventos.filter(e=>e.tipo==='questao_respondida').length===6+7+off.length,'servidor recebeu as '+(6+7+off.length)+' respostas, sem duplicar');

  // ---------- nenhuma repetição entre dias ----------
  b=await banco();
  const norm=s=>s.normalize('NFD').replace(/[̀-ͯ]/g,'').toLowerCase().replace(/[^a-z0-9]+/g,' ').trim();
  ok(new Set(b.map(q=>norm(q.en))).size===b.length,'enunciados únicos em todo o banco ('+b.length+')');
  const vistas=b.filter(q=>q.vista>0);
  ok(vistas.length>=6+6+6&&vistas.filter(q=>q.vista>1).length>=1,'questões vistas: '+vistas.length+', sendo reaproveitadas só as vencidas');
  ok(erros.length===0,'sem erros no navegador '+erros.join(' | '));
  ok(await pg.evaluate(()=>document.documentElement.scrollWidth<=window.innerWidth+1),'sem rolagem horizontal');
  await ctx.close();
 }
 await br.close();console.log(falhas?('FALHAS: '+falhas):'TUDO OK');process.exit(falhas?1:0);
})();
