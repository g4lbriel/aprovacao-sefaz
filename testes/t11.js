// Plano por prioridade (Pareto): lógica pura em Node + tela no navegador.
const {chromium}=require('playwright');
const fs=require('fs'),path=require('path');
const {B,sleep,preparar,iniciar,semear}=require('./lib');
const RAIZ=process.env.REPO||path.resolve(__dirname,'..');
const PRIO=require(path.join(RAIZ,'prioridade.js'));
const J=JSON.parse(fs.readFileSync(path.join(RAIZ,'prioridade.json'),'utf8'));
let falhas=0;const ok=(c,m)=>{console.log((c?'OK   ':'FALHA ')+m);if(!c)falhas++};
const ES='2e7ab762-4231-4709-a0fb-60094beff5ee',GP='51d78806-61c6-44a1-9710-292568b53077',CONTAGEM='cb0c933a-de5a-425e-abaa-3bc4a57f9f76',REDES='598b400e-212d-469f-b44d-73bc090722c0';
// Variante dos pesos reais em que Contagem e probabilidade fica na cauda (os dados reais de hoje não deixam nenhum tópico fora do foco).
const NTOP=Object.keys(J.topicos).length;
const J2=JSON.parse(JSON.stringify(J));J2.topicos[CONTAGEM].peso=1;delete J2.topicos[CONTAGEM].forcar;
const pesosDe=(j)=>{const m={};Object.keys(j.topicos).forEach(i=>{m[i]={peso:j.topicos[i].peso,forcar:j.topicos[i].forcar}});return m};
const SEM_PESO='00000000-0000-4000-8000-000000000001';

