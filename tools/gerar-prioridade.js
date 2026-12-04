#!/usr/bin/env node
/* Gera prioridade.json a partir de (1) os pontos por disciplina do edital de referência (fato),
   (2) o número de itens do Anexo I que cada tópico do catálogo cobre (estimativa a priori)
   e (3) a frequência observada nas provas, se os arquivos existirem.
   Uso: node tools/gerar-prioridade.js [pasta com frequencia-*.json] [--verificar]
   Sem argumento, procura os arquivos em docs/. Com --verificar, só confere se prioridade.json está igual ao que sairia daqui.
   A fórmula está explicada em docs/prioridade-formato.md. */
'use strict';
const fs=require('fs'),path=require('path');
const PRIO=require('../prioridade.js');
const RAIZ=path.resolve(__dirname,'..');
const args=process.argv.slice(2),verificar=args.includes('--verificar');
const pasta=path.resolve(args.find(a=>!a.startsWith('--'))||path.join(RAIZ,'docs'));
const K_PRIOR=10;                                   // o a priori do edital vale como 10 questões observadas
const FONTE_ED='edital Sefaz-BA 2022 (FGV), item 10.1 e Anexo I';

// Fato: quadro do item 10.1 do edital de 2022. pontos = itens x peso de cada item.
const DISC=[
 ['informatica','Informática',20,3],['gestao_organizacional','Gestão Organizacional',8,3],['raciocinio','Matemática e Raciocínio Lógico',7,3],
 ['portugues','Língua Portuguesa',7,2],['direito_constitucional','Direito Constitucional',5,2],['direito_administrativo','Direito Administrativo',5,2],
 ['direito_tributario','Direito Tributário',5,2],['contabilidade','Contabilidade Geral',5,2],['estatistica','Estatística',5,2],['igualdade_racial','Noções de Igualdade Racial',3,2]
].map(d=>({id:d[0],nome:d[1],itens:d[2],peso_item:d[3],pontos:d[2]*d[3],fonte:FONTE_ED}));

