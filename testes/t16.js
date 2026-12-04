// Atualização versionada do catálogo (infraestrutura de ATUALIZACOES, hoje sem nenhuma versão ativa): o app nasce vazio e uma atualização,
// quando existir, só acrescenta por UUID, sem duplicar, sem alterar nem apagar o que o usuário tem, sem recriar tópico em disciplina removida.
// Também confere o catálogo de teste (semear, os 32 tópicos de prioridade.json) e que o plano não quebra com ids que não estão no prioridade.json.
const {chromium}=require('playwright');
const fs=require('fs'),path=require('path');
const {B,sleep,semear}=require('./lib');
const RAIZ=process.env.REPO||path.resolve(__dirname,'..');
const J=JSON.parse(fs.readFileSync(path.join(RAIZ,'prioridade.json'),'utf8'));
let falhas=0;const ok=(c,m)=>{console.log((c?'OK   ':'FALHA ')+m);if(!c)falhas++};
const fake=async()=>(await fetch(B+'/__fake')).json();
const TODOS=Object.keys(J.topicos);
const REDES='598b400e-212d-469f-b44d-73bc090722c0',LIC='2b7890cd-a28d-44e9-9aa8-5e51727acfba';
const DC='640e27ee-efc2-4405-ab03-8a5d5c0de446',EST='baf9d290-e606-43a4-92f9-cd9575da029f',SO='2ca5db67-54dd-475a-a8cd-93aa13625c23';
const ativos=(pg)=>pg.evaluate(()=>{const l=[];CONT.discs().filter(d=>d.id!==CONT.SEM_DISC).forEach(d=>d.t.forEach(t=>l.push({id:t[3],nome:t[0],did:d.id,dn:d.n})));return l});

