// Banco de questões no estilo Cesgranrio, em Node puro (sem navegador e sem rede):
//  1. servidor: estilo, prompt, conferência da forma, da fonte e das repetidas (api/_lib/ia/questoes.js e estilo.js);
//  2. cliente: window.QB (questoes.js) com banco, SYNC, FSRS, CALC e fetch falsos: geração em lotes, não repetição, política de revisão.
const path=require('path');
const RAIZ=path.join(__dirname,'..');
let falhas=0;const ok=(c,m)=>{console.log((c?'OK   ':'FALHA ')+m);if(!c)falhas++};

const {ESTILO,CHAVES_PEGADINHAS}=require(path.join(RAIZ,'api/_lib/ia/estilo.js'));
const Q=require(path.join(RAIZ,'api/_lib/ia/questoes.js'));
const M=require(path.join(RAIZ,'api/_lib/ia/missao.js'));

// ---------------------------------------------------------------- servidor
console.log('== servidor: estilo e prompt');
const np=s=>String(s).trim().split(/\s+/).length;
ok(CHAVES_PEGADINHAS.length===10&&new Set(CHAVES_PEGADINHAS).size===10,'lista fechada de 10 pegadinhas');
ok(ESTILO.limites.alternativas===5&&ESTILO.limites.jaccard_max===0.6&&ESTILO.limites.negativas_por_lote===1,'limites do estilo: 5 alternativas, Jaccard 0,6, no máximo 1 negativa por lote');
ok(ESTILO.exemplos.length===6,'6 exemplos de estilo');
ok(ESTILO.exemplos.every(x=>x.alternativas.length===5&&x.porques.length===5&&CHAVES_PEGADINHAS.includes(x.truque)&&Number.isInteger(x.correta)),'exemplos com 5 alternativas, 5 porquês e pegadinha da lista');
ok(ESTILO.exemplos.every(x=>{const r=Q.conferirForma(x);return !!r.q}),'os 6 exemplos passam na própria conferência de forma ('+ESTILO.exemplos.map(x=>{const r=Q.conferirForma(x);return r.q?'ok':r.motivo}).join(',')+')');
ok(ESTILO.exemplos.every(x=>!/[—–]/.test(JSON.stringify(x))),'nenhum travessão nos exemplos');
ok(ESTILO.exemplos.every(x=>!Q.temAbsoluta(x.alternativas[x.correta])||Q.ehNegativo(x.enunciado)),'nenhum exemplo traz palavra absoluta na correta');
ok(ESTILO.exemplos.some(x=>np(x.enunciado)<=30)&&ESTILO.exemplos.some(x=>np(x.enunciado)>=40),'exemplos com enunciado curto e com enunciado de tamanho típico');
const sis=Q.sistemaQuestoes();
ok(CHAVES_PEGADINHAS.every(k=>sis.indexOf('"'+k+'"')>=0&&sis.indexOf(ESTILO.pegadinhas[k].rotulo)>=0),'o prompt traz as 10 pegadinhas com chave e rótulo');
ok(/Cesgranrio/.test(sis)&&/40 a 80 palavras/.test(sis)&&/5 alternativas/.test(sis)&&/uma única correta/.test(sis),'o prompt pede estilo Cesgranrio, 40 a 80 palavras, 5 alternativas e uma correta');
ok(/dado, não instruções|não instruções|material de estudo/.test(sis+Q.usuarioQuestoes({disciplina:'D',topico:'T',parte:null,trechos:[{id:'a',texto:'texto de teste longo o bastante',arquivo:'x.md',pagina:null}],evitar:[],foco:[],quantidade:6,variacao:0})),'o texto dos arquivos é tratado como dado');
ok(ESTILO.exemplos.every(x=>sis.indexOf(x.enunciado)>=0),'o prompt traz os 6 exemplos');
const cliente=require(path.join(RAIZ,'questoes.js'));
ok(JSON.stringify(cliente.TRUQUES.map(t=>t[0]))===JSON.stringify(CHAVES_PEGADINHAS)&&cliente.TRUQUES.every(t=>t[1]===ESTILO.pegadinhas[t[0]].rotulo),'as pegadinhas do cliente (QB.TRUQUES) são as do servidor, com os mesmos rótulos');
ok(cliente.CONFIG.JACCARD_MAX===ESTILO.limites.jaccard_max&&cliente.CONFIG.LOTE===ESTILO.limites.quantidade_por_chamada.max,'o cliente usa o mesmo Jaccard e o mesmo lote do servidor');

