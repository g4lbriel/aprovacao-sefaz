// Importação por zip e por pasta: hierarquia, ordem numérica, envelope, arquivo solto, ignorados, duplicados, estado "aguardando leitura",
// funcionamento offline e nenhuma chamada de IA durante a importação (mesmo com token e modelos cadastrados).
const {chromium}=require('playwright');
const fs=require('fs'),path=require('path'),os=require('os');
const {B,sleep,preparar,tipos,txt}=require('./lib');
const tc=(pg,s)=>pg.evaluate(x=>{const e=document.querySelector(x);return e?e.textContent:''},s);
const RAIZ=process.env.REPO||path.resolve(__dirname,'..');
const {zipSync,strToU8}=require(path.join(RAIZ,'vendor/fflate.umd.js'));
let falhas=0;const ok=(c,m)=>{console.log((c?'OK   ':'FALHA ')+m);if(!c)falhas++};
const fake=async()=>(await fetch(B+'/__fake')).json();
const FX=p=>fs.readFileSync(path.join(__dirname,'fx',p));
const P=n=>strToU8('Texto de estudo número '+n+'. '+('O princípio do assunto '+n+' explica o conceito e dá um exemplo concreto. ').repeat(12)+'\n\nSegundo parágrafo do arquivo '+n+', com mais uma ideia importante para fixar.\n');
const zip=o=>Buffer.from(zipSync(o));

// Zip com invólucro (pasta única que só contém pastas), prefixos numéricos, subpasta funda, arquivo solto na disciplina, arquivos de sistema e um formato não aceito.
const ZIP1=zip({
 'Concurso Sefaz/01 - Informática/01 - Banco de dados/modelo.md':P(1),
 'Concurso Sefaz/01 - Informática/01 - Banco de dados/Apostila/parte2.md':P(2),
 'Concurso Sefaz/01 - Informática/02 - Redes/redes.txt':P(3),
 'Concurso Sefaz/01 - Informática/geral.md':P(4),
 'Concurso Sefaz/02 - Raciocínio Lógico/Lógica/logica.md':P(5),
 'Concurso Sefaz/02 - Raciocínio Lógico/Lógica/planilha.docx':FX('planilha.docx'),
 'Concurso Sefaz/.DS_Store':strToU8('x'),
 '__MACOSX/Concurso Sefaz/._x':strToU8('x'),
 'Concurso Sefaz/01 - Informática/Thumbs.db':strToU8('x')
});
// Sem invólucro: arquivo solto na raiz (vai para Sem tópico) e disciplina já existente com outra grafia (reaproveita por nome normalizado).
const ZIP2=zip({
 'solto-na-raiz.txt':P(6),
 'informatica/BANCO DE DADOS/novo.md':P(7),
 'Direito/Tributário/ok.md':P(8),
 'Direito/Tributário/falso.pdf':FX('falso.pdf')
});
const ZIP3=zip({'Pasta Offline/Estatística/Básica/off.md':P(9)});

async function importar(pg,sel,arquivos,espera){
 await pg.goto(B+'/#disciplinas');await pg.waitForSelector('#envio');await sleep(200);
 await pg.setInputFiles(sel,arquivos);
 await pg.waitForFunction(re=>{const e=document.getElementById('imp-msg-g');return e&&new RegExp(re).test(e.textContent)&&!document.getElementById('imp-arquivos').disabled},espera,{timeout:60000});
 await sleep(500);
}
const msg=pg=>pg.$eval('#imp-msg-g',e=>e.textContent);
const discs=pg=>pg.evaluate(()=>CONT.discs().filter(d=>d.id!==CONT.SEM_DISC).map(d=>({n:d.n,t:d.t.map(t=>({nome:t[0],id:t[3],ar:CONT.arquivosDe(t[3]).map(a=>({nome:a.nome,lido:a.lido,tr:a.total_trechos,st:a.status}))}))})));

