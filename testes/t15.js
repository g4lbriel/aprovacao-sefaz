// Questões de cálculo na missão (calculo.js + app.js + historico.js), de ponta a ponta com a IA falsa.
// Cobre: mistura com as questões da IA, resolução "Conferido por código", sem repetição entre dias, Raio-X, Histórico, registro no servidor,
// missão sem rede só de cálculo e tópico sem família intacto.
const {chromium}=require('playwright');
const {B,sleep,preparar,iniciar,passarVf,passarCartoes,passarSim,txt,LOGICA}=require('./lib');
const PORTUGUES='9d5f019f-703b-4b5d-a758-250a8cda859d';
let falhas=0;const ok=(c,m)=>{console.log((c?'OK   ':'FALHA ')+m);if(!c)falhas++};
const PROIB=/[—–−]/;
const estado=pg=>pg.evaluate(()=>DB.get('estado'));
const novoDia=async pg=>{
 await sleep(1300);
 await pg.evaluate(async()=>{const e=await DB.get('estado');e.diaMissao='2000-01-01';e.miss=null;e.prox=null;e.started=false;e.done=false;await DB.set('estado',e)});
 await pg.goto(B+'/#inicio');await pg.reload();await pg.waitForSelector('.brief');
};
// Joga a missão inteira respondendo pelo gabarito, errando de propósito os itens indicados. Devolve a missão e o que a tela mostrou.
async function jogar(pg,{errarVf=-1,errarSim=-1,largura=null}={}){
 await iniciar(pg).catch(async e=>{console.log('DEBUG msg:',await pg.evaluate(()=>[(document.getElementById('m-msg')||{}).textContent,(document.getElementById('auto-st')||{}).textContent,location.hash,(document.getElementById('start')||{}).textContent].join(' | ')),'| ia',JSON.stringify((await (await fetch(B+'/__ia')).json()).tipos.slice(-6)),'| reqs',JSON.stringify(reqs.slice(-2).map(r=>[r.acao,(r.evitar||[]).length])));throw e});await sleep(900);
 const m=(await estado(pg)).miss;
 const fb={vf:[],sim:[]},larg=[];
 const resp=m.vf.map((q,i)=>i===errarVf?(q.gabarito?'0':'1'):(q.gabarito?'1':'0'));
 await passarVf(pg,resp,async i=>{
  fb.vf[i]=await pg.evaluate(()=>document.querySelector('.fb')?document.querySelector('.fb').innerText:'');
  larg.push(await pg.evaluate(()=>document.documentElement.scrollWidth<=window.innerWidth+1));
 });
 await passarCartoes(pg);
 const rs=m.sim.map((q,i)=>i===errarSim?(q.correta+1)%5:q.correta);
 await passarSim(pg,rs,async i=>{
  fb.sim[i]=await txt(pg,'.study-body');
  larg.push(await pg.evaluate(()=>document.documentElement.scrollWidth<=window.innerWidth+1));
 });
 return {m,fb,larg,resp,rs};
}
const reqs=[];
const calcDe=l=>(l||[]).filter(x=>x.origem==='calculo');