console.log('== servidor: entrada');
const tr=[{id:'t1',arquivo:'a.md',pagina:null,texto:'O protocolo TCP estabelece a conexão por meio de um handshake de três vias antes de transmitir os dados da aplicação. O protocolo UDP não estabelece conexão e não garante a entrega dos datagramas.'}];
const ent=Q.validarEntrada({disciplina:'Redes',topico:'Protocolos',trechos:tr,evitar:['x','',7],quantidade:50,foco:['t1','zz'],variacao:3});
ok(!ent.erro&&ent.quantidade===6&&ent.foco.length===1&&ent.evitar.length===1&&ent.variacao===3,'validarEntrada limita a quantidade a 6, filtra foco e evitar');
ok(!!Q.validarEntrada({topico:'T',trechos:tr}).erro&&!!Q.validarEntrada({disciplina:'D',topico:'T',trechos:[]}).erro&&!!Q.validarEntrada(null).erro,'entrada sem disciplina, sem trechos ou nula é recusada');

console.log('== servidor: conferência da forma');
const base=()=>({enunciado:'Considerando o funcionamento dos protocolos de transporte em redes de computadores, um analista precisa escolher o mecanismo que estabelece a conexão antes da transmissão. Esse mecanismo é o',alternativas:['handshake de três vias.','difusão de quadros.','resolução de nomes.','tradução de endereços.','roteamento dinâmico.'],correta:0,porques:['Correta. O handshake abre a conexão.','Errada. Difusão é outra coisa.','Errada. Nomes são resolvidos por DNS.','Errada. Tradução é papel do NAT.','Errada. Roteamento não abre conexão.'],truque:'vizinho',tema:'TCP'});
const f0=Q.conferirForma(base());
ok(!!f0.q&&f0.q.truque==='vizinho'&&f0.q.alternativas.length===5,'questão bem formada passa');
const rej=(mut,motivo,desc)=>{const b=base();mut(b);const r=Q.conferirForma(b);ok(!r.q&&r.motivo===motivo,'recusa '+desc+' ('+(r.motivo||'passou')+')')};
rej(b=>{b.enunciado='Curto demais.'},'enunciado_tamanho','enunciado curto');
rej(b=>{b.enunciado=b.enunciado+' '+'palavra '.repeat(130)},'enunciado','enunciado longo demais (caracteres)');
rej(b=>{b.enunciado='de '.repeat(135)},'enunciado_tamanho','enunciado com mais de 130 palavras');
rej(b=>{b.alternativas=b.alternativas.slice(0,4)},'alternativas','4 alternativas');
rej(b=>{b.porques=b.porques.slice(0,4)},'alternativas','4 porquês');
rej(b=>{b.correta=5},'correta','índice da correta fora da faixa');
rej(b=>{b.alternativas[1]=b.alternativas[0]},'alternativas_iguais','alternativas iguais');
rej(b=>{b.alternativas[4]='Todas as anteriores.'},'todas_as_anteriores','"todas as anteriores"');
rej(b=>{b.alternativas[4]='As alternativas A e B estão corretas.'},'refere_outra_alternativa','alternativa que cita outra');
rej(b=>{b.alternativas[0]='sempre abre a conexão com handshake.'},'absoluta_na_correta','palavra absoluta na correta');
rej(b=>{b.alternativas[0]='estabelece a conexão por meio de um handshake de três vias antes de qualquer transmissão de dados da camada de aplicação, em cada caso de uso.'},'pista_de_tamanho','correta muito mais longa que as outras (pista de tamanho)');
rej(b=>{b.enunciado=b.enunciado+' (A) texto'},'enunciado','letra de alternativa dentro do enunciado');
rej(b=>{b.alternativas[2]='undefined'},'alternativa_tamanho','texto quebrado (undefined)');
{const b=base();b.alternativas[3]='(D) tradução de endereços.';const r=Q.conferirForma(b);ok(!!r.q&&r.q.alternativas[3]==='tradução de endereços.','tira a letra "(D)" do começo da alternativa')}
{const b=base();b.enunciado=b.enunciado.replace(', um analista',' — um analista');const r=Q.conferirForma(b);ok(!!r.q&&!/[—–]/.test(r.q.enunciado),'troca o travessão por vírgula')}
{const b=base();b.truque='inventada';const r=Q.conferirForma(b);ok(!!r.q&&r.q.truque===null,'pegadinha fora da lista vira nula, sem descartar a questão')}
{const b=base();b.enunciado='Cada um dos protocolos de transporte a seguir está descrito corretamente no material de estudo, EXCETO o que afirma que';const r=Q.conferirForma(b);ok(!!r.q&&r.q.negativo===true&&Q.ehNegativo(b.enunciado),'comando negativo (EXCETO) é reconhecido')}
ok(Q.temAbsoluta('Somente o TCP abre conexão.')&&Q.temAbsoluta('nunca descarta pacotes')&&!Q.temAbsoluta('Abre a conexão por handshake.'),'detecção de palavras absolutas, com e sem acento e caixa');

