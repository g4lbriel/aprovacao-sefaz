// Itens de cálculo (calculo.js): teste em Node puro, sem navegador e sem rede.
// Prova, para centenas de sementes de cada família: gabarito conferido por segundo caminho, cinco alternativas distintas,
// uma só correta, sem travessão, sem repetição, V ou F coerente com o simulado e mistura com as questões da IA.
const fs=require('fs'),path=require('path');
const RAIZ=path.resolve(__dirname,'..');
const CALC=require(path.join(RAIZ,'calculo.js'));
let falhas=0;const ok=(c,m)=>{console.log((c?'OK   ':'FALHA ')+m);if(!c)falhas++};
const PROIB=/[—–−]|undefined|NaN|\bnull\b|\[object|Infinity/;
const norm=s=>String(s).toLowerCase().replace(/\s+/g,'');
const SEMENTES=+(process.env.SEMENTES||300);

const TOPICOS={LOGICA:'c469ce1c-f529-4732-b26e-3d2e3901c9b3',CONJ:'b51e0f93-043c-41b9-803a-b7f6ef3cd64e',CONT:'cb0c933a-de5a-425e-abaa-3bc4a57f9f76',CTB:'04e5fd1d-28a3-4952-aca4-db7b0201d859',TRIB:'812cc6e2-5910-483e-a004-a0aebd1cffe1',REDES:'598b400e-212d-469f-b44d-73bc090722c0',ENGSW:'c64b438b-0cb9-4b7a-ae76-463e2414ef5c',PROJ:'a6e6b33f-9439-4b5f-b49b-4635b2190919',GOV:'51d78806-61c6-44a1-9710-292568b53077'};

console.log('== catálogo de famílias');
const fams=CALC.FAMS;
ok(fams.length>=50,'há '+fams.length+' famílias (mínimo 50)');
ok(new Set(fams.map(f=>f.id)).size===fams.length,'ids de família únicos');
ok(fams.every(f=>f.nome&&f.verifica&&f.grupos&&f.grupos.length&&typeof f.gerar==='function'),'toda família tem nome, descrição da verificação, grupos e gerador');
const grupos=new Set();fams.forEach(f=>f.grupos.forEach(g=>grupos.add(g)));
['logica','conjuntos','contagem','contabilidade','estatistica','tributario','redes','engsw','projetos','governanca','infra','logprog'].forEach(g=>ok(grupos.has(g),'grupo coberto: '+g));

console.log('== itens por família ('+SEMENTES+' sementes cada)');
let totalItens=0,viaFalhas=0;
const resumo=[];
for(const f of fams){
 const itens=[];let nulos=0;
 for(let s=1;s<=SEMENTES;s++){const I=CALC.tentar(f.id,s*7+1);if(I)itens.push(I);else nulos++}
 totalItens+=itens.length;
 const erros=[];
 const unicos=new Set();
 itens.forEach(I=>{
  const alts=I.alternativas;
  if(alts.length!==5)erros.push('número de alternativas '+alts.length);
  if(new Set(alts.map(norm)).size!==5)erros.push('alternativas repetidas: '+alts.join(' | '));
  if(!(I.correta>=0&&I.correta<5))erros.push('gabarito fora do intervalo');
  if(I.porques.length!==5)erros.push('porques '+I.porques.length);
  if(I.porques.filter(x=>/^Correta\./.test(x)).length!==1||!/^Correta\./.test(I.porques[I.correta]))erros.push('mais de uma (ou nenhuma) alternativa marcada como correta');
  if(I.porques.some((x,i)=>i!==I.correta&&!/^Errada\./.test(x)))erros.push('porque de alternativa errada sem o prefixo');
  const todo=[I.enunciado].concat(alts,I.porques,I.resolucao,[I.vf.verdadeira.afirmacao,I.vf.verdadeira.comentario],I.vf.falsas.reduce((a,x)=>a.concat([x.afirmacao,x.comentario]),[]));
  if(todo.some(x=>typeof x!=='string'||!x||PROIB.test(x)))erros.push('texto vazio, com travessão ou com valor inválido');
  if(!I.resolucao.length)erros.push('sem resolução');
  // V ou F: a verdadeira usa o valor certo; as falsas usam valores errados e distintos, com "Verdadeira seria"
  const certa=alts[I.correta];
  if(!I.vf.verdadeira.afirmacao.includes(certa))erros.push('verdadeira não contém o valor certo');
  if(I.vf.falsas.length<4)erros.push('menos de 4 falsas');
  const af=I.vf.falsas.map(x=>x.afirmacao);
  if(new Set(af).size!==af.length)erros.push('falsas repetidas');
  if(af.some(a=>a===I.vf.verdadeira.afirmacao))erros.push('falsa igual à verdadeira');
  I.vf.falsas.forEach(x=>{if(!/Verdadeira seria: /.test(x.comentario))erros.push('falsa sem "Verdadeira seria"');if(!x.comentario.includes(certa))erros.push('comentário da falsa sem o valor certo');if(x.afirmacao.includes(certa)&&alts.filter(a=>a!==certa).every(a=>!x.afirmacao.includes(a)))erros.push('falsa com o valor certo')});
  // a reconstrução pela semente devolve o mesmo item (reprodutível offline, em outro aparelho)
  const sim=CALC.paraSim(I);
  if(!CALC.verificar(sim))erros.push('verificar() recusou o simulado reconstruído');
  const v=CALC.paraVf(I,true),fv=CALC.paraVf(I,false);
  if(!CALC.verificar(v)||!CALC.verificar(fv))erros.push('verificar() recusou o V ou F reconstruído');
  if(sim.fonte.tipo!=='calculo'||sim.origem!=='calculo'||sim.familia!==f.id)erros.push('marcação de origem ausente');
  if(sim.fonte.arquivo||sim.fonte.pagina||sim.fonte.citacao)erros.push('fonte de cálculo não deveria ter arquivo, página ou citação');
  unicos.add(I.assinatura);
 });
 const e1=[...new Set(erros)].slice(0,3);
 ok(!e1.length&&itens.length>=Math.min(60,SEMENTES/5),f.id+': '+itens.length+' itens válidos, '+nulos+' descartados'+(e1.length?' ERROS: '+e1.join(' ; '):''));
 resumo.push([f.id,itens.length,unicos.size]);
 ok(unicos.size>=Math.min(25,itens.length/2),f.id+': '+unicos.size+' enunciados distintos nas sementes testadas');
}
const st=CALC.estatisticas();viaFalhas=st.via;
ok(viaFalhas===0,'nenhuma divergência entre o primeiro e o segundo caminho de cálculo em '+st.tentativas+' tentativas ('+totalItens+' itens entregues)');

console.log('== sem repetição entre sementes próximas');
for(const f of fams){
 const ev={},sigs=[],ens=new Set();let falhou=0;
 for(let k=0;k<30;k++){
  const I=CALC.gerar(f.id,(1000+k*7919)>>>0,ev);   // sementes espaçadas, como a mistura da missão faz
  if(!I){falhou++;continue}
  ev[I.assinatura]=1;sigs.push(I.assinatura);ens.add(I.enunciado+'||'+I.alternativas.join('|'));
 }
 ok(falhou===0&&new Set(sigs).size===sigs.length&&ens.size===sigs.length,f.id+': 30 itens seguidos, todos com assinatura nova e nenhum item idêntico'+(falhou?' (faltaram '+falhou+')':''));
}

console.log('== posição do gabarito');
{
 const pos=[0,0,0,0,0];
 for(const f of fams)for(let s=1;s<=40;s++){const I=CALC.tentar(f.id,s*13);if(I)pos[I.correta]++}
 const tot=pos.reduce((a,b)=>a+b,0);
 ok(pos.every(n=>n/tot>0.07),'o gabarito cai nas cinco posições (A a E): '+pos.map(n=>Math.round(n/tot*100)+'%').join(' '));
}

console.log('== determinismo');
{
 const a=CALC.gerar('est-variancia',123),b=CALC.gerar('est-variancia',123),c=CALC.gerar('est-variancia',124);
 ok(JSON.stringify(a)===JSON.stringify(b),'mesma semente, mesmo item');
 ok(JSON.stringify(a)!==JSON.stringify(c),'semente diferente, item diferente');
}

console.log('== tópicos do catálogo e nomes por acento');
{
 ok(CALC.temFamilia(TOPICOS.LOGICA,'Lógica proposicional'),'Lógica proposicional tem família');
 ok(CALC.temFamilia(TOPICOS.CONJ,'Conjuntos e porcentagem'),'Conjuntos e porcentagem tem família');
 ok(CALC.temFamilia(TOPICOS.CONT,'Contagem e probabilidade'),'Contagem e probabilidade tem família');
 ok(CALC.temFamilia(TOPICOS.CTB,'Contabilidade Geral'),'Contabilidade tem família');
 ok(CALC.temFamilia(TOPICOS.TRIB,'Direito Tributário'),'Direito Tributário tem família');
 ok(CALC.temFamilia(TOPICOS.REDES,'Redes de computadores e segurança'),'Redes tem família');
 ok(CALC.temFamilia(TOPICOS.ENGSW,'Engenharia de software'),'Engenharia de software (pontos de função) tem família');
 ok(CALC.temFamilia(TOPICOS.PROJ,'Gestão de projetos'),'Gestão de projetos tem família');
 ok(CALC.temFamilia(TOPICOS.GOV,'Governança de TI'),'Governança de TI tem família');
 ok(CALC.temFamilia(null,'Estatística'),'Estatística, criada por nome, tem família');
 ok(CALC.temFamilia(null,'ESTATISTICA descritiva'),'nome sem acento e em caixa alta também');
 ok(CALC.temFamilia(null,'Sistemas operacionais e nuvem'),'Sistemas operacionais e nuvem tem família');
 ok(CALC.temFamilia(null,'Arquitetura de computadores'),'Arquitetura de computadores tem família');
 ok(CALC.temFamilia(null,'Lógica de programação'),'Lógica de programação tem família');
 ok(!CALC.temFamilia(null,'História do Brasil'),'tópico sem conta não tem família');
 ok(!CALC.temFamilia('ffffffff-ffff-4fff-8fff-ffffffffffff','Português'),'português não tem família');
}

console.log('== mistura com as questões da IA');
{
 const fakeVf=Array.from({length:5},(_,i)=>({afirmacao:'IA V ou F '+i,gabarito:i%2===0,comentario:'x',fonte:{arquivo:'a.md',pagina:1,citacao:'c'}}));
 const fakeSim=Array.from({length:3},(_,i)=>({enunciado:'IA simulado '+i,alternativas:['a','b','c','d','e'],correta:i,porques:['1','2','3','4','5'],fonte:{arquivo:'a.md',pagina:1,citacao:'c'}}));
 // tópico de cálculo puro: 3 e 2
 let r=CALC.misturar({tid:TOPICOS.LOGICA,nome:'Lógica proposicional',vf:fakeVf,sim:fakeSim,base:11,evitar:[]});
 ok(r&&r.vf.length===5&&r.sim.length===3,'puro: continua 5 V ou F e 3 de simulado');
 ok(r.nVf===3&&r.nSim===2,'puro: 3 V ou F e 2 simulados são de cálculo (obtido '+r.nVf+' e '+r.nSim+')');
 ok(r.vf.filter(x=>x.origem==='calculo').length===r.nVf&&r.sim.filter(x=>x.origem==='calculo').length===r.nSim,'os itens de cálculo carregam origem');
 ok(r.vf.filter(x=>!x.origem).length===2&&r.sim.filter(x=>!x.origem).length===1,'os demais são da IA, intactos');
 ok(r.vf.some(x=>x.gabarito===true)&&r.vf.some(x=>x.gabarito===false),'o V ou F de cálculo mistura verdadeiras e falsas');
 // tópico misto
 r=CALC.misturar({tid:TOPICOS.TRIB,nome:'Direito Tributário',vf:fakeVf,sim:fakeSim,base:12,evitar:[]});
 ok(r&&r.vf.length===5&&r.sim.length===3&&r.nVf===2&&r.nSim===1,'misto: 2 V ou F e 1 simulado de cálculo, total 5 e 3');
 // sem IA: tudo de cálculo
 r=CALC.misturar({tid:TOPICOS.CTB,nome:'Contabilidade Geral',vf:[],sim:[],base:13,evitar:[]});
 ok(r&&r.vf.length===5&&r.sim.length===3&&r.nVf===5&&r.nSim===3,'sem IA: 5 V ou F e 3 de simulado, todos de cálculo');
 ok(r.vf.every(x=>x.origem==='calculo')&&r.sim.every(x=>x.origem==='calculo'),'sem IA: tudo com origem de cálculo');
 // sem repetição no mesmo dia entre V ou F e simulado
 const sigs=r.vf.concat(r.sim).map(x=>x.assinatura);
 ok(new Set(sigs).size===sigs.length,'sem IA: nenhuma assinatura repetida entre V ou F e simulado');
 const en=r.vf.concat(r.sim).map(x=>x.afirmacao||x.enunciado);
 ok(new Set(en).size===en.length,'sem IA: nenhum texto repetido entre V ou F e simulado');
 // dias seguidos: o que já foi visto (assinaturas) não volta
 let vistos=[],rep=0;
 for(let dia=0;dia<12;dia++){
  const x=CALC.misturar({tid:TOPICOS.LOGICA,nome:'Lógica proposicional',vf:fakeVf,sim:fakeSim,base:CALC.hash32('dia'+dia+'#'+vistos.length),evitar:vistos});
  const ass=x.vf.concat(x.sim).filter(i=>i.assinatura).map(i=>i.assinatura);
  ass.forEach(a=>{if(vistos.includes(a))rep++});vistos=vistos.concat(ass);
 }
 ok(rep===0&&vistos.length>=60,'12 dias seguidos no mesmo tópico: '+vistos.length+' itens de cálculo, nenhum repetido');
 // determinismo da mistura
 const m1=CALC.misturar({tid:TOPICOS.TRIB,nome:'x',vf:[],sim:[],base:77,evitar:[]}),m2=CALC.misturar({tid:TOPICOS.TRIB,nome:'x',vf:[],sim:[],base:77,evitar:[]});
 ok(JSON.stringify(m1)===JSON.stringify(m2),'a mesma base devolve a mesma missão (refazer a preparação não muda as questões)');
 ok(CALC.misturar({tid:'ffffffff-ffff-4fff-8fff-ffffffffffff',nome:'Português',vf:[],sim:[],base:1,evitar:[]})===null,'tópico sem família devolve null');
}

console.log('== folha de fórmulas sem IA');
{
 const mp=CALC.mapaLocal(TOPICOS.CTB,'Contabilidade Geral');
 const cx=mp.caixas;
 ok(mp.local===true&&cx.length>=4&&cx.some(c=>c.tipo==='fixar')&&cx.some(c=>c.tipo==='pilar'),'mapa local com '+cx.length+' caixas, pilares e fixar');
 ok(!PROIB.test(JSON.stringify(mp)),'mapa local sem travessão');
 ok(cx.every(c=>c.tipo&&c.titulo),'toda caixa tem tipo e título');
}

console.log('== o histórico e o registro toleram fonte sem arquivo, página e citação');
{
 const {registros}=require(path.join(RAIZ,'api/_lib/registro.js'));
 const I=CALC.gerar('est-medidas',5),vf=CALC.paraVf(I,false),sim=CALC.paraSim(I);
 const idv='11111111-1111-4111-8111-111111111111',ids='22222222-2222-4222-8222-222222222222',ide='33333333-3333-4333-8333-333333333333';
 const linhas=[
  {id:idv,tipo:'vf_resposta',ocorrido_em:'2026-12-04T10:00:00Z',dispositivo:'d',payload:{i:0,ok:false,afirmacao:vf.afirmacao,gabarito:false,marcou:true,comentario:vf.comentario,truque:vf.truque,fonte:vf.fonte,origem:'calculo',familia:vf.familia,semente:vf.semente,resolucao:vf.resolucao,topico_id:TOPICOS.LOGICA}},
  {id:ids,tipo:'sim_resposta',ocorrido_em:'2026-12-04T10:01:00Z',dispositivo:'d',payload:{i:0,k:1,ok:true,enunciado:sim.enunciado,alternativas:sim.alternativas,correta:sim.correta,porques:sim.porques,fonte:sim.fonte,origem:'calculo',familia:sim.familia,semente:sim.semente,resolucao:sim.resolucao,marcada_texto:'B) x',correta_texto:'B) x',topico_id:TOPICOS.LOGICA}},
  {id:ide,tipo:'erro_registrado',ocorrido_em:'2026-12-04T10:02:00Z',dispositivo:'d',payload:{id:ide,tipo:'vf',topico:TOPICOS.LOGICA,enunciado:vf.afirmacao,pensou:'x',certo:vf.comentario,fonte:'questão de cálculo gerada por código, conferida por dois caminhos de cálculo',t:'2026-12-04T10:02:00Z'}}
 ];
 let R=null,erro=null;try{R=registros(linhas)}catch(e){erro=e}
 ok(!erro,'registros() não lança com fonte de cálculo'+(erro?': '+erro.message:''));
 const rv=R&&R.respostas.get(idv),rs=R&&R.respostas.get(ids);
 ok(rv&&rv.tipo==='vf'&&rv.correta===false&&rv.dados.origem==='calculo'&&rv.dados.familia==='est-medidas','V ou F de cálculo vira linha de respostas com origem e família em dados');
 ok(rs&&rs.tipo==='simulado'&&rs.correta===true&&rs.dados.origem==='calculo','simulado de cálculo vira linha de respostas com origem em dados');
 ok(R&&R.erros.has(ide),'erro de questão de cálculo entra no caderno de erros');
}

console.log('== arquivos do site');
{
 const gate=fs.readFileSync(path.join(RAIZ,'gate.js'),'utf8'),sw=fs.readFileSync(path.join(RAIZ,'sw.js'),'utf8');
 ok(/'calculo\.js','questoes\.js','leitura\.js','auto\.js'/.test(gate)&&gate.indexOf("'calculo.js'")<gate.indexOf("'app.js'"),'gate.js carrega calculo.js antes de app.js');
 ok(sw.includes("'/calculo.js'"),'sw.js guarda calculo.js no shell');
 ok(/const V='aprovacao-v1[7-9]'|const V='aprovacao-v[2-9]\d'/.test(sw),'versão do cache subiu de aprovacao-v14');
 const src=fs.readFileSync(path.join(RAIZ,'calculo.js'),'utf8');
 ok(!/Math\.random|Date\.now|new Date\(\)/.test(src),'calculo.js não usa aleatório nem relógio (tudo vem da semente)');
 ok(!/[\u2014\u2013\u2212]/.test(src),'calculo.js sem travessão (nem sinal de menos tipográfico) no código');
}

console.log(falhas?'\nFALHAS: '+falhas:'\nTudo certo: '+totalItens+' itens conferidos, '+fams.length+' famílias');
process.exit(falhas?1:0);
