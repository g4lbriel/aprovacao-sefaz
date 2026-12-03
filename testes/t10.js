const {chromium}=require('playwright');
const {B,sleep,LOGICA,preparar,iniciar,passarVf,esperarAuto,tipos}=require('./lib');
const fake=async()=>(await fetch(B+'/__fake')).json();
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
  const txt=async(s)=>pg.evaluate(x=>document.querySelector(x||'#app').innerText,s);
  const est=()=>pg.evaluate(()=>DB.get('estado'));
  await pg.goto(B);await pg.fill('#gc','1234');await pg.click('#gf button');await pg.waitForSelector('.brief');
  // 1. sem nenhum arquivo: nada de conteúdo de exemplo
  let t=await txt();
  ok(/Nada para estudar ainda/.test(t)&&!(await pg.$('#start')),'sem arquivos: aviso e nenhum botão de iniciar');
  ok(!/PMBOK|Gestão de projetos|Conteúdo de exemplo|Conteúdo de demonstração/i.test(t),'nenhum resto do conteúdo de exemplo no Início');
  ok((await pg.evaluate(()=>SRS.todos().length))===0,'nenhum cartão de exemplo no aparelho');
  await pg.goto(B+'/#plano');ok(!(await pg.$('#mapa-top')),'sem card de mapa');
  // 2. com arquivo, sem token
  await pg.goto(B+'/#inicio');
  await preparar(pg,{semToken:true});
  t=await txt();
  ok(/Lógica proposicional/.test(t)&&/parte 1 de \d/.test(t),'planejador escolhe o único tópico com texto: '+(t.match(/parte \d+ de \d+/)||[''])[0]);
  ok(/Cadastre o token/.test(t),'sem token: aviso para cadastrar');
  await pg.click('#start');await sleep(300);
  ok(/Cadastre o token/.test(await txt('#m-msg')),'iniciar sem token não gasta nada e explica');
  // 3. com token: prepara e abre a missão
  await preparar(pg,{semConteudo:true});
  t=await txt();ok(!/Cadastre o token/.test(t),'com token o aviso some');
  ok(/Iniciar missão/.test(await txt('#start'))&&!/Preparar/.test(await txt('#start')),'o botão só diz Iniciar missão');
  await pg.click('#start');
  await pg.waitForSelector('#next',{timeout:40000});
  await esperarAuto(pg);
  const cham=(await (await fetch(B+'/__ia')).json()).chamadas,tp=await tipos();
  ok(tp.filter(x=>x==='mapa').length===1&&tp.filter(x=>x==='questoes').length===1&&tp.includes('cartoes')&&cham.every(x=>x==='gpt-5'),'mapa e questões da missão, mais os cartões em segundo plano, no modelo principal: '+tp.join(','));
  // mapa gerado
  t=await txt();
  ok(/Mapa de teste/.test(t)&&/Lógica proposicional/.test(t),'mapa gerado: título e tópico');
  ok(!/Conteúdo de exemplo|Conteúdo de demonstração|MODO|Modo recordação/.test(t),'sem rótulos do protótipo');
  ok(/número do texto/.test(t)&&!/número inventado|99999/.test(t),'número do texto aparece e o inventado foi descartado');
  ok(!/Exemplo inventado|Esta caixa tem citação/.test(t),'caixa com citação inexistente foi descartada');
  ok((await pg.$$('.sheet .pn')).length===7&&(await pg.$$('.sheet mark.hl')).length>=2&&!!(await pg.$('.sheet dl.pil'))&&!!(await pg.$('.sheet table.mt'))&&!!(await pg.$('.sheet .ck')),'caixas válidas montadas: 6 mais o "para fixar" (a sem citação ficou de fora), com destaques, lista, tabela');
  ok((await pg.$$eval('.sheet .pn-n',e=>e.filter(x=>/Fonte:/.test(x.textContent)).length))>=5,'cada caixa mostra a fonte');
  ok(!(await pg.$('.sheet.recall')),'primeira vez no tópico: mapa completo');
  await pg.screenshot({path:'m-mapa-'+nome+'.png',fullPage:true});
  // V ou F
  await pg.click('#next');await pg.waitForSelector('[data-v]');
  ok(/Afirmação 1 de 5/.test(await txt()),'5 afirmações geradas');
  const gab=[true,false,true,false,false];
  let pensouErrado=false;
  for(let i=0;i<5;i++){
   const v=i===1?'1':(gab[i]?'1':'0');
   await pg.click('[data-v="'+v+'"]');
   t=await txt();
   if(i===1){pensouErrado=true;ok(/Você errou/.test(t)&&/Verdadeira seria/.test(t)&&/Truque da banca: Trocou prazo ou número/.test(t)&&/Fonte:/.test(t),'afirmação falsa errada: comentário, truque da banca e fonte')}
   if(i===0)ok(/Você acertou/.test(t)&&/Fonte:/.test(t),'acerto também traz a fonte');
   await pg.click('#next');
  }
  // cartões: já entram sozinhos, sem aprovar
  await pg.waitForSelector('#flip');
  t=await txt();
  ok(!(await pg.$('#ap-todos'))&&!(await pg.$('[data-ap]'))&&/Cartão 1 de \d+ · novo/i.test(t),'cartões do trecho de hoje direto na revisão, sem etapa de aprovar');
  const fr=await pg.evaluate(()=>SRS.todos().map(c=>c.frente));
  ok(fr.some(f=>/^Primeira pergunta \[\w+:0\], gerada\?$/.test(f))&&fr.some(f=>/^Segunda pergunta/.test(f))&&!fr.some(f=>/inventada|repetida/.test(f)),'cartões do trecho entraram (a citação inventada e a repetida foram descartadas)');
  const nCart=+(t.match(/Cartão 1 de (\d+)/)||[])[1];
  await pg.click('#flip');ok(/Fonte:/.test(await txt()),'cartão mostra a fonte');
  ok(!!(await pg.$('.cmenu'))&&!!(await pg.$('#ced-remover'))&&!!(await pg.$('#ced-editar')),'verso tem o menu discreto de editar e remover');
  await pg.click('.cmenu summary');await pg.click('#ced-editar');await pg.waitForSelector('#ced-f');
  await pg.fill('#ced-f','Pergunta editada pelo usuário?');await pg.click('#ced-salvar');await pg.waitForSelector('[data-r]');
  ok(await pg.evaluate(()=>SRS.todos().some(c=>c.frente==='Pergunta editada pelo usuário?')),'editar muda o cartão');
  await pg.click('[data-r="3"]');await sleep(300);
  await pg.click('#flip');await pg.waitForSelector('.cmenu');
  await pg.click('.cmenu summary');await pg.click('#ced-remover');await sleep(300);
  ok(await pg.evaluate(n=>+(document.body.innerText.match(/Cartão \d+ de (\d+)/)||[])[1]===n-1,nCart),'remover tira o cartão da fila ('+(nCart-1)+' restantes)');
  ok(await pg.evaluate(()=>DB.get('estado').then(e=>e.cartRem.length===1)),'o cartão removido não volta a ser gerado');
  for(let i=0;i<nCart-2;i++){await pg.waitForSelector('#flip');await pg.click('#flip');await pg.click('[data-r="3"]');await sleep(150)}
  // simulado
  await pg.waitForSelector('[data-o]');
  ok(/Questão 1 de 3/.test(await txt())&&(await pg.$$('[data-o]')).length===5,'3 questões de 5 alternativas');
  for(let i=0;i<3;i++){
   await pg.click('[data-o="0"]');t=await txt();
   if(i===0)ok(/Errado, o texto não diz isso/.test(t)&&/Fonte:/.test(t),'questão errada mostra o porquê de cada alternativa e a fonte');
   await pg.click('#next');await sleep(100);
  }
  // discursiva liga ao tópico de hoje
  await pg.waitForSelector('#disc-hoje');
  ok(/Lógica proposicional/.test(await txt()),'discursiva do dia é do tópico de hoje');
  await pg.click('#disc-hoje');await pg.waitForSelector('#red-top');
  ok((await pg.$eval('#red-top',e=>e.value))===LOGICA&&await pg.$eval('[data-redmodo=tecnica]',e=>e.getAttribute('aria-pressed')==='true'),'abre a prática técnica já no tópico de hoje');
  await pg.goto(B+'/#sessao');await pg.waitForSelector('#next');await pg.click('#next');
  await pg.waitForSelector('.stamp');
  await sleep(500);let e1=await est();
  ok(e1.cob[LOGICA].j===1&&e1.erros.length>=3&&e1.erros.every(x=>x.topico===LOGICA),'parte 1 concluída e erros ligados ao tópico real ('+e1.erros.length+' erros)');
  // Edital: mapa guardado no tópico
  await pg.goto(B+'/#disciplinas');await pg.waitForSelector('.node');
  const n=e1.miss.n;
  ok((await pg.$$eval('.node',e=>e.map(x=>x.innerText).join('|'))).includes(n>1?'Em estudo, 1 parte lida':'Estudado'),'Edital mostra o avanço do tópico');
  if(!(await pg.$('#mapa-top')))await pg.click('[data-top="'+LOGICA+'"]');await pg.waitForSelector('#mapa-top');
  ok(/Parte 1 de \d+: Mapa de teste/.test(await txt('#mapa-top')),'mapa da parte concluída fica no tópico');
  await pg.click('#mapa-top [data-mapa]');await pg.waitForSelector('.sheet');
  ok(!(await pg.$('.sheet.recall'))&&/Mapa de teste/.test(await txt()),'abrir o mapa pelo tópico mostra a versão completa');
  await pg.screenshot({path:'m-mapa-topico-'+nome+'.png'});
  // recarregar: tudo persiste e não gera de novo
  await esperarAuto(pg,60000);
  const est1=await est();
  ok(!!est1.prox&&!!est1.prox.mapa&&est1.prox.vf.length>0&&est1.prox.j===1,'ao concluir, a missão do dia seguinte (parte 2) já fica preparada em segundo plano');
  const antes=(await (await fetch(B+'/__ia')).json()).chamadas.length;
  await pg.goto(B+'/#inicio');await pg.reload();await pg.waitForSelector('.brief');await esperarAuto(pg,60000);
  ok(/Rever o resumo/.test(await txt())&&(await (await fetch(B+'/__ia')).json()).chamadas.length===antes,'depois de recarregar, resumo do dia e nenhuma chamada nova à IA');
  // dia seguinte: parte 2 (ou consolidação se o tópico só tem uma parte)
  await pg.clock.setFixedTime(new Date('2026-12-04T10:00:00'));
  await pg.reload();await pg.waitForSelector('.brief');
  t=await txt();
  if(n>1){
   ok(/parte 2 de \d+/.test(t)&&/fase de cobertura/i.test(t),'dia seguinte: planejador segue para a parte 2');
   const tp0=(await tipos()).filter(x=>x==='mapa'||x==='questoes').length;
   await pg.click('#start');await pg.waitForSelector('#next',{timeout:20000});
   ok((await tipos()).filter(x=>x==='mapa'||x==='questoes').length===tp0,'a parte 2 já estava pronta: nenhuma chamada nova de mapa ou questões');
   await pg.click('#next');
  }
  ok(!(await pg.evaluate(()=>/PMBOK/.test(document.body.innerText))),'sem resto de exemplo');
  ok(await pg.evaluate(()=>document.documentElement.scrollWidth<=window.innerWidth+1),'sem rolagem horizontal');
  ok(erros.length===0,'sem erros no navegador '+erros.join(' | '));
  await ctx.close();
 }
 await br.close();console.log(falhas?('FALHAS: '+falhas):'TUDO OK');process.exit(falhas?1:0);
})();
