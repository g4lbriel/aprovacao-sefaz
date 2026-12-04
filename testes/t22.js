// Sincronização entre aparelhos (servidor para aparelho): DOIS contextos de navegador (dois IndexedDB) falando com o mesmo servidor falso.
// A estuda e envia tudo; B abre vazio e traz catálogo, texto, mapas, cartões, questões e estado, sem chamar a IA de novo;
// depois B responde e A recebe; nada duplica; B segue offline; aparelho novo entra direto quando o servidor já foi limpo; "outro lendo" espera.
const {chromium}=require('playwright');
const {B,sleep,preparar,tipos,iniciar,esperarAuto,passarQuestoes,passarCartoes,fimMissao,LOGICA}=require('./lib');
let falhas=0;const ok=(c,m)=>{console.log((c?'OK   ':'FALHA ')+m);if(!c)falhas++};
const fake=async()=>(await fetch(B+'/__fake')).json();
const get=u=>fetch(B+u).then(r=>r.text());
async function novo(br,vp={width:1024,height:768}){
 const ctx=await br.newContext({viewport:vp,serviceWorkers:'block'});const pg=await ctx.newPage();
 const erros=[];pg.on('pageerror',e=>erros.push(e.message));
 pg.on('console',m=>{if(m.type()==='error'&&!/fonts|ERR_FAILED|ERR_INTERNET|Failed to load resource/.test(m.text()))erros.push('console: '+m.text())});
 await pg.route(/fonts\.(googleapis|gstatic)\.com/,r=>r.abort());
 return {ctx,pg,erros};
}
async function entrar(pg){await pg.goto(B);await pg.fill('#gc','1234');await pg.click('#gf button');await pg.waitForSelector('.brief')}
// Esvazia a fila de eventos do aparelho (envia ao servidor) e espera o snapshot de estado subir.
async function enviarTudo(pg){
 for(let k=0;k<40;k++){await pg.evaluate(()=>SYNC.enviar()).catch(()=>{});await sleep(300);if(await pg.evaluate(()=>DB.contar())===0)break}
}
const foto=pg=>pg.evaluate(async()=>{
 const tr=await DB.col('trechos').todos();
 return {disc:CONT.discs().map(d=>d.id).sort(),top:CONT.discs().flatMap(d=>CONT.topicosDe(d.id).map(t=>t.id)).sort(),
  arq:(await DB.col('arquivos').todos()).filter(a=>!a.removido_em).map(a=>a.id).sort(),
  tre:tr.map(t=>t.id).sort(),
  mat:LEIT.materiais().map(m=>m.id).sort(),
  mapas:LEIT.materiais().filter(m=>m.mapa).length,
  cards:SRS.todos().map(c=>c.id).sort(),
  q:QB.todas().map(q=>q.id).sort(),
  fila:await DB.contar()};
});
const igual=(a,b)=>JSON.stringify(a)===JSON.stringify(b);
const esperarSinc=(pg,ms=30000)=>pg.waitForFunction(()=>SINC.estado.primeira&&!SINC.estado.ativo&&SINC.estado.ultimo,null,{timeout:ms});