// Estimativa a priori (contagem feita à mão lendo o Anexo I): quantos assuntos listados cada tópico do catálogo cobre.
// 0 = o assunto não está no Anexo I de 2022 (veio das provas de outras bancas): o peso sai só da frequência observada.
// Os tópicos de Testes até Arquitetura de computadores (Informática), de Gestão da qualidade até Gestão de pessoas (Gestão Organizacional)
// e de Direito Constitucional, Direito Administrativo, Estatística e Igualdade Racial (gerais) entraram na atualização do catálogo ementa_v2 (conteudo.js, ATUALIZACOES).
const TOP=[
 ['a6e6b33f-9439-4b5f-b49b-4635b2190919','Gestão de projetos','informatica',4,'conceitos, PMBOK, métricas de projeto, planejamento e avaliação de iterações'],
 ['66b9e1b5-f8b8-47ad-808b-78545f065be4','Processos e BPMN','informatica',3,'modelagem de processos, BPMN, técnicas de análise de processo'],
 ['51d78806-61c6-44a1-9710-292568b53077','Governança de TI','informatica',4,'ITIL v4, COBIT 5, MPS.BR, CMMI 2.0'],
 ['c64b438b-0cb9-4b7a-ae76-463e2414ef5c','Engenharia de software','informatica',4,'ciclo de vida, processos de desenvolvimento, metodologias ágeis, pontos de função'],
 ['f5789880-71f7-4d01-a37a-fe951c974c97','Testes e qualidade de software','informatica',2,'conceitos de teste, documentos de teste'],
 ['2e7ab762-4231-4709-a0fb-60094beff5ee','Banco de dados','informatica',3,'conceitos, desenvolvimento em banco relacional, modelagem relacional'],
 ['c893b7a2-ae6c-41e1-9418-c74f38f1e57b','Programação, lógica e orientação a objetos','informatica',3,'lógica de programação, programação orientada a objetos, paradigmas de programação'],
 ['e2365b3f-a593-40f9-9e8a-85432a4c22d1','Linguagens e web','informatica',2,'programação para web, conceitos de linguagens de programação'],
 ['473dceb6-19ff-4910-b522-1b941458411d','Arquitetura de software','informatica',5,'conceitos, gerenciamento eletrônico de documentos, SOA, portais corporativos e colaborativos, web services'],
 ['2ca5db67-54dd-475a-a8cd-93aa13625c23','Sistemas operacionais, virtualização e nuvem','informatica',4,'Windows Server, Linux (RHEL), virtualização, Active Directory'],
 ['bfe5eadd-c3c9-496a-aeab-f9b10cd1b4f5','Arquitetura de computadores','informatica',0,'não listado no Anexo I de 2022; entra pela frequência nas provas (processador, memória, armazenamento, alta disponibilidade)'],
 ['598b400e-212d-469f-b44d-73bc090722c0','Redes e segurança','informatica',8,'segurança (malwares, crimes digitais, proteção), continuidade de negócio, backup e recuperação, redes, arquiteturas de redes, acesso remoto e wireless, administração de redes, mobilidade'],
 ['a6fec585-b65d-4f35-aff6-2d4a73f60a92','Business Intelligence','informatica',4,'modelagem multidimensional, data warehouse, ETL, OLAP, data mart, data mining, big data'],
 ['2471e0a6-f3de-41e5-ae3d-5869e0a40e7f','Estrutura organizacional','gestao_organizacional',5,'tipos de estrutura, departamentalização, descentralização, delegação, impacto do ambiente nas organizações'],
 ['908275d8-5cc4-4f41-9084-a7a4c574469f','Comportamento organizacional','gestao_organizacional',7,'sistema social, cultura e clima, motivação e liderança, conflitos, mudança, indivíduo e grupo, equipe'],
 ['2b7890cd-a28d-44e9-9aa8-5e51727acfba','Licitações','gestao_organizacional',6,'Leis 8.666 e 10.520, Leis estaduais 9.433 e 12.949, Decreto estadual 15.404, resoluções CONQUALI'],
 ['0353ab17-0c73-4cdf-9b62-9c2fe714a15f','Gestão da qualidade','gestao_organizacional',4,'eficiência, eficácia e efetividade, gestão da qualidade, excelência na administração pública, ênfase no cliente'],
 ['b3a85672-af37-4600-b2f1-e0deb6378339','Gestão de processos de trabalho','gestao_organizacional',1,'mapeamento e gestão de processos de trabalho'],
 ['edc40fdf-582e-4eaf-b491-3ab9c41f6e7f','Planejamento e estratégia','gestao_organizacional',0,'não listado no Anexo I de 2022; entra pela frequência nas provas (planejamento estratégico, SWOT, BSC, Porter)'],
 ['83ea2daf-2979-4566-8752-debaa28c8020','Governança corporativa e riscos','gestao_organizacional',0,'não listado no Anexo I de 2022; entra pela frequência nas provas (governança corporativa, riscos e controles)'],
 ['ad0a9e8a-9811-4ab8-9334-582595d56a8d','Tomada de decisão','gestao_organizacional',0,'não listado no Anexo I de 2022; entra pela frequência nas provas'],
 ['2e0a4a9e-127a-44cb-a489-6e6ab70672a1','Gestão de pessoas','gestao_organizacional',0,'não listado no Anexo I de 2022; entra pela frequência nas provas (recrutamento, treinamento, desempenho, remuneração)'],
 ['c469ce1c-f529-4732-b26e-3d2e3901c9b3','Lógica proposicional','raciocinio',7,'proposições, conectivos, equivalências, quantificadores, estrutura lógica, raciocínio verbal e sequencial, problemas de lógica'],
 ['b51e0f93-043c-41b9-803a-b7f6ef3cd64e','Conjuntos e porcentagem','raciocinio',8,'conjuntos e diagramas, números e operações, porcentagem, proporcionalidade, medidas, gráficos e tabelas, geometria básica, estatística básica'],
 ['cb0c933a-de5a-425e-abaa-3bc4a57f9f76','Contagem e probabilidade','raciocinio',2,'problemas de contagem, noções de probabilidade'],
 ['9d5f019f-703b-4b5d-a758-250a8cda859d','Língua Portuguesa','portugues',1,'a disciplina inteira'],
 ['640e27ee-efc2-4405-ab03-8a5d5c0de446','Direito Constitucional','direito_constitucional',1,'a disciplina inteira'],
 ['f8fbf595-0f9a-4301-ae16-cc207e2633e5','Direito Administrativo','direito_administrativo',1,'a disciplina inteira'],
 ['812cc6e2-5910-483e-a004-a0aebd1cffe1','Direito Tributário','direito_tributario',1,'a disciplina inteira'],
 ['04e5fd1d-28a3-4952-aca4-db7b0201d859','Contabilidade Geral','contabilidade',1,'a disciplina inteira'],
 ['baf9d290-e606-43a4-92f9-cd9575da029f','Estatística','estatistica',1,'a disciplina inteira'],
 ['afe7775b-7fa7-49f0-a07b-0012f1d3670f','Noções de Igualdade Racial e de Gênero','igualdade_racial',1,'a disciplina inteira']
].map(t=>({id:t[0],nome:t[1],disc:t[2],itens:t[3],lista:t[4]}));

