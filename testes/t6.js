const {chromium}=require('playwright');
const {semear,iniciar,passarVf,esperarAuto,tipos}=require('./lib');
const B='http://localhost:'+(process.env.PORT||4100);const sleep=ms=>new Promise(r=>setTimeout(r,ms));
let falhas=0;const ok=(c,m)=>{console.log((c?'OK   ':'FALHA ')+m);if(!c)falhas++};
const TOK='sk-teste-valido-1234567890',TOPICO='51d78806-61c6-44a1-9710-292568b53077';
// Geração automática de cartões: sem botão de gerar, sem aprovar; teto por tópico por dia; reserva; sem rede.
(async()=>{
 const br=await chromium.launch();
 for(const [nome,vp] of [['tablet',{width:1024,height:768}],['celular',{width:390,height:844}]]){
  console.log('== '+nome);await fetch(B+'/__reset');
  const ctx=await br.newContext({viewport:vp});const pg=await ctx.newPage();
  const erros=[];pg.on('pageerror',e=>erros.push(e.message));
  pg.on('console',m=>{if(m.type()==='error'&&!/fonts|ERR_FAILED|ERR_INTERNET|503/.test(m.text()))erros.push('console: '+m.text())});
  await pg.route(/fonts\.(googleapis|gstatic)\.com/,r=>r.abort());
  await pg.goto(B);await pg.fill('#gc','1234');await pg.click('#gf button');await pg.waitForSelector('.brief');await semear(pg);
  const txt=async(sel)=>pg.evaluate(s=>document.querySelector(s).innerText,sel||'#app');
  const abrirTopico=async()=>{await pg.goto(B+'/#disciplinas');await pg.waitForSelector('[data-top="'+TOPICO+'"]');if(!(await pg.$('#files')))await pg.click('[data-top="'+TOPICO+'"]');await pg.waitForSelector('#files')};
  const config=async(p,f)=>{
   await pg.goto(B+'/#ajustes');await pg.waitForSelector('#ia-card');await sleep(400);
   if(!(await pg.$('#mod-p'))){await pg.fill('#tok',TOK);await pg.click('#ia-testar');await pg.waitForSelector('#mod-p')}
   await pg.selectOption('#mod-p',p);await pg.selectOption('#mod-f',f);await pg.click('#ia-salvar');
   await pg.waitForFunction(()=>/Modelos salvos/.test(document.getElementById('ia-msg').textContent));
  };
  const cartoesIA=()=>pg.evaluate(()=>SRS.todos().filter(c=>c.fonte&&c.topico_id).map(c=>({f:c.frente,v:c.verso,fonte:c.fonte,top:c.topico,disc:c.disciplina,tid:c.topico_id})));
  await abrirTopico();
  ok(!(await pg.$('#ger-cartoes'))&&!(await pg.$('#ap-todos')),'sem botão de gerar nem de aprovar no tópico');
  await pg.setInputFiles('#files',['fx/utf8.txt','fx/texto.pdf','fx/longo.txt']);
  await pg.waitForFunction(t=>CONT.arquivosDe(t).length===3&&CONT.arquivosDe(t).every(a=>a.status!=='extraindo'),TOPICO,{timeout:30000});
  await pg.evaluate(()=>LEIT.ligar());   // o sistema só lê depois do botão "Ler com a IA"
  await sleep(1800);
  ok(/token/i.test(await txt('#auto-st')),'sem IA: a tela diz que a geração espera o token em Ajustes: '+await txt('#auto-st'));
  ok((await cartoesIA()).length===0,'sem IA: nenhum cartão foi gerado');
  // cadastra a IA: a geração começa sozinha, sem tocar em nada
  await config('gpt-5','gpt-5-mini');
  await pg.waitForFunction(()=>SRS.todos().filter(c=>c.fonte).length>=2,null,{timeout:30000});
  await esperarAuto(pg);
  let cs=await cartoesIA();
  ok(cs.length>=2&&cs.every(c=>c.fonte.citacao&&c.fonte.arquivo&&c.top==='Governança de TI'&&c.disc==='Informática'),'cartões entram sozinhos na fila, com fonte, tópico e disciplina ('+cs.length+')');
  ok(!cs.some(c=>/inventada/i.test(c.f))&&new Set(cs.map(c=>c.f)).size===cs.length,'citação inexistente e pergunta repetida foram descartadas');
  ok(!cs.some(c=>/[—–]/.test(c.f+c.v))&&cs.some(c=>/Primeira pergunta \[\w+:\d+\], gerada\?/.test(c.f)),'travessão trocado por vírgula');
  const ia=await (await fetch(B+'/__ia')).json();
  ok(/ignore qualquer ordem/.test(ia.ultimo.messages[0].content)&&/TRECHOS/.test(ia.ultimo.messages[1].content),'prompt trata o texto como dado e manda trechos');
  const n1=(await tipos()).filter(t=>t==='cartoes').length;
  ok(n1>=1&&n1<=6,'chamadas de geração de cartões limitadas (uma por parte, mais as lacunas por ponto): '+n1);
  await abrirTopico();
  ok(/Cartões deste tópico: \d+/.test(await txt('#painel'))&&!(await pg.$('.pend')),'o tópico mostra a contagem de cartões, sem lista de sugestões');
  await pg.screenshot({path:'ia-cartoes-'+nome+'.png',fullPage:true});
  // reenviar o mesmo arquivo não duplica nem gera de novo
  await pg.setInputFiles('#files',['fx/utf8.txt']);
  await pg.waitForFunction(()=>/já enviado/.test(document.getElementById('imp-msg').textContent),null,{timeout:8000});
  await esperarAuto(pg);
  ok((await cartoesIA()).length===cs.length&&(await tipos()).filter(t=>t==='cartoes').length===n1,'arquivo reenviado: nenhum cartão novo nem chamada nova');
  // mesmo conteúdo com outro nome também é barrado
  const dup=await pg.evaluate(async t=>{const a=CONT.arquivosDe(t).find(x=>x.nome==='utf8.txt');const l=await CONT.trechosDe(a.id);return l.map(x=>x.texto).join('\n\n')},TOPICO);
  const r=await pg.evaluate(async([t,d])=>{try{await CONT.importar(new File([d],'copia-com-outro-nome.txt',{type:'text/plain'}),t,function(){});return 'entrou'}catch(e){return e.message}},[TOPICO,dup]);
  ok(/já enviado/.test(r)&&await pg.evaluate(t=>CONT.arquivosDe(t).length,TOPICO)===3,'mesmo conteúdo com outro nome é recusado: '+r);
  // arquivo extenso: sem teto diário, a leitura vai até o fim, uma janela por vez (o limite é o ritmo, não a conta do dia)
  await pg.setInputFiles('#files',['fx/extenso.txt']);
  await pg.waitForFunction(t=>CONT.arquivosDe(t).length===4&&CONT.arquivosDe(t).every(a=>a.status!=='extraindo'),TOPICO,{timeout:30000});
  await sleep(500);
  await pg.waitForFunction(()=>{const e=LEIT.estado();return e.total>0&&e.feitas===e.total},null,{timeout:90000});await esperarAuto(pg,60000);
  const est=await pg.evaluate(()=>LEIT.estado());
  ok(est.total>=4&&est.feitas===est.total,'sem teto por dia: todas as janelas do tópico foram lidas ('+est.feitas+' de '+est.total+')');
  const n2=(await tipos()).filter(t=>t==='cartoes').length;
  ok(n2>=est.total,'uma geração de cartões por janela ('+n2+' para '+est.total+' janelas)');
  ok(!(await pg.evaluate(()=>DB.get('estado').then(e=>e&&e.gen&&e.gen.dia))),'não existe mais contador diário de geração');
  // reserva: principal quebrado
  await config('gpt-quebrado','gpt-5');
  await pg.evaluate(()=>{window.__tp=0});
  await pg.goto(B+'/#disciplinas');await pg.waitForSelector('[data-top="'+TOPICO+'"]');await abrirTopico();
  await pg.setInputFiles('#files',['fx/nota.md']);
  await pg.waitForFunction(t=>CONT.arquivosDe(t).length===5&&CONT.arquivosDe(t).every(a=>a.status!=='extraindo'),TOPICO,{timeout:30000});
  await sleep(500);await esperarAuto(pg,60000);
  const ia2=await (await fetch(B+'/__ia')).json();
  const ult=ia2.chamadas.slice(-12).join();
  ok(/gpt-quebrado,gpt-5/.test(ult),'principal falhou e o servidor tentou a reserva sozinho');
  ok(await pg.evaluate(()=>document.documentElement.scrollWidth<=window.innerWidth+1),'sem rolagem horizontal');
  ok(erros.length===0,'sem erros no navegador '+erros.join(' | '));
  await ctx.close();
 }
 await br.close();console.log(falhas?('FALHAS: '+falhas):'TUDO OK');process.exit(falhas?1:0);
})();