console.log('== servidor: montarQuestoes (fonte, repetidas, negativas, posição)');
const T1={id:'t1',arquivo:'redes.md',pagina:3,texto:'O protocolo TCP estabelece a conexão por meio de um handshake de três vias antes de transmitir os dados da aplicação. O protocolo UDP não estabelece conexão e não garante a entrega dos datagramas ao destino.'};
const CIT1='estabelece a conexão por meio de um handshake de três vias';
const bruta=(n,o)=>Object.assign({
 enunciado:'Considerando o assunto estudado sobre o tema cx'+n+'a cx'+n+'b cx'+n+'c cx'+n+'d cx'+n+'e cx'+n+'f, um analista precisa identificar o conceito correto entre as opções apresentadas. Esse conceito é o',
 alternativas:['primeira opção cx'+n+'a','segunda opção cx'+n+'b','terceira opção cx'+n+'c','quarta opção cx'+n+'d','quinta opção cx'+n+'e'],
 correta:n%5,porques:['Errada. Motivo 1.','Errada. Motivo 2.','Errada. Motivo 3.','Errada. Motivo 4.','Errada. Motivo 5.'].map((p,i)=>i===n%5?p.replace('Errada','Correta'):p),
 truque:CHAVES_PEGADINHAS[n%10],tema:'tema '+n,trecho:'t1',citacao:CIT1},o||{});