function lerFreq(){
 const out=[];
 if(!fs.existsSync(pasta))return out;
 fs.readdirSync(pasta).filter(f=>/^frequencia-.*\.json$/.test(f)).sort().forEach(f=>{
  try{const j=JSON.parse(fs.readFileSync(path.join(pasta,f),'utf8'));if(j&&Array.isArray(j.topicos))out.push({arquivo:f,j})}catch(e){console.error('Ignorado (JSON inválido): '+f)}
 });
 return out;
}
const r1=x=>Math.round(x*10)/10,r2=x=>Math.round(x*100)/100,r4=x=>Math.round(x*10000)/10000;
const norm=s=>String(s||'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().replace(/[^a-z0-9]+/g,' ').trim();
// Nome da disciplina nos arquivos de frequência -> disciplina do edital de referência. O que não está aqui não é do cargo-alvo e fica fora das contas.
const DISC_NOME={'informatica':'informatica','gestao organizacional':'gestao_organizacional','raciocinio logico matematico':'raciocinio','lingua portuguesa':'portugues',
 'direito administrativo':'direito_administrativo','direito constitucional':'direito_constitucional','direito tributario':'direito_tributario','contabilidade geral':'contabilidade','estatistica':'estatistica','nocoes de igualdade racial e direitos humanos':'igualdade_racial'};
// Questões de cada tópico na única prova do cargo-alvo (Sefaz-BA 2022, FGV, área TI): Informática (docs/frequencia-informatica.md, seção 4) e Gestão da qualidade (lista de Gestão Organizacional da mesma prova).
// Tópico que apareceu nela nunca fica "fora do foco": sobe para complementar (gravado como "forcar").
const NA_PROVA_ALVO={'a6e6b33f-9439-4b5f-b49b-4635b2190919':3,'66b9e1b5-f8b8-47ad-808b-78545f065be4':3,'51d78806-61c6-44a1-9710-292568b53077':3,'2e7ab762-4231-4709-a0fb-60094beff5ee':3,
 'c64b438b-0cb9-4b7a-ae76-463e2414ef5c':2,'598b400e-212d-469f-b44d-73bc090722c0':2,'a6fec585-b65d-4f35-aff6-2d4a73f60a92':1,
 '2ca5db67-54dd-475a-a8cd-93aa13625c23':2,'473dceb6-19ff-4910-b522-1b941458411d':1,'0353ab17-0c73-4cdf-9b62-9c2fe714a15f':1};
// Os arquivos de frequência foram levantados antes de existirem os tópicos novos, então muitos assuntos vêm sem topico_id.
// Aqui cada assunto (nome normalizado) é ligado ao tópico do catálogo que o cobre. Vários assuntos no mesmo tópico somam.
const ASSUNTO_TOPICO={
 'sistemas operacionais virtualizacao e nuvem':'2ca5db67-54dd-475a-a8cd-93aa13625c23',
 'linguagens e tecnologias de programacao e web':'e2365b3f-a593-40f9-9e8a-85432a4c22d1',
 'orientacao a objetos uml e padroes de projeto':'c893b7a2-ae6c-41e1-9418-c74f38f1e57b',
 'logica de programacao e estruturas de dados':'c893b7a2-ae6c-41e1-9418-c74f38f1e57b',
 'arquitetura de computadores armazenamento e alta disponibilidade':'bfe5eadd-c3c9-496a-aeab-f9b10cd1b4f5',
 'arquitetura de software soa web services e ged':'473dceb6-19ff-4910-b522-1b941458411d',
 'planejamento e estrategia competitiva':'edc40fdf-582e-4eaf-b491-3ab9c41f6e7f',
 'governanca corporativa riscos e controles':'83ea2daf-2979-4566-8752-debaa28c8020',
 'tomada de decisao':'ad0a9e8a-9811-4ab8-9334-582595d56a8d',
 'gestao de pessoas':'2e0a4a9e-127a-44cb-a489-6e6ab70672a1',
 'gestao da qualidade':'0353ab17-0c73-4cdf-9b62-9c2fe714a15f'};
// Disciplinas que o catálogo trata como um tópico só: toda questão da disciplina (qualquer assunto) conta no tópico.
const DISC_INTEIRA={'direito_constitucional':'640e27ee-efc2-4405-ab03-8a5d5c0de446','direito_administrativo':'f8fbf595-0f9a-4301-ae16-cc207e2633e5',
 'estatistica':'baf9d290-e606-43a4-92f9-cd9575da029f','igualdade_racial':'afe7775b-7fa7-49f0-a07b-0012f1d3670f'};
// Subtema contado dentro de um tópico dos arquivos de frequência mas que agora tem tópico próprio: sai de um e entra no outro.
const MIN_FREQ_FORA=10;
// Assunto de uma disciplina que o arquivo de frequência atribuiu a um tópico de outra área: aqui vai para o tópico da disciplina certa.
// Processos e BPMN contado em Gestão Organizacional (CNU 2024) são questões de processos de trabalho, item do edital de Gestão Organizacional.
const REDIRECIONAR=[{id:'66b9e1b5-f8b8-47ad-808b-78545f065be4',disciplina:'gestao organizacional',para:'b3a85672-af37-4600-b2f1-e0deb6378339'}];
const DESMEMBRAR=[{de:'c64b438b-0cb9-4b7a-ae76-463e2414ef5c',subtema:/^Testes de software/i,para:'f5789880-71f7-4d01-a37a-fe951c974c97'}];
const FORA_EDITAL=/fora do edital|sem aderência ao edital|sem aderencia ao edital/i;   // observação do analista: assunto que o edital de 2022 não lista

function gerar(){
 const fr=lerFreq();
 // 1) Entradas de todos os arquivos. Mesma chave (assunto + disciplina da prova) em dois arquivos conta uma vez (o maior valor): escopos que se sobrepõem. Chaves diferentes somam.
 const chave={};
 fr.forEach(f=>f.j.topicos.forEach(t=>{
  const q=+t.questoes;if(!(q>0))return;
  const dEd=DISC_NOME[norm(t.disciplina)]||null;
  const red=REDIRECIONAR.filter(r=>r.id===t.topico_id&&r.disciplina===norm(t.disciplina))[0];
  const idMap=red?red.para:(t.topico_id||ASSUNTO_TOPICO[norm(t.nome)]||(dEd&&DISC_INTEIRA[dEd])||null);
  // Assunto ligado por mapeamento (sem topico_id no arquivo) entra com o nome na chave: assuntos diferentes do mesmo tópico somam; o mesmo assunto em dois arquivos conta uma vez (o maior valor).
  const base=t.topico_id&&!red?t.topico_id:(idMap?idMap+'|'+norm(t.nome):'null:'+norm(t.nome));
  const poe=(k,id,nome,qq,pp)=>{const o=chave[k];if(!o||qq>o.q)chave[k]={id,nome,disciplina:t.disciplina,q:qq,p:pp,obs:t.observacao||'',arquivo:f.arquivo}};
  let qq=q;
  DESMEMBRAR.filter(d=>d.de===idMap).forEach(d=>{
   const sub=(t.subtemas||[]).filter(x=>d.subtema.test(x.nome)).reduce((a,x)=>a+(+x.questoes||0),0);
   if(sub>0&&sub<qq){qq-=sub;poe(d.para+'|'+norm(t.nome)+'|'+norm(t.disciplina),d.para,t.nome+' (parte de testes)',sub,0)}
  });
  poe(base+'|'+norm(t.disciplina),idMap,t.nome,qq,+t.provas||0);
 }));
 const obs={},semTopico=[],catIds=new Set(TOP.map(t=>t.id));
 Object.values(chave).forEach(e=>{
  if(e.id&&catIds.has(e.id)){const o=obs[e.id]||(obs[e.id]={q:0,p:0});o.q+=e.q;o.p=Math.max(o.p,e.p);return}
  if(e.id)console.error('Aviso: topico_id fora do catálogo tratado como sem tópico: '+e.id);
  const d=DISC_NOME[norm(e.disciplina)]||null;
  semTopico.push({nome:e.nome,disciplina:e.disciplina,disciplina_edital:d,questoes:e.q,provas:e.p,no_edital_2022:!!d&&!FORA_EDITAL.test(e.obs),fonte:e.arquivo});
 });
 semTopico.sort((a,b)=>b.questoes-a.questoes);
 // 2) Denominador de cada disciplina: questões dos seus tópicos do catálogo + questões de assuntos do edital que ainda não têm tópico no catálogo.
 const pontosD={},itensD={},qD={};
 DISC.forEach(d=>{pontosD[d.id]=d.pontos;itensD[d.id]=0;qD[d.id]=0});
 TOP.forEach(t=>{itensD[t.disc]+=t.itens;qD[t.disc]+=(obs[t.id]||{q:0}).q});
 const qSem={};DISC.forEach(d=>{qSem[d.id]=0});
 semTopico.forEach(e=>{if(e.no_edital_2022&&e.disciplina_edital){qD[e.disciplina_edital]+=e.questoes;qSem[e.disciplina_edital]+=e.questoes}});
 const pts={};
 TOP.forEach(t=>{
  const prior=t.itens/itensD[t.disc],q=(obs[t.id]||{q:0}).q;
  const share=(K_PRIOR*prior+q)/(K_PRIOR+qD[t.disc]);
  t.prior=prior;t.share=share;t.q=q;pts[t.id]=pontosD[t.disc]*share;
 });
 const max=Math.max.apply(null,Object.values(pts));
 const pesos={};TOP.forEach(t=>{pesos[t.id]={peso:r1(100*pts[t.id]/max)}});
 const cls=PRIO.classificar(pesos,{});
 const total=DISC.reduce((a,d)=>a+d.pontos,0);
 const topicos={};
 TOP.forEach(t=>{
  const d=DISC.find(x=>x.id===t.disc),o=obs[t.id],sq=qD[t.disc];
  const conf=sq>=30?'media':'baixa';     // nunca "alta": só há uma prova do cargo-alvo (Sefaz TI 2022); o resto é de outros cargos
  let motivo=d.nome+' vale '+d.pontos+' de '+total+' pontos no edital de referência. ';
  motivo+=t.itens===0?'O assunto não está listado no Anexo I de 2022 (veio das provas de outras bancas), então o peso sai só da frequência nas provas analisadas.':(t.itens===1&&t.lista==='a disciplina inteira'?'O tópico é a disciplina inteira no catálogo.':'O tópico cobre '+t.itens+' dos '+itensD[t.disc]+' assuntos listados no Anexo I para a disciplina no catálogo.');
  if(o)motivo+=' Nas provas analisadas: '+o.q+(o.q===1?' questão':' questões')+(o.p?' em '+o.p+(o.p===1?' prova':' provas'):'')+'.';
  topicos[t.id]={nome:t.nome,disciplina:t.disc,itens_anexo_i:t.itens,assuntos:t.lista,prior:r4(t.prior),
   questoes_observadas:o?o.q:null,provas_com_o_assunto:o&&o.p?o.p:null,share:r4(t.share),pontos:r2(pts[t.id]),peso:pesos[t.id].peso,
   prioridade:cls.mapa[t.id].classe,motivo,
   fonte:FONTE_ED+(o?'; frequência: '+fr.map(f=>f.arquivo).join(', '):''),confianca:conf};
 });
 // Assunto listado no Anexo I de 2022 (itens > 0) também nunca fica fora do foco: o edital de referência o cita.
 TOP.forEach(t=>{if(!NA_PROVA_ALVO[t.id]&&t.itens>0&&topicos[t.id].prioridade==='fora_do_foco'){topicos[t.id].forcar='complementar';topicos[t.id].prioridade='complementar';topicos[t.id].motivo+=' O assunto consta no Anexo I do edital de 2022, por isso não fica fora do foco.'}});
 // Frequência alta (10 questões ou mais nas provas analisadas) também nunca deixa o tópico fora do foco.
 TOP.forEach(t=>{const o=obs[t.id];if(!NA_PROVA_ALVO[t.id]&&o&&o.q>=MIN_FREQ_FORA&&topicos[t.id].prioridade==='fora_do_foco'){topicos[t.id].forcar='complementar';topicos[t.id].prioridade='complementar';topicos[t.id].motivo+=' Teve '+o.q+' questões nas provas analisadas, por isso não fica fora do foco.'}});
 TOP.forEach(t=>{const n=NA_PROVA_ALVO[t.id];if(n&&topicos[t.id].prioridade==='fora_do_foco'){topicos[t.id].forcar='complementar';topicos[t.id].prioridade='complementar';topicos[t.id].motivo+=' Apareceu na prova do cargo-alvo (Sefaz-BA TI 2022, FGV) com '+n+(n===1?' questão':' questões')+', por isso não fica fora do foco.'}});
 // "forcar" é escrito à mão: o gerador preserva o que já estiver no arquivo.
 try{const antigo=JSON.parse(fs.readFileSync(path.join(RAIZ,'prioridade.json'),'utf8'));Object.keys(topicos).forEach(id=>{const f=antigo.topicos&&antigo.topicos[id]&&antigo.topicos[id].forcar;if(PRIO.CLASSES.includes(f)){topicos[id].forcar=f;topicos[id].prioridade=f}})}catch(e){}
 return {
  versao:1,provisorio:true,atualizado_em:new Date().toISOString().slice(0,10),
  referencia:{edital:'Edital Sefaz-BA 2022 (banca FGV), Agente de Tributos Estaduais, área Tecnologia da Informação',fonte:'item 10.1 e Anexo I do edital de abertura',
   nota:'Referência provisória: o edital de 2026 (banca Cesgranrio) ainda não saiu. Os pontos por disciplina são fato do edital de 2022; os pesos por tópico são estimativa.',
   confianca:'Só há uma prova do cargo-alvo (Sefaz-BA TI 2022, FGV); as demais provas analisadas são de outros cargos da Cesgranrio. Por isso a confiança nunca passa de média. O programa de 2022 (PMBOK 5, ITIL v4, COBIT 5) não pode ser assumido para 2026-2027.'},
  parametros:{nucleo_alvo:PRIO.ALVO,cauda_fora:PRIO.CAUDA,k_prior:K_PRIOR},
  total_pontos:total,
  disciplinas:DISC.map(d=>{const o=Object.assign({},d,{no_catalogo:TOP.some(t=>t.disc===d.id)});if(qD[d.id]>0&&qSem[d.id]>0)o.questoes_sem_topico_no_catalogo=qSem[d.id];return o}),
  frequencia:{arquivos:fr.map(f=>f.arquivo),provas_analisadas:fr.map(f=>({arquivo:f.arquivo,provas:Array.isArray(f.j.provas_analisadas)?f.j.provas_analisadas.length:null,questoes_classificadas:+f.j.total_questoes_classificadas||null,fonte:f.j.fonte||''}))},
  sem_topico_no_catalogo:semTopico,
  topicos
 };
}
// prioridade-aliases.json (sinônimos para casar pastas do Gabriel com os pesos por NOME): confere que cada nome canônico existe e que nenhum sinônimo aponta para dois tópicos.
function conferirAliases(saida){
 const f=path.join(RAIZ,'prioridade-aliases.json'),erros=[];
 let A=null;try{A=JSON.parse(fs.readFileSync(f,'utf8'))}catch(e){return ['prioridade-aliases.json ausente ou inválido']}
 const nomes={};Object.keys(saida.topicos).forEach(k=>{nomes[norm(saida.topicos[k].nome)]=k});
 const dono={};
 Object.keys(A.aliases||{}).forEach(n=>{
  const k=nomes[norm(n)];if(!k){erros.push('nome canônico sem peso em prioridade.json: '+n);return}
  (A.aliases[n]||[]).forEach(a=>{const x=norm(a);if(!x)return;if(dono[x]&&dono[x]!==k)erros.push('sinônimo "'+a+'" aponta para dois tópicos');dono[x]=k;if(nomes[x]&&nomes[x]!==k)erros.push('sinônimo "'+a+'" é o nome de outro tópico')});
 });
 (A.disciplinas_inteiras||[]).forEach(n=>{if(!nomes[norm(n)])erros.push('disciplina inteira sem peso: '+n)});
 Object.keys(saida.topicos).forEach(k=>{if(!(A.aliases||{})[saida.topicos[k].nome])erros.push('tópico sem linha de sinônimos (pode ficar vazia): '+saida.topicos[k].nome)});
 return erros;
}
const saida=gerar(),alvo=path.join(RAIZ,'prioridade.json');
const errosAlias=conferirAliases(saida);
if(errosAlias.length){console.error('prioridade-aliases.json:\n - '+errosAlias.join('\n - '));if(verificar)process.exit(1)}
const txt=JSON.stringify(saida,null,1)+'\n';
if(verificar){
 const atual=JSON.parse(fs.readFileSync(alvo,'utf8')),a=Object.assign({},atual),b=Object.assign({},saida);delete a.atualizado_em;delete b.atualizado_em;
 const igual=JSON.stringify(a)===JSON.stringify(b);console.log(igual?'prioridade.json está igual ao que o gerador produz.':'prioridade.json difere do gerador (rode node tools/gerar-prioridade.js).');process.exit(igual?0:1);
}
fs.writeFileSync(alvo,txt);
const res=Object.values(saida.topicos),cont=c=>res.filter(t=>t.prioridade===c).length;
console.log('prioridade.json gravado: '+res.length+' tópicos, núcleo '+cont('nucleo')+', complementar '+cont('complementar')+', fora do foco '+cont('fora_do_foco')+'; arquivos de frequência usados: '+(saida.frequencia.arquivos.join(', ')||'nenhum'));
