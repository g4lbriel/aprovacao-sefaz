const {chromium}=require('playwright');
const {preparar,iniciar}=require('./lib');
const B='http://localhost:'+(process.env.PORT||4100);
const fake=async()=>(await fetch(B+'/__fake')).json();
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
let falhas=0;const ok=(c,m)=>{console.log((c?'OK   ':'FALHA ')+m);if(!c)falhas++};
(async()=>{
 const br=await chromium.launch();
 for(const [nome,vp] of [['tablet',{width:1024,height:768}],['celular',{width:390,height:844}]]){
  console.log('== '+nome);await fetch(B+'/__reset');
  const ctx=await br.newContext({viewport:vp,serviceWorkers:'allow'});
  const pg=await ctx.newPage();
  const erros=[];pg.on('pageerror',e=>erros.push(e.message));
  await pg.route(/fonts\.(googleapis|gstatic)\.com/,r=>r.abort());
  await pg.goto(B);
  await pg.fill('#gc','1234');await pg.click('#gf button');
  await pg.waitForSelector('.brief');
  ok(await pg.evaluate(()=>!!localStorage.getItem('aprovacao-sefaz-token')),'token guardado após desbloqueio');
  await sleep(800);
  ok((await pg.textContent('#net')).includes('Online'),'menu mostra Online: '+(await pg.textContent('#net')).trim());
  // prepara a missão com os arquivos de verdade e deixa a fila esvaziar antes de ficar offline
  await preparar(pg);await iniciar(pg);await pg.click('#next');
  await pg.waitForSelector('[data-v]');await sleep(2500);
  const base0=(await fake()).eventos.length;await ctx.setOffline(true);await sleep(300);
  ok((await pg.textContent('#net')).includes('Sem rede'),'menu mostra Sem rede: '+(await pg.textContent('#net')).trim());
  await pg.click('[data-v="1"]');await sleep(300);
  await pg.click('#next');await pg.click('[data-v="0"]');await sleep(500);
  const fila=await pg.evaluate(()=>DB.contar());
  ok(fila>=2,'eventos offline ficam na fila ('+fila+')');
  ok((await pg.textContent('#net')).includes(fila+' na fila'),'menu mostra fila: '+(await pg.textContent('#net')).trim());
  await pg.screenshot({path:`off-${nome}.png`});
  // recarrega offline: estado precisa voltar do IndexedDB
  await pg.reload();await pg.waitForSelector('#next',{timeout:8000});
  ok(await pg.evaluate(()=>/Afirmação 2 de/.test(document.body.innerText)),'recarregou offline e manteve o progresso (afirmação 2)');
  ok((await pg.evaluate(()=>DB.contar()))===fila,'fila sobreviveu ao reload');
  let f=await fake();ok(f.eventos.length===base0,'nada novo no servidor enquanto offline ('+(f.eventos.length-base0)+')');
  const antes=base0;
  // volta online
  await ctx.setOffline(false);await sleep(2500);
  f=await fake();
  ok(await pg.evaluate(()=>DB.contar())===0,'fila esvaziou ao voltar a rede');
  ok(f.eventos.length-antes===fila,'servidor recebeu '+(f.eventos.length-antes)+' eventos novos (esperado '+fila+')');
  ok(f.estado.app&&f.estado.app.valor.step===1,'snapshot de estado chegou ao servidor');
  ok((await pg.textContent('#net')).includes('sincronizado'),'menu mostra sincronizado: '+(await pg.textContent('#net')).trim());
  // duplicação: reenvia os mesmos ids
  const ids=f.eventos.slice(-2).map(e=>({id:e.id,tipo:e.tipo,ts:e.ocorrido_em,payload:e.payload}));
  const tk=await pg.evaluate(()=>localStorage.getItem('aprovacao-sefaz-token'));
  for(let i=0;i<2;i++){const r=await fetch(B+'/api/sync',{method:'POST',headers:{'content-type':'application/json','x-token':tk},body:JSON.stringify({dispositivo:'x',eventos:ids})});await r.json()}
  const f2=await fake();ok(f2.eventos.length===f.eventos.length,'reenvio dos mesmos ids não duplica');
  // servidor falha: fila retém
  await fetch(B+'/__falhar?v=1');
  await pg.click('[data-v]').catch(()=>{});
  await pg.evaluate(()=>SYNC.registrar('teste_falha',{}));await sleep(1200);
  ok(await pg.evaluate(()=>DB.contar())>=1,'com servidor fora, evento fica na fila');
  ok((await pg.textContent('#net')).includes('Servidor sem resposta'),'menu mostra falha do servidor: '+(await pg.textContent('#net')).trim());
  await fetch(B+'/__falhar?v=0');
  await pg.evaluate(()=>SYNC.enviar());await sleep(1200);
  ok(await pg.evaluate(()=>DB.contar())===0,'recuperou depois da falha');
  // ajustes
  await pg.goto(B+'/#ajustes');await pg.waitForSelector('#st-pers');await sleep(500);
  await pg.screenshot({path:`ajustes-${nome}.png`,fullPage:true});
  console.log('  persistente:',await pg.textContent('#st-pers'));
  ok(erros.length===0,'sem erros de página '+erros.join('|'));
  await ctx.close();
 }
 await br.close();
 console.log(falhas?('FALHAS: '+falhas):'TUDO OK');process.exit(falhas?1:0);
})();
