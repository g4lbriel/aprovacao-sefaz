// Atualização do catálogo (ementa_v2): aparelho que já tem catálogo recebe os tópicos novos, sem duplicar e sem mexer no que o usuário tinha.
const {chromium}=require('playwright');
const fs=require('fs'),path=require('path');
const {B,sleep}=require('./lib');
const RAIZ=process.env.REPO||path.resolve(__dirname,'..');
const J=JSON.parse(fs.readFileSync(path.join(RAIZ,'prioridade.json'),'utf8'));
let falhas=0;const ok=(c,m)=>{console.log((c?'OK   ':'FALHA ')+m);if(!c)falhas++};
const fake=async()=>(await fetch(B+'/__fake')).json();
// Os 16 tópicos da semente original (UUIDs fixos do catálogo de exemplo). Os outros 16 chegam pela atualização.
const SEMENTE=['a6e6b33f-9439-4b5f-b49b-4635b2190919','66b9e1b5-f8b8-47ad-808b-78545f065be4','51d78806-61c6-44a1-9710-292568b53077','c64b438b-0cb9-4b7a-ae76-463e2414ef5c','2e7ab762-4231-4709-a0fb-60094beff5ee','598b400e-212d-469f-b44d-73bc090722c0','a6fec585-b65d-4f35-aff6-2d4a73f60a92',
 '2471e0a6-f3de-41e5-ae3d-5869e0a40e7f','908275d8-5cc4-4f41-9084-a7a4c574469f','2b7890cd-a28d-44e9-9aa8-5e51727acfba','c469ce1c-f529-4732-b26e-3d2e3901c9b3','b51e0f93-043c-41b9-803a-b7f6ef3cd64e','cb0c933a-de5a-425e-abaa-3bc4a57f9f76',
 '9d5f019f-703b-4b5d-a758-250a8cda859d','812cc6e2-5910-483e-a004-a0aebd1cffe1','04e5fd1d-28a3-4952-aca4-db7b0201d859'];
const TODOS=Object.keys(J.topicos),NOVOS=TODOS.filter(i=>!SEMENTE.includes(i));
const REDES='598b400e-212d-469f-b44d-73bc090722c0',LIC='2b7890cd-a28d-44e9-9aa8-5e51727acfba';
const DC='640e27ee-efc2-4405-ab03-8a5d5c0de446',EST='baf9d290-e606-43a4-92f9-cd9575da029f',SO='2ca5db67-54dd-475a-a8cd-93aa13625c23';
const ativos=(pg)=>pg.evaluate(()=>{const l=[];CONT.discs().forEach(d=>d.t.forEach(t=>l.push({id:t[3],nome:t[0],did:d.id,dn:d.n})));return l});

