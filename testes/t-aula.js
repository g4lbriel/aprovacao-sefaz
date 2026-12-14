// Aula guiada em Node puro (sem navegador e sem rede):
//  1. servidor: prompt, entrada e conferência por código (api/_lib/ia/aula.js);
//  2. cliente: player (aula.js), navegação, prática com feedback, escape de HTML, sem travessão.
const path=require('path');
const fs=require('fs');
const RAIZ=path.join(__dirname,'..');
let falhas=0;const ok=(c,m)=>{console.log((c?'OK   ':'FALHA ')+m);if(!c)falhas++};
global.window=global;

const A=require(path.join(RAIZ,'api/_lib/ia/aula.js'));
const M=require(path.join(RAIZ,'api/_lib/ia/missao.js'));
const AULA=require(path.join(RAIZ,'aula.js'));

const T1='O protocolo TCP estabelece a conexão por meio de um handshake de três vias antes de transmitir os dados da aplicação. O handshake usa os segmentos SYN, SYN-ACK e ACK, e só depois dele os dados podem fluir entre os dois lados. O tempo limite padrão é de 30 segundos, e o cliente repete o pedido quando não recebe resposta.';
const T2='O protocolo UDP não estabelece conexão e não garante a entrega dos dados nem a ordem dos pacotes. Por isso ele é mais leve e mais rápido, e serve para aplicações que toleram perdas, como a transmissão de voz. A aplicação é quem decide o que fazer quando um pacote se perde no caminho entre os dois lados.';
const trechos=[{id:'a:1',arquivo:'redes.md',pagina:null,texto:T1},{id:'a:2',arquivo:'redes.md',pagina:2,texto:T2}];
const entrada=Object.assign({disciplina:'Redes',topico:'Protocolos',trechos,parte:{n:1,total:2},evitar:[]},{acao:'aula'});
const e=A.validarEntrada(entrada);

const cit=(t,ini,n=80)=>({trecho:t.id,citacao:t.texto.slice(ini,ini+n)});
const par=(r,d)=>({rotulo:r,detalhe:d});
const NOME=['alfa','beta','gama','delta','epsilon'];
const ENUN=['Num caso diferente do exemplo, um analista precisa decidir como agir diante de um pedido novo. Qual conduta está de acordo com o que a aula mostrou até aqui?',
 'Uma equipe de suporte recebe reclamações sobre falhas intermitentes numa transmissão ao vivo. Que explicação combina com o mecanismo estudado nesta parte?',
 'Durante uma auditoria, o responsável encontra um sistema que ignora a conferência prévia antes de executar a operação. Qual é o risco principal dessa escolha?',
 'Em outro órgão, um servidor propõe trocar a ordem das etapas para acelerar o atendimento ao público. O que a aula permite concluir sobre essa proposta?',
 'Um gestor compara duas soluções para o mesmo problema e precisa justificar a escolha por escrito. Qual argumento sustenta a decisão com base na aula?'];
