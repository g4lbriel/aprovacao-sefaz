/* Prioridade dos tópicos (princípio de Pareto). Lógica pura, sem tela.
   Lê prioridade.json (pesos por tópico), classifica em núcleo, complementar e fora do foco,
   e decide o próximo tópico do planejador. Funciona no navegador (window.PRIO) e no Node (require).
   Tudo aqui é estimativa provisória: o formato e a fórmula estão em docs/prioridade-formato.md. */
(function(raiz){
'use strict';
var ALVO=0.8,CAUDA=0.05,DOM_ROT=['sem registro','estudado','revisado','dominado'];
var CLASSES=['nucleo','complementar','fora_do_foco'];
var ROTULO={nucleo:'Núcleo',complementar:'Complementar',fora_do_foco:'Fora do foco'};
var D=null,CLS=null,MED=50,CARREGANDO=null;
// Casamento por NOME: o catálogo do Gabriel nasce da importação (UUIDs novos), então o peso é achado pelo nome do tópico
// (sem acento, caixa e pontuação) e por sinônimos de prioridade-aliases.json. BIND guarda tid -> { k: chave do peso, via, div }.
var ALIAS={},INTEIRAS={},BIND={};
function norm(s){return String(s==null?'':s).normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().replace(/[^a-z0-9]+/g,' ').trim()}

function num(x){x=+x;return isFinite(x)?x:null}
function soma(l){return l.reduce(function(a,x){return a+x.p},0)}

/* Aceita só o que serve. Peso inválido ou negativo faz o tópico ser tratado como sem peso (médio). */
function normalizar(j){
 if(!j||typeof j!=='object'||!j.topicos||typeof j.topicos!=='object')return null;
 var p=j.parametros||{},a=num(p.nucleo_alvo),c=num(p.cauda_fora);
 var out={versao:j.versao||1,provisorio:j.provisorio!==false,atualizado_em:String(j.atualizado_em||''),referencia:j.referencia||{},disciplinas:Array.isArray(j.disciplinas)?j.disciplinas:[],
  semTopico:Array.isArray(j.sem_topico_no_catalogo)?j.sem_topico_no_catalogo.filter(function(e){return e&&e.nome&&e.no_edital_2022&&num(e.questoes)>0}).map(function(e){return {nome:String(e.nome),disciplina:String(e.disciplina||''),questoes:+e.questoes}}).sort(function(a,b){return b.questoes-a.questoes}):[],
  parametros:{nucleo_alvo:(a!==null&&a>=0.3&&a<=0.99)?a:ALVO,cauda_fora:(c!==null&&c>=0&&c<=0.3)?c:CAUDA},topicos:{}};
 Object.keys(j.topicos).forEach(function(k){
  var t=j.topicos[k],pe=t&&num(t.peso);
  if(!t||pe===null||pe<0)return;
  out.topicos[k]={peso:Math.min(100,pe),forcar:CLASSES.indexOf(t.forcar)>=0?t.forcar:null,nome:String(t.nome||''),disciplina:String(t.disciplina||''),motivo:String(t.motivo||''),fonte:String(t.fonte||''),confianca:String(t.confianca||'baixa')};
 });
 return Object.keys(out.topicos).length?out:null;
}

/* Núcleo: os tópicos de maior peso que, somados, chegam o mais perto possível de 80% do peso total.
   Empates nunca se dividem (o grupo inteiro entra ou fica fora). Fora do foco: a cauda de menor peso,
   enquanto a soma dela não passar de 5% do total. O resto é complementar. "forcar" (opcional) vence o cálculo. */
function classificar(mapa,par){
 par=par||{};
 var alvo=par.nucleo_alvo||ALVO,cauda=par.cauda_fora===undefined?CAUDA:par.cauda_fora;
 var itens=Object.keys(mapa).map(function(id,i){return {id:id,i:i,p:mapa[id].peso}}),res={},nNucleo=0;
 itens.sort(function(a,b){return b.p-a.p||a.i-b.i});
 var total=soma(itens);
 itens.forEach(function(x){res[x.id]={classe:'complementar',pos:null}});
 if(total>0){
  var grupos=[];
  itens.forEach(function(x){var g=grupos[grupos.length-1];if(g&&Math.abs(g[0].p-x.p)<1e-9)g.push(x);else grupos.push([x])});
  var cum=0,melhor=0,dm=Infinity;
  grupos.forEach(function(g,gi){if(g[0].p<=0)return;cum+=soma(g);var d=Math.abs(cum/total-alvo);if(d<dm-1e-12){dm=d;melhor=gi+1}});
  grupos.slice(0,melhor).forEach(function(g){g.forEach(function(x){res[x.id].classe='nucleo'})});
  var cc=0;
  for(var gi=grupos.length-1;gi>=melhor;gi--){
   var g=grupos[gi],s=soma(g);
   if(g[0].p<=0||cc+s<=cauda*total+1e-9){cc+=s;g.forEach(function(x){res[x.id].classe='fora_do_foco'})}else break;
  }
 }
 itens.forEach(function(x){var f=mapa[x.id].forcar;if(f)res[x.id].classe=f});
 itens.forEach(function(x){if(res[x.id].classe==='nucleo')res[x.id].pos=++nNucleo});
 return {mapa:res,nNucleo:nNucleo,total:total};
}

function mediana(l){if(!l.length)return 50;var s=l.slice().sort(function(a,b){return a-b}),m=s.length>>1;return s.length%2?s[m]:(s[m-1]+s[m])/2}

function configurar(j){
 var d=normalizar(j);
 if(!d){D=null;CLS=null;return false}
 D=d;
 var m={};Object.keys(d.topicos).forEach(function(k){m[k]={peso:d.topicos[k].peso,forcar:d.topicos[k].forcar}});
 CLS=classificar(m,d.parametros);
 var pn=Object.keys(d.topicos).filter(function(k){return CLS.mapa[k].classe==='nucleo'}).map(function(k){return d.topicos[k].peso});
 CLS.minNuc=pn.length?Math.min.apply(null,pn):Infinity;
 MED=mediana(Object.keys(d.topicos).map(function(k){return d.topicos[k].peso}));
 DIVIDIR_DISC=!!(ALIAS_BRUTO&&ALIAS_BRUTO.dividir_disciplina);BIND={};montarAlias(ALIAS_BRUTO);
 return true;
}
function limpar(){D=null;CLS=null;MED=50;BIND={}}
function pronto(){return !!D}
function dados(){return D}


/* ---- Aliases (prioridade-aliases.json): { aliases: { "Nome canônico do peso": ["sinônimo", ...] }, disciplinas_inteiras: ["Nome canônico", ...] } ---- */
var ALIAS_BRUTO=null,DIVIDIR_DISC=false;
function configurarAliases(j){
 ALIAS_BRUTO=(j&&typeof j==='object'&&j.aliases&&typeof j.aliases==='object')?j:null;
 DIVIDIR_DISC=!!(ALIAS_BRUTO&&ALIAS_BRUTO.dividir_disciplina);BIND={};montarAlias(ALIAS_BRUTO);
 return !!ALIAS_BRUTO;
}
function montarAlias(j){
 ALIAS={};INTEIRAS={};
 if(!D)return;
 var porNome={};Object.keys(D.topicos).forEach(function(k){porNome[norm(D.topicos[k].nome)]=k;ALIAS[k]=[norm(D.topicos[k].nome)]});
 if(!j)return;
 Object.keys(j.aliases).forEach(function(nome){
  var k=porNome[norm(nome)];if(!k||!Array.isArray(j.aliases[nome]))return;
  j.aliases[nome].forEach(function(a){var n=norm(a);if(n&&ALIAS[k].indexOf(n)<0)ALIAS[k].push(n)});
 });
 (Array.isArray(j.disciplinas_inteiras)?j.disciplinas_inteiras:[]).forEach(function(nome){var k=porNome[norm(nome)];if(k)INTEIRAS[k]=1});
}
// Pontuação de um nome contra os nomes de uma chave: igual vale 1000 + tamanho; contido (alias de 2 palavras ou mais, como palavras inteiras) vale o tamanho.
function pontuar(nn,lista){
 var melhor=0,pad=' '+nn+' ';
 lista.forEach(function(a){
  if(a===nn)melhor=Math.max(melhor,1000+a.length);
  else if(a.indexOf(' ')>0&&pad.indexOf(' '+a+' ')>=0)melhor=Math.max(melhor,a.length);
 });
 return melhor;
}
function acharChave(nome){
 var nn=norm(nome);if(!D||!nn)return null;
 var melhor=0,k0=null,amb=false;
 Object.keys(ALIAS).forEach(function(k){
  var p=pontuar(nn,ALIAS[k]);if(!p)return;
  if(p>melhor){melhor=p;k0=k;amb=false}else if(p===melhor&&k!==k0)amb=true;
 });
 return amb?null:k0;
}
/* Liga cada tópico do catálogo (lista de { tid, nome, disc }) ao peso certo. Recalcula tudo: o peso de uma chave que vários tópicos
   compartilham (por exemplo "Redes de Computadores" e "Segurança da Informação" no mesmo peso de Redes e segurança) é dividido entre eles.
   Tópico de uma disciplina inteira do edital (Português, Direito, Contabilidade...) sem nome conhecido herda o peso da disciplina, dividido. */
function vincular(lista){
 if(!D)return {};
 var nb={},cont={},cd={};
 lista.forEach(function(x){
  var k=D.topicos[x.tid]?x.tid:acharChave(x.nome);
  if(k){nb[x.tid]={k:k,via:D.topicos[x.tid]?'id':'nome',div:1};cont[k]=(cont[k]||0)+1}
 });
 lista.forEach(function(x){
  if(nb[x.tid])return;
  var kd=acharChave(x.disc);
  if(kd&&INTEIRAS[kd]){nb[x.tid]={k:kd,via:'disciplina',div:1};cd[kd]=(cd[kd]||0)+1;cont[kd]=(cont[kd]||0)+1}
 });
 Object.keys(nb).forEach(function(t){var b=nb[t];b.div=(INTEIRAS[b.k]&&!DIVIDIR_DISC)?1:Math.max(1,cont[b.k]||1)});   // disciplina inteira: cada tópico leva o peso da disciplina
 BIND=nb;return nb;
}
// Liga só o que ainda não está ligado (sem mudar a divisão dos já ligados).
function vincularNovos(lista){
 if(!D)return;
 lista.forEach(function(x){
  if(BIND[x.tid]||D.topicos[x.tid])return;
  var k=acharChave(x.nome);if(k){BIND[x.tid]={k:k,via:'nome',div:1};return}
  var kd=x.disc&&acharChave(x.disc);if(kd&&INTEIRAS[kd])BIND[x.tid]={k:kd,via:'disciplina',div:1};
 });
}

/* Um tópico sem peso (criado depois pelo usuário) é tratado como médio: peso na mediana, complementar. Nunca quebra nada. */
function info(tid){
 if(!D)return null;
 var b=BIND[tid],k=b?b.k:(D.topicos[tid]?tid:null),t=k&&D.topicos[k];
 if(t){
  var c=CLS.mapa[k],peso=t.peso,classe=c.classe,pos=c.pos,div=b?b.div:1;
  if(div>1){peso=Math.round(peso/div*10)/10;pos=null;if(classe==='nucleo'&&peso<CLS.minNuc)classe='complementar'}
  if(b&&b.via==='disciplina'&&classe==='fora_do_foco')classe='complementar';
  return {tid:tid,conhecido:true,chave:k,via:b?b.via:'id',div:div,peso:peso,classe:classe,rotulo:ROTULO[classe],pos:pos,nNucleo:CLS.nNucleo,confianca:t.confianca,motivo:t.motivo}
 }
 return {tid:tid,conhecido:false,chave:null,via:null,div:1,peso:MED,classe:'complementar',rotulo:'Peso médio',pos:null,nNucleo:CLS.nNucleo,confianca:'baixa',motivo:'Tópico sem peso definido, tratado como médio.'};
}
function resumo(tids){
 var r={n:0,nucleo:0,complementar:0,fora:0,semPeso:0};
 if(!D)return r;
 tids.forEach(function(id){var i=info(id);r.n++;if(!i.conhecido)r.semPeso++;if(i.classe==='nucleo')r.nucleo++;else if(i.classe==='fora_do_foco')r.fora++;else r.complementar++});
 return r;
}
/* Assuntos com questões nas provas analisadas (e no edital de referência) que ainda não têm tópico no catálogo. Só informa; nada é criado sozinho. */
function semTopico(){return D?D.semTopico.slice():[]}
/* Fatos do edital de referência: pontos por disciplina. Só devolve o que está no arquivo. */
function pontosPorDisciplina(){
 if(!D)return [];
 return D.disciplinas.filter(function(x){return num(x.pontos)>0}).map(function(x){return {nome:String(x.nome),pontos:+x.pontos,itens:num(x.itens),peso_item:num(x.peso_item)}});
}

/* ---- Planejador ----
   l: tópicos com texto, na ordem do catálogo ({tid,nome,disc}); cob: avanço por tópico (S.cob); dom: função tid -> 0..3.
   Ordem: núcleo por peso (uma parte por dia), uma rodada de consolidação do núcleo (o mais fraco ponderado pelo peso),
   complementares por peso e, no fim, consolidação geral. Fora do foco nunca entra. Devolve null quando só há fora do foco. */
function escolher(l,cob,dom){
 if(!D)return undefined;
 cob=cob||{};dom=dom||function(){return 0};
 vincularNovos(l);
 var it=l.map(function(x,i){return {x:x,i:i,f:info(x.tid),c:cob[x.tid]||null}});
 var el=it.filter(function(y){return y.f.classe!=='fora_do_foco'});
 if(!el.length)return null;
 var ord=function(a,b){return b.f.peso-a.f.peso||a.i-b.i};
 var N=el.filter(function(y){return y.f.classe==='nucleo'}).sort(ord),C=el.filter(function(y){return y.f.classe==='complementar'}).sort(ord);
 var rod=function(y){return y.c?(y.c.rodada||0):0};
 var fraco=function(y){return y.f.peso*(3-dom(y.x.tid))/3/(1+rod(y))};
 var maisFraco=function(l2){return l2.slice().sort(function(a,b){return fraco(b)-fraco(a)||b.f.peso-a.f.peso||String(a.c&&a.c.ult||'').localeCompare(String(b.c&&b.c.ult||''))||a.i-b.i})[0]};
 function res(y,fase,rodada,reinicia){
  var f=y.f,o={tid:y.x.tid,nome:y.x.nome,disc:y.x.disc,fase:fase,rodada:rodada,classe:f.classe,peso:f.peso,pos:f.pos,nNucleo:f.nNucleo,conhecido:f.conhecido,dominio:dom(y.x.tid)};
  if(reinicia)o.reinicia=true;
  o.motivo=frase(o,f);
  return o;
 }
 var a=el.filter(function(y){return y.c&&!y.c.fim&&rod(y)>0}).sort(ord)[0];            // consolidação já começada: termina primeiro
 if(a)return res(a,'consolidacao',rod(a),false);
 a=N.filter(function(y){return !y.c||!y.c.fim})[0];                                       // núcleo, por peso
 if(a)return res(a,'nucleo',0,false);
 var B=N.filter(function(y){return rod(y)<1});                                            // uma rodada de consolidação do núcleo
 if(B.length)return res(maisFraco(B),'consolidacao',1,true);
 a=C.filter(function(y){return !y.c||!y.c.fim})[0];                                       // complementares, por peso
 if(a)return res(a,'complementar',0,false);
 a=maisFraco(el);                                                                          // tudo coberto: consolidação geral, em rodízio
 return res(a,'consolidacao',rod(a)+1,true);
}
/* Frase curta que explica por que este tópico, sem número de chance. */
function frase(a,f){
 var t='';
 if(a.fase==='nucleo')t='Núcleo: este é o '+a.pos+'º entre os '+a.nNucleo+' tópicos de maior peso estimado, que juntos concentram cerca de 80% do peso total.';
 else if(a.fase==='consolidacao')t='Consolidação: o núcleo já foi lido, e este é o tópico mais fraco ponderado pelo peso (domínio atual: '+DOM_ROT[a.dominio||0]+').';
 else if(a.fase==='complementar')t='Complementar: o núcleo já foi lido e consolidado, então entram os tópicos de peso menor, do maior para o menor.';
 if(!a.conhecido)t+=' Tópico sem peso definido, tratado como médio.';
 return t.trim();
}

/* Carrega prioridade-aliases.json do mesmo jeito (rede, cópia no IndexedDB). Sem ele, só o nome exato do arquivo de pesos casa. */
function carregarAliases(url){
 var DBx=raiz.DB;
 return new Promise(function(ok,no){
  if(typeof fetch!=='function')return no(new Error('sem fetch'));
  var t=setTimeout(function(){no(new Error('tempo'))},5000);
  fetch(url||'prioridade-aliases.json',{cache:'no-cache'}).then(function(r){if(!r.ok)throw new Error('http');return r.json()}).then(function(j){clearTimeout(t);ok(j)},function(e){clearTimeout(t);no(e)});
 }).then(function(j){
  if(!configurarAliases(j))throw new Error('inválido');
  try{if(DBx&&DBx.set)DBx.set('prioridade_aliases',j)}catch(e){}
  return true;
 }).catch(function(){return (DBx&&DBx.get?DBx.get('prioridade_aliases'):Promise.resolve(null)).then(function(j){return j?configurarAliases(j):false}).catch(function(){return false})});
}
/* Carrega prioridade.json (rede primeiro, cópia no IndexedDB se a rede falhar). Sem nenhum dos dois, o planejador mantém o comportamento antigo. */
function carregar(url){
 if(CARREGANDO)return CARREGANDO;
 var DBx=raiz.DB;
 function daCopia(){return (DBx&&DBx.get?DBx.get('prioridade'):Promise.resolve(null)).then(function(j){return j?configurar(j):false}).catch(function(){return false})}
 var rede=new Promise(function(ok,no){
  if(typeof fetch!=='function')return no(new Error('sem fetch'));
  var t=setTimeout(function(){no(new Error('tempo'))},5000);
  fetch(url||'prioridade.json',{cache:'no-cache'}).then(function(r){if(!r.ok)throw new Error('http');return r.json()}).then(function(j){clearTimeout(t);ok(j)},function(e){clearTimeout(t);no(e)});
 });
 CARREGANDO=rede.then(function(j){
  if(!configurar(j))throw new Error('inválido');
  try{if(DBx&&DBx.set)DBx.set('prioridade',j)}catch(e){}
  return true;
 }).catch(daCopia).then(function(v){return carregarAliases().then(function(){CARREGANDO=null;return v})});
 return CARREGANDO;
}

var API={norm:norm,configurarAliases:configurarAliases,carregarAliases:carregarAliases,vincular:vincular,acharChave:acharChave,ALVO:ALVO,CAUDA:CAUDA,CLASSES:CLASSES,ROTULO:ROTULO,normalizar:normalizar,classificar:classificar,configurar:configurar,limpar:limpar,pronto:pronto,dados:dados,info:info,resumo:resumo,semTopico:semTopico,pontosPorDisciplina:pontosPorDisciplina,escolher:escolher,carregar:carregar};
if(typeof module!=='undefined'&&module.exports)module.exports=API;else raiz.PRIO=API;
})(typeof window!=='undefined'?window:globalThis);
