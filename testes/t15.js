// Questões de cálculo no banco de questões (calculo.js + questoes.js + app.js + historico.js), de ponta a ponta com a IA falsa.
// Cobre: mistura com as questões da IA, resolução "Conferido por código", sem repetição entre dias, Raio-X, Histórico, registro no servidor,
// missão sem rede e tópico sem família intacto.
const {chromium}=require('playwright');
const {B,sleep,preparar,passarRevisoes,iniciar,passarQuestoes,passarCartoes,fimMissao,txt,LOGICA}=require('./lib');
const PORTUGUES='9d5f019f-703b-4b5d-a758-250a8cda859d';
let falhas=0;const ok=(c,m)=>{console.log((c?'OK   ':'FALHA ')+m);if(!c)falhas++};
const PROIB=/[—–−]/;
const estado=pg=>pg.evaluate(()=>DB.get('estado'));
const novoDia=async pg=>{
 await sleep(1300);
 await pg.evaluate(async()=>{const e=await DB.get('estado');e.diaMissao='2000-01-01';e.miss=null;e.prox=null;e.started=false;e.done=false;await DB.set('estado',e)});
 await pg.goto(B+'/#inicio');await pg.reload();await pg.waitForSelector('.brief');
};
const itensDe=(pg,ids)=>pg.evaluate(l=>{const t=QB.todas(),o={};t.forEach(q=>{o[q.id]=q});return l.map(id=>o[id])},ids);
// Joga a missão inteira respondendo pela correta, errando de propósito as questões indicadas (índices). Devolve a missão, as questões e o que a tela mostrou.
async function jogar(pg,{errar=[]}={}){
 await iniciar(pg);await sleep(900);
 const m=(await estado(pg)).miss;
 const itens=await itensDe(pg,m.q);
 const fb=[],larg=[];
 const resp=[];errar.forEach(i=>{resp[i]='e'});
 await passarRevisoes(pg);   // as revisões vencidas vêm antes da parte nova
 await passarQuestoes(pg,resp,async()=>{
  fb.push(await pg.evaluate(()=>{const t=(document.querySelector('.qst')||{}).textContent,q=QB.todas().find(x=>x.enunciado===t);return {o:q?q.origem:null,t:document.querySelector('.study-body').innerText}}));
  larg.push(await pg.evaluate(()=>document.documentElement.scrollWidth<=window.innerWidth+1));
 });
 await passarCartoes(pg);await fimMissao(pg);
 return {m,itens,fb,larg};
}
const reqs=[];
const calcDe=l=>(l||[]).filter(x=>x&&x.origem==='calculo');

