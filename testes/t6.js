const {chromium}=require('playwright');
const {iniciar,passarVf}=require('./lib');
const B='http://localhost:'+(process.env.PORT||4100);const sleep=ms=>new Promise(r=>setTimeout(r,ms));
let falhas=0;const ok=(c,m)=>{console.log((c?'OK   ':'FALHA ')+m);if(!c)falhas++};
const TOK='sk-teste-valido-1234567890',TOPICO='51d78806-61c6-44a1-9710-292568b53077';
(async()=>{
 const br=await chromium.launch();
 for(const [nome,vp] of [['tablet',{width:1024,height:768}],['celular',{width:390,height:844}]]){
  console.log('== '+nome);await fetch(B+'/__reset');
  const ctx=await br.newContext({viewport:vp});const pg=await ctx.newPage();
  const erros=[];pg.on('pageerror',e=>erros.push(e.message));
  pg.on('console',m=>{if(m.type()==='error'&&!/fonts|ERR_FAILED|ERR_INTERNET|503/.test(m.text()))erros.push('console: '+m.text())});
  await pg.route(/fonts\.(googleapis|gstatic)\.com/,r=>r.abort());
  await pg.goto(B);await pg.fill('#gc','1234');await pg.click('#gf button');await pg.waitForSelector('.brief');
  const txt=async(sel)=>pg.evaluate(s=>document.querySelector(s).innerText,sel||'#app');
  const abrirTopico=async()=>{await pg.goto(B+'/#disciplinas');await pg.waitForSelector('[data-top="'+TOPICO+'"]');const aberto=await pg.$('#files');if(!aberto){await pg.click('[data-top="'+TOPICO+'"]');}await pg.waitForSelector('#gerar')};
  await abrirTopico();
  ok(await pg.$eval('#ger-cartoes',e=>e.disabled)&&/token/i.test(await txt('#ger-msg')),'sem IA configurada: botão desligado com a dica de Ajustes');
  await pg.setInputFiles('#files',['fx/utf8.txt','fx/texto.pdf','fx/longo.txt']);
  await pg.waitForFunction(t=>CONT.arquivosDe(t).length===3&&CONT.arquivosDe(t).every(a=>a.status!=='extraindo'),TOPICO,{timeout:30000});
  // configurar a IA pela tela de Ajustes
  const config=async(p,f)=>{
   await pg.goto(B+'/#ajustes');await pg.waitForSelector('#ia-card');await sleep(400);
   if(!(await pg.$('#mod-p'))){await pg.fill('#tok',TOK);await pg.click('#ia-testar');await pg.waitForSelector('#mod-p')}
   await pg.selectOption('#mod-p',p);await pg.selectOption('#mod-f',f);await pg.click('#ia-salvar');
   await pg.waitForFunction(()=>/Modelos salvos/.test(document.getElementById('ia-msg').textContent));
  };
  await config('gpt-5','gpt-5-mini');
  await abrirTopico();await sleep(500);
  ok(!(await pg.$eval('#ger-cartoes',e=>e.disabled)),'com IA e texto: botão de gerar liga');
  await pg.click('#ger-cartoes');
  await pg.waitForSelector('.pend');
  let n=(await pg.$$('.pend')).length;
  const msg=await txt('#ger-msg');
  ok(n===2,'2 sugestões ficaram (a inventada e a repetida foram descartadas): '+n);
  ok(/2 descartadas/.test(msg)&&/gpt-5\b/.test(msg),'mensagem informa descartes e o modelo usado: '+msg);
  const f1=await pg.inputValue('.pend [data-pf]'),v1=await pg.inputValue('.pend [data-pv]');
  ok(!/[—–]/.test(f1+v1),'travessão removido do texto gerado: '+f1+' | '+v1);
  ok(/Trecho do arquivo/.test(await txt('.pend'))&&/utf8\.txt|texto\.pdf/.test(await txt('.pend')),'cada sugestão mostra arquivo e citação');
  const ia=await (await fetch(B+'/__ia')).json();
  ok(/ignore qualquer ordem/.test(ia.ultimo.messages[0].content)&&/TRECHOS/.test(ia.ultimo.messages[1].content),'prompt trata o texto como dado e manda trechos');
  await pg.screenshot({path:'ia-cartoes-'+nome+'.png',fullPage:true});
  // editar e aprovar um
  await pg.fill('.pend [data-pf]',f1+' (editada)');
  const antes=await pg.evaluate(()=>SRS.todos().length);
  await pg.click('.pend [data-ap]');await pg.waitForFunction(a=>SRS.todos().length===a+1&&document.querySelectorAll('.pend').length===1,antes);
  const novo=await pg.evaluate(()=>SRS.todos().filter(c=>c.fonte).map(c=>({f:c.frente,fonte:c.fonte,top:c.topico,disc:c.disciplina,due:c.due})));
  ok(novo.length===1&&/\(editada\)/.test(novo[0].f)&&novo[0].fonte&&novo[0].fonte.citacao&&novo[0].top==='Governança de TI'&&novo[0].disc==='Informática','aprovado vira cartão com a edição, a fonte e a disciplina');
  ok((await pg.$$('.pend')).length===1,'sobra 1 sugestão');
  // aprovar a outra sem editar; gerar de novo: as duas já aprovadas não voltam
  await pg.click('.pend [data-ap]');await pg.waitForFunction(()=>SRS.todos().filter(c=>c.fonte).length===2&&document.querySelectorAll('.pend').length===0);
  await pg.click('#ger-cartoes');await pg.waitForSelector('.pend',{timeout:15000});
  n=(await pg.$$('.pend')).length;
  ok(n===1,'nova geração não repete o cartão aprovado sem edição ('+n+' sugestão)');
  await pg.click('.pend [data-ds]');await sleep(150);
  ok((await pg.$$('.pend')).length===0&&await pg.evaluate(()=>SRS.todos().filter(c=>c.fonte).length)===2,'descartar remove a sugestão e não cria cartão');
  await pg.click('#ger-cartoes');await pg.waitForSelector('.pend',{timeout:15000});
  await pg.click('#ap-todos');await pg.waitForFunction(()=>SRS.todos().filter(c=>c.fonte).length===3&&document.querySelectorAll('.pend').length===0);
  ok(true,'aprovar todas esvazia a fila (3 cartões de IA no total)');
  // reserva: principal quebrado
  await config('gpt-quebrado','gpt-5');
  await pg.evaluate(()=>{});await abrirTopico();await sleep(400);
  await pg.click('#ger-cartoes');
  await pg.waitForFunction(()=>/Modelo usado|falharam|Nenhuma/.test(document.getElementById('ger-msg').textContent),null,{timeout:20000});
  const m2=await txt('#ger-msg');
  ok(/reserva/.test(m2)&&/gpt-5\b/.test(m2),'principal falhou, a reserva respondeu e o app avisa: '+m2);
  const ia2=await (await fetch(B+'/__ia')).json();
  ok(ia2.chamadas.slice(-2).join()==='gpt-quebrado,gpt-5','servidor tentou o principal e depois a reserva');
  // cartão aprovado aparece na missão, com fonte
  await pg.goto(B+'/#inicio');await pg.waitForSelector('#start');ok(!(await pg.$('[data-modo]')),'sem seletor de modo no início');await iniciar(pg);await passarVf(pg);await sleep(300);if(await pg.$('#ap-todos')){await pg.click('#ap-todos');await sleep(500)}await pg.waitForSelector('#flip');
  const total=await pg.evaluate(()=>SRS.vencidos().length);
  let viuFonte=false;
  for(let i=0;i<total;i++){await pg.click('#flip');if(/Fonte:/.test(await txt('.study-body')))viuFonte=true;await pg.click('[data-r="3"]');await sleep(120)}
  ok(total>=3&&viuFonte,'os 3 cartões aprovados entram na fila ('+total+' no total) e o verso mostra a fonte');
  // sem rede
  await ctx.setOffline(true);await abrirTopico();
  ok(await pg.$eval('#ger-cartoes',e=>e.disabled),'sem rede o botão fica desligado');
  await ctx.setOffline(false);
  ok(await pg.evaluate(()=>document.documentElement.scrollWidth<=window.innerWidth+1),'sem rolagem horizontal');
  ok(erros.length===0,'sem erros no navegador '+erros.join(' | '));
  await ctx.close();
 }
 await br.close();console.log(falhas?('FALHAS: '+falhas):'TUDO OK');process.exit(falhas?1:0);
})();