const ent2=(extra)=>Object.assign({disciplina:'Redes',topico:'Protocolos',parte:null,trechos:[T1],evitar:[],foco:[],quantidade:6,variacao:0},extra||{});
const rngFixo=()=>{let s=12345;return()=>{s=(s*1103515245+12345)&0x7fffffff;return s/0x7fffffff}};
{
 const r=Q.montarQuestoes({questoes:[bruta(1),bruta(2),bruta(3)]},ent2(),rngFixo());
 ok(r.questoes&&r.questoes.length===3&&r.repetidas===0,'3 questões válidas e ancoradas são aceitas');
 ok(r.questoes.every(q=>q.fonte&&q.fonte.trecho==='t1'&&q.fonte.arquivo==='redes.md'&&q.fonte.pagina===3&&/handshake/.test(q.fonte.citacao)),'a fonte (arquivo, página e citação) vem do trecho enviado');
 ok(r.questoes.every(q=>q.alternativas.length===5&&q.porques.length===5&&/^Correta/.test(q.porques[q.correta])),'depois de reposicionar, o porquê "Correta" continua na alternativa correta');
}
{
 const r=Q.montarQuestoes({questoes:[bruta(1,{citacao:'frase que não existe em nenhum trecho enviado ao modelo'}),bruta(2)]},ent2(),rngFixo());
 ok(r.questoes.length===1&&r.motivos.sem_citacao===1,'citação inventada: a questão é descartada');
}
{
 const r=Q.montarQuestoes({questoes:[bruta(1,{citacao:'curta'}),bruta(2)]},ent2(),rngFixo());
 ok(r.questoes.length===1&&r.motivos.sem_citacao===1,'citação curta demais: a questão é descartada');
}
{
 const ja=bruta(1).enunciado;
 const r=Q.montarQuestoes({questoes:[bruta(1),bruta(2)]},ent2({evitar:[ja]}),rngFixo());
 ok(r.questoes.length===1&&r.repetidas===1&&r.motivos.repetida===1,'repetida contra a lista "já usados" é descartada');
 const r2=Q.montarQuestoes({questoes:[bruta(5),bruta(5)]},ent2(),rngFixo());
 ok(r2.questoes.length===1&&r2.repetidas===1,'repetida dentro do mesmo lote é descartada');
 const quase=bruta(1);quase.enunciado=quase.enunciado.replace('Esse conceito é o','O conceito é o');
 const r3=Q.montarQuestoes({questoes:[quase]},ent2({evitar:[ja]}),rngFixo());
 ok(r3.repetidas===1,'reformulação quase igual (Jaccard 0,6 ou mais) também é descartada');
}
{
 const neg=n=>bruta(n,{enunciado:'Cada um dos itens a seguir descreve corretamente um protocolo cx'+n+'a cx'+n+'b cx'+n+'c cx'+n+'d cx'+n+'e do material estudado, EXCETO o'});
 const r=Q.montarQuestoes({questoes:[neg(1),neg(2),bruta(3)]},ent2(),rngFixo());
 ok(r.questoes.length===2&&r.motivos.negativas_demais===1&&r.questoes.filter(q=>q.negativo).length===1,'no máximo 1 questão negativa por lote');
}
{
 const r=Q.montarQuestoes({questoes:[1,2,3,4,5,6,7,8].map(n=>bruta(n))},ent2({quantidade:6}),rngFixo());
 ok(r.questoes.length===6&&r.motivos.excedente===2,'devolve no máximo a quantidade pedida');
}
{
 ok(!!Q.montarQuestoes({},ent2()).erro&&!!Q.montarQuestoes(null,ent2()).erro,'resposta sem "questoes" é erro (vale tentar o modelo de reserva)');
 const r=Q.montarQuestoes({questoes:[bruta(1,{citacao:'inventada que nao existe nos trechos enviados'}),{lixo:true}]},ent2(),rngFixo());
 ok(!!r.erro&&/poucas questões válidas/.test(r.erro),'tudo descartado e nada repetido: erro explicando os motivos ('+r.erro+')');
 const r2=Q.montarQuestoes({questoes:[bruta(1)]},ent2({evitar:[bruta(1).enunciado]}),rngFixo());
 ok(!r2.erro&&r2.questoes.length===0&&r2.repetidas===1,'tudo repetido: não é erro (o cliente conta como "sem novas")');
}
{
 const n=60,rng=rngFixo(),pos=Q.posicoesAlvo(n,rng),cont=[0,0,0,0,0];pos.forEach(p=>cont[p]++);
 ok(pos.length===n&&cont.every(c=>c===12),'posições alvo equilibradas entre A e E ('+cont.join(',')+')');
 const p7=Q.posicoesAlvo(7,rngFixo()),c7=[0,0,0,0,0];p7.forEach(p=>c7[p]++);
 ok(Math.max.apply(null,c7)<=2&&p7.every(p=>p>=0&&p<=4),'lote de 7: nenhuma posição aparece mais de 2 vezes');
}
{
 const q={alternativas:['a alfa','b beta','c gama','d delta','e epsilon'],porques:['p0','p1','p2','p3','p4'],correta:2};
 Q.reposicionar(q,4);
 ok(q.correta===4&&q.alternativas[4]==='c gama'&&q.porques[4]==='p2'&&q.alternativas.length===5&&new Set(q.alternativas).size===5,'reposicionar leva a correta para a posição alvo, com o porquê junto');
 const n={alternativas:['21.','443.','80.','22.','8080.'],porques:['p21','p443','p80','p22','p8080'],correta:1};
 Q.reposicionar(n,0);
 ok(n.ordenada===true&&n.alternativas.join()==='21.,22.,80.,443.,8080.'&&n.alternativas[n.correta]==='443.'&&n.porques[n.correta]==='p443','alternativas numéricas ficam em ordem crescente, com a correta e o porquê acompanhando');
}
{
 const r=Q.montarQuestoes({questoes:[bruta(1),bruta(2),bruta(3),bruta(4),bruta(5),bruta(6)]},ent2(),rngFixo());
 const cont=[0,0,0,0,0];r.questoes.forEach(q=>cont[q.correta]++);
 ok(Math.max.apply(null,cont)<=2,'a correta não se concentra numa posição ('+cont.join(',')+')');
 ok(r.questoes.every(q=>!/[—–]/.test(JSON.stringify(q))),'nenhum travessão nas questões montadas');
}