(async()=>{
 const br=await chromium.launch();
 console.log('== tópico com famílias de cálculo (Lógica proposicional), com IA');
 const ctx=await br.newContext({viewport:{width:1024,height:768}});
 const pg=await ctx.newPage();
 const erros=[];pg.on('pageerror',e=>erros.push(e.message));
 pg.on('request',r=>{if(/\/api\/questoes/.test(r.url())&&r.method()==='POST'){try{reqs.push(r.postDataJSON())}catch(e){}}});
 await pg.route(/fonts\.(googleapis|gstatic)\.com/,r=>r.abort());
 await fetch(B+'/__reset');await fetch(B+'/__calc?on=1');
 await pg.goto(B);await pg.fill('#gc','1234');await pg.click('#gf button');await pg.waitForSelector('.brief');
 ok(await pg.evaluate(()=>!!window.CALC&&CALC.temFamilia('c469ce1c-f529-4732-b26e-3d2e3901c9b3','Lógica proposicional')),'o navegador carregou o módulo de cálculo');
 await preparar(pg);

 // dia 1: celular, com um erro de propósito na primeira questão
 await pg.setViewportSize({width:390,height:844});
 const todas=[];
 let J=await jogar(pg,{errar:[0]});
 let m=J.m,it=J.itens;
 ok(it.length===6&&it.every(Boolean),'a missão tem 6 questões do banco');
 ok(calcDe(it).length===3,'tópico de cálculo puro: 3 das 6 são de cálculo (obtido '+calcDe(it).length+')');
 ok(it.filter(q=>q.origem!=='calculo').length===3&&it.filter(q=>q.origem!=='calculo').every(q=>q.fonte&&q.fonte.arquivo),'as outras 3 são da IA, com arquivo e citação');
 ok(calcDe(it).every(q=>q.fonte&&q.fonte.tipo==='calculo'&&!q.fonte.arquivo&&q.familia&&Number.isFinite(q.semente)&&q.assinatura&&q.resolucao&&q.resolucao.length&&q.verificacao&&q.alternativas.length===5),'item de cálculo traz fonte do tipo cálculo, família, semente, assinatura, resolução e 5 alternativas');
 ok(calcDe(it).some(q=>q.truque===null||typeof q.truque==='string'),'o item de cálculo guarda o campo de pegadinha (pode ser vazio)');
 ok(m.modelo_q,'a missão registra o modelo das questões');
 const fbCalc=J.fb.filter(x=>x.o==='calculo'),fbIa=J.fb.filter(x=>x.o&&x.o!=='calculo');
 ok(fbCalc.length>=3&&fbCalc.every(x=>/Conferido por código/i.test(x.t)&&/Resolução/i.test(x.t)),'questão de cálculo: a resposta mostra a resolução e "Conferido por código"');
 ok(fbCalc.every(x=>!/Fonte:/.test(x.t)),'questão de cálculo: sem linha de fonte de arquivo (nada de aspas vazias)');
 ok(fbCalc.every(x=>/Correta\./.test(x.t)&&/Errada\./.test(x.t)),'questão de cálculo: o porquê de cada alternativa');
 ok(fbIa.length>=3&&fbIa.every(x=>!/Conferido por código/.test(x.t)&&/Fonte:/.test(x.t)),'questão da IA: continua com a fonte do arquivo e sem a marca de cálculo');
 ok(J.fb.every(x=>!PROIB.test(x.t)),'nenhum travessão nas telas de resposta');
 ok(J.larg.every(Boolean),'celular: sem rolagem horizontal nas respostas');
 await sleep(1500);   // o estado é gravado com atraso (debounce)
 const e1=await estado(pg);
 const rCalc=e1.resp.filter(x=>x.o==='calculo');
 ok(rCalc.length===3&&rCalc.every(x=>x.f&&typeof x.ok==='boolean'),'as 3 respostas de cálculo ficam em S.resp com a família');
 ok(rCalc.filter(x=>!x.ok).length===(it[0].origem==='calculo'?1:0),'o erro proposital entra como erro de cálculo (só se a primeira questão era de cálculo)');
 ok(e1.erros.every(e=>!/undefined|null/.test(e.fonte||'')&&!PROIB.test(JSON.stringify(e))),'o caderno de erros aceita fonte de cálculo, sem texto quebrado');
 const vistasC=await pg.evaluate(()=>QB.todas().filter(q=>q.origem==='calculo'&&q.vista>0).length);
 ok(vistasC===3,'as 3 questões de cálculo respondidas ficam marcadas como vistas no banco');
 ok(e1.cob[LOGICA]&&e1.cob[LOGICA].j>=1,'a parte do texto foi dada como lida (missão completa)');
 todas.push(it);

 // Raio-X
 await pg.setViewportSize({width:1024,height:768});
 await pg.goto(B+'/#raiox');await pg.waitForSelector('.kpis');
 const rx=await txt(pg);
 ok(/Questões de cálculo/.test(rx)&&/Acerto em cálculo/.test(rx),'Raio-X: card de questões de cálculo com o acerto');
 ok(/3 respostas/.test(rx),'Raio-X: conta as 3 respostas de cálculo');
 ok(!PROIB.test(rx),'Raio-X sem travessão');

 // Histórico
 await pg.goto(B+'/#historico');await pg.waitForSelector('.hx-item');
 await pg.click('.hx-item[data-hx="missao"]');await pg.waitForSelector('[data-hx="msub"]');
 await pg.click('[data-hv="q"]');await pg.waitForSelector('.hx-resp');
 const hx=await txt(pg);
 ok(/Cálculo conferido por código/i.test(hx),'Histórico: o detalhe da missão marca os itens de cálculo');if(!/Cálculo conferido por código/i.test(hx)||/undefined|\bnull\b|NaN/.test(hx))console.log('DEBUG hx:',hx.slice(0,1500));
 ok((await pg.$$('.hx-resp')).length>=6&&!/undefined|\bnull\b|NaN/.test(hx),'Histórico: questões listadas sem texto quebrado');
 ok(/questão de cálculo gerada por código/i.test(hx),'Histórico: a fonte "gerada por código" aparece nas questões de cálculo');

 // Registro no servidor
 await pg.evaluate(()=>SYNC.enviar());
 for(let i=0;i<20&&(await pg.evaluate(()=>DB.contar()))>0;i++)await sleep(500);
 const F=await (await fetch(B+'/__fake')).json();
 const evs=F.eventos.filter(e=>e.tipo==='questao_respondida'&&e.payload&&e.payload.origem==='calculo');
 ok(evs.length===3&&evs.every(e=>e.payload.fonte&&e.payload.fonte.tipo==='calculo'&&e.payload.familia&&e.payload.resolucao),'servidor recebeu 3 eventos de resposta de cálculo com origem, família e resolução');
 const linhas=Object.values(F.t.respostas||{}).filter(r=>r.dados&&r.dados.origem==='calculo');
 ok(linhas.length===3,'a tabela de respostas recebeu as 3 linhas de cálculo ('+linhas.length+')');
 const qc=Object.values(F.t.questoes||{}).filter(q=>q.origem==='calculo');
 ok(qc.length>=3,'a tabela de questões recebeu as questões de cálculo ('+qc.length+')');

 // dias seguintes: sem repetição, e a IA não recebe as assinaturas de cálculo
 console.log('== dias seguintes: sem repetição');
 for(let d=2;d<=3;d++){
  await novoDia(pg);
  J=await jogar(pg,{});m=J.m;it=J.itens;todas.push(it);
  ok(it.length===6&&calcDe(it).length===3,'dia '+d+': 6 questões, 3 de cálculo (obtido '+it.length+' e '+calcDe(it).length+')');
 }
 ok(reqs.length>=1&&reqs.every(r=>Array.isArray(r.evitar)&&r.evitar.every(s=>!/^calc:/.test(s))),'a IA recebe só o texto do que já foi visto, sem as assinaturas de cálculo ('+reqs.length+' chamadas)');
 const asin=[].concat(...todas.map(x=>calcDe(x).map(q=>q.assinatura)));
 ok(asin.length===9&&new Set(asin).size===9,'3 dias: 9 itens de cálculo, todos com assinatura diferente');
 const enun=[].concat(...todas.map(x=>x.map(q=>q.enunciado)));
 ok(new Set(enun).size===enun.length,'3 dias: nenhuma questão da missão repetida (cálculo e IA)');
 const fams=new Set([].concat(...todas.map(x=>calcDe(x).map(q=>q.familia))));
 ok(fams.size>=3,'as famílias variam entre os dias ('+fams.size+' diferentes)');

 // sem rede
 console.log('== sem IA (sem rede): a missão sai do banco e do cálculo');
 const ids0=[].concat(...todas.map(x=>x.map(q=>q.id)));
 await novoDia(pg);
 await ctx.setOffline(true);await sleep(300);
 await pg.goto(B+'/#inicio');await pg.reload();await pg.waitForSelector('.brief');
 await pg.click('#start');await pg.waitForSelector('#next',{timeout:25000});await sleep(900);await passarRevisoes(pg);
 let eo=await estado(pg);m=eo.miss;
 ok(m&&m.local===true&&m.mapa&&m.mapa.local===true,'a missão abriu sem rede, com a folha de fórmulas no lugar do mapa');
 const itO=await itensDe(pg,m.q);
 ok(itO.length>=4&&itO.every(Boolean),'sem rede: a missão tem '+itO.length+' questões do banco local');
 ok(itO.every(q=>!ids0.includes(q.id)),'sem rede: nenhuma questão já vista nos outros dias');
 const mapaTxt=await txt(pg,'.study-body');
 ok(/Folha de fórmulas/.test(mapaTxt)&&/Folha montada por código, sem IA/.test(mapaTxt)&&!/Mapa gerado por IA/.test(mapaTxt),'a folha de fórmulas diz que foi montada por código, sem IA');
 const cobIni=eo.cob[LOGICA],nResp0=eo.resp.length;
 await passarQuestoes(pg);await passarCartoes(pg);await fimMissao(pg);
 await sleep(900);
 eo=await estado(pg);
 ok(eo.miss.concluida===true&&eo.done===true,'a missão sem rede foi concluída');
 ok(JSON.stringify(eo.cob[LOGICA])===JSON.stringify(cobIni),'a parte do texto continua pendente: a cobertura não avançou');
 ok(!(eo.mapas[LOGICA]&&eo.mapas[LOGICA][m.j]&&eo.mapas[LOGICA][m.j].mapa&&eo.mapas[LOGICA][m.j].mapa.local),'a folha de fórmulas não é guardada como mapa do tópico');
 ok(eo.resp.length>=nResp0+itO.length,'as respostas sem rede também entram no registro');
 await ctx.setOffline(false);
 ok(erros.length===0,'sem erros no navegador '+erros.join(' | '));
 await ctx.close();

 console.log('== tópico sem família (Língua Portuguesa): nada muda');
 const c2=await br.newContext({viewport:{width:1024,height:768}});
 const p2=await c2.newPage();const er2=[];p2.on('pageerror',e=>er2.push(e.message));
 await p2.route(/fonts\.(googleapis|gstatic)\.com/,r=>r.abort());
 await fetch(B+'/__reset');await fetch(B+'/__calc?on=1');
 await p2.goto(B);await p2.fill('#gc','1234');await p2.click('#gf button');await p2.waitForSelector('.brief');
 await preparar(p2,{topico:PORTUGUES});
 ok(await p2.evaluate(()=>!CALC.temFamilia('9d5f019f-703b-4b5d-a758-250a8cda859d','Língua Portuguesa')),'Língua Portuguesa não tem família de cálculo');
 await iniciar(p2);await sleep(900);
 const m2=(await estado(p2)).miss,it2=await itensDe(p2,m2.q);
 ok(m2&&it2.length===6&&it2.every(q=>q&&q.origem!=='calculo'&&q.fonte&&q.fonte.arquivo)&&!m2.local,'a missão é toda da IA, como antes');
 await p2.click('#next');await p2.waitForSelector('.qst');await p2.click('[data-o="0"]');await p2.waitForSelector('.fb');
 ok(!/Conferido por código|Resolução/.test(await txt(p2,'.fb')),'sem marca de cálculo nas respostas');
 ok(er2.length===0,'sem erros no navegador '+er2.join(' | '));
 await c2.close();

 await fetch(B+'/__calc?on=0');
 await br.close();console.log(falhas?('FALHAS: '+falhas):'TUDO OK');process.exit(falhas?1:0);
})().catch(e=>{console.log('FALHA exceção: '+e.stack);process.exit(1)});
