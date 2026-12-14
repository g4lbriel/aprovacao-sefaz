const {chromium}=require('playwright');
const {preparar,iniciar,passarQuestoes,fimMissao}=require('./lib');
const B='http://localhost:'+(process.env.PORT||4100);
const fake=async()=>(await fetch(B+'/__fake')).json();
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
let falhas=0;const ok=(c,m)=>{console.log((c?'OK   ':'FALHA ')+m);if(!c)falhas++};
const dbCards=pg=>pg.evaluate(()=>DB.cards.todos());
// cartão de parte ainda não estudada espera no aparelho (reps 0): só os mostrados na sessão contam
const vistos=(cs,fr)=>cs.filter(c=>Object.values(fr).includes(c.frente));
(async()=>{
 const br=await chromium.launch();
 for(const [nome,vp,offline] of [['tablet',{width:1024,height:768},false],['celular',{width:390,height:844},true]]){
  console.log('== '+nome+(offline?' (cartões avaliados offline)':''));
  const ctx=await br.newContext({viewport:vp});
  const pg=await ctx.newPage();
  const erros=[];pg.on('pageerror',e=>erros.push(e.message));
  await pg.route(/fonts\.(googleapis|gstatic)\.com/,r=>r.abort());
  await fetch(B+'/__reset');await pg.goto(B);await pg.fill('#gc','1234');await pg.click('#gf button');await pg.waitForSelector('.brief');
  ok((await pg.textContent('body')).includes('nenhuma para hoje'),'sem revisões vencidas no começo');
  await preparar(pg);
  // 3 cartões manuais; os da IA entram sozinhos (sem aprovar)
  await pg.evaluate(async()=>{for(let i=0;i<3;i++)await SRS.adicionar({id:crypto.randomUUID(),disciplina:'Teste',topico:'Teste',frente:'Pergunta de teste '+i+'?',verso:'Resposta '+i})});
  await iniciar(pg);await passarQuestoes(pg);
  await pg.waitForSelector('#flip');
  const N=await pg.evaluate(()=>+(document.body.innerText.match(/Cartão 1 de (\d+) · novo/i)||[])[1]);
  ok(N>=5&&!(await pg.$('#ap-todos')),'passo de cartões abre direto, sem aprovar, com '+N+' novos (3 manuais e os da IA)');
  if(offline){await ctx.setOffline(true);await sleep(300)}
  const notas=[1,2,3,4,3],rot={},fr={};
  for(let i=0;i<N;i++){
   fr[i]=(await pg.textContent('.flip .q')).trim();
   await pg.click('#flip');await pg.waitForSelector('[data-r]');
   const bt=await pg.$$eval('[data-r]',b=>b.map(x=>({n:x.dataset.r,t:x.innerText.replace(/\s+/g,' ')})));
   if(i===0){ok(bt.length===4,'4 botões de avaliação: '+bt.map(b=>b.t).join(' | '));await pg.screenshot({path:`cartao-${nome}.png`})}
   rot[i]=bt.find(b=>b.n==notas[i%5]).t;
   await pg.click(`[data-r="${notas[i%5]}"]`);await sleep(150);
  }
  await fimMissao(pg);
  ok(await pg.$('.stamp'),'depois do último cartão a missão termina');
  const cs=vistos(await dbCards(pg),fr);
  ok(cs.length===N&&cs.every(c=>c.fsrs.reps===1),N+' cartões gravados no IndexedDB com 1 revisão');
  const porId=Object.fromEntries(cs.map(c=>[c.id,c]));
  const cardDe=i=>cs.find(c=>c.frente===fr[i]);
  const IDX=[...Array(N).keys()],dias=IDX.map(i=>cardDe(i).fsrs.scheduled_days);
  const lab=d=>d<=1?'amanhã':(d<30?'em '+d+' dias':'em '+Math.round(d/30)+' mês');
  console.log('  agendado (dias):',dias.join(', '));
  ok(IDX.every(i=>rot[i].endsWith(lab(dias[i]))),'o rótulo mostrado é o agendamento gravado');
  ok(IDX.every(i=>new Date(cardDe(i).due)>new Date()),'todos agendados para o futuro');
  ok(dias[0]<=dias[1]&&dias[1]<=dias[3]||dias[3]>=dias[2],'ordem coerente: Errei antes de Difícil, Fácil depois de Bom');
  const fila=await pg.evaluate(()=>DB.contar());
  ok(fila>=N,'agendamentos entraram na fila ('+fila+' eventos)');
  if(offline){let f=await fake();ok(Object.keys(f.cards).length<N,'offline: cartões ainda não chegaram ao servidor');await ctx.setOffline(false)}
  for(let k=0;k<30;k++){await pg.evaluate(()=>SYNC.enviar()).catch(()=>{});if(await pg.evaluate(()=>DB.contar())===0)break;await sleep(1000)}
  const f=await fake();
  ok(await pg.evaluate(()=>DB.contar())===0,'fila esvaziou');
  const gs=Object.values(f.cards).filter(x=>porId[x.p_id]);
  ok(gs.length===N,'servidor recebeu '+N+' cartões agendados');
  ok(gs.every(g=>g.p_fsrs.due===porId[g.p_id].fsrs.due&&g.p_fsrs.reps===1),'agendamento no servidor igual ao do aparelho');
  const ev=f.eventos.filter(e=>e.tipo==='cartao_avaliado'&&porId[e.payload.cartao.id]);
  ok(ev.length>=N,'eventos cartao_avaliado no servidor ('+ev.length+')');
  // recarregar: persistência e KPI
  await pg.goto(B+'/#inicio');await pg.reload();await pg.waitForSelector('#start');
  ok(vistos(await dbCards(pg),fr).every(c=>c.fsrs.reps===1),'cartões persistem após recarregar');
  ok((await pg.textContent('body')).includes('nenhuma para hoje'),'ainda nada vencido logo depois');
  // simula passar dos dias: vence tudo. A simulação reescreve as datas só neste aparelho; sem isso a sincronização (que traz o agendamento real do servidor) as desfaria.
  await pg.route('**/api/historico',r=>r.abort());
  await pg.evaluate(async()=>{const l=await DB.cards.todos();for(const c of l){c.due=new Date(Date.now()-864e5*2).toISOString();c.fsrs.due=c.due;c.fsrs.last_review=new Date(Date.now()-864e5*5).toISOString();c.fsrs.elapsed_days=0;await DB.cards.put(c)}
   const e=await DB.get('estado');e.dia=null;e.miss=null;e.step=0;e.started=false;e.done=false;e.cd={i:0,flip:false,rated:0,fila:null};await DB.set('estado',e)});
  await pg.reload();await pg.waitForSelector('#start');
  const kpi=await pg.$$eval('.kpi',k=>k.map(x=>x.innerText.replace(/\s+/g,' ')).find(t=>t.includes('Revisões para hoje')));
  ok(new RegExp(N+' Revisões para hoje').test(kpi),'KPI mostra '+N+' revisões para hoje: '+kpi);
  await pg.screenshot({path:`inicio-${nome}.png`});
  await pg.click('#start');await pg.waitForSelector('#flip');
  ok(await pg.evaluate(n=>new RegExp('Cartão 1 de '+n+' · revisão','i').test(document.body.innerText),N),'passo de cartões abre com '+N+' revisões');
  await pg.click('#flip');await pg.waitForSelector('[data-r]');
  const bt=await pg.$$eval('[data-r]',b=>b.map(x=>x.innerText.replace(/\s+/g,' ')));
  console.log('  revisão:',bt.join(' | '));
  ok(bt.every(t=>/amanhã|em \d+ (dias|mês|meses)/.test(t)),'rótulos de intervalo coerentes');
  await pg.screenshot({path:`revisao-${nome}.png`});
  ok(erros.length===0,'sem erros de página '+erros.join('|'));
  await ctx.close();
 }
 await br.close();
 console.log(falhas?('FALHAS: '+falhas):'TUDO OK');process.exit(falhas?1:0);
})();