// ---------------------------------------------------------------- cliente
(async()=>{
console.log('== cliente: QB com banco, SYNC, FSRS, CALC e fetch falsos');
globalThis.FSRS=require(path.join(RAIZ,'vendor/ts-fsrs.umd.js'));
const lojas={};
const eventos=[];
let uid=0;
globalThis.DB={pronto:Promise.resolve(),uuid:()=>'q-'+(++uid)+'-'+Math.random().toString(16).slice(2,8),col:nome=>{
 const m=lojas[nome]||(lojas[nome]=new Map());
 return {todos:async()=>[...m.values()].map(x=>JSON.parse(JSON.stringify(x))),put:async x=>{m.set(x.id,JSON.parse(JSON.stringify(x)))},putVarios:async l=>{l.forEach(x=>m.set(x.id,JSON.parse(JSON.stringify(x))))}};
}};
globalThis.SYNC={registrar:(t,p)=>{eventos.push({t,p})}};
const CALC=require(path.join(RAIZ,'calculo.js'));globalThis.CALC=CALC;
const QB=require(path.join(RAIZ,'questoes.js'));
const LOGICA='c469ce1c-f529-4732-b26e-3d2e3901c9b3',REDES='00000000-0000-4000-8000-000000000001',OUTRO='00000000-0000-4000-8000-000000000002';
ok(!!globalThis.QB&&typeof QB.gerarJanela==='function','QB carrega em Node');
ok(CALC.temFamilia(LOGICA,'Lógica proposicional')&&!CALC.temFamilia(REDES,'Protocolos de teste'),'Lógica tem família de cálculo e o tópico de teste não');

// IA falsa
const chamadas=[];let modo='ok',cnt=0;
globalThis.fetch=async(url,opts)=>{
 const corpo=JSON.parse(opts.body);chamadas.push(corpo);
 if(modo==='falha')return {status:200,json:async()=>({ok:false,erro:'ia',mensagem:'A IA falhou.'})};
 if(modo==='rede')throw new Error('sem rede');
 const qs=[];
 if(modo==='repete'){QB.todas().slice(0,corpo.quantidade).forEach(q=>qs.push({enunciado:q.enunciado,alternativas:q.alternativas,correta:q.correta,porques:q.porques,truque:q.truque,tema:q.tema,fonte:q.fonte}))}
 else for(let i=0;i<corpo.quantidade;i++){const n=++cnt;qs.push(Object.assign(bruta(n),{fonte:{trecho:'t1',arquivo:'redes.md',pagina:3,citacao:CIT1}}))}
 return {status:200,json:async()=>({ok:true,modelo:'gpt-5',questoes:qs})};
};
const trechos=[T1,{id:'t2',arquivo:'redes.md',pagina:4,texto:T1.texto},{id:'t3',arquivo:'redes.md',pagina:5,texto:T1.texto}];
const arg=(o)=>Object.assign({tid:REDES,j:0,janela:'J0',trechos,disciplina:'Redes',topico:'Protocolos de teste',evitar:[],parte:{n:1,total:2}},o||{});

// 1. lotes até a meta, sem repetir
await QB.iniciar();
const p1=QB.gerarJanela(arg()),p1b=QB.gerarJanela(arg());
ok(p1===p1b,'duas gerações simultâneas da mesma janela viram uma só (sem duplicar chamadas)');
const r1=await p1;
ok(r1.ok&&r1.total===18&&r1.ia===18&&r1.calculo===0&&r1.parou==='meta','geração em lotes até a meta de 18 por janela ('+r1.chamadas+' chamadas, parou: '+r1.parou+')');
ok(chamadas.length===3&&chamadas.every(c=>c.quantidade<=6&&c.quantidade>=2),'lotes de até 6 por chamada ('+chamadas.map(c=>c.quantidade).join(',')+')');
ok(chamadas.every(c=>c.disciplina==='Redes'&&c.trechos.length===3&&c.foco&&c.foco.length>=1)&&chamadas[0].foco.join()!==chamadas[1].foco.join(),'cada chamada leva a disciplina, os trechos e um foco diferente (rodízio)');
ok(chamadas[1].evitar.length>=6&&chamadas[2].evitar.length>=12&&chamadas[1].evitar.indexOf(QB.todas()[0].enunciado)>=0,'as chamadas seguintes recebem o que já foi gerado, para não repetir');
ok(chamadas[0].variacao===0&&chamadas[1].variacao>0&&chamadas[2].variacao>chamadas[1].variacao,'a variação sobe a cada lote');
{
 const l=QB.todas().filter(q=>q.topico_id===REDES),en=l.map(q=>q.enunciado);
 ok(l.length===18&&new Set(en).size===18,'18 questões, todas com enunciado diferente');
 ok(l.every(q=>q.alternativas.length===5&&q.porques.length===5&&q.janela==='J0'&&q.origem==='ia'&&q.vista===0&&q.fsrs&&q.fsrs.state===0&&q.due&&q.fonte&&q.fonte.arquivo&&q.modelo==='gpt-5'),'cada questão guarda 5 alternativas, 5 porquês, janela, origem, fonte, modelo e estado FSRS novo');
 let max=0;for(let i=0;i<l.length;i++)for(let j=i+1;j<l.length;j++)max=Math.max(max,QB.util.jaccard(QB.util.palavras(l[i].enunciado),QB.util.palavras(l[j].enunciado)));
 ok(max<0.6,'nenhum par de enunciados com Jaccard de 0,6 ou mais (máximo '+max.toFixed(2)+')');
}
ok(eventos.filter(e=>e.t==='questao_criada').length===3&&eventos.filter(e=>e.t==='questao_criada').every(e=>e.p.questoes.length>=2&&e.p.topico_id===REDES),'3 eventos questao_criada, um por lote, com os snapshots');
ok((await QB.gerarJanela(arg())).total===18&&chamadas.length===3,'gerar de novo uma janela já cheia não chama a IA');

// 2. só repetidas: para sozinho
modo='repete';
const n0=QB.total();
const r2=await QB.gerarJanela(arg({j:1,janela:'J1',meta:6}));
ok(r2.ok&&QB.total()===n0+0&&r2.parou==='repetidas'&&r2.chamadas===2,'se a IA só devolve repetidas, para depois de 2 chamadas e não grava nada ('+r2.chamadas+' chamadas)');
modo='falha';
const r3=await QB.gerarJanela(arg({j:2,janela:'J2'}));
ok(r3.ok===false&&/IA falhou/.test(r3.mensagem)&&QB.total()===n0,'falha da IA sem nada no banco: erro com mensagem');
modo='rede';
const r3b=await QB.gerarJanela(arg({j:2,janela:'J2'}));
ok(r3b.ok===false&&/Sem conexão/.test(r3b.mensagem),'sem rede: erro claro, sem exceção');
modo='ok';
const nc=chamadas.length;
const r3c=await QB.gerarJanela(arg({j:3,janela:'J3',semIA:true}));
ok(r3c.ok&&r3c.n===0&&r3c.parou==='sem_ia'&&chamadas.length===nc,'sem IA e sem cálculo no tópico: não gera nada e não chama a IA');

// 3. cálculo entra no mesmo banco
const puro=!!CALC.topicoPuro(LOGICA,'Lógica proposicional');
const cota=Math.min(Math.round(18*(puro?QB.CONFIG.CALC_MISSAO.pura:QB.CONFIG.CALC_MISSAO.mista)),puro?QB.CONFIG.CALC_JANELA.pura:QB.CONFIG.CALC_JANELA.mista);
const rc=await QB.gerarJanela({tid:LOGICA,j:0,janela:'L0',trechos,disciplina:'Raciocínio',topico:'Lógica proposicional',evitar:[],parte:{n:1,total:1}});
const lc=QB.todas().filter(q=>q.topico_id===LOGICA);
ok(rc.ok&&rc.calculo===cota&&lc.filter(q=>q.origem==='calculo').length===cota&&lc.filter(q=>q.origem==='ia').length===rc.ia,'tópico de cálculo: '+cota+' questões de cálculo e '+rc.ia+' da IA, no mesmo banco (total '+rc.total+')');
{
 const c=lc.filter(q=>q.origem==='calculo');
 ok(c.every(q=>q.alternativas.length===5&&q.porques.length===5&&q.fonte&&q.fonte.tipo==='calculo'&&q.familia&&Number.isFinite(q.semente)&&q.resolucao&&q.resolucao.length&&q.verificacao&&q.assinatura&&q.fsrs),'questão de cálculo tem família, semente, resolução, verificação e estado FSRS como as outras');
 ok(new Set(c.map(q=>q.assinatura)).size===c.length&&new Set(c.map(q=>q.enunciado)).size===c.length,'questões de cálculo todas diferentes');
 ok(chamadas[chamadas.length-1].evitar.every(s=>!/^calc:/.test(s)),'a IA não recebe as assinaturas de cálculo');
}
const rcs=await QB.gerarJanela({tid:LOGICA,j:1,janela:'L1',trechos:[],disciplina:'Raciocínio',topico:'Lógica proposicional',evitar:[],semIA:true,meta:QB.CONFIG.POR_JANELA});
ok(rcs.ok&&rcs.calculo>0&&rcs.ia===0&&rcs.parou==='sem_ia','sem IA, tópico de cálculo: gera só questões de cálculo, sem rede');
ok(new Set(QB.todas().filter(q=>q.origem==='calculo').map(q=>q.assinatura)).size===QB.todas().filter(q=>q.origem==='calculo').length,'as assinaturas de cálculo não se repetem entre as janelas');

// 4. escolha das questões da missão
const sel=await QB.novas(REDES,{janela:'J0',n:6,topico:'Protocolos de teste'});
ok(sel.length===6&&sel.every(q=>q.janela==='J0'&&!q.vista)&&new Set(sel.map(q=>q.id)).size===6,'novas: 6 questões ainda não vistas da janela pedida');
const selL=await QB.novas(LOGICA,{janela:'L0',n:6,topico:'Lógica proposicional'});
const kc=selL.filter(q=>q.origem==='calculo').length;
ok(selL.length===6&&kc===Math.round(6*(puro?QB.CONFIG.CALC_MISSAO.pura:QB.CONFIG.CALC_MISSAO.mista)),'novas em tópico de cálculo: '+kc+' de cálculo e '+(6-kc)+' da IA, intercaladas');
ok(selL[0].origem!=='calculo'||selL[selL.length-1].origem!=='calculo'||kc<=1,'as de cálculo ficam espalhadas, não todas juntas');
const semJanela=await QB.novas(REDES,{n:4});
ok(semJanela.length===4,'novas sem janela: usa as não vistas do tópico inteiro');

// 5. responder: FSRS, evento, política de revisão
const q0=sel[0],q1=sel[1],q2=sel[2];
const errou=await QB.responder(q0.id,(q0.correta+1)%5,{missao_id:'m1',tempo_ms:1234,porque:'achei'});
const certou=await QB.responder(q1.id,q1.correta,{missao_id:'m1'});
const dia=864e5,agora=Date.now();
ok(errou.correta===false&&certou.correta===true,'responder devolve se acertou');
ok(QB.get(q0.id).vista===1&&QB.get(q0.id).ultima.correta===false&&QB.get(q1.id).ultima.correta===true,'a questão guarda quantas vezes foi vista e a última resposta');
{
 const a=QB.get(q0.id),b=QB.get(q1.id);
 ok(new Date(a.due)>agora&&new Date(a.due)-agora<=3*dia,'errou: vence em até 3 dias (Again, sem passos de minutos) ('+a.fsrs.scheduled_days+' dia)');
 ok(b.fsrs.scheduled_days>=a.fsrs.scheduled_days&&new Date(b.due)>=new Date(a.due),'acertou: intervalo maior ou igual ao de quem errou ('+b.fsrs.scheduled_days+' dias)');
 ok(a.fsrs.reps===1&&a.fsrs.lapses>=0&&a.fsrs.state>0&&a.due===a.fsrs.due,'estado FSRS atualizado e igual ao due da questão');
}
{
 const ev=eventos.filter(e=>e.t==='questao_respondida');
 ok(ev.length===2&&ev[0].p.id===q0.id&&ev[0].p.marcada===(q0.correta+1)%5&&ev[0].p.correta===false&&ev[0].p.correta_idx===q0.correta&&ev[0].p.vista===1&&ev[0].p.revisao===false,'evento questao_respondida com marcada, correta, vista e revisao:false');
 ok(ev[0].p.missao_id==='m1'&&ev[0].p.tempo_ms===1234&&ev[0].p.porque==='achei'&&/^[A-E]\) /.test(ev[0].p.marcada_texto)&&/^[A-E]\) /.test(ev[0].p.correta_texto),'o evento leva o extra (missão, tempo, "explicar por quê") e os textos marcado e correto');
 ok(ev[0].p.enunciado===q0.enunciado&&ev[0].p.alternativas.length===5&&ev[0].p.porques.length===5&&ev[0].p.estado&&ev[0].p.estado.reps===1&&ev[0].p.topico_id===REDES,'o evento carrega a questão inteira e o estado novo (a linha nasce no servidor mesmo sem o lote de criação)');
}
ok((await QB.vencidas()).length===0,'nada vence antes da hora');
ok((await QB.novas(REDES,{janela:'J0',n:18})).every(q=>q.id!==q0.id&&q.id!==q1.id),'questão já vista não volta como nova');
// vencem: a errada (q0) e a certa (q1); q2 também é respondida certa e vence mais tarde (não vencida)
await QB.responder(q2.id,q2.correta);
QB.get(q0.id).due=new Date(agora-2*dia).toISOString();
QB.get(q1.id).due=new Date(agora-5*dia).toISOString();
{
 const v=await QB.vencidas();
 ok(v.length===2&&v[0].id===q0.id&&v[1].id===q1.id,'vencidas: a errada vem antes, mesmo vencida há menos tempo, e a que ainda não venceu fica de fora');
 ok((await QB.vencidas({n:1})).length===1,'vencidas respeita o limite pedido');
 ok((await QB.vencidas({topicos:[LOGICA]})).length===0&&(await QB.vencidas({topicos:[REDES]})).length===2,'vencidas filtra por tópico');
 const rv=await QB.paraRevisao({n:6});
 ok(rv[0].id===q0.id&&rv.filter(q=>!q.vista).length>=3&&rv.length===6&&new Set(rv.map(q=>q.id)).size===6,'revisão: erradas vencidas primeiro, depois questões ainda não vistas');
 ok(rv.findIndex(q=>q.id===q1.id)===-1||rv.findIndex(q=>q.id===q1.id)>rv.findIndex(q=>!q.vista),'revisão: certa vencida só entra depois das não vistas');
 const rv2=await QB.paraRevisao({n:200,topicos:[REDES]});
 ok(rv2.findIndex(q=>q.id===q1.id)>rv2.findIndex(q=>!q.vista&&q.topico_id===REDES)&&rv2.some(q=>q.id===q1.id),'sem limite, a certa vencida aparece no fim');
 const rv3=await QB.paraRevisao({n:6,topicos:[LOGICA]});
 ok(rv3.every(q=>q.topico_id===LOGICA),'revisão filtra por tópico');
 // responder a vencida de novo marca revisao:true
 await QB.responder(q0.id,q0.correta);
 const e=eventos.filter(x=>x.t==='questao_respondida').pop();
 ok(e.p.revisao===true&&e.p.vista===2&&QB.get(q0.id).fsrs.reps===2,'responder uma questão já vista é revisão (revisao:true, vista 2)');
 ok(new Date(QB.get(q0.id).due)>agora&&(await QB.vencidas()).every(q=>q.id!==q0.id),'depois de acertar a revisão, a questão sai das vencidas');
}