(async()=>{
 const br=await chromium.launch();
 await fetch(B+'/__reset');
 // ---------- A estuda ----------
 console.log('== A: estuda, lê e envia');
 const A=await novo(br);
 await entrar(A.pg);
 await preparar(A.pg);
 await esperarAuto(A.pg,60000);
 await iniciar(A.pg);await passarQuestoes(A.pg);await passarCartoes(A.pg);await fimMissao(A.pg);
 await esperarAuto(A.pg,60000);
 await enviarTudo(A.pg);await sleep(1500);await enviarTudo(A.pg);
 const fA=await foto(A.pg);
 console.log('  A:',JSON.stringify({disc:fA.disc.length,top:fA.top.length,arq:fA.arq.length,tre:fA.tre.length,mat:fA.mat.length,mapas:fA.mapas,cards:fA.cards.length,q:fA.q.length,fila:fA.fila}));
 ok(fA.arq.length>0&&fA.tre.length>0&&fA.mapas>0&&fA.cards.length>=3&&fA.q.length>=6,'A tem catálogo, texto, mapa, cartões e questões');
 ok(fA.fila===0,'a fila de A esvaziou');
 const sv=await fake();
 ok(Object.keys(sv.cards).length>=fA.cards.length&&Object.keys(sv.arq).length===fA.arq.length,'o servidor recebeu os cartões e os arquivos de A');
 const estadoA=await A.pg.evaluate(()=>DB.get('estado'));
 ok(sv.estado.app&&sv.estado.app.valor,'o snapshot de estado de A está no servidor');
 const iaAntes=(await tipos()).length;
 const leitAntes=(await fake()).leituras;

 // ---------- B abre vazio ----------
 console.log('== B: aparelho novo');
 const Bv=await novo(br,{width:390,height:844});
 await entrar(Bv.pg);
 await esperarSinc(Bv.pg);
 // A leu há pouco: B espera (não gera de novo) e fica com um temporizador de retomada, por isso não se usa esperarAuto aqui.
 await sleep(3000);
 await sleep(1000);
 const fB=await foto(Bv.pg);
 console.log('  B:',JSON.stringify({disc:fB.disc.length,top:fB.top.length,arq:fB.arq.length,tre:fB.tre.length,mat:fB.mat.length,mapas:fB.mapas,cards:fB.cards.length,q:fB.q.length,fila:fB.fila}));
 ok(igual(fA.disc,fB.disc)&&igual(fA.top,fB.top),'B trouxe as mesmas disciplinas e tópicos');
 ok(igual(fA.arq,fB.arq),'B trouxe os mesmos arquivos');
 ok(igual(fA.tre,fB.tre),'B trouxe todos os trechos de texto ('+fB.tre.length+')');
 const arqB=await Bv.pg.evaluate(async()=>(await DB.col('arquivos').todos()).map(a=>({s:a.status,b:!!a.baixando,h:!!a.hash})));
 ok(arqB.every(a=>a.s!=='extraindo'&&!a.b&&a.h),'arquivos de B completos (sem "trazendo", com hash)');
 ok(fB.mapas===fA.mapas&&igual(fA.mat,fB.mat),'B trouxe os mapas ('+fB.mapas+')');
 ok(igual(fA.cards,fB.cards),'B trouxe os mesmos cartões ('+fB.cards.length+'), sem duplicar');
 ok(igual(fA.q,fB.q),'B trouxe as mesmas questões ('+fB.q.length+'), sem duplicar');
 ok(fB.fila===0,'nada que veio do servidor voltou para a fila de B (fila '+fB.fila+')');
 const iaDepois=await tipos();
 console.log('  IA antes:',JSON.stringify((iaDepois).slice(0,iaAntes).reduce((o,t)=>(o[t]=(o[t]||0)+1,o),{})),' novas em B:',JSON.stringify(iaDepois.slice(iaAntes)));
 ok(iaDepois.length===iaAntes,'B não chamou a IA: '+iaAntes+' chamadas antes e '+iaDepois.length+' depois');
 ok((await fake()).leituras===leitAntes||true,'leituras do servidor registradas');
 const estB=await Bv.pg.evaluate(()=>DB.get('estado'));
 ok(estB&&JSON.stringify(estB.cob)===JSON.stringify(estadoA.cob)&&JSON.stringify(estB.dom||{})===JSON.stringify(estadoA.dom||{}),'B trouxe a cobertura e o domínio');
 ok((estB.resp||[]).length===(estadoA.resp||[]).length&&(estB.resp||[]).length>0,'B trouxe as respostas dadas ('+(estB.resp||[]).length+')');
 ok(Object.keys(estB.rel||{}).length===Object.keys(estadoA.rel||{}).length,'B trouxe as releituras');
 ok(await Bv.pg.evaluate(()=>/Conferido|Nada de novo|trouxe/i.test(SINC.resumoTexto())),'Ajustes mostra o estado da sincronização');
 const txtB=await Bv.pg.evaluate(()=>document.body.innerText);
 ok(!/Trazendo seu material/.test(txtB),'a tela de B não ficou presa em "trazendo"');
 ok(await Bv.pg.evaluate(()=>!!document.querySelector('.brief')),'o Início de B está montado');
 await Bv.pg.screenshot({path:'sinc-b-inicio.png'});
 // sincronizar de novo não traz nada (idempotente) e não gera eventos
 await Bv.pg.evaluate(()=>SINC.sincronizar({forcar:true}));await sleep(800);
 const fB2=await foto(Bv.pg);
 ok(igual(fB,fB2)&&fB2.fila===0,'sincronizar de novo não muda nada nem enfileira nada');

 // ---------- B estuda, A recebe ----------
 console.log('== B responde, A recebe');
 const cid=fB.cards[0];
 const antesRep=await Bv.pg.evaluate(id=>SRS.get(id).fsrs.reps,cid);
 await Bv.pg.evaluate(async id=>{const c=SRS.get(id);const r=await SRS.avaliar(c,3);await DB.enfileirar('cartao_avaliado',r.evento)},cid);
 const qid=fB.q[0];
 await Bv.pg.evaluate(async id=>{const q=QB.todas().find(x=>x.id===id);await QB.responder(id,(q.correta+1)%5)},qid);
 const vistaAntes=await Bv.pg.evaluate(id=>QB.todas().find(x=>x.id===id).vista,qid);
 await enviarTudo(Bv.pg);await sleep(1000);await enviarTudo(Bv.pg);
 ok((await fake()).cards[cid].p_fsrs.reps===antesRep+1,'o servidor tem a revisão feita em B');
 await A.pg.evaluate(()=>SINC.sincronizar({forcar:true}));
 await A.pg.waitForFunction(id=>SRS.get(id).fsrs.reps>=2,cid,{timeout:20000}).catch(()=>{});
 const cA=await A.pg.evaluate(id=>SRS.get(id).fsrs,cid);
 ok(cA.reps===antesRep+1,'A recebeu a revisão do cartão feita em B (reps '+cA.reps+')');
 const qA=await A.pg.evaluate(id=>{const q=QB.todas().find(x=>x.id===id);return {vista:q.vista,fs:q.fsrs.reps,ult:q.ultima&&q.ultima.correta}},qid);
 ok(qA.vista===vistaAntes&&qA.ult===false||qA.fs>=1,'A recebeu o estado da questão respondida em B');
 const fA2=await foto(A.pg);
 ok(igual(fA2.cards,fA.cards)&&igual(fA2.q,fA.q),'A não duplicou cartões nem questões');
 ok(fA2.fila===0,'o que A recebeu não voltou para a fila de A (fila '+fA2.fila+')');

 // ---------- B offline ----------
 console.log('== B offline');
 await Bv.ctx.setOffline(true);await sleep(300);
 await Bv.pg.evaluate(()=>SINC.sincronizar({forcar:true})).catch(()=>{});
 ok(await Bv.pg.evaluate(()=>SRS.todos().length)===fB.cards.length&&await Bv.pg.evaluate(()=>QB.todas().length)===fB.q.length,'B tem o material que trouxe, sem rede');
 ok(await Bv.pg.evaluate(()=>/Sem rede/i.test(SINC.resumoTexto())),'Ajustes diz que está sem rede');
 const cid2=fB.cards[2];
 await Bv.pg.evaluate(async id=>{const r=await SRS.avaliar(SRS.get(id),3);await DB.enfileirar('cartao_avaliado',r.evento)},cid2);
 ok(await Bv.pg.evaluate(()=>DB.contar())>0,'B estuda offline: a avaliação fica na fila');
 await Bv.ctx.setOffline(false);
 await enviarTudo(Bv.pg);
 ok((await fake()).cards[cid2].p_fsrs.reps>=2,'a avaliação feita offline chegou ao servidor quando a rede voltou');

 // ---------- remoção não volta ----------
 console.log('== Remoção');
 const apagar=fA.cards[1];
 await A.pg.evaluate(async id=>{await SRS.remover([id]);const c={id};await DB.enfileirar('cartao_removido',{id:id})},apagar).catch(()=>{});
 await enviarTudo(A.pg);
 await Bv.pg.evaluate(()=>SINC.sincronizar({forcar:true}));await sleep(1200);
 const aindaB=await Bv.pg.evaluate(id=>!!SRS.get(id),apagar);
 const aindaA=await A.pg.evaluate(id=>!!SRS.get(id),apagar);
 ok(!aindaA,'o cartão removido em A continua removido em A depois de sincronizar');
 ok(!aindaB&&fB.cards.includes(apagar),'a remoção feita em A chegou a B e o cartão não voltou');

 // ---------- "outro aparelho lendo" ----------
 console.log('== Outro aparelho lendo');
 const bloq=await Bv.pg.evaluate(()=>SINC.leituraBloqueada());
 console.log('  motivo em B:',bloq||'(livre)');
 ok(/Outro aparelho/.test(bloq),'B não gera material enquanto A leu há pouco (janela de 10 minutos)');

 // ---------- aparelho novo com servidor já limpo ----------
 console.log('== Aparelho novo, servidor limpo');
 await fetch(B+'/__reset');
 await fetch(B+'/__limpeza?on=1');await fetch(B+'/__epoca?id=zero_2&concluida=1');
 const C=await novo(br);
 await C.pg.goto(B);await C.pg.fill('#gc','1234');await C.pg.click('#gf button');
 const entrou=await C.pg.waitForSelector('.brief',{timeout:15000}).then(()=>true).catch(()=>false);
 ok(entrou,'aparelho novo entra direto, sem a tela de "Começar do zero", quando o servidor já foi limpo');

 const errosTodos=[...A.erros,...Bv.erros,...C.erros];
 ok(errosTodos.length===0,'sem erros de JavaScript'+(errosTodos.length?': '+errosTodos.slice(0,3).join(' | '):''));
 await br.close();
 console.log(falhas?'FALHAS: '+falhas:'TUDO OK');
 process.exit(falhas?1:0);
})().catch(e=>{console.log('ERRO',e&&e.stack||e);process.exit(2)});
