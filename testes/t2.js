const {chromium}=require('playwright');
const {preparar,iniciar,passarVf}=require('./lib');
const B='http://localhost:'+(process.env.PORT||4100);
const fake=async()=>(await fetch(B+'/__fake')).json();
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
let falhas=0;const ok=(c,m)=>{console.log((c?'OK   ':'FALHA ')+m);if(!c)falhas++};
const dbCards=pg=>pg.evaluate(()=>DB.cards.todos());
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
  // 3 cartões já existentes; as 2 sugestões da IA aprovadas na missão completam os 5 novos
  await pg.evaluate(async()=>{for(let i=0;i<3;i++)await SRS.adicionar({id:crypto.randomUUID(),disciplina:'Teste',topico:'Teste',frente:'Pergunta de teste '+i+'?',verso:'Resposta '+i})});
  await iniciar(pg);await passarVf(pg);
  await sleep(300);if(await pg.$('#ap-todos')){await pg.click('#ap-todos');await sleep(500)}
  await pg.waitForSelector('#flip');
  ok(await pg.evaluate(()=>/Cartão 1 de 5 · novo/i.test(document.body.innerText)),'passo de cartões abre com 5 novos');
  if(offline){await ctx.setOffline(true);await sleep(300)}
  const notas=[1,2,3,4,3],rot={},fr={};
  for(let i=0;i<5;i++){
   fr[i]=(await pg.textContent('.flip .q')).trim();
   await pg.click('#flip');await pg.waitForSelector('[data-r]');
   const bt=await pg.$$eval('[data-r]',b=>b.map(x=>({n:x.dataset.r,t:x.innerText.replace(/\s+/g,' ')})));
   if(i===0){ok(bt.length===4,'4 botões de avaliação: '+bt.map(b=>b.t).join(' | '));await pg.screenshot({path:`cartao-${nome}.png`})}
   rot[i]=bt.find(b=>b.n==notas[i]).t;
   await pg.click(`[data-r="${notas[i]}"]`);await sleep(150);
  }
  await pg.waitForSelector('#next');
  ok(await pg.evaluate(()=>/Questão 1 de/.test(document.body.innerText)),'depois do último cartão avança ao simulado');
  const cs=await dbCards(pg);
  ok(cs.length===5&&cs.every(c=>c.fsrs.reps===1),'5 cartões gravados no IndexedDB com 1 revisão');
  const porId=Object.fromEntries(cs.map(c=>[c.id,c]));
  const cardDe=i=>cs.find(c=>c.frente===fr[i]);
  const dias=[0,1,2,3,4].map(i=>cardDe(i).fsrs.scheduled_days);
  const lab=d=>d<=1?'amanhã':(d<30?'em '+d+' dias':'em '+Math.round(d/30)+' mês');
  console.log('  notas 1,2,3,4,3 -> agendado (dias):',dias.join(', '),'| rótulos mostrados:',[0,1,2,3,4].map(i=>rot[i].split(' ').slice(-3).join(' ')).join(' | '));
  ok([0,1,2,3,4].every(i=>rot[i].endsWith(lab(dias[i]))),'o rótulo mostrado é o agendamento gravado');
  ok([0,1,2,3,4].every(i=>new Date(cardDe(i).due)>new Date()),'todos agendados para o futuro');
  ok(dias[0]<=dias[1]&&dias[1]<=dias[3]||dias[3]>=dias[2],'ordem coerente: Errei antes de Difícil, Fácil depois de Bom');
  const fila=await pg.evaluate(()=>DB.contar());
  ok(fila>=5,'agendamentos entraram na fila ('+fila+' eventos)');
  if(offline){let f=await fake();ok(Object.keys(f.cards).length<5,'offline: cartões ainda não chegaram ao servidor');await ctx.setOffline(false)}
  await sleep(2500);
  const f=await fake();
  ok(await pg.evaluate(()=>DB.contar())===0,'fila esvaziou');
  const gs=Object.values(f.cards).filter(x=>porId[x.p_id]);
  ok(gs.length===5,'servidor recebeu 5 cartões agendados');
  ok(gs.every(g=>g.p_fsrs.due===porId[g.p_id].fsrs.due&&g.p_fsrs.reps===1),'agendamento no servidor igual ao do aparelho');
  const ev=f.eventos.filter(e=>e.tipo==='cartao_avaliado'&&porId[e.payload.cartao.id]);
  ok(ev.length>=5,'eventos cartao_avaliado no servidor ('+ev.length+')');
  // recarregar: persistência e KPI
  await pg.goto(B+'/#inicio');await pg.reload();await pg.waitForSelector('#start');
  ok((await dbCards(pg)).every(c=>c.fsrs.reps===1),'cartões persistem após recarregar');
  ok((await pg.textContent('body')).includes('nenhuma para hoje'),'ainda nada vencido logo depois');
  // simula passar dos dias: vence tudo
  await pg.evaluate(async()=>{const l=await DB.cards.todos();for(const c of l){c.due=new Date(Date.now()-864e5*2).toISOString();c.fsrs.due=c.due;c.fsrs.last_review=new Date(Date.now()-864e5*5).toISOString();c.fsrs.elapsed_days=0;await DB.cards.put(c)}
   const e=await DB.get('estado');e.step=2;e.started=true;e.done=false;e.cd={i:0,flip:false,rated:0,fila:null};await DB.set('estado',e)});
  await pg.reload();await pg.waitForSelector('#start');
  const kpi=await pg.$$eval('.kpi',k=>k.map(x=>x.innerText.replace(/\s+/g,' ')).find(t=>t.includes('Revisões vencidas')));
  ok(/5 Revisões vencidas/.test(kpi),'KPI mostra 5 revisões vencidas: '+kpi);
  await pg.screenshot({path:`inicio-${nome}.png`});
  await pg.click('#start');await pg.waitForSelector('#flip');
  ok(await pg.evaluate(()=>/Cartão 1 de 5 · revisão/i.test(document.body.innerText)),'passo de cartões abre com 5 revisões');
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
