const {chromium}=require('playwright');
const {B,sleep,LOGICA,txt:txt0,preparar,planoPronto,passarRevisoes,iniciar,passarQuestoes,passarCartoes,fimMissao,abrirClassificador}=require('./lib');
let falhas=0;const ok=(c,m)=>{console.log((c?'OK   ':'FALHA ')+m);if(!c)falhas++};
(async()=>{
 const br=await chromium.launch();
 for(const [nome,vp] of [['tablet',{width:1024,height:768}],['celular',{width:390,height:844}]]){
  console.log('== '+nome);await fetch(B+'/__reset');
  const ctx=await br.newContext({viewport:vp});const pg=await ctx.newPage();
  const erros=[];pg.on('pageerror',e=>erros.push(e.message));
  pg.on('console',m=>{if(m.type()==='error'&&!/fonts|ERR_FAILED|ERR_INTERNET/.test(m.text()))erros.push('console: '+m.text())});
  await pg.route(/fonts\.(googleapis|gstatic)\.com/,r=>r.abort());
  await pg.clock.install({time:new Date('2026-12-03T10:00:00')});
  const txt=(s)=>txt0(pg,s);
  await pg.goto(B);await pg.fill('#gc','1234');await pg.click('#gf button');await pg.waitForSelector('.brief');
  let t=await txt();
  ok(!/71%|Dados de exemplo|38%|Missão 13|12\/30|840/.test(t),'início sem números inventados');
  ok(/Acerto na semana/i.test(t)&&(await pg.$$eval('.kpi-n',e=>e.map(x=>x.textContent))).slice(0,2).join()==='-,-','dias estudados e acerto aparecem como traço');
  ok(await pg.$eval('.chip.rank',e=>/0 XP/.test(e.textContent)),'XP começa em zero');
  ok(/quinta-feira, 3 de dezembro/i.test(t),'data real no cabeçalho');
  await preparar(pg);
  const fases=async()=>(await pg.$$('.fase')).length;
  ok(await fases()===3,'3 fases num dia sem redação (a redação é espaçada, não é todo dia)');
  ok(!(await pg.$('[data-modo]'))&&!(await pg.$('.modos')),'início sem escolha de modo ou de versão');
  ok(!/Mapas/.test(await pg.$eval('.tabbar','e=>e.innerText')),'menu sem a aba Mapas');
  await pg.screenshot({path:'inicio-'+nome+'.png',fullPage:true});
  await pg.goto(B+'/#plano');await pg.waitForSelector('#descanso');
  await pg.click('#descanso');await sleep(150);
  ok(!(await pg.$('#descanso'))&&await pg.$$eval('.days b.r',e=>e.length)===1,'descanso registrado pelo Plano, aparece na semana');
  await pg.goto(B+'/#mapas');await pg.waitForSelector('.region');
  ok(true,'o endereço antigo #mapas leva ao Edital');
  ok(await pg.$$eval('.node',e=>e.every(n=>/Sem registro/.test(n.textContent))),'edital: todos os tópicos sem registro');
  ok(!/%/.test(await pg.$eval('.region','e=>e.querySelector(".node").textContent')),'tópicos sem porcentagem inventada');
  // o descanso registrado esvazia o dia (sem botão de iniciar); desfazer devolve a missão
  await pg.goto(B+'/#inicio');await pg.waitForSelector('.brief');
  ok(!(await pg.$('#start'))&&/descanso/i.test(await txt('.brief')),'dia de descanso: sem botão de iniciar e com o motivo');
  await pg.click('#desfazer-descanso');await planoPronto(pg);
  // dia 1: parte 1 do tópico, com dois erros nas questões
  await pg.goto(B+'/#inicio');await pg.waitForSelector('.brief');await planoPronto(pg);await iniciar(pg);
  const resp=['e','e']; // as duas primeiras de propósito erradas
  const nq=await passarQuestoes(pg,resp,async(i,acertou)=>{
   if(i===0){ok(!acertou,'primeira questão errada de propósito');await abrirClassificador(pg);await pg.click('[data-cx$=":banca"]');await pg.waitForSelector('[data-tq]');await pg.click('[data-tq$=":absoluta"]')}
   if(i===1)ok(!!(await pg.$('[data-cx]')),'questão: classificação do erro aparece')});
  ok(nq>=4,'a missão traz '+nq+' questões (sem V ou F nem simulado)');
  await passarCartoes(pg);await fimMissao(pg);
  t=await txt();
  ok(/missão cumprida/i.test(t)&&!/modo (integral|reduzida)/i.test(t),'resumo da missão, sem rótulo de modo');
  ok((await pg.$$('.summary .kpi')).length===3,'resumo mostra questões, cartões e erros');
  await pg.screenshot({path:'fim-'+nome+'.png',fullPage:true});
  await pg.goto(B+'/#disciplinas');await pg.waitForSelector('.node');
  ok(await pg.$$eval('.node',e=>e.filter(n=>/Em estudo, 1 parte lida/.test(n.textContent)).length)===1&&await pg.$$eval('.node',e=>e.filter(n=>/Estudado/.test(n.textContent)).length)===0,'tópico em estudo (1 parte lida), ainda não "Estudado"');
  await pg.screenshot({path:'edital-estados-'+nome+'.png',fullPage:true});
  // Raio-X
  await pg.goto(B+'/#raiox');await pg.waitForSelector('.kpi');
  t=await txt();
  ok(/Tópicos dominados/.test(t)&&/Ainda não sei o seu padrão/.test(t),'Raio-X diz "não sei" com poucos erros classificados');
  const nr=(await pg.$$eval('.kpi-n',e=>e.map(x=>x.textContent)));
  ok(nr[1]===Math.round((nq-2)/nq*100)+'%','acerto calculado das '+nq+' respostas: '+nr[1]);
  await pg.click('[data-rx=erros]');await pg.waitForSelector('.erro');
  ok((await pg.$$('.erro')).length===2,'caderno com 2 erros das questões');
  ok(/Trocou|Palavra absoluta/.test(await txt()),'erro da questão traz caixa e truque');
  ok(/Fonte|logica-proposicional/i.test(await txt()),'erro traz a fonte do arquivo');
  await pg.screenshot({path:'caderno-'+nome+'.png',fullPage:true});
  await pg.click('[data-fx=sem]');await sleep(100);
  ok((await pg.$$('.erro')).length===1,'filtro "sem classificar"');
  await pg.click('[data-fx=abertos]');
  await pg.click('.erro [data-res]');await sleep(100);
  ok((await pg.$$('.erro')).length===1,'resolvido sai dos abertos');
  await pg.click('[data-fx=resolvidos]');ok((await pg.$$('.erro')).length===1,'e aparece em resolvidos');
  await pg.reload();await pg.waitForSelector('.erro');
  ok(true,'após recarregar o caderno continua aqui');
  // dia 2: última parte do tópico, tudo certo; o tópico passa a Estudado
  await pg.clock.setFixedTime(new Date('2026-12-04T10:00:00'));
  await pg.goto(B+'/#inicio');await pg.reload();await pg.waitForSelector('.brief');await planoPronto(pg);
  ok(await fases()>=3&&/parte 2 de 2/.test(await txt()),'novo dia: missão volta ao início, agora na parte 2 de 2 (com a revisão dos erros de ontem antes, se houver)');
  await iniciar(pg);
  await passarRevisoes(pg);await pg.waitForSelector('.sheet');
  ok(!(await pg.$('.sheet.recall')),'tópico ainda não lido por inteiro: mapa completo');
  await passarQuestoes(pg);
  await passarCartoes(pg);await fimMissao(pg);
  await sleep(800);
  await pg.goto(B+'/#disciplinas');await pg.waitForSelector('.node');
  ok(await pg.$$eval('.node',e=>e.filter(n=>/Estudado/.test(n.textContent)).length)===1,'leu todas as partes: tópico Estudado');
  // dia 3: tudo coberto, consolidação; revisa o cartão. As questões vêm antes dos cartões, então o dia 4 acerta questão depois de revisar => Dominado
  await pg.clock.setFixedTime(new Date('2026-12-16T10:00:00'));
  await pg.goto(B+'/#inicio');await pg.reload();await pg.waitForSelector('.brief');await planoPronto(pg);
  t=await txt();
  ok(/fase de consolidação/i.test(t)&&/Lógica proposicional/.test(t)&&/parte 1 de 2/.test(t),'tudo lido: o planejador entra em consolidação e volta ao tópico mais fraco');
  await iniciar(pg);await passarRevisoes(pg);await pg.waitForSelector('.sheet');
  ok(!!(await pg.$('.sheet.recall'))&&!(await pg.$('#rc')),'tópico já lido: o mapa abre sozinho em recordação, sem botão para escolher');
  await passarQuestoes(pg);await passarCartoes(pg);await fimMissao(pg);
  await pg.clock.setFixedTime(new Date('2026-12-17T10:00:00'));
  await pg.goto(B+'/#inicio');await pg.reload();await pg.waitForSelector('.brief');await planoPronto(pg);
  await iniciar(pg);await passarRevisoes(pg);await passarQuestoes(pg);await passarCartoes(pg);await fimMissao(pg);
  await pg.goto(B+'/#disciplinas');await pg.waitForSelector('.node');
  ok(await pg.$$eval('.node',e=>e.filter(n=>/Dominado/.test(n.textContent)).length)===1,'revisou e acertou questão: tópico Dominado');
  if(!(await pg.$('#mapa-top')))await pg.click('[data-top="'+LOGICA+'"]');await pg.waitForSelector('#mapa-top');
  ok((await pg.$$('#mapa-top [data-mapa]')).length===2,'o tópico guarda o mapa das 2 partes');
  await pg.goto(B+'/#inicio');await pg.waitForSelector('.kpi');
  ok((await pg.$$eval('.kpi-n',e=>e.map(x=>x.textContent)))[0]!=='-','dias estudados passa a contar');
  ok(await pg.$eval('.ring-c b',e=>/%/.test(e.textContent)),'anel do edital deixa de ser traço');
  await pg.screenshot({path:'inicio2-'+nome+'.png',fullPage:true});
  await pg.goto(B+'/#raiox');await pg.click('[data-rx=geral]');await pg.waitForSelector('.stack');
  await pg.screenshot({path:'raiox-'+nome+'.png',fullPage:true});
  ok(await pg.evaluate(()=>document.documentElement.scrollWidth<=window.innerWidth+1),'sem rolagem horizontal');
  ok(erros.length===0,'sem erros no navegador '+erros.join(' | '));
  await ctx.close();
 }
 await br.close();console.log(falhas?('FALHAS: '+falhas):'TUDO OK');process.exit(falhas?1:0);
})();