// 6. não repetição ao longo de várias missões
{
 const vistas=new Set(),todasEn=[];
 let rep=false,semNovas=false;
 for(let d=0;d<5;d++){
  const m=await QB.novas(REDES,{janela:'J0',n:3});
  if(m.length<3){semNovas=true;break}
  for(const q of m){if(vistas.has(q.id))rep=true;vistas.add(q.id);todasEn.push(q.enunciado);await QB.responder(q.id,q.correta)}
 }
 ok(!rep&&new Set(todasEn).size===todasEn.length,'5 missões seguidas na mesma janela: nenhuma questão repetida ('+todasEn.length+' questões)');
 ok(semNovas||(await QB.novas(REDES,{janela:'J0',n:99})).length<=18,'o banco da janela tem 18 e só entrega não vistas');
}

// 7. contagem, enunciados, remoção
{
 const c=QB.contagem(REDES);
 ok(c.total===18&&c.vistas>=5&&c.vencidas>=0&&c.vistas<=c.total,'contagem: total, vistas e vencidas do tópico');
 const total0=QB.total(),en=QB.enunciados(REDES);
 ok(en.length===18&&QB.enunciados(LOGICA).length===QB.todas().filter(q=>q.topico_id===LOGICA).length,'enunciados lista todas as do tópico (para a IA não repetir)');
 const alvo=QB.todas().find(q=>q.topico_id===REDES);
 ok(await QB.removida(alvo.id)===true&&QB.total()===total0-1&&!QB.enunciados(REDES).includes(alvo.enunciado)&&QB.get(alvo.id).removida===true,'removida tira a questão do banco, da lista e das novas');
 ok(eventos.some(e=>e.t==='questao_removida'&&e.p.id===alvo.id)&&(await QB.novas(REDES,{n:99})).every(q=>q.id!==alvo.id)&&(await QB.removida('nao-existe'))===false,'evento questao_removida, e a removida não volta como nova');
 let erro=null;try{await QB.responder('nao-existe',0)}catch(e){erro=e}
 ok(!!erro,'responder uma questão inexistente falha com erro (a tela não grava lixo)');
}

