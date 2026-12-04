const {chromium}=require('playwright');const fs=require('fs');
const B='http://localhost:'+(process.env.PORT||4100);const sleep=ms=>new Promise(r=>setTimeout(r,ms));
const fake=async()=>(await fetch(B+'/__fake')).json();
let falhas=0;const ok=(c,m)=>{console.log((c?'OK   ':'FALHA ')+m);if(!c)falhas++};
const MAN=JSON.parse(fs.readFileSync('/home/user/aprovacao-sefaz/conteudo/manifest.json','utf8')).arquivos;
const LOGICA='c469ce1c-f529-4732-b26e-3d2e3901c9b3';
(async()=>{
 const br=await chromium.launch();
 for(const [nome,vp] of [['tablet',{width:1024,height:768}],['celular',{width:390,height:844}]]){
  console.log('== '+nome);await fetch(B+'/__reset');
  const ctx=await br.newContext({viewport:vp});const pg=await ctx.newPage();
  const erros=[];pg.on('pageerror',e=>erros.push(e.message));
  pg.on('console',m=>{if(m.type()==='error'&&!/fonts|ERR_FAILED|ERR_INTERNET/.test(m.text()))erros.push('console: '+m.text())});
  await pg.route(/fonts\.(googleapis|gstatic)\.com/,r=>r.abort());
  await pg.goto(B);await pg.fill('#gc','1234');await pg.click('#gf button');await pg.waitForSelector('.brief');
  await pg.goto(B+'/#disciplinas');await pg.waitForSelector('#prep-todos',{timeout:15000});
  ok(new RegExp('Carregar tudo \\('+MAN.length+'\\)').test(await pg.textContent('#prep-todos')),'botão oferece os '+MAN.length+' arquivos do manifesto');
  // por tópico
  const nl=MAN.filter(x=>x.topico_id===LOGICA).length;
  await pg.click('[data-top="'+LOGICA+'"]');await pg.waitForSelector('#prep-topico');
  await pg.click('#prep-topico');
  await pg.waitForFunction(([t,n])=>CONT.arquivosDe(t).length===n&&CONT.arquivosDe(t).every(a=>a.status!=='extraindo'),[LOGICA,nl],{timeout:60000});
  await pg.waitForSelector('#prep-topico',{state:'detached',timeout:8000}).catch(()=>{});
  ok(!(await pg.$('#prep-topico')),'após carregar o tópico o botão some');
  const tr=await pg.evaluate(async t=>{const a=CONT.arquivosDe(t)[0];const l=await CONT.trechosDe(a.id);return {n:l.length,texto:l.map(x=>x.texto).join(' ').slice(0,3000),ok:!a.sem_texto}},LOGICA);
  ok(tr.ok&&tr.n>=5&&/proposi/i.test(tr.texto),'texto do arquivo foi lido e dividido em trechos ('+tr.n+' trechos)');
  // tudo
  await pg.click('#prep-todos');
  await pg.waitForFunction(m=>/arquivos? carregados?/.test((document.getElementById('prep-msg')||{}).textContent||''),MAN.length,{timeout:240000});
  const msg=await pg.textContent('#prep-msg');
  const total=await pg.evaluate(()=>CONT.discs().reduce((s,d)=>s+d.t.reduce((a,t)=>a+CONT.arquivosDe(t[3]).length,0),0));
  ok(total===MAN.length&&!/Falhas/.test(msg),'todos os arquivos carregados: '+total+'/'+MAN.length+' ('+msg+')');
  ok(await pg.$eval('#prep .chip',e=>/Tudo carregado/.test(e.textContent)),'selo "Tudo carregado"');
  await pg.screenshot({path:'prep-'+nome+'.png',fullPage:true});
  // sincronização
  await pg.waitForFunction(()=>CONT.pendentesEnvio()===0,null,{timeout:180000}).catch(()=>{});
  await sleep(3000);
  const f=await fake();
  const local=await pg.evaluate(()=>DB.col('trechos').todos().then(l=>l.length));
  ok(Object.keys(f.arq).length>=MAN.length&&Object.keys(f.tre).length===local,'servidor recebeu os arquivos e todos os trechos ('+Object.keys(f.tre).length+'/'+local+')');
  ok(Object.keys(f.storage).length>=MAN.length,'originais enviados ao Storage ('+Object.keys(f.storage).length+')');
  // recarregar: nada a carregar de novo
  await pg.reload();await pg.waitForSelector('.region');await sleep(1500);
  ok(!(await pg.$('#prep-todos')),'após recarregar, nada pendente');
  ok(await pg.evaluate(()=>document.documentElement.scrollWidth<=window.innerWidth+1),'sem rolagem horizontal');
  ok(erros.length===0,'sem erros no navegador '+erros.join(' | '));
  await ctx.close();
 }
 await br.close();console.log(falhas?('FALHAS: '+falhas):'TUDO OK');process.exit(falhas?1:0);
})();
