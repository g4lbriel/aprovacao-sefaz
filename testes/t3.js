const {chromium}=require('playwright');const fs=require('fs');const {semear}=require('./lib');
const B='http://localhost:'+(process.env.PORT||4100);
const fake=async()=>(await fetch(B+'/__fake')).json();
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
let falhas=0;const ok=(c,m)=>{console.log((c?'OK   ':'FALHA ')+m);if(!c)falhas++};
(async()=>{
 const br=await chromium.launch();
 for(const [nome,vp,offline] of [['tablet',{width:1024,height:768},false],['celular',{width:390,height:844},true]]){
  console.log('== '+nome+(offline?' (envio de arquivos offline)':''));
  await fetch(B+'/__reset');
  const ctx=await br.newContext({viewport:vp});
  const pg=await ctx.newPage();
  const erros=[];pg.on('pageerror',e=>erros.push(e.message));
  pg.on('console',m=>{if(m.type()==='error'&&!/fonts|ERR_FAILED|ERR_INTERNET/.test(m.text()))erros.push('console: '+m.text())});
  await pg.route(/fonts\.(googleapis|gstatic)\.com/,r=>r.abort());
  await pg.goto(B);await pg.fill('#gc','1234');await pg.click('#gf button');await pg.waitForSelector('.brief');await semear(pg);
  await pg.goto(B+'/#disciplinas');await pg.waitForSelector('.region');await sleep(2000);
  ok((await pg.$$('.region')).length===4,'4 disciplinas de exemplo semeadas');
  let f=await fake();
  ok(Object.keys(f.disc).length===4&&Object.keys(f.top).length===32,'catálogo chegou ao servidor (4 disciplinas, 32 tópicos: 16 da semente e 16 da atualização ementa_v2)');
  // Nova disciplina
  await pg.click('#add');await pg.waitForSelector('#dlg[open]');
  await pg.fill('#d-nome','Direito Administrativo');await pg.fill('#d-q','10');
  await pg.click('#dlg-f button[type=submit]');await pg.waitForSelector('#dlg',{state:'detached'});
  ok((await pg.$$('.region')).length===5,'nova disciplina aparece');
  await pg.click('#add');await pg.waitForSelector('#dlg[open]');await pg.fill('#d-nome','direito administrativo');await pg.click('#dlg-f button[type=submit]');
  await pg.waitForSelector('#dlg .err');
  ok((await pg.textContent('#dlg .err')).includes('Já existe'),'nome repetido é recusado: '+(await pg.textContent('#dlg .err')));
  await pg.click('#dlg-c');
  // Novo tópico
  const did=await pg.evaluate(()=>CONT.discs().find(d=>d.n==='Direito Administrativo').id);
  await pg.click('[data-novo-top="'+did+'"]');await pg.waitForSelector('#dlg[open]');await pg.fill('#t-nome','Atos administrativos');
  await pg.click('#dlg-f button[type=submit]');await pg.waitForSelector('#files');
  ok((await pg.textContent('#painel h2')).includes('Atos administrativos'),'tópico criado e painel de arquivos aberto');
  await pg.evaluate(()=>{window.__tid=document.getElementById('files').dataset.topico});
  if(offline){await ctx.setOffline(true);await sleep(300)}
  // upload válidos
  await pg.setInputFiles('#files',['fx/texto.pdf','fx/utf8.txt','fx/latin1.txt','fx/nota.md','fx/escaneado.pdf']);
  await pg.waitForFunction(()=>CONT.arquivosDe(window.__tid).length===5&&CONT.arquivosDe(window.__tid).every(a=>a.status!=='extraindo'),null,{timeout:30000});
  await sleep(500);
  const arqs=await pg.evaluate(()=>CONT.arquivosDe(window.__tid).map(a=>({n:a.nome,t:a.tipo,pag:a.paginas,tr:a.total_trechos,sem:a.sem_texto,id:a.id})));
  const por=Object.fromEntries(arqs.map(a=>[a.n,a]));
  ok(por['texto.pdf'].pag===3&&por['texto.pdf'].tr>=3,'PDF de 3 páginas: '+por['texto.pdf'].tr+' trechos');
  ok(por['escaneado.pdf'].sem===true&&por['escaneado.pdf'].tr===0,'PDF sem texto marcado como "sem texto"');
  ok(por['utf8.txt'].tr>=1&&por['latin1.txt'].tr>=1&&por['nota.md'].tr>=2,'TXT, MD e TXT em Latin-1 lidos ('+['utf8.txt','latin1.txt','nota.md'].map(n=>por[n].tr).join(', ')+' trechos)');
  const txt=await pg.evaluate(async(id)=>{const l=await CONT.trechosDe(id);return l.map(x=>x.texto).join(' ')},por['latin1.txt'].id);
  ok(/Licitação e contratos/.test(txt)&&/Ação, função, não/.test(txt),'acentos preservados no TXT Latin-1');
  const pdfTxt=await pg.evaluate(async(id)=>{const l=await CONT.trechosDe(id);return {t:l.map(x=>x.texto).join(' '),p:l.map(x=>x.pagina)}},por['texto.pdf'].id);
  ok(/Segunda página/.test(pdfTxt.t)&&/legalidade, impessoalidade/.test(pdfTxt.t)&&/Ação, função, não, são, coração/.test(pdfTxt.t),'texto do PDF extraído com acentos');
  ok(pdfTxt.p.includes(1)&&pdfTxt.p.includes(2)&&pdfTxt.p.includes(3),'trechos do PDF trazem a página de origem');
  // rejeitados
  await pg.setInputFiles('#files',['fx/falso.pdf','fx/planilha.docx']);
  await pg.waitForFunction(()=>/formato não aceito/i.test(document.getElementById('imp-msg').textContent),null,{timeout:15000});
  const msg=await pg.textContent('#imp-msg');
  ok(/falso\.pdf: [^.]+\./.test(msg)&&/planilha\.docx: formato não aceito/.test(msg),'arquivos inválidos recusados com motivo: '+msg.trim());
  ok(await pg.evaluate(()=>CONT.arquivosDe(window.__tid).length===5),'inválidos não ficam cadastrados');
  // duplicado
  await pg.setInputFiles('#files',['fx/utf8.txt']);
  await pg.waitForFunction(()=>/já enviado/.test(document.getElementById('imp-msg').textContent),null,{timeout:8000});
  ok(true,'arquivo repetido recusado');
  await pg.screenshot({path:'edital-'+nome+'.png',fullPage:true});
  // ver texto
  await pg.click('[data-ver-arq="'+por['texto.pdf'].id+'"]');await pg.waitForSelector('#texto-ver');
  ok((await pg.textContent('#texto-ver')).includes('Página 1'),'"Ver texto" mostra o trecho com a página');
  await pg.click('#fechar-ver');
  // sincronização
  const trLocal=arqs.reduce((s,a)=>s+a.tr,0);
  if(offline){
   f=await fake();ok(Object.keys(f.arq).length===0,'offline: nada de arquivo no servidor ainda');
   ok(await pg.evaluate(()=>CONT.pendentesEnvio())===5,'offline: 5 arquivos aguardando envio');
   await ctx.setOffline(false);
  }
  await pg.waitForFunction(()=>CONT.pendentesEnvio()===0,null,{timeout:20000}).catch(()=>{});
  await sleep(2500);
  f=await fake();
  const mine=Object.values(f.arq).filter(a=>por[a.nome]);
  ok(mine.length===5,'5 arquivos no servidor');
  ok(Object.keys(f.tre).length===trLocal,'trechos no servidor = locais ('+Object.keys(f.tre).length+'/'+trLocal+')');
  ok(arqs.every(a=>f.storage[a.id+'/original.'+a.t]>=fs.statSync('fx/'+a.n).size),'originais enviados ao Storage');
  ok(mine.every(a=>a.caminho&&a.enviado_em),'servidor registrou caminho e data de envio');
  ok(await pg.evaluate(()=>DB.col('blobs').todos().then(l=>l.length))===0,'cópia local do original apagada após o envio');
  ok(await pg.evaluate(()=>DB.contar())===0,'fila vazia');
  ok(Object.keys(f.top).length===33&&Object.keys(f.disc).length===5,'disciplina e tópico novos no servidor');
  // recarregar
  await pg.reload();await pg.waitForSelector('.region');await sleep(500);
  ok((await pg.$$('.region')).length===5,'após recarregar: 5 disciplinas (semente não repete)');
  await pg.waitForSelector('#files');await pg.evaluate(()=>{window.__tid=document.getElementById('files').dataset.topico});
  ok(await pg.evaluate(()=>CONT.arquivosDe(window.__tid).length)===5,'arquivos persistem');
  await sleep(1500);f=await fake();ok(Object.keys(f.disc).length===5,'servidor não duplicou a semente');
  // remover arquivo
  await pg.click('[data-rem-arq="'+por['nota.md'].id+'"]');await pg.waitForSelector('#dlg[open]');await pg.click('#dlg-f button[type=submit]');
  await pg.waitForFunction(()=>CONT.arquivosDe(window.__tid).length===4);await sleep(2000);f=await fake();
  ok(!!f.arq[por['nota.md'].id].removido_em,'remoção chegou ao servidor (removido_em)');
  ok(await pg.evaluate(async(id)=>(await DB.col('trechos').porIndice('arquivo_id',id)).length,por['nota.md'].id)===0,'texto local do arquivo removido foi apagado');
  // remover disciplina com tudo
  await pg.click('[data-rem-disc="'+did+'"]');await pg.waitForSelector('#dlg[open]');await pg.click('#dlg-f button[type=submit]');
  await pg.waitForFunction(()=>CONT.discs().length===4);await sleep(2500);f=await fake();
  ok(!!f.disc[did].removido_em&&Object.values(f.top).filter(t=>t.disciplina_id===did).every(t=>t.removido_em)&&mine.every(a=>f.arq[a.id].removido_em),'disciplina, tópicos e arquivos removidos no servidor');
  ok(erros.length===0,'sem erros no navegador '+erros.join(' | '));
  await ctx.close();
 }
 await br.close();
 console.log(falhas?('FALHAS: '+falhas):'TUDO OK');process.exit(falhas?1:0);
})();