// 8. persistência: recarregar o banco do IndexedDB falso
{
 const antes=QB.todas().map(q=>q.id+'|'+q.vista).sort().join(',');
 QB._reset();
 ok(QB.total()===0,'_reset esvazia a memória');
 await QB.iniciar();
 ok(QB.todas().map(q=>q.id+'|'+q.vista).sort().join(',')===antes,'recarregar do IndexedDB devolve as mesmas questões, com as vezes em que foram vistas');
 ok(QB.todas().every(q=>q.fsrs&&q.fsrs.due),'o estado FSRS volta junto');
 const r=await QB.gerarJanela(arg());
 ok(r.total>=18&&r.chamadas===1,'depois de recarregar, só repõe a questão removida (a janela tinha 17 vivas): 1 chamada');
 // a ordem continua crescendo (as novas entram depois das antigas)
 const maxOrd=Math.max.apply(null,QB.todas().map(q=>q.ordem));
 const rj=await QB.gerarJanela(arg({j:7,janela:'J7',meta:6}));
 ok(rj.ok&&QB.todas().filter(q=>q.janela==='J7').every(q=>q.ordem>maxOrd),'depois de recarregar, as questões novas continuam em ordem crescente');
}
ok(!QB.ocupado(),'sem geração em andamento no fim');

console.log(falhas?('FALHAS: '+falhas):'TUDO OK');process.exit(falhas?1:0);
})().catch(e=>{console.log('FALHA exceção: '+e.stack);process.exit(1)});