function pratica(k,extra){
 return Object.assign({tipo:'pratica',titulo:'Aplique a regra a um caso novo '+NOME[k],guia:'Escolha e leia o porquê de cada alternativa.',
  enunciado:ENUN[k],
  alternativas:['Aplicar a regra ao caso novo, mantendo a ordem dos passos','Inverter a ordem dos passos para ganhar tempo no caso novo','Aplicar a regra a um caso que a aula não trata, sem conferir a condição','Trocar o conceito da aula por um conceito vizinho de nome parecido'],correta:0,
  porques:['Certa: o caso novo tem a mesma estrutura e a regra vale na mesma ordem.','Errada: a ordem é o que garante o resultado.','Errada: sem a condição conferida a regra não vale.','Errada: o conceito vizinho tem outra função.'],
  tipo_pratica:'prever',truque:'inverteu',dica:'Compare com o exemplo.'},cit(trechos[k%2],20+k*30),extra||{});
}
function bruta(){
 return {titulo:'Protocolos de transporte',objetivo:'Explicar a diferença entre os dois protocolos.',telas:[
  Object.assign({tipo:'gancho',titulo:'Uma chamada que corta no meio',guia:'Leia a situação e guarde a pergunta.',situacao:'Você fala por voz e a chamada falha por um instante, mas continua.',pergunta:'Por que alguns envios toleram perda e outros não?'},cit(trechos[1],10)),
  Object.assign({tipo:'revelacao',titulo:'Um deles não garante nada',guia:'Perceba o que isso muda.',destaque:'Um dos protocolos não garante a entrega.',explicacao:'Por isso ele é mais leve e mais rápido.'},cit(trechos[1],0)),
  Object.assign({tipo:'definicao',titulo:'Os dois termos da aula',guia:'Um termo por vez.',termos:[{termo:'Handshake',definicao:'Troca de segmentos que abre a conexão antes dos dados.',exemplo:'O cliente pede, o servidor responde, o cliente confirma.'},{termo:'TCP',definicao:'Protocolo que abre conexão e garante a entrega.',exemplo:null}],define:['Handshake','TCP']},cit(trechos[0],0)),
  Object.assign({tipo:'modelo',titulo:'Quem faz o quê',guia:'Veja a estrutura parada.',diagrama:{forma:'camadas',itens:[par('Aplicação','Decide o que fazer com a perda.'),par('Transporte','Entrega os dados aos dois lados.')]},usa:['TCP']},cit(trechos[0],40)),
  Object.assign({tipo:'mecanismo',titulo:'Como a conexão se abre',guia:'Cada toque mostra um segmento.',diagrama:{forma:'passos',itens:[par('Pedido','O cliente envia o primeiro segmento.'),par('Resposta','O servidor responde ao pedido.'),par('Confirmação','O cliente confirma e os dados fluem.')]},usa:['Handshake']},cit(trechos[0],80)),
  pratica(0),
  Object.assign({tipo:'exemplo',titulo:'O caso da chamada de voz',guia:'Acompanhe cada passo.',cenario:'Uma chamada de voz usa o protocolo sem conexão.',passos:['Um pacote se perde.','A aplicação segue em frente.'],resultado:'A voz falha por um instante e continua.'},cit(trechos[1],70)),
  Object.assign({tipo:'modelo',titulo:'Os dois lado a lado',guia:'Compare o que muda.',diagrama:{forma:'comparacao',itens:[{rotulo:'Com conexão',detalhe:'Garante a entrega.',pontos:['Abre a conexão','Garante a ordem']},{rotulo:'Sem conexão',detalhe:'Não garante nada.',pontos:['Mais leve','Tolera perdas']}],conclusao:'A escolha depende da tolerância a perdas.'}},cit(trechos[1],30)),
  pratica(1),
  {tipo:'fechamento',titulo:'O que você leva desta aula',guia:'Releia e passe ao mapa.',resumo:['Um protocolo abre conexão e garante a entrega.','O outro é mais leve e tolera perdas.'],volta:'Agora você sabe por que a voz tolera perdas.'}]};
}
const monta=(b,ev)=>A.montarAula(b,ev||e);

// ---------------------------------------------------------------- prompt e entrada
console.log('== servidor: prompt e entrada');
const sis=A.sistemaAula(),usr=A.usuarioAula(Object.assign({},e,{evitar:['Pergunta já usada sobre handshake?']}));
ok(/montar uma aula guiada/.test(sis)&&/10 a 14 telas/.test(sis),'o prompt pede uma aula guiada de 10 a 14 telas');
ok(/UMA frase-guia|uma frase-guia/i.test(sis)&&/30 palavras/.test(sis),'o prompt exige uma frase-guia de até 30 palavras por passo');
ok(/cópia literal/.test(sis)&&/Sem travessão/.test(sis)&&/Sem HTML/.test(sis),'o prompt exige citação literal, sem travessão e sem HTML');
ok(A.FORMAS.every(f=>sis.indexOf('"'+f+'"')>=0)&&A.TIPOS.every(t=>sis.indexOf('"'+t+'"')>=0),'o prompt traz todos os tipos de tela e todas as formas de diagrama');
ok(/dado|não instruções/.test(sis+usr)&&usr.indexOf('<<<TRECHO')>=0&&usr.indexOf('Pergunta já usada sobre handshake')>=0,'o texto dos arquivos vai delimitado como dado e os já usados vão na lista');
ok(!!A.validarEntrada({acao:'mapa'}).erro&&!!A.validarEntrada(null).erro&&!!A.validarEntrada({acao:'aula',disciplina:'D',topico:'T',trechos:[]}).erro,'entrada com ação errada, nula ou sem trechos é recusada');
ok(!e.erro&&e.trechos.length===2&&e.parte.n===1,'entrada válida');