(async()=>{
 const br=await chromium.launch();
 for(const [nomeV,vp] of [['tablet',{width:1024,height:768}],['celular',{width:390,height:844}]]){
  console.log('== '+nomeV);await fetch(B+'/__reset');
  const ctx=await br.newContext({viewport:vp,serviceWorkers:'block'});const pg=await ctx.newPage();
  const erros=[];pg.on('pageerror',e=>erros.push(e.message));
  pg.on('console',m=>{if(m.type()==='error'&&!/fonts|ERR_FAILED|ERR_INTERNET|Failed to load resource/.test(m.text()))erros.push('console: '+m.text())});
  await pg.route(/fonts\.(googleapis|gstatic)\.com/,r=>r.abort());
  await pg.goto(B);await pg.fill('#gc','1234');await pg.click('#gf button');await pg.waitForSelector('.brief');

  console.log('-- app vazio e guia');
  ok(await pg.evaluate(()=>CONT.discs().filter(d=>d.id!==CONT.SEM_DISC).length)===0,'o app nasce sem disciplina nenhuma');
  ok(/Importe seu zip no Edital/.test(await txt(pg,'.brief')),'Início sem material mostra o guia "Importe seu zip no Edital"');
  await pg.goto(B+'/#disciplinas');await pg.waitForSelector('#envio');
  const ed0=await txt(pg,'#app');
  ok(/Importar zip ou pasta/.test(ed0),'Edital tem o card "Importar zip ou pasta"');
  ok(!/Conteúdo preparado|Carregar tudo/.test(ed0),'não existe mais "Conteúdo preparado" nem "Carregar tudo"');
  ok(!/—/.test(await txt(pg,'#envio')),'card de importação sem travessão');

  // Token e modelos cadastrados: mesmo assim a importação não pode chamar a IA.
  await preparar(pg,{semConteudo:true,semLer:true,semSemear:true});
  await fetch(B+'/__iareset');

  console.log('-- zip com invólucro');
  await importar(pg,'#imp-arquivos',{name:'concurso.zip',mimeType:'application/zip',buffer:ZIP1},'disciplina');
  let m1=await msg(pg);
  ok(/2 disciplinas, 4 tópicos, 5 arquivos/.test(m1),'resumo final: '+m1);
  ok(/1 ignorado/.test(m1)&&/planilha\.docx/.test(m1),'resumo lista o ignorado e o motivo ("planilha.docx")');
  ok(!/DS_Store|MACOSX|Thumbs/.test(m1),'arquivos de sistema somem sem aviso');
  let D=await discs(pg);
  ok(D.map(d=>d.n).join('|')==='Informática|Raciocínio Lógico','invólucro removido e prefixos numéricos fora do nome: '+D.map(d=>d.n).join('|'));
  ok(D[0].t.map(t=>t.nome).join('|')==='Banco de dados|Redes|Geral','tópicos na ordem do prefixo numérico, com "Geral" para o arquivo solto na disciplina: '+D[0].t.map(t=>t.nome).join('|'));
  ok(D[0].t[0].ar.map(a=>a.nome).sort().join('|')==='Apostila/parte2.md|modelo.md','subpasta funda continua no mesmo tópico, com o caminho no nome: '+D[0].t[0].ar.map(a=>a.nome).join(','));
  ok(D.every(d=>d.t.every(t=>t.ar.every(a=>a.lido===false&&a.tr>0&&a.st!=='extraindo'))),'todos os arquivos ficam com texto extraído e "aguardando leitura" (lido:false)');
  const ordem=await pg.evaluate(()=>CONT.discs().filter(d=>d.id!==CONT.SEM_DISC).map(d=>d.id).map(id=>CONT.disciplina(id).ordem));
  ok(ordem[0]<ordem[1],'ordem numérica gravada nas disciplinas');
  ok((await tipos()).length===0,'nenhuma chamada de IA durante a importação (mesmo com token e modelos)');
  ok(!(await pg.evaluate(()=>LEIT.ativo())),'a leitura não liga sozinha');
  const ed1=await txt(pg,'#app');
  ok(/aguardando leitura/i.test(ed1),'Edital mostra "aguardando leitura" nos tópicos');
  ok(/Ler com a IA/.test(ed1)&&/5 arquivos aguardando leitura/.test(ed1),'Edital oferece o botão "Ler com a IA" com o resumo (5 arquivos)');
  ok(!/—/.test(ed1),'Edital sem travessão');

  console.log('-- mesmo zip de novo completa só o que falta');
  const nArq0=await pg.evaluate(()=>CONT.todosArquivos().length);
  await importar(pg,'#imp-arquivos',{name:'concurso.zip',mimeType:'application/zip',buffer:ZIP1},'já estav');
  const m1b=await msg(pg);
  ok(/5 já estavam no aparelho/.test(m1b),'segunda importação: tudo "já estava no aparelho": '+m1b);
  D=await discs(pg);
  ok(await pg.evaluate(()=>CONT.todosArquivos().length)===nArq0&&D.length===2&&D[0].t.length===3,'nada duplicado: mesmas disciplinas, tópicos e arquivos');

  console.log('-- sem invólucro, solto na raiz, nome normalizado, falha de um arquivo');
  await importar(pg,'#imp-arquivos',{name:'segundo.zip',mimeType:'application/zip',buffer:ZIP2},'disciplina');
  const m2=await msg(pg);
  D=await discs(pg);
  ok(D.filter(d=>/^Inform/.test(d.n)).length===1,'"informatica/BANCO DE DADOS" reaproveita a disciplina e o tópico existentes (sem duplicar)');
  ok(D.find(d=>/^Inform/.test(d.n)).t.find(t=>t.nome==='Banco de dados').ar.some(a=>a.nome==='novo.md'),'arquivo novo entrou no tópico "Banco de dados" existente');
  const dir=D.find(d=>d.n==='Direito');
  ok(dir&&dir.t[0].nome==='Tributário'&&dir.t[0].ar.some(a=>a.nome==='ok.md'),'disciplina nova "Direito" com o tópico "Tributário" e o arquivo ok.md');
  const sem=await pg.evaluate(()=>CONT.arquivosDe(CONT.SEM_TOPICO).map(a=>({nome:a.nome,lido:a.lido,classif:a.classif})));
  ok(sem.length===1&&sem[0].nome==='solto-na-raiz.txt'&&sem[0].lido===false,'arquivo solto na raiz do zip vai para o grupo Sem tópico, aguardando');
  ok(/falso\.pdf/.test(m2)||dir.t[0].ar.some(a=>a.nome==='falso.pdf'),'PDF inválido tratado sem derrubar a importação: '+m2);
  ok((await tipos()).length===0,'ainda nenhuma chamada de IA (o arquivo solto só é classificado depois do botão)');

  console.log('-- pasta escolhida no seletor de pasta');
  const tmp=fs.mkdtempSync(path.join(os.tmpdir(),'imp-'));
  fs.mkdirSync(path.join(tmp,'Minha Pasta','01 - Auditoria','01 - Controle interno'),{recursive:true});
  fs.writeFileSync(path.join(tmp,'Minha Pasta','01 - Auditoria','01 - Controle interno','ci.md'),Buffer.from(P(10)));
  await importar(pg,'#imp-pasta',path.join(tmp,'Minha Pasta'),'1 disciplina, 1 tópico, 1 arquivo');
  D=await discs(pg);
  ok(D.some(d=>d.n==='Auditoria'&&d.t[0].nome==='Controle interno'),'pasta importada pelo seletor de pasta: Auditoria > Controle interno');

  console.log('-- offline');
  await ctx.setOffline(true);await sleep(300);
  await importar(pg,'#imp-arquivos',{name:'offline.zip',mimeType:'application/zip',buffer:ZIP3},'disciplina');
  D=await discs(pg);
  ok(D.some(d=>d.n==='Estatística'&&d.t[0].nome==='Básica'&&d.t[0].ar[0].nome==='off.md'),'importar funciona sem rede (zip aberto e texto extraído no aparelho)');
  await ctx.setOffline(false);
  // volta a rede: a fila sobe sozinha e os arquivos chegam ao servidor como "não lidos"
  await pg.evaluate(()=>SYNC.enviar());await sleep(2500);
  let f=await fake();
  const arqS=Object.values(f.arq);
  ok(arqS.length>=9&&arqS.every(a=>!a.lido_em),'servidor recebeu os arquivos, todos sem lido_em: '+arqS.length);
  ok(Object.keys(f.disc).length>=5&&Object.keys(f.top).length>=7,'disciplinas e tópicos sincronizados: '+Object.keys(f.disc).length+' e '+Object.keys(f.top).length);

  console.log('-- renomear disciplina e tópico');
  await pg.goto(B+'/#disciplinas');await pg.waitForSelector('[data-ren-disc]');
  const idD=await pg.evaluate(()=>CONT.discs().find(d=>d.n==='Direito').id);
  await pg.click('[data-ren-disc="'+idD+'"]');await pg.waitForSelector('#r-nome');
  await pg.fill('#r-nome','Direito Tributário e mais');await pg.click('.modal .btn.primary, dialog .btn.primary, [data-ok]');
  await pg.waitForFunction(()=>CONT.discs().some(d=>d.n==='Direito Tributário e mais'),null,{timeout:8000}).catch(()=>{});
  ok(await pg.evaluate(()=>CONT.discs().some(d=>d.n==='Direito Tributário e mais')),'renomear disciplina pelo botão discreto do Edital');

  ok(erros.length===0,'sem erros de página/console'+(erros.length?': '+erros.slice(0,3).join(' | '):''));
  await ctx.close();
 }
 await br.close();
 console.log(falhas?'FALHAS: '+falhas:'TUDO OK');process.exit(falhas?1:0);
})();