(async()=>{
 // ---------- 1. Lógica pura ----------
 console.log('== lógica pura');
 const ids=Object.keys(J.topicos),pesos={};
 ids.forEach(i=>{pesos[i]={peso:J.topicos[i].peso}});
 const cReal=PRIO.classificar(pesosDe(J),J.parametros);
 ok(J.provisorio===true&&ids.length===NTOP&&J.total_pontos===175,'arquivo provisório, '+NTOP+' tópicos do catálogo, 175 pontos');
 ok(J.disciplinas.reduce((a,d)=>a+d.pontos,0)===175&&J.disciplinas.find(d=>d.id==='informatica').pontos===60,'pontos por disciplina somam 175 (Informática 60)');
 const cat=JSON.parse(fs.readFileSync(path.join(RAIZ,'docs/conteudo-ia-arquivado/manifest.json'),'utf8')).arquivos.map(a=>a.topico_id);
 ok([...new Set(cat)].every(t=>J.topicos[t]),'todo tópico do conteúdo preparado tem peso');
 const c=PRIO.classificar(pesos,J.parametros);
 const tot=ids.reduce((a,i)=>a+pesos[i].peso,0),nuc=ids.filter(i=>c.mapa[i].classe==='nucleo');
 const frac=nuc.reduce((a,i)=>a+pesos[i].peso,0)/tot;
 ok(Math.abs(frac-0.8)<0.06&&nuc.length<ids.length&&nuc.length>0,'núcleo soma cerca de 80% do peso: '+Math.round(frac*100)+'% com '+nuc.length+' de '+ids.length);
 const minN=Math.min(...nuc.map(i=>pesos[i].peso)),maxR=Math.max(...ids.filter(i=>c.mapa[i].classe!=='nucleo').map(i=>pesos[i].peso));
 ok(minN>maxR,'todo tópico do núcleo pesa mais que todo tópico fora dele');
 ok(ids.every(i=>J.topicos[i].prioridade===cReal.mapa[i].classe),'a classe gravada no arquivo bate com o cálculo (se falhar, rode node tools/gerar-prioridade.js)');
 ok(Object.values(J.topicos).every(t=>['baixa','media'].includes(t.confianca))&&/uma prova do cargo-alvo/.test(J.referencia.confianca||''),'confiança só baixa ou média e nota de que há uma única prova do cargo-alvo');
 ok(Array.isArray(J.sem_topico_no_catalogo)&&J.sem_topico_no_catalogo.some(e=>/Problemas de lógica/.test(e.nome)&&e.questoes===6),'assuntos sem tópico no catálogo ficam registrados (ex.: Problemas de lógica, 6 questões; os assuntos que ganharam tópico saem da lista)');
 ok(J.topicos['66b9e1b5-f8b8-47ad-808b-78545f065be4'].forcar==='complementar'&&J.topicos['51d78806-61c6-44a1-9710-292568b53077'].forcar==='complementar','Processos e BPMN e Governança de TI, que caíram na prova do cargo-alvo, nunca ficam fora do foco');
 ok(cReal.mapa[REDES].classe==='nucleo'&&cReal.mapa[REDES].pos===1&&cReal.mapa[ES].classe==='nucleo','Redes e segurança é o 1º do núcleo e Banco de dados está nele');
 const c2=PRIO.classificar(pesosDe(J2),J2.parametros);
 const pesos2={};ids.forEach(i=>{pesos2[i]={peso:J2.topicos[i].peso}});
 const nuc2=ids.filter(i=>c2.mapa[i].classe==='nucleo');
 ok(c2.mapa[CONTAGEM].classe==='fora_do_foco','numa variante com peso mínimo, Contagem e probabilidade cai na cauda (fora do foco)');
 const empate=PRIO.classificar({a:{peso:50},b:{peso:50},c:{peso:50},d:{peso:50},e:{peso:2}},{nucleo_alvo:0.8,cauda_fora:0.05});
 ok(['a','b','c','d'].every(k=>empate.mapa[k].classe===empate.mapa.a.classe)&&empate.mapa.e.classe==='fora_do_foco','empate de peso nunca é dividido; cauda pequena vai para fora do foco');
 const forc=PRIO.classificar({a:{peso:90},b:{peso:10,forcar:'nucleo'},c:{peso:1}},{nucleo_alvo:0.8,cauda_fora:0.05});
 ok(forc.mapa.b.classe==='nucleo','"forcar" vence o cálculo');
 ok(PRIO.normalizar(null)===null&&PRIO.normalizar({topicos:{x:{peso:'abc'},y:{peso:-3}}})===null&&!PRIO.configurar({}),'JSON inválido não quebra: devolve nulo');
 ok(PRIO.pronto()===false&&PRIO.escolher([{tid:ES,nome:'x',disc:'y'}],{})===undefined,'sem prioridade carregada, escolher devolve indefinido (o app usa a lógica antiga)');
 PRIO.configurar(J2);
 const iu=PRIO.info(SEM_PESO);
 ok(iu&&!iu.conhecido&&iu.classe==='complementar'&&iu.peso>0&&iu.peso<=100,'tópico sem peso é tratado como médio e complementar');
 const rs=PRIO.resumo(ids.concat([SEM_PESO]));
 ok(rs.n===NTOP+1&&rs.nucleo===nuc2.length&&rs.semPeso===1&&rs.nucleo+rs.complementar+rs.fora===NTOP+1,'resumo conta os tópicos por classe');

 // Simulação do planejador: um dia por parte, 2 partes por tópico, domínio 1 depois de lido.
 const nome=i=>J.topicos[i].nome,l=ids.map(i=>({tid:i,nome:nome(i),disc:J.topicos[i].disciplina}));
 const ordemPeso=nuc2.slice().sort((a,b)=>pesos2[b].peso-pesos2[a].peso||ids.indexOf(a)-ids.indexOf(b));
 const cob={},dom={};
 const passo=(a)=>{ // aplica o que concluirMissao faz
  let x=cob[a.tid];if(a.reinicia||!x)x=cob[a.tid]={j:0,fim:false,rodada:a.rodada};
  x.j++;x.ult=String(Object.keys(cob).length)+':'+x.j+':'+(x.rodada);if(x.j>=2){x.fim=true;dom[a.tid]=Math.max(dom[a.tid]||0,1)}
 };
 const seq=[];
 for(let d=0;d<200;d++){const a=PRIO.escolher(l,cob,t=>dom[t]||0);if(!a)break;seq.push(a);passo(a)}
 const fases=seq.map(a=>a.fase);
 const iNuc=fases.lastIndexOf('nucleo'),iCons=fases.indexOf('consolidacao'),iComp=fases.indexOf('complementar');
 ok(seq.slice(0,2*ordemPeso.length).filter((_,i)=>i%2===0).map(a=>a.tid).join()===ordemPeso.map(String).join(),'núcleo coberto em ordem decrescente de peso, duas partes por tópico');
 ok(seq.slice(0,2*ordemPeso.length).every(a=>a.fase==='nucleo'),'primeiros dias todos na fase núcleo');
 ok(iCons>iNuc&&iComp>iCons,'depois do núcleo vem a consolidação, e só depois os complementares');
 const cons=seq.filter(a=>a.fase==='consolidacao').slice(0,nuc2.length*2);
 ok(new Set(cons.map(a=>a.tid)).size===nuc2.length&&cons.every(a=>nuc2.includes(a.tid)),'uma rodada de consolidação passa por todo o núcleo');
 ok(!seq.some(a=>a.tid===CONTAGEM),'fora do foco nunca entra sozinho');
 const comp=seq.filter(a=>a.fase==='complementar').filter((_,i)=>i%2===0).map(a=>a.tid);
 const compEsp=ids.filter(i=>c2.mapa[i].classe==='complementar').sort((a,b)=>pesos2[b].peso-pesos2[a].peso||ids.indexOf(a)-ids.indexOf(b));
 ok(comp.join()===compEsp.join(),'complementares em ordem decrescente de peso');
 ok(seq.length===200&&seq.slice(-10).some(a=>a.fase==='consolidacao'&&a.rodada>=2),'no fim, consolidação geral em rodízio com rodadas crescentes');
 const soF=PRIO.escolher([{tid:CONTAGEM,nome:'Contagem',disc:'x'}],{},()=>0);
 ok(soF===null,'só com tópico fora do foco, não há alvo');
 const cobParcial={[GP]:{j:1,fim:false,rodada:0}};
 const a1=PRIO.escolher(l.filter(x=>[GP,ES].includes(x.tid)),cobParcial,()=>0);
 ok(a1.tid===ES&&a1.fase==='nucleo','com tópico complementar já iniciado e um núcleo disponível, o núcleo vem primeiro');
 const a2=PRIO.escolher(l.filter(x=>[GP,ES].includes(x.tid)),{[ES]:{j:2,fim:true,rodada:0},[GP]:{j:0,fim:false,rodada:0}},()=>1);
 ok(a2.tid===ES&&a2.fase==='consolidacao'&&a2.reinicia&&/Consolidação/.test(a2.motivo),'sem outro núcleo, consolida o núcleo antes dos complementares');
 ok(seq.concat([PRIO.escolher(l,cob,()=>0)]).every(a=>a.motivo&&!/[—–]/.test(a.motivo)&&!/chance/i.test(a.motivo)),'toda frase de motivo existe, sem travessão e sem chance de cair');
 PRIO.limpar();

 // ---------- 2. Navegador (com a variante J2 servida no lugar de prioridade.json) ----------
 const N2=nuc2.length,F2=ids.filter(i=>c2.mapa[i].classe==='fora_do_foco').length,C2=NTOP-N2-F2,posES=c2.mapa[ES].pos;
 const servir=(pg)=>pg.route(/prioridade\.json/,r=>r.fulfill({status:200,contentType:'application/json',body:JSON.stringify(J2)}));
 const br=await chromium.launch();
 for(const [nomeV,vp] of [['tablet',{width:1024,height:768}],['celular',{width:390,height:844}]]){
  console.log('== '+nomeV);await fetch(B+'/__reset');
  const ctx=await br.newContext({viewport:vp,serviceWorkers:'block'});const pg=await ctx.newPage();
  const erros=[];pg.on('pageerror',e=>erros.push(e.message));
  pg.on('console',m=>{if(m.type()==='error'&&!/fonts|ERR_FAILED|ERR_INTERNET|prioridade/.test(m.text()))erros.push('console: '+m.text())});
  await pg.route(/fonts\.(googleapis|gstatic)\.com/,r=>r.abort());
  await servir(pg);
  await pg.clock.install({time:new Date('2026-12-03T10:00:00')});
  const txt=(s)=>pg.evaluate(x=>document.querySelector(x||'#app').innerText,s);
  await pg.goto(B);await pg.fill('#gc','1234');await pg.click('#gf button');await pg.waitForSelector('.brief');await semear(pg);
  ok(await pg.evaluate(()=>!!window.PRIO&&PRIO.pronto()),'prioridade.json carregado no navegador');
  // Edital: resumo e selos
  await pg.goto(B+'/#disciplinas');await pg.waitForSelector('.node');
  let t=await txt();
  ok(new RegExp('O núcleo tem '+N2+' de '+NTOP+' tópicos').test(t)&&/Estimativa provisória/.test(t)&&/edital de 2022 como referência/.test(t),'Edital: resumo "o núcleo tem '+N2+' de '+NTOP+'" marcado como estimativa provisória');
  ok(/Problemas de lógica \(associação e verdade\/mentira\) \(6\)/.test(t)&&/não têm tópico no catálogo/.test(t),'Edital: informa os assuntos das provas que não têm tópico no catálogo, sem criar tópico');
  ok(/Informática 60/.test(t)&&/175 no total/.test(t),'Edital: pontos por disciplina são os do edital (Informática 60 de 175)');
  ok(!/\d+\s*%\s*(de chance|de probabilidade)/i.test(t)&&!/chance de cair/i.test(t.replace(/Não é chance de cair/,'')),'nenhuma chance de cair inventada');
  const selos=await pg.$$eval('.node .selo',e=>e.map(x=>x.textContent));
  ok(selos.length===NTOP&&selos.filter(s=>s==='Núcleo').length===N2&&selos.filter(s=>s==='Fora do foco').length===F2&&selos.filter(s=>s==='Complementar').length===C2,NTOP+' selos: '+N2+' Núcleo, '+C2+' Complementar, '+F2+' Fora do foco');
  ok(!(await pg.$('[data-prio]'))&&!(await pg.$('select#prio'))&&!/Ajustar prioridade/i.test(t),'sem seletor nem botão de ajuste');
  await pg.screenshot({path:'prioridade-edital-'+nomeV+'.png',fullPage:true});
  // Conteúdo: Governança de TI (complementar, antes de Banco de dados no catálogo), Banco de dados (núcleo) e Contagem (fora do foco)
  await preparar(pg,{topico:GP});
  await preparar(pg,{topico:ES,semToken:true});
  await preparar(pg,{topico:CONTAGEM,semToken:true});
  t=await txt();
  ok(/Banco de dados/.test(await txt('.brief-t'))&&/fase de núcleo/i.test(t),'Início escolhe o núcleo (Banco de dados) mesmo com Governança de TI primeiro no catálogo: fase de núcleo');
  ok(new RegExp('Núcleo: este é o '+posES+'º entre os '+N2+' tópicos').test(t)&&/Estimativa provisória \(edital de 2022 como referência\)/.test(t),'cartão da missão explica por que este tópico, marcado como provisório');
  ok(!/[—–]/.test(t),'sem travessão no Início');
  await pg.screenshot({path:'prioridade-inicio-'+nomeV+'.png',fullPage:true});
  // offline: a cópia do IndexedDB mantém o plano quando o arquivo não vem da rede
  ok(await pg.evaluate(()=>DB.get('prioridade').then(j=>!!j&&!!j.topicos)),'cópia de prioridade.json guardada no IndexedDB');
  await pg.route(/prioridade\.json/,r=>r.abort());
  await pg.reload();await pg.waitForSelector('.brief');
  ok(await pg.evaluate(()=>PRIO.pronto()),'sem rede para o arquivo, o plano carrega da cópia local');
  ok(/Banco de dados/.test(await txt()),'e continua escolhendo o núcleo');
  // tópico novo, sem peso: tratado como médio e nunca quebra
  await pg.evaluate(async()=>{const d=CONT.discs()[0];await CONT.addTopico(d.id,'Tópico novo do usuário')});
  const inf=await pg.evaluate(()=>{const d=CONT.discs()[0],t=d.t.find(x=>x[0]==='Tópico novo do usuário');const i=PRIO.info(t[3]);return {c:i.classe,k:i.conhecido}});
  ok(inf.c==='complementar'&&inf.k===false,'tópico criado depois entra como complementar, peso médio');
  await pg.goto(B+'/#disciplinas');await pg.waitForSelector('.node');
  ok(new RegExp('O núcleo tem '+N2+' de '+(NTOP+1)+' tópicos').test(await txt())&&/sem peso é tratado como médio/.test(await txt()),'resumo conta o tópico novo e avisa que é tratado como médio');
  ok(await pg.evaluate(()=>document.documentElement.scrollWidth<=window.innerWidth+1),'sem rolagem horizontal');
  ok(erros.length===0,'sem erros no navegador '+erros.join(' | '));
  await ctx.close();
 }
 // Só fora do foco: não entra sozinho
 {
  console.log('== só fora do foco');await fetch(B+'/__reset');
  const ctx=await br.newContext({viewport:{width:1024,height:768},serviceWorkers:'block'});const pg=await ctx.newPage();
  await pg.route(/fonts\.(googleapis|gstatic)\.com/,r=>r.abort());
  await servir(pg);
  await pg.goto(B);await pg.fill('#gc','1234');await pg.click('#gf button');await pg.waitForSelector('.brief');await semear(pg);
  await preparar(pg,{topico:CONTAGEM});
  ok(!(await pg.$('#start')),'só com tópico fora do foco carregado, a missão não escolhe esse tópico sozinha');
  await preparar(pg,{topico:REDES,semToken:true});
  ok(/Redes e segurança/.test(await pg.evaluate(()=>document.querySelector('#app').innerText)),'ao entrar um tópico do núcleo, ele vira o alvo');
  await ctx.close();
 }
 await br.close();console.log(falhas?('FALHAS: '+falhas):'TUDO OK');process.exit(falhas?1:0);
})();
