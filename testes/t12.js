const {chromium}=require('playwright');
const {semear,B,sleep,LOGICA,TOK,esperarAuto,tipos}=require('./lib');
let falhas=0;const ok=(c,m)=>{console.log((c?'OK   ':'FALHA ')+m);if(!c)falhas++};
const GOV='51d78806-61c6-44a1-9710-292568b53077',ENG='c64b438b-0cb9-4b7a-ae76-463e2414ef5c';
const iaCfg=(k,v)=>fetch(B+'/__'+k+'?'+v);
// Fluxo automático: só subir arquivos e estudar.
(async()=>{
 const br=await chromium.launch();
 for(const [nome,vp] of [['tablet',{width:1024,height:768}],['celular',{width:390,height:844}]]){
  console.log('== '+nome);await fetch(B+'/__reset');
  const ctx=await br.newContext({viewport:vp});const pg=await ctx.newPage();
  const erros=[];pg.on('pageerror',e=>erros.push(e.message));
  pg.on('console',m=>{if(m.type()==='error'&&!/fonts|ERR_FAILED|ERR_INTERNET|503|Failed to load resource/.test(m.text()))erros.push('console: '+m.text())});
  await pg.route(/fonts\.(googleapis|gstatic)\.com/,r=>r.abort());
  await pg.goto(B);await pg.fill('#gc','1234');await pg.click('#gf button');await pg.waitForSelector('.brief');await semear(pg);
  const txt=async(sel)=>pg.evaluate(s=>document.querySelector(s||'#app').innerText,sel);
  const topDe=nomeArq=>pg.evaluate(n=>{const a=CONT.discs().flatMap(d=>d.t).flatMap(t=>CONT.arquivosDe(t[3]).map(x=>({n:x.nome,t:t[3],c:x.classif}))).find(x=>x.n===n);return a||null},nomeArq);
  const cartoesDe=tid=>pg.evaluate(t=>SRS.todos().filter(c=>c.topico_id===t).length,tid);
  const enviar=async(...f)=>{await pg.goto(B+'/#disciplinas');await pg.waitForSelector('#imp-arquivos');await pg.setInputFiles('#imp-arquivos',f.map(x=>'fx/'+x))};
  const aguarda=(fn,arg,ms=30000)=>pg.waitForFunction(fn,arg,{timeout:ms}).catch(async e=>{console.log('DEBUG',await pg.evaluate(()=>JSON.stringify(CONT.discs().flatMap(d=>d.t).flatMap(t=>CONT.arquivosDe(t[3]).map(x=>[x.nome,t[0],x.classif,x.classif_n,x.status])))),(await txt('#imp-msg-g').catch(()=>'')));throw e});

  // 0. sem IA: o arquivo entra, fica em "Sem tópico" aguardando; nada pede toque
  await enviar('anotacoes-semana.txt');
  await aguarda(()=>CONT.arquivosDe(CONT.SEM_TOPICO).length===1&&CONT.arquivosDe(CONT.SEM_TOPICO)[0].status!=='extraindo');
  await sleep(1200);
  ok(!(await pg.$('#ger-cartoes'))&&!(await pg.$('#ap-todos'))&&!!(await pg.$('#imp-arquivos')),'Edital: importação no alto e nenhum botão de gerar ou aprovar');
  let a=await topDe('anotacoes-semana.txt');
  ok(!!a&&(await pg.evaluate(()=>CONT.SEM_TOPICO))===a.t,'sem IA: arquivo guardado no grupo Sem tópico, aguardando');
  ok(/Sem tópico|Arquivos sem tópico/.test(await txt('.main')),'o grupo Sem tópico aparece no Edital enquanto tem arquivo');

  await pg.goto(B+'/#inicio');await pg.waitForSelector('#m-msg');
  ok(/Cadastre o token/.test(await txt('#m-msg'))&&!!(await pg.$('#m-msg a[href="#ajustes"]')),'sem IA: a mensagem é clara e leva a Ajustes');
  // IA cadastrada: tudo anda sozinho
  await pg.goto(B+'/#ajustes');await pg.waitForSelector('#ia-card');await sleep(400);
  await pg.fill('#tok',TOK);await pg.click('#ia-testar');await pg.waitForSelector('#mod-p');
  await pg.selectOption('#mod-p','gpt-5');await pg.selectOption('#mod-f','gpt-5-mini');await pg.click('#ia-salvar');
  await pg.waitForFunction(()=>/Modelos salvos/.test(document.getElementById('ia-msg').textContent));
  await pg.evaluate(()=>LEIT.ligar());   // o sistema só organiza e lê depois do botão "Ler com a IA"
  await aguarda(id=>{const a=CONT.arquivosDe(id)[0];return !!a},ENG);
  a=await topDe('anotacoes-semana.txt');
  ok(a&&a.t===ENG&&a.c==='ia','depois de cadastrar a IA, o arquivo foi para Engenharia de software sozinho (classificação pelo conteúdo)');
  await esperarAuto(pg,60000);
  ok(await cartoesDe(ENG)>=2,'cartões desse tópico gerados sem tocar em nada ('+await cartoesDe(ENG)+')');
  ok(!(await pg.evaluate(()=>CONT.discs().some(d=>d.id===CONT.SEM_DISC))),'o grupo Sem tópico some quando fica vazio');

  // 1. envio global de vários arquivos: cada um no tópico certo
  await enviar('logica-proposicional-resumo.txt','governanca-cobit.md');
  await aguarda(()=>CONT.arquivosDe('c469ce1c-f529-4732-b26e-3d2e3901c9b3').length===1&&CONT.arquivosDe('51d78806-61c6-44a1-9710-292568b53077').length===1,null,40000);
  await esperarAuto(pg,60000);
  const l=await topDe('logica-proposicional-resumo.txt'),g=await topDe('governanca-cobit.md');
  ok(l.t===LOGICA&&g.t===GOV,'envio global: lógica foi para Lógica proposicional e governança para Governança de TI');
  await pg.goto(B+'/#disciplinas');await pg.waitForSelector('#envio');
  const lst=await pg.evaluate(a=>[a[0],a[1]].map(id=>document.querySelector('[data-top="'+id+'"]').innerText),[LOGICA,GOV]);
  ok(/1 arquivo/.test(lst[0])&&/1 arquivo/.test(lst[1]),'o Edital mostra em qual tópico cada arquivo foi parar (1 arquivo em Lógica proposicional e em Governança de TI)');
  await pg.screenshot({path:'envio-global-'+nome+'.png',fullPage:true});
  ok(await cartoesDe(LOGICA)>=2&&await cartoesDe(GOV)>=2,'cartões dos dois tópicos gerados sozinhos');

  // 2. a missão fica pronta sozinha e um toque em Iniciar basta
  await pg.goto(B+'/#inicio');await pg.waitForSelector('.brief');
  await esperarAuto(pg,60000);   // se chegou um tópico de prioridade maior, o segundo plano refaz a missão antes do toque
  const pronta=await pg.evaluate(()=>DB.get('estado').then(e=>!!(e.miss&&e.miss.mapa&&e.miss.vf&&e.miss.vf.length&&e.miss.sim&&e.miss.sim.length)));
  ok(pronta,'a missão do dia foi preparada em segundo plano, antes de qualquer toque');
  ok(/Iniciar missão/.test(await txt('#start'))&&!/Preparar/.test(await txt('.brief')),'o Início só mostra Iniciar missão');
  const antes=(await tipos()).length;
  await pg.click('#start');await pg.waitForSelector('#next',{timeout:8000});
  ok((await tipos()).length===antes,'um toque entra no mapa, sem nenhuma chamada à IA nesse momento');
  // limite de cartões novos por missão
  await pg.evaluate(async t=>{for(let i=0;i<30;i++)await SRS.adicionar({id:crypto.randomUUID(),disciplina:'Teste',topico:'Teste',topico_id:t,frente:'Extra '+i+'?',verso:'R'+i})},LOGICA);
  await pg.click('#next');
  for(let i=0;i<5;i++){await pg.waitForSelector('[data-v]',{timeout:3000}).catch(()=>{});if(!(await pg.$('[data-v]')))break;await pg.click('[data-v="1"]');await pg.waitForSelector('#next:not([disabled])');await pg.click('#next')}
  await pg.waitForSelector('#flip',{timeout:8000});
  const nFila=await pg.evaluate(()=>+(document.body.innerText.match(/Cartão 1 de (\d+)/)||[])[1]);
  ok(nFila===12,'mesmo com dezenas de cartões novos, a fila de uma missão traz só '+nFila+' (limite de novos por dia)');
  await pg.evaluate(()=>SRS.remover(SRS.todos().filter(c=>/^Extra /.test(c.frente)).map(c=>c.id)));
  await pg.goto(B+'/#inicio');

  // 3. falhas de classificação: confiança baixa, id inexistente, IA fora do ar
  await enviar('arquivo-duvida.txt','arquivo-inexistente.txt','logica-proposicional-duvida.txt');
  await aguarda(()=>CONT.arquivosDe(CONT.SEM_TOPICO).length>=2,null,40000);
  await esperarAuto(pg,60000);
  const d1=await topDe('arquivo-duvida.txt'),d2=await topDe('arquivo-inexistente.txt'),d3=await topDe('logica-proposicional-duvida.txt');
  const SEM=await pg.evaluate(()=>CONT.SEM_TOPICO);
  ok(d1.t===SEM&&d1.c==='final','confiança baixa e nome sem pista: fica em Sem tópico');
  ok(d2.t===SEM&&d2.c==='final','id inexistente devolvido pela IA é descartado por código: Sem tópico');
  ok(d3.t===LOGICA&&d3.c==='nome','confiança baixa, mas o nome do arquivo cobre o tópico inteiro: vai para ele');
  await iaCfg('iafalhar','v=1');
  await enviar('falha-geral.txt','logica-proposicional-falha.txt');
  await aguarda(()=>CONT.arquivosDe(CONT.SEM_TOPICO).length>=3,null,40000);
  await aguarda(()=>CONT.arquivosDe(CONT.SEM_TOPICO).every(a=>a.classif!=='pendente'),null,40000);
  const f1=await topDe('falha-geral.txt'),f2=await topDe('logica-proposicional-falha.txt');
  ok(f1.t===SEM&&f1.c==='final','IA fora do ar: depois das tentativas o arquivo fica em Sem tópico');
  ok(f2.t===LOGICA&&f2.c==='nome','IA fora do ar: o nome do arquivo ainda leva ao tópico mais provável');
  await iaCfg('iafalhar','v=0');
  // o grupo aparece no Edital e pode ser mudado de tópico (opcional)
  await pg.goto(B+'/#disciplinas');await pg.waitForSelector('.region');
  ok(/Arquivos sem tópico/.test(await txt('.main')),'o grupo Sem tópico aparece no Edital');
  await pg.click('[data-top="'+SEM+'"]');await pg.waitForSelector('select[data-mover]');
  const idm=await pg.$eval('select[data-mover]',e=>e.dataset.mover);
  await pg.selectOption('select[data-mover]',ENG);
  await aguarda(id=>CONT.arquivo(id)&&CONT.arquivo(id).topico_id==='c64b438b-0cb9-4b7a-ae76-463e2414ef5c',idm);
  ok(true,'mudar o arquivo de tópico é opcional e funciona');

  // 4. offline: sobe o arquivo, depois a rede volta e tudo segue sozinho
  await sleep(300);await esperarAuto(pg,60000);
  const nCartAntes=await pg.evaluate(()=>SRS.todos().length),tiposAntes=(await tipos()).length;
  await ctx.setOffline(true);await sleep(300);
  await pg.goto(B+'/#disciplinas').catch(()=>{});await pg.waitForSelector('#imp-arquivos');
  await pg.setInputFiles('#imp-arquivos',['fx/anotacoes-seguranca.txt']);
  await aguarda(()=>CONT.arquivosDe(CONT.SEM_TOPICO).some(a=>a.nome==='anotacoes-seguranca.txt'&&a.status!=='extraindo'),null,30000);
  await sleep(1500);
  ok((await tipos()).length===tiposAntes&&(await topDe('anotacoes-seguranca.txt')).t===SEM,'offline: o arquivo é guardado e nada é pedido à IA');
  ok(/Sem tópico/.test(await txt('.main')),'offline: o Edital mostra que o arquivo espera para ser organizado (grupo Sem tópico)');
  await ctx.setOffline(false);
  await aguarda(()=>{const a=CONT.arquivosDe(CONT.SEM_TOPICO).find(x=>x.nome==='anotacoes-seguranca.txt');return !a},null,60000);
  await esperarAuto(pg,60000);
  const ex=await topDe('anotacoes-seguranca.txt');
  ok(!!ex&&ex.t!==SEM,'a rede voltou: o arquivo foi classificado sozinho ('+ex.c+')');
  ok((await tipos()).slice(tiposAntes).includes('classificar')&&(await pg.evaluate(()=>SRS.todos().length))>nCartAntes,'e os cartões dele começaram a ser gerados sozinhos');

  // 5. Iniciar antes da missão estar pronta: mostra o progresso e entra sozinho
  await iaCfg('iaatraso','ms=2500');
  await pg.evaluate(async()=>{const e=await DB.get('estado');e.diaMissao='2000-01-01';e.miss=null;e.prox=null;e.started=false;e.done=false;await DB.set('estado',e)});
  await pg.goto(B+'/#inicio');await pg.reload();await pg.waitForSelector('.brief');
  await pg.waitForSelector('#start');await pg.click('#start');
  await pg.waitForFunction(()=>{const b=document.getElementById('start');return b&&b.disabled&&/Preparando/.test(b.textContent)},null,{timeout:8000});
  ok(/abre sozinha/.test(await txt('.brief'))&&(await pg.$$('.mst-l li')).length===2,'tocou antes de ficar pronta: mostra o progresso e avisa que abre sozinha');
  await pg.waitForSelector('#next',{timeout:30000}).catch(async e=>{console.log('DEBUG5',await txt('.brief'));throw e});
  ok(await pg.evaluate(()=>location.hash==='#sessao'),'a missão abriu sozinha no mapa, com um toque só');
  await iaCfg('iaatraso','ms=0');

  ok(await pg.evaluate(()=>document.documentElement.scrollWidth<=window.innerWidth+1),'sem rolagem horizontal');
  ok(erros.length===0,'sem erros no navegador '+erros.join(' | '));
  await ctx.close();
 }
 await br.close();console.log(falhas?('FALHAS: '+falhas):'TUDO OK');process.exit(falhas?1:0);
})();
