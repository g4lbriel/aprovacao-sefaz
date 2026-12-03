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
 MED=mediana(Object.keys(d.topicos).map(function(k){return d.topicos[k].peso}));
 return true;
}
function limpar(){D=null;CLS=null;MED=50}
function pronto(){return !!D}
function dados(){return D}

/* Um tópico sem peso (criado depois pelo usuário) é tratado como médio: peso na mediana, complementar. Nunca quebra nada. */
function info(tid){
 if(!D)return null;
 var t=D.topicos[tid];
 if(t){var c=CLS.mapa[tid];return {tid:tid,conhecido:true,peso:t.peso,classe:c.classe,rotulo:ROTULO[c.classe],pos:c.pos,nNucleo:CLS.nNucleo,confianca:t.confianca,motivo:t.motivo}}
 return {tid:tid,conhecido:false,peso:MED,classe:'complementar',rotulo:ROTULO.complementar,pos:null,nNucleo:CLS.nNucleo,confianca:'baixa',motivo:'Tópico sem peso definido, tratado como médio.'};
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
 }).catch(daCopia).then(function(v){CARREGANDO=null;return v});
 return CARREGANDO;
}

var API={ALVO:ALVO,CAUDA:CAUDA,CLASSES:CLASSES,ROTULO:ROTULO,normalizar:normalizar,classificar:classificar,configurar:configurar,limpar:limpar,pronto:pronto,dados:dados,info:info,resumo:resumo,semTopico:semTopico,pontosPorDisciplina:pontosPorDisciplina,escolher:escolher,carregar:carregar};
if(typeof module!=='undefined'&&module.exports)module.exports=API;else raiz.PRIO=API;
})(typeof window!=='undefined'?window:globalThis);
