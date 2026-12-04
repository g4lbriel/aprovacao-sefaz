const B='http://localhost:'+(process.env.PORT||4100);
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
const LOGICA='c469ce1c-f529-4732-b26e-3d2e3901c9b3',GESTAO='a6e6b33f-9439-4b5f-b49b-4635b2190919';
const TOK='sk-teste-valido-1234567890';
const VF_OK=['1','0','1','0','0'],SIM_OK=[1,3,0];   // respostas certas do simulado falso
// Depois do desbloqueio: cadastra token e modelos, cria o catálogo de teste (semear), carrega o texto arquivado de um tópico e liga a leitura.
async function preparar(pg,{topico=LOGICA,semConteudo=false,semToken=false,semLer=false,semSemear=false}={}){
 if(!semToken){
  await pg.goto(B+'/#ajustes');await pg.waitForSelector('#ia-card');await sleep(300);
  await pg.fill('#tok',TOK);await pg.click('#ia-testar');await pg.waitForSelector('#mod-p');
  await pg.selectOption('#mod-p','gpt-5');await pg.selectOption('#mod-f','gpt-5-mini');await pg.click('#ia-salvar');
  await pg.waitForFunction(()=>/Modelos salvos/.test(document.getElementById('ia-msg').textContent));
 }
 if(!semSemear)await semear(pg);
 if(!semConteudo){
  await carregarConteudo(pg,topico);
 }
 // O sistema agora só lê quando o botão "Ler com a IA" é tocado: os testes antigos ligam a leitura aqui (o comportamento automático de antes).
 if(!semLer)await pg.evaluate(()=>{LEIT.ligar()});
 await pg.goto(B+'/#inicio');await pg.waitForSelector('.brief');
 await planoPronto(pg);
}
// O plano do dia (unidade) é montado depois de carregar as janelas de texto: espera a lista de fases aparecer (ou o motivo do dia livre).
async function planoPronto(pg){await pg.waitForFunction(()=>!!document.querySelector('.fase,.brief #start,.brief-t')&&!!document.querySelector('.fase'),null,{timeout:8000}).catch(()=>{})}
// ---- Catálogo e conteúdo de teste (o app agora nasce vazio) ----
const CATALOGO=require('./fx/catalogo.json');
// Cria disciplinas e tópicos com os mesmos UUIDs do catálogo antigo, pela API do app (CONT). topicos: lista de ids (padrão: os 32).
async function semear(pg,{topicos}={}){
 await pg.waitForFunction(()=>window.CONT&&window.DB,null,{timeout:20000});
 await pg.evaluate(async({cat,topicos})=>{
  const quer=t=>!topicos||topicos.includes(t[1]);
  for(let i=0;i<cat.disciplinas.length;i++){
   const d=cat.disciplinas[i],ts=cat.topicos.filter(t=>t[0]===d[0]&&quer(t));
   if(!ts.length)continue;
   if(!CONT.disciplina(d[0]))await CONT.addDisciplina(d[1],d[2],d[0],i);
   for(let j=0;j<ts.length;j++){const t=ts[j];if(!CONT.topico(t[1]))await CONT.addTopico(d[0],t[2],t[1],cat.topicos.filter(x=>x[0]===d[0]).findIndex(x=>x[1]===t[1]))}
  }
 },{cat:CATALOGO,topicos:topicos||null});
}
// Importa no tópico os arquivos de texto arquivados (docs/conteudo-ia-arquivado, servidos em /conteudo/ só pelo servidor de teste).
async function carregarConteudo(pg,topico){
 await pg.evaluate(async t=>{
  const mf=await (await fetch('/conteudo/manifest.json')).json();
  for(const a of mf.arquivos.filter(x=>x.topico_id===t)){
   const tx=await (await fetch('/conteudo/'+a.arquivo)).text();
   try{await CONT.importar(new File([tx],a.arquivo,{type:'text/markdown'}),t,function(){})}catch(e){if(!e||e.codigo!=='duplicado')throw e}
  }
 },topico);
 await pg.waitForFunction(t=>CONT.arquivosDe(t).length>0&&CONT.arquivosDe(t).every(a=>a.status!=='extraindo'),topico,{timeout:60000});
}

