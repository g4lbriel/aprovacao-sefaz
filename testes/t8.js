const {chromium}=require('playwright');
const B='http://localhost:'+(process.env.PORT||4100);const sleep=ms=>new Promise(r=>setTimeout(r,ms));
let falhas=0;const ok=(c,m)=>{console.log((c?'OK   ':'FALHA ')+m);if(!c)falhas++};
const TOK='sk-teste-valido-1234567890',TOPICO='51d78806-61c6-44a1-9710-292568b53077';
(async()=>{
 const br=await chromium.launch();
 for(const [nome,vp] of [['tablet',{width:1024,height:768}],['celular',{width:390,height:844}]]){
  console.log('== '+nome+' (tela real + servidor real + OpenAI simulada)');await fetch(B+'/__reset');
  const ctx=await br.newContext({viewport:vp});const pg=await ctx.newPage();
  const erros=[];pg.on('pageerror',e=>erros.push(e.message));
  pg.on('console',m=>{if(m.type()==='error'&&!/fonts|ERR_FAILED|ERR_INTERNET|503/.test(m.text()))erros.push('console: '+m.text())});
  await pg.route(/fonts\.(googleapis|gstatic)\.com/,r=>r.abort());
  await pg.goto(B);await pg.fill('#gc','1234');await pg.click('#gf button');await pg.waitForSelector('.brief');
  const txt=async(sel)=>pg.evaluate(s=>document.querySelector(s).innerText,sel||'#app');
  await pg.goto(B+'/#disciplinas');await pg.waitForSelector('[data-top="'+TOPICO+'"]');await pg.click('[data-top="'+TOPICO+'"]');await pg.waitForSelector('#files');
  await pg.setInputFiles('#files',['fx/utf8.txt']);
  await pg.waitForFunction(t=>CONT.arquivosDe(t).length===1&&CONT.arquivosDe(t).every(a=>a.status!=='extraindo'),TOPICO,{timeout:30000});
  await pg.goto(B+'/#ajustes');await pg.waitForSelector('#ia-card');await sleep(300);
  await pg.fill('#tok',TOK);await pg.click('#ia-testar');await pg.waitForSelector('#mod-p');
  await pg.selectOption('#mod-p','gpt-5');await pg.selectOption('#mod-f','gpt-5-mini');await pg.click('#ia-salvar');
  await pg.waitForFunction(()=>/Modelos salvos/.test(document.getElementById('ia-msg').textContent));
  // redação
  await pg.goto(B+'/#redacao');await pg.waitForSelector('#red-gerar');await sleep(500);
  await pg.click('#red-gerar');await pg.waitForSelector('#red-texto',{timeout:20000});
  ok((await pg.$$('.red-apoio')).length===2,'proposta real: dois textos de apoio');
  ok(/elaborado para treino/.test(await txt('.red-apoio'))&&/Entre 20 e 30 linhas/.test(await txt('#app')),'etiqueta de treino e formato vindo da configuração do servidor');
  ok(!/[—–]/.test(await txt('#app')),'sem travessão na proposta');
  const aluno=Array.from({length:12},(_,i)=>'Parágrafo '+(i+1)+' do meu texto sobre transparência pública, com argumentos e exemplos concretos para sustentar a tese defendida, que ocupa várias linhas.').join('\n');
  await pg.fill('#red-texto',aluno);
  await pg.click('#red-enviar');await pg.waitForSelector('#red-nota-n',{timeout:20000});
  const nota=+await txt('#red-nota-n');
  const c=await txt('#app');
  ok(nota>0&&nota<=100,'nota total exibida: '+nota);
  ok(/Adequação ao tema/.test(c)&&/Argumentação/.test(c)&&/norma culta/i.test(c),'critérios do servidor exibidos');
  ok((await pg.$$('.cit')).length>=5&&/citação foi descartada|citações foram descartadas/.test(c),'citações válidas do aluno e aviso das descartadas ('+(await pg.$$('.cit')).length+' citações)');
  ok(/Corrigido por gpt-5\./.test(c)&&/provisório/i.test(c),'modelo informado e aviso de provisório');
  // técnica
  await pg.click('#red-nova');await pg.waitForSelector('#red-gerar');
  await pg.click('[data-redmodo=tecnica]');await pg.waitForSelector('#red-top');
  await pg.click('#red-gerar');await pg.waitForSelector('#red-texto',{timeout:20000}).catch(async e=>{console.log('DEBUG',await txt('#app'));await pg.screenshot({path:'dbg.png'});throw e});
  ok(!/Define fases sequenciais/.test(await txt('#app')),'gabarito (pontos esperados) não aparece antes da correção');
  await pg.fill('#red-texto',aluno);
  await pg.click('#red-enviar');await pg.waitForSelector('#red-nota-n',{timeout:20000});
  ok(/Define fases sequenciais/.test(await txt('#app')),'depois da correção mostra o que a resposta devia cobrir');
  ok(/Precisão técnica/.test(await txt('#app')),'critérios técnicos');
  await pg.screenshot({path:'red-real-'+nome+'.png',fullPage:true});
  await pg.goto(B+'/#raiox');await pg.waitForSelector('.kpi');
  ok(await pg.evaluate(()=>document.documentElement.scrollWidth<=window.innerWidth+1),'sem rolagem horizontal');
  ok(erros.length===0,'sem erros no navegador '+erros.join(' | '));
  await ctx.close();
 }
 await br.close();console.log(falhas?('FALHAS: '+falhas):'TUDO OK');process.exit(falhas?1:0);
})();