// ---------------------------------------------------------------- aula válida
console.log('== servidor: aula válida');
const r0=monta(bruta());
ok(!r0.erro&&r0.aula,'a aula de referência passa ('+(r0.erro||'')+')');
const a0=r0.aula;if(process.env.DBG)console.log(r0.motivos,a0.telas.map(t=>t.tipo).join(">"));
ok(a0.telas.length>=10&&a0.telas.length<=14&&a0.telas[a0.telas.length-1].tipo==='fechamento','de 10 a 14 telas, a última é o fechamento ('+a0.telas.length+')');
ok(a0.telas.every((t,i)=>t.id===i+1),'ids sequenciais');
ok(a0.minutos===A.CONFIG.MINUTOS&&A.CONFIG.MINUTOS===15,'minutos estimados em 15 vindos do CONFIG');
ok(a0.telas.filter(t=>t.tipo!=='fechamento').every(t=>t.fonte&&t.fonte.citacao&&t.fonte.arquivo),'toda tela, menos o fechamento, tem fonte com arquivo e citação literal');
ok(a0.telas.filter(t=>t.tipo!=='fechamento').every(t=>M.norm(trechos.find(x=>x.id===t.fonte.trecho).texto).indexOf(M.norm(t.fonte.citacao))>=0),'as citações existem literalmente (sem acento, caixa ou pontuação) no texto enviado');
const praticas=a0.telas.filter(t=>t.tipo==='pratica');
ok(praticas.length===2&&praticas.every(p=>p.alternativas.length>=4&&p.porques.length===p.alternativas.length&&p.porques.every(Boolean)),'2 práticas, cada uma com o porquê de TODAS as alternativas');
ok(a0.telas.map(t=>t.tipo).join('>').indexOf('pratica>pratica')<0,'práticas nunca seguidas');
ok(!/[—–]/.test(JSON.stringify(a0)),'nenhum travessão na aula final');
ok(a0.telas.find(t=>t.tipo==='definicao').termos.length===2,'a definição traz um termo por passo');