(async()=>{
 console.log('== consistência do que a atualização acrescenta');
 ok(NOVOS.length===16&&TODOS.length===32,'prioridade.json tem 32 tópicos: 16 da semente e 16 novos');
 ok(NOVOS.every(i=>/^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/.test(i))&&new Set(TODOS).size===32,'UUIDs dos tópicos novos são v4 e distintos dos da semente');
 const br=await chromium.launch();
 for(const [nomeV,vp] of [['tablet',{width:1024,height:768}],['celular',{width:390,height:844}]]){
  console.log('== '+nomeV);await fetch(B+'/__reset');
  const ctx=await br.newContext({viewport:vp,serviceWorkers:'block'});const pg=await ctx.newPage();
  const erros=[];pg.on('pageerror',e=>erros.push(e.message));
  pg.on('console',m=>{if(m.type()==='error'&&!/fonts|ERR_FAILED|ERR_INTERNET/.test(m.text()))erros.push('console: '+m.text())});
  await pg.route(/fonts\.(googleapis|gstatic)\.com/,r=>r.abort());
  await pg.goto(B);await pg.fill('#gc','1234');await pg.click('#gf button');await pg.waitForSelector('.brief');
  await pg.goto(B+'/#disciplinas');await pg.waitForSelector('.node');await sleep(1500);

  // ---- aparelho novo: semente e atualização juntas
  let l=await ativos(pg);
  const porId={};l.forEach(t=>{porId[t.id]=t});
  ok(l.length===32&&Object.keys(porId).length===32&&TODOS.every(i=>porId[i]),'aparelho novo: 32 tópicos, todos os de prioridade.json, sem repetição');
  ok(TODOS.every(i=>porId[i].nome===J.topicos[i].nome),'nome de cada tópico bate com o de prioridade.json');
  ok(await pg.evaluate(()=>DB.get('ementa_v2')),'flag ementa_v2 gravada');
  const dn=(id)=>porId[id]&&porId[id].dn;
  ok(dn(SO)==='Informática'&&dn(DC)==='Conhecimentos gerais'&&dn('edc40fdf-582e-4eaf-b491-3ab9c41f6e7f')==='Gestão Organizacional','tópicos novos caem na disciplina certa (Informática, Gestão Organizacional, Conhecimentos gerais)');
  const t=await pg.evaluate(()=>document.querySelector('#app').innerText);
  ok(/Direito Constitucional/.test(t)&&/Noções de Igualdade Racial e de Gênero/.test(t)&&/Sistemas operacionais, virtualização e nuvem/.test(t)&&/Gestão de processos de trabalho/.test(t),'Edital mostra os tópicos novos');
  const selos=await pg.$$eval('.node .selo',e=>e.length);
  ok(selos===32,'cada um dos 32 tópicos tem selo de prioridade ('+selos+')');
  ok(new RegExp('de 32 tópicos').test(t)&&!/[—–]/.test(t),'resumo do plano conta 32 tópicos, sem travessão');
  ok(await pg.evaluate(()=>document.documentElement.scrollWidth<=window.innerWidth+1),'sem rolagem horizontal no Edital');
  await pg.screenshot({path:'ementa-edital-'+nomeV+'.png',fullPage:true});

  // ---- aparelho antigo: só a semente, com personalizações do usuário
  const antes=await pg.evaluate(async(a)=>{
   const [NOVOS,REDES,LIC,DC,EST]=a;
   // volta ao estado de antes da atualização: tira os tópicos novos e a flag
   for(const id of NOVOS)await DB.col('topicos').del(id);
   await DB.del('ementa_v2');
   // personalizações: renomeia um tópico da semente, remove outro, cria um próprio e envia um arquivo
   const r=await DB.col('topicos').get(REDES);r.nome='Redes (meu nome)';await DB.col('topicos').put(r);
   await CONT.removerTopico(LIC);
   const inf=CONT.discs().find(d=>d.n==='Informática');
   await CONT.addTopico(inf.id,'Meu tópico próprio');
   await CONT.importar(new File(['Texto de teste do usuário sobre redes. Segunda frase.'],'meu-arquivo.txt',{type:'text/plain'}),REDES);
   // dois tópicos novos já existem no aparelho (um renomeado, outro removido pelo usuário): a atualização não pode mexer neles
   const ger=CONT.discs().find(d=>d.n==='Conhecimentos gerais');
   const base={disciplina_id:ger.id,progresso:0,situacao:'Não iniciado',ordem:50};
   await DB.col('topicos').put(Object.assign({id:EST,nome:'Estatística (meu nome)'},base));
   await DB.col('topicos').put(Object.assign({id:DC,nome:'Direito Constitucional',removido:true},base));
   return {arqs:CONT.arquivosDe(REDES).length};
  },[NOVOS,REDES,LIC,DC,EST]);
  ok(antes.arqs===1,'preparo: o aparelho antigo tem um arquivo no tópico Redes e segurança');
  await sleep(1500);                    // deixa a fila do preparo subir
  await fetch(B+'/__reset');            // servidor limpo: só o que a atualização enviar daqui em diante aparece
  await pg.reload();await pg.waitForSelector('.node');
  await pg.waitForFunction(()=>CONT.topico('2ca5db67-54dd-475a-a8cd-93aa13625c23'),null,{timeout:15000});
  await sleep(2500);
  l=await ativos(pg);
  const ids=l.map(x=>x.id),por2={};l.forEach(x=>{por2[x.id]=x});
  ok(new Set(ids).size===ids.length,'nenhum tópico repetido depois da atualização');
  ok(NOVOS.filter(i=>i!==DC&&i!==EST).every(i=>por2[i]),'os 14 tópicos novos que faltavam foram acrescentados');
  ok(l.length===31,'31 tópicos ativos: 16 da semente menos 1 removido, mais 1 próprio, mais 15 novos menos o removido pelo usuário ('+l.length+')');
  ok(por2[REDES]&&por2[REDES].nome==='Redes (meu nome)','nome editado pelo usuário foi preservado');
  ok(!por2[LIC],'tópico removido pelo usuário continua removido');
  ok(!por2[DC]&&por2[EST]&&por2[EST].nome==='Estatística (meu nome)','tópico novo já existente, removido ou renomeado, não foi recriado nem alterado');
  ok(!!l.find(x=>x.nome==='Meu tópico próprio'),'tópico criado pelo usuário continua lá');
  ok(await pg.evaluate((r)=>CONT.arquivosDe(r).length===1&&CONT.arquivosDe(r)[0].nome==='meu-arquivo.txt',REDES),'arquivo do usuário continua no tópico');
  ok(await pg.evaluate(()=>DB.get('ementa_v2')),'flag ementa_v2 gravada de novo');
  // ordem: os novos vêm depois dos que já existiam na disciplina
  const ord=await pg.evaluate((a)=>{const inf=CONT.discs().find(d=>d.n==='Informática');return inf.t.map(x=>x[3])},[]);
  ok(ord.indexOf(SO)>ord.indexOf(REDES)&&ord.indexOf(SO)>ord.length-8,'tópicos novos entram no fim da disciplina, sem reordenar os antigos');
  // sincronização: só os 14 tópicos acrescentados sobem, com os mesmos campos do cadastro normal
  let f=await fake();
  const chaves=Object.keys(f.top);
  ok(NOVOS.filter(i=>i!==DC&&i!==EST).every(i=>f.top[i])&&!f.top[DC]&&!f.top[EST],'eventos topico_salvo dos 14 tópicos acrescentados chegaram ao servidor, e só deles ('+chaves.length+' no servidor)');
  const ex=f.top[SO];
  ok(ex&&ex.nome==='Sistemas operacionais, virtualização e nuvem'&&ex.situacao==='Não iniciado'&&ex.disciplina_id==='76c0d034-8003-45da-82b7-14d6e4f193fc','payload igual ao do cadastro normal (nome, situação, disciplina)');
  const nEv=f.eventos.filter(e=>e.tipo==='topico_salvo').length;
  ok(nEv===14,'14 eventos topico_salvo, um por tópico acrescentado ('+nEv+')');

  // ---- idempotência: abrir de novo não acrescenta nem emite nada
  await pg.reload();await pg.waitForSelector('.node');await sleep(2500);
  const l3=await ativos(pg);
  f=await fake();
  ok(l3.length===31,'depois de reabrir continuam 31 tópicos');
  ok(f.eventos.filter(e=>e.tipo==='topico_salvo').length===14,'reabrir não emite eventos de novo');
  ok((await pg.evaluate(()=>CONT.atualizarCatalogo()))===0,'rodar a atualização de novo não faz nada');

  // ---- futuras versões: disciplina nova, tópico novo, e nada em disciplina removida
  const r=await pg.evaluate(async()=>{
   const inf=CONT.discs().find(d=>d.n==='Informática');
   await CONT.addDisciplina('Disciplina que removi',3);
   const rem=CONT.discs().find(d=>d.n==='Disciplina que removi');await CONT.removerDisciplina(rem.id);
   const u=[{flag:'teste_v3',disciplinas:[['11111111-1111-4111-8111-111111111111','Disciplina futura',9]],topicos:[
    ['11111111-1111-4111-8111-111111111111','22222222-2222-4222-8222-222222222222','Tópico da disciplina futura'],
    [inf.id,'33333333-3333-4333-8333-333333333333','Tópico futuro de Informática'],
    [rem.id,'44444444-4444-4444-8444-444444444444','Tópico em disciplina removida'],
    ['99999999-9999-4999-8999-999999999999','55555555-5555-4555-8555-555555555555','Tópico de disciplina que não existe']]}];
   const n1=await CONT.atualizarCatalogo(u),n2=await CONT.atualizarCatalogo(u);
   const ds=CONT.discs(),fut=ds.find(d=>d.n==='Disciplina futura');
   return {n1:n1,n2:n2,fut:fut&&{q:fut.questoes,t:fut.t.map(x=>x[0])},inf:CONT.discs().find(d=>d.n==='Informática').t.some(x=>x[3]==='33333333-3333-4333-8333-333333333333'),
    rem:!!CONT.topico('44444444-4444-4444-8444-444444444444'),orf:!!CONT.topico('55555555-5555-4555-8555-555555555555'),flag:await DB.get('teste_v3'),ult:ds[ds.length-1].n};
  });
  ok(r.n1===3&&r.n2===0,'versão futura: acrescenta disciplina e 2 tópicos (3 eventos) e não repete ('+r.n1+', '+r.n2+')');
  ok(r.fut&&r.fut.q===9&&r.fut.t.length===1&&r.inf&&r.ult==='Disciplina futura','disciplina nova entra no fim com o tópico dela, e o tópico novo entra na disciplina existente');
  ok(!r.rem&&!r.orf&&r.flag===true,'não recria tópico em disciplina removida nem em disciplina inexistente');
  ok(erros.length===0,'sem erros no navegador '+erros.join(' | '));
  await ctx.close();
 }
 await br.close();console.log(falhas?('FALHAS: '+falhas):'TUDO OK');process.exit(falhas?1:0);
})();