(async()=>{
 const br=await chromium.launch();
 for(const [nomeV,vp] of [['tablet',{width:1024,height:768}],['celular',{width:390,height:844}]]){
  console.log('== '+nomeV);await fetch(B+'/__reset');
  const ctx=await br.newContext({viewport:vp,serviceWorkers:'block'});const pg=await ctx.newPage();
  const erros=[];pg.on('pageerror',e=>erros.push(e.message));
  pg.on('console',m=>{if(m.type()==='error'&&!/fonts|ERR_FAILED|ERR_INTERNET|Failed to load resource/.test(m.text()))erros.push('console: '+m.text())});
  await pg.route(/fonts\.(googleapis|gstatic)\.com/,r=>r.abort());
  await pg.goto(B);await pg.fill('#gc','1234');await pg.click('#gf button');await pg.waitForSelector('.brief');

  // ---- app puro: nada de semente nem de atualização embutida
  ok((await ativos(pg)).length===0,'aparelho novo: nenhum tópico (sem semente embutida)');
  ok(await pg.evaluate(()=>CONT.atualizarCatalogo())===0,'sem nenhuma versão ativa, a atualização não faz nada');
  ok(!(await pg.evaluate(()=>DB.get('catalogo_semeado')))&&!(await pg.evaluate(()=>DB.get('ementa_v2'))),'nenhuma flag de semente ou de ementa_v2');
  ok((await fake()).eventos.filter(e=>e.tipo==='topico_salvo'||e.tipo==='disciplina_salva').length===0,'nada de catálogo é enviado ao servidor sozinho');

  // ---- catálogo de teste: 32 tópicos de prioridade.json
  await semear(pg);
  let l=await ativos(pg);
  const porId={};l.forEach(t=>{porId[t.id]=t});
  ok(l.length===32&&TODOS.every(i=>porId[i]),'catálogo de teste: 32 tópicos, todos os de prioridade.json');
  ok(TODOS.every(i=>porId[i].nome===J.topicos[i].nome),'nome de cada tópico bate com o de prioridade.json');
  await pg.goto(B+'/#disciplinas');await pg.waitForSelector('.node');await sleep(800);
  const t=await pg.evaluate(()=>document.querySelector('#app').innerText);
  ok(await pg.$$eval('.node .selo',e=>e.length)===32,'cada um dos 32 tópicos tem selo de prioridade');
  ok(/de 32 tópicos/.test(t)&&!/[—–]/.test(t),'resumo do plano conta 32 tópicos, sem travessão');

  // ---- ids que NÃO estão em prioridade.json: o plano não quebra
  const ex=await pg.evaluate(async()=>{
   const d=await CONT.addDisciplina('Disciplina de fora do plano');
   const t1=await CONT.addTopico(d.id,'Tópico sem peso 1');
   return {d:d.id,t:t1.id};
  });
  await pg.goto(B+'/#disciplinas');await pg.waitForSelector('.node');await sleep(500);
  const sel=await pg.evaluate(id=>({tem:!!CONT.topico(id)}),ex.t);
  ok(sel.tem&&erros.length===0,'tópico sem peso no prioridade.json é aceito sem erro (tratado como médio)');

  // ---- personalizações do usuário e uma atualização versionada (lista explícita)
  const antes=await pg.evaluate(async(a)=>{
   const [REDES,LIC,DC,EST]=a;
   const r=await DB.col('topicos').get(REDES);r.nome='Redes (meu nome)';await DB.col('topicos').put(r);
   await CONT.removerTopico(LIC);
   const inf=CONT.discs().find(d=>d.n==='Informática');
   await CONT.addTopico(inf.id,'Meu tópico próprio');
   await CONT.importar(new File(['Texto de teste do usuário sobre redes. Segunda frase.'],'meu-arquivo.txt',{type:'text/plain'}),REDES);
   // dois tópicos "novos" já existem no aparelho (um renomeado, outro removido): a atualização não pode mexer neles
   const ger=CONT.discs().find(d=>d.n==='Conhecimentos gerais');
   await CONT.removerTopico(DC);
   const e=await DB.col('topicos').get(EST);e.nome='Estatística (meu nome)';await DB.col('topicos').put(e);
   return {arqs:CONT.arquivosDe(REDES).length,gid:ger.id,iid:inf.id};
  },[REDES,LIC,DC,EST]);
  ok(antes.arqs===1,'preparo: um arquivo no tópico Redes e segurança');
  await sleep(1200);await fetch(B+'/__reset');   // servidor limpo: só o que a atualização enviar aparece
  await pg.evaluate(()=>SYNC.enviar());
  const u=[{flag:'teste_v2',disciplinas:[['11111111-1111-4111-8111-111111111111','Disciplina futura',9]],topicos:[
   ['11111111-1111-4111-8111-111111111111','22222222-2222-4222-8222-222222222222','Tópico da disciplina futura'],
   [antes.iid,'33333333-3333-4333-8333-333333333333','Tópico futuro de Informática'],
   [antes.gid,DC,'Direito Constitucional'],[antes.gid,EST,'Estatística'],
   ['99999999-9999-4999-8999-999999999999','55555555-5555-4555-8555-555555555555','Tópico de disciplina que não existe']]}];
  const rr=await pg.evaluate(async(u)=>{const n1=await CONT.atualizarCatalogo(u),n2=await CONT.atualizarCatalogo(u);return {n1,n2,flag:await DB.get('teste_v2')}},u);
  ok(rr.n1===3&&rr.n2===0&&rr.flag===true,'atualização: acrescenta disciplina e 2 tópicos (3 eventos), não repete ('+rr.n1+', '+rr.n2+')');
  l=await ativos(pg);const p2={};l.forEach(x=>{p2[x.id]=x});
  ok(new Set(l.map(x=>x.id)).size===l.length,'nenhum tópico repetido');
  ok(p2[REDES]&&p2[REDES].nome==='Redes (meu nome)','nome editado pelo usuário foi preservado');
  ok(!p2[LIC]&&!p2[DC],'tópicos removidos pelo usuário continuam removidos (não recriados)');
  ok(p2[EST]&&p2[EST].nome==='Estatística (meu nome)','tópico já existente e renomeado não foi alterado');
  ok(!!l.find(x=>x.nome==='Meu tópico próprio')&&!!l.find(x=>x.nome==='Tópico futuro de Informática'),'tópico próprio continua, tópico novo entrou na disciplina existente');
  ok(!p2['55555555-5555-4555-8555-555555555555'],'tópico de disciplina inexistente não é criado');
  ok(await pg.evaluate((r)=>CONT.arquivosDe(r).length===1&&CONT.arquivosDe(r)[0].nome==='meu-arquivo.txt',REDES),'arquivo do usuário continua no tópico');
  const ord=await pg.evaluate(()=>CONT.discs().filter(d=>d.id!==CONT.SEM_DISC).map(d=>d.n));
  ok(ord[ord.length-1]==='Disciplina futura','disciplina nova entra no fim');
  await sleep(1500);
  const f=await fake();
  ok(f.top['22222222-2222-4222-8222-222222222222']&&f.top['33333333-3333-4333-8333-333333333333']&&f.disc['11111111-1111-4111-8111-111111111111']&&!f.top[DC]&&!f.top[EST],'eventos do que foi acrescentado chegaram ao servidor, e só eles');
  await pg.reload();await pg.waitForSelector('.brief');await sleep(1200);
  ok(await pg.evaluate(u=>CONT.atualizarCatalogo(u),u)===0&&(await ativos(pg)).length===l.length,'reabrir e rodar de novo não acrescenta nada');
  ok(erros.length===0,'sem erros no navegador '+erros.join(' | '));
  await ctx.close();
 }
 await br.close();console.log(falhas?('FALHAS: '+falhas):'TUDO OK');process.exit(falhas?1:0);
})();