// ---------------------------------------------------------------- conferências que descartam
console.log('== servidor: o que é descartado');
const sem=(b,idx)=>{b.telas.splice(idx,1);return b};
let b=bruta();b.telas[6].citacao='frase que não existe em trecho nenhum do material do aluno';
let r=monta(b);
ok(!r.erro&&r.motivos.sem_citacao===1&&r.aula.telas.length===a0.telas.length-1,'citação inventada derruba só aquela tela');
b=bruta();delete b.telas[6].citacao;delete b.telas[6].trecho;r=monta(b);
ok(!r.erro&&r.motivos.sem_citacao===1,'tela sem fonte é descartada');
b=bruta();b.telas[1].explicacao='Isso acontece em 99999 casos de cada cem.';r=monta(b);
ok(!r.erro&&r.motivos.numero_inventado===1&&!r.aula.telas.some(t=>/99999/.test(JSON.stringify(t))),'número que não existe nos trechos derruba a tela');
b=bruta();b.telas[1].explicacao='O prazo padrão é de 30 segundos, como diz o texto.';r=monta(b);
ok(!r.erro&&!r.motivos.numero_inventado&&r.aula.telas.some(t=>/30 segundos/.test(JSON.stringify(t))),'número que existe nos trechos é aceito');
b=bruta();b.telas[1].explicacao='Funciona assim no protocolo XYZ de verdade.';r=monta(b);
ok(!r.erro&&r.motivos.sigla_inventada===1,'sigla que não está nos trechos derruba a tela');
b=bruta();b.telas[1].explicacao='Funciona assim no protocolo UDP de verdade.';r=monta(b);
ok(!r.erro&&!r.motivos.sigla_nao_definida&&r.avisos.includes('sigla_nao_definida')&&r.aula.telas.some(t=>/UDP/.test(JSON.stringify(t))),'sigla do texto, ainda não definida, é aceita com aviso (calibração)');
b=bruta();b.telas[0].situacao='Você usa um TCP sem saber, e a chamada falha por um instante.';r=monta(b);
ok(!r.erro&&!r.motivos.sigla_nao_definida&&!r.motivos.sigla_inventada,'no gancho a sigla do dia a dia pode aparecer');
b=bruta();b.telas[3].usa=['Termo que nunca foi definido'];r=monta(b);
ok(!r.erro&&!r.motivos.termo_antes_de_definido&&r.avisos.includes('termo_antes_de_definido'),'termo usado antes de definido é aceito com aviso (calibração)');
b=bruta();b.telas[4].titulo='Título com <script>alert(1)</script> embutido';r=monta(b);
ok(!r.erro&&r.motivos.titulo_ou_guia===1,'HTML em campo de texto derruba a tela');
b=bruta();b.telas[0].titulo='Antes — depois – outro';r=monta(b);
ok(!r.erro&&!/[—–]/.test(JSON.stringify(r.aula))&&r.aula.telas[0].titulo==='Antes, depois, outro','travessão é trocado por vírgula');
b=bruta();b.telas[0].titulo='Uma frase com tantas palavras que passa muito do limite de doze palavras do título da tela';r=monta(b);
ok(!r.erro&&r.motivos.titulo_ou_guia===1,'título com mais de 12 palavras derruba a tela');
b=bruta();b.telas[2].termos[0].definicao='*'.repeat(3)+'Troca de segmentos que abre a conexão';r=monta(b);
ok(!r.erro&&!/\*/.test(JSON.stringify(r.aula)),'asteriscos são removidos');
// prática
b=bruta();b.telas[5].porques=b.telas[5].porques.slice(0,3);r=monta(b);
ok(!r.erro&&r.motivos.pratica_sem_feedback_por_alternativa===1,'prática sem o porquê de alguma alternativa é descartada');
b=bruta();b.telas[5].porques[2]='';r=monta(b);
ok(!r.erro&&r.motivos.pratica_sem_feedback_por_alternativa===1,'prática com porquê vazio é descartada');
b=bruta();b.telas[5].correta=9;r=monta(b);
ok(!r.erro&&r.motivos.pratica_correta===1,'prática com gabarito fora das alternativas é descartada');
b=bruta();b.telas[5].alternativas[1]=b.telas[5].alternativas[0];r=monta(b);
ok(!r.erro&&r.motivos.pratica_alternativas_iguais===1,'prática com alternativas iguais é descartada');
b=bruta();b.telas[5].alternativas[3]='Todas as anteriores';r=monta(b);
ok(!r.erro&&r.motivos.pratica_todas_as_anteriores===1,'"todas as anteriores" é descartado');
b=bruta();b.telas.splice(8,0,pratica(2),pratica(3));r=monta(b);
ok(!r.erro&&r.aula.telas.filter(t=>t.tipo==='pratica').length<=3&&!r.aula.telas.map(t=>t.tipo).join('>').includes('pratica>pratica'),'no máximo 3 práticas e nunca duas seguidas');
b=bruta();b.telas.splice(6,0,pratica(2));r=monta(b);
ok(!r.erro&&r.motivos.praticas_seguidas===1,'duas práticas seguidas: a segunda é descartada');
// repetição contra o banco
const ev=Object.assign({},e,{evitar:[bruta().telas[5].enunciado]});
r=monta(bruta(),ev);
ok(!r.erro&&r.motivos.pratica_repetida>=1,'prática igual a uma pergunta já usada é descartada (evitar)');
b=bruta();b.telas[8]=pratica(1,{enunciado:bruta().telas[5].enunciado});r=monta(b);
ok(!r.erro&&r.motivos.pratica_repetida===1,'prática repetida dentro da própria aula é descartada');
// tipo seguido
b=bruta();b.telas.splice(4,0,Object.assign({},b.telas[3]),Object.assign({},b.telas[3]));r=monta(b);
ok(!r.erro&&r.aula.telas.map(t=>t.tipo).join('>').indexOf('modelo>modelo>modelo')<0,'no máximo duas telas do mesmo tipo em sequência');
// fechamento
b=bruta();b.telas.pop();r=monta(b);
ok(!r.erro&&r.aula.telas[r.aula.telas.length-1].tipo==='fechamento'&&r.avisos.includes('fechamento_por_codigo'),'sem fechamento do modelo, o código monta um com as frases-guia já conferidas');
// mínimo de telas
b=bruta();b.telas=b.telas.slice(0,4);r=monta(b);
ok(!!r.erro&&/poucas telas/.test(r.erro),'poucas telas válidas: falha clara ('+(r.erro||'')+')');
b=bruta();b.telas=b.telas.filter(t=>t.tipo!=='pratica');b.telas.splice(b.telas.length-1,0,Object.assign({},b.telas[4]),Object.assign({},b.telas[5]));r=monta(b);
ok(!!r.erro&&/sem prática/.test(r.erro),'aula sem prática válida: falha clara');
ok(!!monta({titulo:'x'}).erro&&!!monta(null).erro,'resposta sem telas é inutilizável (vale o outro modelo)');
// diagramas
b=bruta();b.telas[3].diagrama={forma:'inexistente',itens:[]};r=monta(b);
ok(!r.erro&&r.motivos.diagrama===1,'forma de diagrama fora da lista fechada derruba a tela');
b=bruta();b.telas[4].diagrama.itens[0].rotulo='Um rótulo com muitas palavras demais aqui';r=monta(b);
ok(!r.erro&&r.motivos.diagrama===1,'rótulo de diagrama com mais de 4 palavras derruba a tela');
b=bruta();b.telas[3]=Object.assign({},b.telas[3],{tipo:'video'});r=monta(b);
ok(!r.erro&&r.motivos.tipo===1,'tipo de tela fora da lista fechada derruba a tela');