(async()=>{
 const br=await chromium.launch();
 console.log('== tópico com famílias de cálculo (Lógica proposicional), com IA');
 const ctx=await br.newContext({viewport:{width:1024,height:768}});
 const pg=await ctx.newPage();
 const erros=[];pg.on('pageerror',e=>erros.push(e.message));
 pg.on('request',r=>{if(/\/api\/missao/.test(r.url())&&r.method()==='POST'){try{reqs.push(r.postDataJSON())}catch(e){}}});
 await pg.route(/fonts\.(googleapis|gstatic)\.com/,r=>r.abort());
 await fetch(B+'/__reset');await fetch(B+'/__calc?on=1');
 await pg.goto(B);await pg.fill('#gc','1234');await pg.click('#gf button');await pg.waitForSelector('.brief');
 ok(await pg.evaluate(()=>!!window.CALC&&CALC.temFamilia('c469ce1c-f529-4732-b26e-3d2e3901c9b3','Lógica proposicional')),'o navegador carregou o módulo de cálculo');
 await preparar(pg);

 // dia 1: celular, com um erro em V ou F e um no simulado
 await pg.setViewportSize({width:390,height:844});
 const todas=[];
 let J=await jogar(pg,{errarVf:0,errarSim:0});
 let m=J.m;
 ok(m.vf.length===5&&m.sim.length===3,'a missão mantém 5 V ou F e 3 de simulado');
 ok(calcDe(m.vf).length===3&&calcDe(m.sim).length===2,'tópico de cálculo puro: 3 V ou F e 2 simulados são de cálculo (obtido '+calcDe(m.vf).length+' e '+calcDe(m.sim).length+')');
 ok(m.vf.length-calcDe(m.vf).length===2&&m.sim.length-calcDe(m.sim).length===1,'os demais são da IA, com fonte de arquivo');
 ok(m.vf.concat(m.sim).filter(q=>!q.origem).every(q=>q.fonte&&q.fonte.arquivo),'itens da IA seguem com arquivo e citação');
 ok(calcDe(m.vf).concat(calcDe(m.sim)).every(q=>q.fonte&&q.fonte.tipo==='calculo'&&!q.fonte.arquivo&&q.familia&&Number.isFinite(q.semente)&&q.assinatura&&q.resolucao&&q.resolucao.length&&q.verificacao),'item de cálculo traz fonte do tipo cálculo, família, semente, assinatura e resolução');
 ok(m.modelo_q&&m.calc&&m.calc.vf===3&&m.calc.sim===2,'a missão registra quantos itens são de cálculo');
 const iCalcVf=m.vf.findIndex(q=>q.origem==='calculo'),iCalcSim=m.sim.findIndex(q=>q.origem==='calculo');
 ok(m.vf.some(q=>q.origem==='calculo'&&q.gabarito===true)||m.vf.some(q=>q.origem==='calculo'&&q.gabarito===false),'V ou F de cálculo com afirmações verdadeiras e falsas');
 // o que a tela mostrou ao responder
 const fbCalcVf=J.fb.vf.filter((t,i)=>m.vf[i]&&m.vf[i].origem==='calculo'),fbIaVf=J.fb.vf.filter((t,i)=>m.vf[i]&&m.vf[i].origem!=='calculo');
 ok(fbCalcVf.length===3&&fbCalcVf.every(t=>/Conferido por código/i.test(t)&&/Resolução/i.test(t)),'V ou F de cálculo: a resposta mostra a resolução e "Conferido por código"');
 ok(fbCalcVf.every(t=>!/Fonte:/.test(t)),'V ou F de cálculo: sem linha de fonte de arquivo (nada de aspas vazias)');
 ok(fbIaVf.every(t=>!/Conferido por código/.test(t)&&/Fonte:/.test(t)),'V ou F da IA: continua com a fonte do arquivo e sem a marca de cálculo');
 const fbCalcSim=J.fb.sim.filter((t,i)=>m.sim[i]&&m.sim[i].origem==='calculo'),fbIaSim=J.fb.sim.filter((t,i)=>m.sim[i]&&m.sim[i].origem!=='calculo');
 ok(fbCalcSim.length===2&&fbCalcSim.every(t=>/Conferido por código/i.test(t)&&/Resolução/i.test(t)&&/Correta\./.test(t)&&/Errada\./.test(t)),'simulado de cálculo: o porquê de cada alternativa e a resolução com "Conferido por código"');
 ok(fbIaSim.every(t=>!/Conferido por código/.test(t)),'simulado da IA: sem a marca de cálculo');
 ok(J.fb.vf.concat(J.fb.sim).every(t=>!PROIB.test(t)),'nenhum travessão nas telas de resposta');
 ok(J.larg.every(Boolean),'celular: sem rolagem horizontal nas respostas');
 await sleep(1500);   // o estado é gravado com atraso (debounce)
 const e1=await estado(pg);
 const rCalc=e1.resp.filter(x=>x.o==='calculo');
 ok(rCalc.length===5&&rCalc.every(x=>x.f&&typeof x.ok==='boolean'),'as 5 respostas de cálculo ficam em S.resp com a família');
 ok(rCalc.filter(x=>!x.ok).length===(iCalcVf===0?1:0)+(iCalcSim===0?1:0),'o erro proposital entra como erro de cálculo (só se o primeiro item era de cálculo)');
 const ecalc=e1.erros.filter(e=>/cálculo/.test(e.fonte||''));
 ok(e1.erros.every(e=>!/undefined|null/.test(e.fonte||'')&&!PROIB.test(JSON.stringify(e))),'o caderno de erros aceita fonte de cálculo, sem texto quebrado');
 ok((e1.vistos[LOGICA]||[]).filter(s=>/^calc:/.test(s)).length===5,'as 5 assinaturas de cálculo foram guardadas em vistos');
 ok(e1.cob[LOGICA]&&e1.cob[LOGICA].j>=1,'a parte do texto foi dada como lida (missão completa)');
 todas.push(m);

 // Raio-X
 await pg.setViewportSize({width:1024,height:768});
 await pg.goto(B+'/#raiox');await pg.waitForSelector('.kpis');
 const rx=await txt(pg);
 ok(/Questões de cálculo/.test(rx)&&/Acerto em cálculo/.test(rx)&&/\d+%/.test(await txt(pg,'#app')),'Raio-X: card de questões de cálculo com o acerto');
 ok(/5 respostas/.test(rx),'Raio-X: conta as 5 respostas de cálculo');
 ok(!PROIB.test(rx),'Raio-X sem travessão');

 // Histórico
 await pg.goto(B+'/#historico');await pg.waitForSelector('.hx-item');
 await pg.click('.hx-item[data-hx="missao"]');await pg.waitForSelector('[data-hx="msub"]');
 await pg.click('[data-hv="vf"]');await pg.waitForSelector('.hx-resp');
 const hx=await txt(pg);
 ok(/Cálculo conferido por código/i.test(hx),'Histórico: o detalhe da missão marca os itens de cálculo');if(!/Cálculo conferido por código/i.test(hx)||/undefined|\bnull\b|NaN/.test(hx))console.log('DEBUG hx:',hx.slice(0,1500));
 ok((await pg.$$('.hx-resp')).length>=5&&!/undefined|\bnull\b|NaN/.test(hx),'Histórico: V ou F listado sem texto quebrado');
 await pg.click('[data-hv="sim"]').catch(()=>{});
 const hx2=await txt(pg);
 ok(/Cálculo conferido por código/i.test(hx2)&&/questão de cálculo gerada por código/i.test(hx2),'Histórico: simulado de cálculo mostra a marca e a fonte "gerada por código"');

 // Registro no servidor
 await pg.evaluate(()=>SYNC.enviar());
 for(let i=0;i<20&&(await pg.evaluate(()=>DB.contar()))>0;i++)await sleep(500);
 const F=await (await fetch(B+'/__fake')).json();
 const evs=F.eventos.filter(e=>(e.tipo==='vf_resposta'||e.tipo==='sim_resposta')&&e.payload&&e.payload.origem==='calculo');
 ok(evs.length===5&&evs.every(e=>e.payload.fonte&&e.payload.fonte.tipo==='calculo'&&e.payload.familia&&e.payload.resolucao),'servidor recebeu 5 eventos de resposta de cálculo com origem, família e resolução');
 const linhas=Object.values(F.t.respostas||{}).filter(r=>r.dados&&r.dados.origem==='calculo');
 ok(linhas.length===5,'a tabela de respostas recebeu as 5 linhas de cálculo ('+linhas.length+')');

 // dias seguintes: sem repetição, e a IA não recebe as assinaturas de cálculo
 console.log('== dias seguintes: sem repetição');
 for(let d=2;d<=3;d++){   // a IA falsa só varia as citações até certo ponto: 3 dias bastam
  await novoDia(pg);
  const antes=reqs.length;
  J=await jogar(pg,{});m=J.m;todas.push(m);
  ok(m.vf.length===5&&m.sim.length===3&&calcDe(m.vf).length===3&&calcDe(m.sim).length===2,'dia '+d+': 5 V ou F e 3 de simulado, com 3 e 2 de cálculo');
  const q=reqs.slice(antes).filter(r=>r.acao==='questoes');
  ok(q.length>=1&&q.every(r=>Array.isArray(r.evitar)&&r.evitar.length>0&&r.evitar.every(s=>!/^calc:/.test(s))),'dia '+d+': a IA recebe só o texto do que já foi visto, sem as assinaturas de cálculo');
 }
 const asin=[].concat(...todas.map(x=>calcDe(x.vf).concat(calcDe(x.sim)).map(q=>q.assinatura)));
 ok(asin.length===15&&new Set(asin).size===15,'3 dias: 15 itens de cálculo, todos com assinatura diferente');
 const enun=[].concat(...todas.map(x=>calcDe(x.vf).map(q=>q.afirmacao).concat(calcDe(x.sim).map(q=>q.enunciado))));
 ok(new Set(enun).size===enun.length,'3 dias: nenhum texto de cálculo repetido');
 const fams=new Set([].concat(...todas.map(x=>calcDe(x.vf).concat(calcDe(x.sim)).map(q=>q.familia))));
 ok(fams.size>=4,'as famílias variam entre os dias ('+fams.size+' diferentes)');
 const dentro=todas.every(x=>{const a=calcDe(x.vf).concat(calcDe(x.sim)).map(q=>q.assinatura);return new Set(a).size===a.length});
 ok(dentro,'no mesmo dia, V ou F e simulado de cálculo não repetem entre si');

 // sem rede: só cálculo
 console.log('== sem IA (sem rede): a missão sai só de cálculo');
 const cobAntes=(await estado(pg)).cob[LOGICA];
 await novoDia(pg);
 await ctx.setOffline(true);await sleep(300);
 await pg.goto(B+'/#inicio');await pg.reload();await pg.waitForSelector('.brief');
 ok(/Sem rede/.test(await txt(pg,'.brief')),'sem rede, o Início explica que a missão completa espera a conexão');
 await pg.click('#start');await pg.waitForSelector('#next',{timeout:25000});await sleep(900);
 let eo=await estado(pg);m=eo.miss;
 ok(m&&m.local===true&&m.mapa&&m.mapa.local===true,'a missão abriu sem rede, com a folha de fórmulas no lugar do mapa');
 ok(m.vf.length===5&&m.sim.length===3&&m.vf.every(q=>q.origem==='calculo')&&m.sim.every(q=>q.origem==='calculo'),'sem rede: 5 V ou F e 3 de simulado, todos de cálculo');
 const sg=m.vf.concat(m.sim).map(q=>q.assinatura);
 ok(new Set(sg).size===8&&sg.every(s=>!asin.includes(s)),'sem rede: 8 itens novos, nenhum já visto nos outros dias');
 const mapaTxt=await txt(pg,'.study-body');
 ok(/Folha de fórmulas/.test(mapaTxt)&&/Folha montada por código, sem IA/.test(mapaTxt)&&!/Mapa gerado por IA/.test(mapaTxt),'a folha de fórmulas diz que foi montada por código, sem IA');
 const cobIni=eo.cob[LOGICA];
 const r2=m.vf.map(q=>q.gabarito?'1':'0');
 await passarVf(pg,r2);await passarCartoes(pg);await passarSim(pg,m.sim.map(q=>q.correta));
 await sleep(900);
 eo=await estado(pg);
 ok(eo.miss.concluida===true&&eo.done===true,'a missão sem rede foi concluída');
 ok(JSON.stringify(eo.cob[LOGICA])===JSON.stringify(cobIni),'a parte do texto continua pendente: a cobertura não avançou');
 ok(!(eo.mapas[LOGICA]&&eo.mapas[LOGICA][m.j]&&eo.mapas[LOGICA][m.j].mapa&&eo.mapas[LOGICA][m.j].mapa.local),'a folha de fórmulas não é guardada como mapa do tópico');
 ok(eo.resp.filter(x=>x.o==='calculo').length===23,'as respostas sem rede também entram no registro (23 de cálculo no total)');
 ok(eo.vistos[LOGICA].filter(s=>/^calc:/.test(s)).length>=23,'o que já foi visto continua guardado');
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
 const m2=(await estado(p2)).miss;
 ok(m2&&m2.vf.length===5&&m2.sim.length===3&&m2.vf.concat(m2.sim).every(q=>!q.origem&&q.fonte&&q.fonte.arquivo)&&!m2.calc&&!m2.local,'a missão é toda da IA, como antes');
 await p2.click('#next');await p2.waitForSelector('[data-v]');await p2.click('[data-v="1"]');await p2.waitForSelector('.fb');
 ok(!/Conferido por código|Resolução/.test(await txt(p2,'.fb')),'sem marca de cálculo nas respostas');
 ok(er2.length===0,'sem erros no navegador '+er2.join(' | '));
 await c2.close();

 await fetch(B+'/__calc?on=0');
 await br.close();console.log(falhas?('FALHAS: '+falhas):'TUDO OK');process.exit(falhas?1:0);
})().catch(e=>{console.log('FALHA exceção: '+e.stack);process.exit(1)});