// Espera o sistema terminar sozinho o que faz em segundo plano (cartões, missão, classificação).
async function esperarAuto(pg,ms=40000){
 await sleep(400);
 await pg.waitForFunction(()=>window.AUTO&&AUTO.ocioso(),null,{timeout:ms});
 await sleep(400);
 await pg.waitForFunction(()=>window.AUTO&&AUTO.ocioso(),null,{timeout:ms});
}
// Um toque em Iniciar: entra sozinho no mapa (a missão já pode estar pronta ou ser preparada agora). Espera o segundo plano acabar.
async function iniciar(pg,{aula=true}={}){
 await pg.click('#start');await pg.waitForSelector('#next',{timeout:40000});
 await esperarAuto(pg);
 if(aula)await passarAula(pg);   // quando o dia tem aula guiada, atravessa até o mapa (os testes que olham a aula usam {aula:false})
}
// Abre o item opcional (por que errou) para poder classificar.
async function abrirClassificador(pg){
 await pg.waitForSelector('summary[data-opc^="clf:"]');
 const aberto=await pg.$eval('details.clf',e=>e.open);
 if(!aberto)await pg.click('summary[data-opc^="clf:"]');
 await pg.waitForSelector('[data-cx]');
}
const tipos=async()=>(await (await fetch(B+'/__ia')).json()).tipos;
const txt=(pg,s)=>pg.evaluate(x=>document.querySelector(x||'#app').innerText,s);
// Do mapa até o fim do V ou F. resp: '1' ou '0' por afirmação; antes(i) roda depois de responder a afirmação i.
async function passarVf(pg,resp=VF_OK,antes){
 await pg.click('#next');
 for(let i=0;i<resp.length;i++){
  const tem=await pg.waitForSelector('[data-v]',{timeout:i?1500:8000}).catch(()=>null);
  if(!tem)break; // a IA pode ter devolvido menos de 5 depois do descarte de repetidas
  await pg.click('[data-v="'+resp[i]+'"]');
  if(antes)await antes(i);
  await pg.waitForSelector('#next:not([disabled])');await pg.click('#next');
 }
}
// Passo de cartões: avalia tudo com a nota dada, até o fim dos cartões (a tela de questões, a redação do dia ou o resumo da missão;
// o passo é pulado se não há cartão).
async function passarCartoes(pg,nota=3){
 await pg.waitForSelector('#app');await sleep(300);
 for(let k=0;k<60;k++){
  if(await pg.$('[data-o],.stamp,#disc-hoje'))return;
  if(await pg.$('#flip')){await pg.click('#flip');await pg.waitForSelector('[data-r]');await pg.click('[data-r="'+nota+'"]');await sleep(250);continue}
  if(/Nenhum cartão vencido|Gerando os cartões/.test(await txt(pg))){await pg.click('#next');await sleep(250);continue}
  await sleep(150);
 }
}
// Simulado: resp = índice da alternativa marcada em cada questão; depois da última vem a discursiva e o resumo.
async function passarSim(pg,resp=SIM_OK,antes){
 await pg.waitForSelector('[data-o]');
 for(let i=0;i<resp.length;i++){
  const tem=await pg.waitForSelector('[data-o]:not([disabled])',{timeout:i?1500:8000}).catch(()=>null);
  if(!tem)break;
  await pg.click('[data-o="'+resp[i]+'"]');
  if(antes)await antes(i);
  await pg.click('#next');await sleep(120);
 }
 // Dia de redação: a fase da redação vem depois do simulado. Dia comum: a missão termina no simulado.
 await pg.waitForSelector('#disc-hoje,.stamp');
 if(await pg.$('#disc-hoje')){await pg.click('#next')}
 await pg.waitForSelector('.stamp');
}
/* ---- Questões no estilo Cesgranrio (banco QB): passam a ser o único passo de perguntas. passarVf e passarSim ficam só por compatibilidade. ---- */
// Índice da alternativa correta da questão que está na tela (lido do banco local).
const certa=pg=>pg.evaluate(()=>{const t=(document.querySelector('.qst')||{}).textContent;const q=QB.todas().find(x=>x.enunciado===t);return q?q.correta:null});
// Aula guiada (quando o dia tem): clica em Continuar até sair dela, escolhendo a primeira alternativa nas práticas. Devolve quantos passos deu (0 sem aula).
async function passarAula(pg){
 if(!/Aula guiada/.test(await txt(pg,'.study-t')))return 0;
 let n=0;
 for(let k=0;k<300;k++){
  if(!/Aula guiada/.test(await txt(pg,'.study-t')))break;
  if(await pg.$('[data-au-o]:not([disabled])')){await pg.click('[data-au-o="0"]');await sleep(60)}
  await pg.waitForSelector('#next:not([disabled])');await pg.click('#next');n++;await sleep(60);
 }
 return n;
}
// Do mapa até o fim das questões. resp[i]: 'c' (certa, padrão), 'e' (uma errada) ou o índice da alternativa; antes(i,acertou) roda depois de responder a questão i.
// Devolve quantas questões foram respondidas. semMapa: já está na primeira questão.
async function passarQuestoes(pg,resp=[],antes,{semMapa=false}={}){
 if(!semMapa){await pg.waitForSelector('#next');await passarAula(pg);await pg.waitForSelector('#next');await pg.click('#next')}
 let i=0;
 for(;;i++){
  const tem=await pg.waitForSelector('.qst',{timeout:i?1500:8000}).catch(()=>null);
  if(!tem)break;
  await pg.waitForSelector('[data-o]:not([disabled])');
  const c=await certa(pg),r=resp[i],k=(r===undefined||r==='c')?c:(r==='e'?(c+1)%5:+r);
  const pos=await pg.$eval('.study-body .eyebrow',e=>e.textContent);
  await pg.click('[data-o="'+k+'"]');
  if(antes)await antes(i,k===c);
  await pg.waitForSelector('#next:not([disabled])');await pg.click('#next');
  await pg.waitForFunction(p=>{const e=document.querySelector('.study-body .eyebrow');return !document.querySelector('.qst')||(e&&e.textContent!==p)},pos);
 }
 return i;
}
// Depois dos cartões: dia de redação tem uma fase a mais; dia comum termina no resumo.
async function fimMissao(pg){
 await pg.waitForSelector('#disc-hoje,.stamp');
 if(await pg.$('#disc-hoje')){await pg.click('#next')}
 await pg.waitForSelector('.stamp');
}
// A missão inteira: mapa, questões, cartões e fim. Devolve quantas questões foram respondidas.
async function passarMissao(pg,{resp=[],nota=3,antes}={}){
 const n=await passarQuestoes(pg,resp,antes);
 await passarCartoes(pg,nota);await fimMissao(pg);
 return n;
}
// Os blocos de revisão que a unidade do dia põe antes da parte nova (cartões, questões e releituras): passa por todos até chegar no mapa da parte nova.
// Devolve quantos blocos de revisão havia.
async function passarRevisoes(pg,{nota=3}={}){
 let n=0;
 for(let k=0;k<8;k++){
  const t=await txt(pg,'.study-t');
  if(/Revisão de questões/.test(t)){n++;await passarQuestoes(pg,[],undefined,{semMapa:true})}
  else if(/Revisão de cartões/.test(t)){n++;
   while(/Revisão de cartões/.test(await txt(pg,'.study-t'))){
    if(await pg.$('#flip')){await pg.click('#flip');await pg.waitForSelector('[data-r]');await pg.click('[data-r="'+nota+'"]');await sleep(250)}else await sleep(150)}}
  else if(/Releitura/.test(t)){n++;await pg.click('#next');await sleep(250)}
  else break;
 }
 return n;
}
module.exports={passarAula,passarRevisoes,planoPronto,semear,carregarConteudo,CATALOGO,B,sleep,esperarAuto,abrirClassificador,tipos,LOGICA,GESTAO,TOK,VF_OK,SIM_OK,txt,preparar,iniciar,passarVf,passarCartoes,passarSim,certa,passarQuestoes,fimMissao,passarMissao};