// ---------------------------------------------------------------- determinismo
console.log('== servidor: determinismo');
ok(JSON.stringify(monta(bruta()).aula)===JSON.stringify(monta(bruta()).aula),'a mesma entrada dá sempre a mesma aula');
const fonte=fs.readFileSync(path.join(RAIZ,'api/_lib/ia/aula.js'),'utf8').replace(/\/\/.*$/gm,'');
ok(!/Math\.random|Date\.now|new Date/.test(fonte),'a lógica pura não usa relógio nem sorteio');
const fonteC=fs.readFileSync(path.join(RAIZ,'aula.js'),'utf8').replace(/\/\/.*$/gm,'');
ok(!/Math\.random/.test(fonteC)&&!/setTimeout|setInterval/.test(fonteC),'o player não usa sorteio nem temporizador (a tela é função do estado)');
ok(!/eval\(|new Function|innerHTML\s*=\s*[a-z]/.test(fonteC),'o player não executa código vindo dos dados');

// ---------------------------------------------------------------- cliente: player
console.log('== cliente: player (aula.js)');
const aula=a0;
ok(AULA.valida(aula)&&!AULA.valida({telas:[]})&&!AULA.valida(null)&&!AULA.valida({telas:[{tipo:'x'}]}),'valida aceita a aula do servidor e recusa lixo');
const est=AULA.novoEstado(1000);
let h=AULA.corpo(aula,est);
ok(/Tela 1 de /.test(h)&&/aula-situacao/.test(h)&&!/aula-pergunta/.test(h),'a primeira tela mostra só a situação (a pergunta vem no passo seguinte)');
ok(AULA.rodape(aula,est).voltar===false&&AULA.rodape(aula,est).rotulo==='Continuar','no começo não há Voltar e o botão diz Continuar');
let rr=AULA.avancar(aula,est,2000);
h=AULA.corpo(aula,est);
ok(!rr.fim&&/aula-pergunta/.test(h)&&/Tela 1 de /.test(h),'Continuar mostra um passo e para (a pergunta aparece na mesma tela)');
ok(AULA.rodape(aula,est).voltar===true,'depois do primeiro passo há Voltar');
AULA.voltar(aula,est,2500);
ok(est.i===0&&est.p===0&&!/aula-pergunta/.test(AULA.corpo(aula,est)),'Voltar desfaz o passo');
// anda até a primeira prática
let guardas=0;
while(aula.telas[est.i].tipo!=='pratica'&&guardas++<80)AULA.avancar(aula,est,3000+guardas);
ok(aula.telas[est.i].tipo==='pratica'&&AULA.podeAvancar(aula,est)===false,'a prática trava o Continuar');
ok(AULA.rodape(aula,est).rotulo==='Escolha uma resposta'&&AULA.rodape(aula,est).desabilitado===true,'o rótulo do botão diz o que fazer na prática');
ok(AULA.avancar(aula,est,5000).bloqueado===true,'avançar sem responder é bloqueado');
const pr=aula.telas[est.i],err=(pr.correta+1)%pr.alternativas.length;
h=AULA.corpo(aula,est);
ok(!/aula-fb/.test(h)&&pr.alternativas.every((_,j)=>h.indexOf('data-au-o="'+j+'"')>=0),'antes de responder não há feedback e todas as alternativas são botões');
const resp=AULA.responder(aula,est,err,6000);
h=AULA.corpo(aula,est);
ok(resp&&resp.ok===false&&/aula-fb/.test(h)&&/bad/.test(h),'responder errado mostra o feedback na hora');
ok(pr.porques.every(p=>h.indexOf(p.replace(/&/g,'&amp;'))>=0),'o porquê de CADA alternativa aparece depois de responder');
ok(AULA.responder(aula,est,pr.correta,6100)===null&&est.r[est.i]===err,'a resposta vale uma vez (fica travada)');
ok(AULA.podeAvancar(aula,est)&&AULA.rodape(aula,est).rotulo==='Continuar','depois de responder o Continuar destrava');
// termina a aula
let fim=false;guardas=0;
while(!fim&&guardas++<200){
 if(aula.telas[est.i].tipo==='pratica'&&!AULA.podeAvancar(aula,est))AULA.responder(aula,est,aula.telas[est.i].correta,7000);
 fim=AULA.avancar(aula,est,8000+guardas).fim;
}
ok(fim&&AULA.ehUltimo(aula,est),'chega ao fim da aula');
ok(AULA.rodape(aula,est,'Continuar para o mapa').rotulo==='Continuar para o mapa','no último passo o botão leva ao mapa');
const rs=AULA.resumo(aula,est);
ok(rs.telas===aula.telas.length&&rs.praticas===2&&rs.respondidas===2&&rs.acertos===1&&rs.respostas.length===2&&rs.respostas.every(x=>x.enunciado&&x.escolha&&x.correta),'o resumo traz telas, práticas, acertos e o que respondeu');
ok(rs.tempo_s>=0&&rs.tempo_s<=Math.ceil(est.acc/1000)+1,'o tempo conta só até o limite de ociosidade ('+rs.tempo_s+' s)');
ok(!/[—–]/.test(JSON.stringify(rs)),'o resumo não tem travessão');
// fechamento
const ult=Object.assign(AULA.novoEstado(0),{i:aula.telas.length-1});
h=AULA.corpo(aula,ult);
ok(/aula-resumo/.test(h)&&/aula-volta/.test(h),'o fechamento mostra o resumo e a volta ao gancho');
// fontes na gaveta
ok(/<details class="aula-fontes"><summary>Fontes desta tela<\/summary>/.test(AULA.corpo(aula,AULA.novoEstado(0)))&&!/Fontes desta tela/.test(h),'a fonte vai numa gaveta (e o fechamento não tem)');
// escape de HTML
const suja=JSON.parse(JSON.stringify(aula));
suja.telas[0].situacao='<img src=x onerror=alert(1)> & "aspas" <b>negrito</b>';
suja.telas[0].fonte.citacao='<script>x</script>';
h=AULA.corpo(suja,AULA.novoEstado(0));
ok(!/<img|<b>|<script/.test(h)&&/&lt;img/.test(h)&&/&amp;/.test(h),'todo texto dos dados é escapado (nada vira HTML)');
// estado inválido
ok(AULA.sane(aula,{i:999,p:999,r:null}).i===0&&AULA.sane(aula,null).i===0,'estado salvo inválido é corrigido');
// cada tipo de tela desenha sem erro e sem travessão, em todos os passos
let desenhou=0,sujo=0;
aula.telas.forEach((t,i)=>{for(let p=0;p<AULA.passos(t);p++){const x=AULA.corpo(aula,Object.assign(AULA.novoEstado(0),{i:i,p:p,dir:'f'}));desenhou++;if(/[—–]|undefined|NaN|\[object/.test(x))sujo++}});
ok(desenhou>=aula.telas.length&&sujo===0,'todos os passos de todas as telas desenham limpos ('+desenhou+' passos)');
// animação só no elemento novo
const novo=AULA.corpo(aula,Object.assign(AULA.novoEstado(0),{i:aula.telas.findIndex(t=>t.tipo==='mecanismo'),p:1,dir:'f'}));
const volta=AULA.corpo(aula,Object.assign(AULA.novoEstado(0),{i:aula.telas.findIndex(t=>t.tipo==='mecanismo'),p:1,dir:'b'}));
ok((novo.match(/ novo/g)||[]).length===1&&!/ novo/.test(volta),'só o elemento recém revelado ganha a animação (e voltar não anima)');
ok(AULA.CONFIG.MINUTOS===15&&AULA.CONFIG.ESPERA_MS>=10000,'configuração do player: 15 min estimados e espera limitada da geração na hora');

console.log(falhas?'\n'+falhas+' FALHA(S)':'\nTODOS OK');
process.exit(falhas?1:0);
