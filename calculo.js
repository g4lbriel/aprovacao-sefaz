/* Itens de cálculo gerados e verificados por código (window.CALC no navegador, require no Node).
   Os números e o gabarito saem sempre de código determinístico com semente. A IA nunca calcula.
   Cada família tem duas vias de cálculo independentes (P.certa, calculada de um jeito, e P.via2, de outro); o item só é entregue
   se as duas concordarem, se o gabarito for único e se os distratores forem distintos. Aritmética exata com frações BigInt. */
(function(root,factory){if(typeof module==='object'&&module.exports)module.exports=factory();else root.CALC=factory()})(typeof self!=='undefined'?self:this,function(){
'use strict';

var CONFIG={
 MISTURA:{vf:2,sim:1},          // itens de cálculo por missão quando a IA também entrega questões (de 5 V ou F e 3 de simulado)
 MISTURA_PURO:{vf:3,sim:2},     // tópicos de cálculo puro (raciocínio, estatística)
 TOTAL:{vf:5,sim:3},
 TENTATIVAS:80                  // sementes tentadas até achar um item válido e não repetido
};

/* ---------- Sorteio determinístico ---------- */
function hash32(s){var h=2166136261;s=String(s);for(var i=0;i<s.length;i++){h^=s.charCodeAt(i);h=Math.imul(h,16777619)}return h>>>0}
function rng(seed){
 var a=seed>>>0;
 function f(){a=(a+0x6D2B79F5)>>>0;var t=a;t=Math.imul(t^(t>>>15),t|1);t^=t+Math.imul(t^(t>>>7),t|61);return((t^(t>>>14))>>>0)/4294967296}
 var R={f:f,
  int:function(x,y){return x+Math.floor(f()*(y-x+1))},
  pick:function(l){return l[Math.floor(f()*l.length)]},
  bool:function(p){return f()<(p===undefined?.5:p)},
  shuffle:function(l){var r=l.slice();for(var i=r.length-1;i>0;i--){var j=Math.floor(f()*(i+1)),t=r[i];r[i]=r[j];r[j]=t}return r},
  sample:function(l,k){return R.shuffle(l).slice(0,k)}};
 return R;
}

/* ---------- Números exatos (fração de BigInt) ---------- */
var DESC={descarte:true};
function req(v){if(v===null||v===undefined||v===false||(typeof v==='number'&&!isFinite(v)))throw DESC;return v}
function gcdB(a,b){if(a<0n)a=-a;if(b<0n)b=-b;while(b){var t=a%b;a=b;b=t}return a}
function fr(n,d){n=BigInt(n);d=d===undefined?1n:BigInt(d);if(d===0n)throw DESC;if(d<0n){n=-n;d=-d}var g=gcdB(n,d);if(g>1n){n/=g;d/=g}return {n:n,d:d}}
function add(a,b){return fr(a.n*b.d+b.n*a.d,a.d*b.d)}
function sub(a,b){return fr(a.n*b.d-b.n*a.d,a.d*b.d)}
function mul(a,b){return fr(a.n*b.n,a.d*b.d)}
function dv(a,b){return fr(a.n*b.d,a.d*b.n)}
function cmp(a,b){var x=a.n*b.d,y=b.n*a.d;return x<y?-1:(x>y?1:0)}
function eq(a,b){return a.n===b.n&&a.d===b.d}
function num(a){return Number(a.n)/Number(a.d)}
function pw(a,k){var r=fr(1);for(var i=0;i<k;i++)r=mul(r,a);return r}
function sum(l){return l.reduce(add,fr(0))}
function ab(a){return a.n<0n?fr(-a.n,a.d):a}
function fl(a){var q=a.n/a.d;if(a.n<0n&&q*a.d!==a.n)q-=1n;return q}
function ce(a){var q=a.n/a.d;if(a.n>0n&&q*a.d!==a.n)q+=1n;return q}
function dec(s){s=String(s).replace(',','.');var p=s.split('.');return p.length===1?fr(p[0]):fr(p[0]+p[1],10n**BigInt(p[1].length))}
function isqrtB(n){if(n<0n)return null;if(n<2n)return n;var x=BigInt(Math.floor(Math.sqrt(Number(n))));while(x*x>n)x--;while((x+1n)*(x+1n)<=n)x++;return x}
function sqrtExata(a){var p=isqrtB(a.n),q=isqrtB(a.d);return(p*p===a.n&&q*q===a.d)?fr(p,q):null}

/* ---------- Formatação em português do Brasil ---------- */
function milhar(s){return s.replace(/\B(?=(\d{3})+(?!\d))/g,'.')}
function decStr(a,casas){
 var m=10n**BigInt(casas),x=a.n*m;if(x%a.d!==0n)return null;x=x/a.d;
 var ng=x<0n;if(ng)x=-x;var s=x.toString();while(s.length<=casas)s='0'+s;
 var ip=s.slice(0,s.length-casas),fp=s.slice(s.length-casas);
 return(ng?'-':'')+milhar(ip)+(casas?','+fp:'');
}
function numTxt(a,max){max=max===undefined?4:max;for(var c=0;c<=max;c++){var s=decStr(a,c);if(s!==null)return s}return null}
function brl(a){var s=decStr(a,2);if(s===null)return null;return s.charAt(0)==='-'?'-R$ '+s.slice(1):'R$ '+s}
function pct(a,max){var s=numTxt(mul(a,fr(100)),max===undefined?2:max);return s===null?null:s+'%'}
function fracTxt(a){return a.d===1n?String(a.n):a.n+'/'+a.d}
function inteiro(x){return milhar(String(x))}
function cap(s){return s.charAt(0).toUpperCase()+s.slice(1)}
function fim(s){s=String(s).trim();return /[.!?]$/.test(s)?s:s+'.'}
function ordinalPt(l,conj){conj=conj||'e';return l.length<2?l.join(''):l.slice(0,-1).join(', ')+' '+conj+' '+l[l.length-1]}
var MESES=['janeiro','fevereiro','março','abril','maio','junho','julho','agosto','setembro','outubro','novembro','dezembro'];

/* Constrói o par (candidato certo, candidato errado) com um formatador de fração. */
function mkF(fmt){return {
 K:function(x){return {t:req(fmt(x)),n:num(x)}},
 C:function(x,erro){var t=fmt(x);return t===null||t===undefined?null:{t:t,n:num(x),erro:erro}}}}

/* ---------- Registro de famílias e tópicos ---------- */
var FAMS=[],FAM={};
function def(o){FAMS.push(o);FAM[o.id]=o}
var TOPICOS={
 logica:{uuids:['c469ce1c-f529-4732-b26e-3d2e3901c9b3'],nomes:/logica proposicional|raciocinio logico/,puro:true},
 conjuntos:{uuids:['b51e0f93-043c-41b9-803a-b7f6ef3cd64e'],nomes:/conjuntos|porcentagem|matematica financeira|proporcion|regra de tres/,puro:true},
 contagem:{uuids:['cb0c933a-de5a-425e-abaa-3bc4a57f9f76'],nomes:/contagem|probabilidade|combinat/,puro:true},
 contabilidade:{uuids:['04e5fd1d-28a3-4952-aca4-db7b0201d859'],nomes:/contabilidade/},
 estatistica:{uuids:[],nomes:/estatistica/,puro:true},
 tributario:{uuids:['812cc6e2-5910-483e-a004-a0aebd1cffe1'],nomes:/direito tributario|tributari/},
 redes:{uuids:['598b400e-212d-469f-b44d-73bc090722c0'],nomes:/redes/},
 engsw:{uuids:['c64b438b-0cb9-4b7a-ae76-463e2414ef5c'],nomes:/engenharia de software|pontos de funcao/},
 projetos:{uuids:['a6e6b33f-9439-4b5f-b49b-4635b2190919'],nomes:/gestao de projetos/},
 governanca:{uuids:['51d78806-61c6-44a1-9710-292568b53077'],nomes:/governanca/},
 infra:{uuids:[],nomes:/arquitetura de computadores|sistemas operacionais|infraestrutura|armazenamento|nuvem/},
 logprog:{uuids:[],nomes:/logica de programacao|algoritmo|programacao/}
};
function semAcento(s){return String(s||'').normalize('NFD').replace(/[̀-ͯ]/g,'').toLowerCase()}
function gruposDoTopico(tid,nome){
 var n=semAcento(nome),r=[];
 Object.keys(TOPICOS).forEach(function(g){var t=TOPICOS[g];if((tid&&t.uuids.indexOf(tid)>=0)||(n&&t.nomes.test(n)))r.push(g)});
 return r;
}
function familiasDoTopico(tid,nome){
 var gs=gruposDoTopico(tid,nome);
 return FAMS.filter(function(f){return f.grupos.some(function(g){return gs.indexOf(g)>=0})}).map(function(f){return f.id});
}
/* Gatilhos: o assunto que cada família cobra, procurado no texto que a missão ENSINOU (texto sem acento, minúsculo, pontuação vira espaço).
   Uma família só entra numa missão se o texto ensinado falar do assunto dela (a parte sobre o modelo OSI não recebe conta de sub-rede). */
var GATILHOS={
 'log-negacao':/proposic|conectiv|tabela verdade|negacao d/,'log-equivalencia':/proposic|equivalen|conectiv|tabela verdade/,'log-linhas-v':/tabela verdade|proposic/,
 'log-valor-formula':/proposic|conectiv|tabela verdade|valor logico/,'log-verdade-mentira':/mente|mentir|verdade e mentira|logica de argumenta/,
 'conj-dois':/conjunt|uniao|intersec|venn/,'conj-tres':/conjunt|uniao|intersec|venn|inclusao e exclusao/,
 'pct-simples':/porcentag|percentu|por cento|desconto|acrescimo/,'pct-sucessivo':/porcentag|percentu|aumentos? sucessiv|descontos? sucessiv|variac/,'pct-base-inversa':/porcentag|percentu|desconto|acrescimo/,
 'razao-proporcao':/proporc|razao|divisao proporcional/,'regra-tres':/regra de tres|diretamente proporcion|inversamente proporcion|grandezas/,
 'juros-simples':/juros? simples/,'juros-compostos':/juros? compostos?|capitaliza|montante/,'media-ponderada':/media ponderada|ponderad|pesos?/,
 'cont-senha':/principio (multiplicativo|fundamental)|contagem/,'cont-anagrama':/permuta|anagrama|fatorial/,'cont-comissao':/combinac/,'cont-arranjo':/arranjo/,
 'prob-urna':/probabilidad/,'prob-condicional':/probabilidade condicional|condicional|bayes/,'prob-pelo-menos':/probabilidad|complementar/,'prob-dados':/probabilidad/,
 'ctb-balanco':/balanco patrimonial|patrimonio liquido|ativo|passivo/,'ctb-fato':/fatos? contab|fato permutativ|fato modificativ|fato misto|permutativ|modificativ/,
 'ctb-lancamento':/lancament|partidas dobradas|debito e credito|debita|credita/,'ctb-resultado':/demonstracao do resultado|\bdre\b|receita liquida|lucro bruto|resultado do exercicio/,
 'ctb-depreciacao':/depreciac/,'ctb-estoque':/\bpeps\b|custo medio|\bcmv\b|custo das mercadorias|estoque/,
 'est-medidas':/mediana|\bmoda\b|media aritmetica|medidas de (posicao|tendencia)/,'est-variancia':/variancia|desvio padrao|dispersao/,'est-cv':/coeficiente de variacao/,
 'est-quartis':/quartil|quartis|interquartil|percentil/,'est-frequencia':/frequencia (relativa|acumulada|absoluta)|distribuicao de frequencia/,
 'est-transformacao':/variancia|desvio padrao|transformac/,'est-esperanca':/esperanca|valor esperado|variavel aleatoria/,'est-ic':/intervalo de confianca/,
 'est-amostra':/tamanho (minimo )?da amostra|tamanho de amostra|amostragem|erro amostral/,
 'trib-base-nf':/base de calculo|aliquota/,'trib-por-dentro':/por dentro|por fora|integra (a|sua) propria base/,'trib-credito-debito':/nao cumulativ|credito|compensa/,
 'trib-prazo':/decadencia|prescricao/,'trib-base-reduzida':/reducao (da |de )?base|base (de calculo )?reduzida|carga (tributaria )?efetiva/,
 'trib-multa-juros':/multa|juros de mora|\bmora\b/,'trib-faixas':/progressiv|faixas?/,
 'ti-subrede':/mascara|cidr|endereco de broadcast|enderecos? de rede e de broadcast|hosts? (validos|utilizaveis|por sub ?rede)/,'ti-prefixo':/cidr|vlsm|prefixo \d|notacao de prefixo|bits emprestados|sub ?redes? de mesmo tamanho/,
 'ti-bases':/binari|hexadecimal|octal|base (2|8|16)|conversao de bases?/,'ti-armazenamento':/taxa de transferencia|throughput|largura de banda|kib|mib|gib|kilobytes?|megabytes?|gigabytes?|terabytes?/,
 'ti-raid':/\braid\b/,'ti-disponibilidade':/disponibilidade|mtbf|mttr|\bsla\b|uptime|tempo de inatividade/,'ti-pontos-funcao':/pontos? de funcao|\bapf\b|ifpug/,
 'ti-complexidade':/complexidade|notacao o|big o|assintotic/,'ti-pert':/\bpert\b|tempo esperado|otimist|pessimist/,'ti-caminho-critico':/caminho critico|folga/,
 'ti-evm':/valor agregado|\bevm\b|earned value|\bcpi\b|\bspi\b/
};
function normCalc(s){return semAcento(s).replace(/[^a-z0-9]+/g,' ').trim()}
// Famílias do tópico cujo assunto aparece no texto dado (o texto que a missão ensinou).
function familiasDoTexto(tid,nome,texto){
 var t=' '+normCalc(texto)+' ';
 return familiasDoTopico(tid,nome).filter(function(id){var g=GATILHOS[id];return !!(g&&g.test(t))});
}
function topicoPuro(tid,nome){return gruposDoTopico(tid,nome).some(function(g){return TOPICOS[g].puro})}
function temFamilia(tid,nome){return familiasDoTopico(tid,nome).length>0}

/* ---------- Geração de um item ---------- */
var ST={tentativas:0,ok:0,bonito:0,via:0,distr:0,texto:0,viaFalhas:[]};
function limpo(s){return typeof s==='string'&&s.length>0&&!/[\u2014\u2013\u2212]|undefined|NaN|\bnull\b|\[object|Infinity/.test(s)}
function normT(s){return String(s).toLowerCase().replace(/\s+/g,'')}
function tentar(fam,sem){
 ST.tentativas++;
 var R=rng(hash32(fam.id+'#'+sem)),P;
 try{P=fam.gerar(R)}catch(e){if(e===DESC){ST.bonito++;return null}throw e}
 if(!P){ST.bonito++;return null}
 if(String(P.via2)!==String(P.certa.t)){ST.via++;ST.viaFalhas.push({familia:fam.id,semente:sem,via1:P.certa.t,via2:P.via2});return null}
 var vis={},nums=[],dist=[];
 vis[normT(P.certa.t)]=1;if(P.certa.n!==undefined)nums.push(P.certa.n);
 R.shuffle(P.dist||[]).forEach(function(d){
  if(!d||dist.length>=12||!d.erro||!limpo(d.t))return;
  var k=normT(d.t);if(vis[k])return;
  if(d.n!==undefined&&nums.some(function(x){return Math.abs(x-d.n)<=1e-9*Math.max(1,Math.abs(x))}))return;
  vis[k]=1;if(d.n!==undefined)nums.push(d.n);dist.push(d);
 });
 if(dist.length<4){ST.distr++;return null}
 // Escolhe 4 distratores. Em ordem numérica, sorteia a posição do gabarito (A a E) e tira os distratores de cima e de baixo para isso:
 // sem isso o valor certo cairia quase sempre no meio da lista ordenada.
 if(P.ordem==='num'&&P.certa.n!==undefined&&dist.every(function(d){return d.n!==undefined})){
  var baixo=dist.filter(function(d){return d.n<P.certa.n}),alto=dist.filter(function(d){return d.n>P.certa.n}),alvoPos=R.int(0,4),esc=[];
  baixo.slice(0,alvoPos).forEach(function(d){esc.push(d)});
  alto.slice(0,4-esc.length).forEach(function(d){esc.push(d)});
  dist.forEach(function(d){if(esc.length<4&&esc.indexOf(d)<0)esc.push(d)});
  dist=esc;
 }else dist=dist.slice(0,4);
 var opts=[{t:P.certa.t,n:P.certa.n,ok:1,erro:''}].concat(dist);
 if(P.ordem==='num'&&opts.every(function(o){return o.n!==undefined})){opts.sort(function(a,b){return a.n-b.n});if(R.bool())opts.reverse()}   // crescente ou decrescente: o gabarito não fica sempre perto do meio
 else if(P.ordem==='texto')opts.sort(function(a,b){return a.t.localeCompare(b.t,'pt-BR')});
 else opts=R.shuffle(opts);   // 'fixa' também embaralha: a ordem de geração já é sorteada e a correta cai em posição uniforme
 var pref=P.pref===undefined?'Nessas condições, ':P.pref;
 function fg(v){var x=P.frag(v);return /^[A-ZÁÉÍÓÚ](?:[a-záéíóúâêôãõç]| [a-z])/.test(x)?x.charAt(0).toLowerCase()+x.slice(1):x}
 function af(v){return (P.ctx+' '+pref+(pref?fg(v):P.frag(v))+'.').replace(/\s+/g,' ').trim()}
 var confere=P.confere?fim(P.confere):'O cálculo confere.';
 var I={
  familia:fam.id,nome:fam.nome,semente:sem,
  assinatura:'calc:'+fam.id+':'+hash32(((P.ctx||'')+' '+P.pergunta).replace(/\s+/g,' ').trim()+'|'+P.certa.t).toString(36),
  enunciado:(P.ctx+' '+P.pergunta).replace(/\s+/g,' ').trim(),
  alternativas:opts.map(function(o){return o.t}),
  correta:opts.findIndex(function(o){return o.ok}),
  porques:opts.map(function(o){return o.ok?'Correta. '+confere:'Errada. '+fim(o.erro)}),
  resolucao:(P.passos||[]).map(fim),
  truque:P.truque||'numero',
  verifica:fam.verifica,
  vf:{verdadeira:{afirmacao:af(P.certa.t),comentario:'Correto. '+confere},
      falsas:dist.map(function(d){return {afirmacao:af(d.t),comentario:('Verdadeira seria: '+fg(P.certa.t)+'. '+fim(d.erro)).replace(/\s+/g,' ')}})}
 };
 var tx=[I.enunciado,I.vf.verdadeira.afirmacao,I.vf.verdadeira.comentario].concat(I.alternativas,I.porques,I.resolucao);
 I.vf.falsas.forEach(function(x){tx.push(x.afirmacao,x.comentario)});
 if(!I.resolucao.length||!tx.every(limpo)){ST.texto++;return null}
 ST.ok++;
 return I;
}
/* Procura a partir da semente a primeira que gera um item válido e cuja assinatura não esteja em `evitar` (objeto). */
function gerar(famId,sem,evitar){
 var fam=FAM[famId];if(!fam)return null;
 for(var k=0;k<CONFIG.TENTATIVAS;k++){
  var s=(sem+k)>>>0,I=tentar(fam,s);
  if(I&&!(evitar&&evitar[I.assinatura]))return I;
 }
 return null;
}
var fonteDe=function(I){return {tipo:'calculo',familia:I.familia,nome:I.nome}};
function paraSim(I){
 return {enunciado:I.enunciado,alternativas:I.alternativas.slice(),correta:I.correta,porques:I.porques.slice(),fonte:fonteDe(I),truque:I.truque||null,
  origem:'calculo',familia:I.familia,semente:I.semente,assinatura:I.assinatura,resolucao:I.resolucao.slice(),verificacao:I.verifica};
}
function paraVf(I,gab,R){
 var s=gab?I.vf.verdadeira:I.vf.falsas[(R?R.int(0,I.vf.falsas.length-1):0)];
 return {afirmacao:s.afirmacao,gabarito:!!gab,comentario:s.comentario,truque:gab?null:I.truque,fonte:fonteDe(I),
  origem:'calculo',familia:I.familia,semente:I.semente,assinatura:I.assinatura,resolucao:I.resolucao.slice(),verificacao:I.verifica};
}

/* ---------- Mistura com as questões da IA ---------- */
function evitarDe(lista){var o={};(lista||[]).forEach(function(s){if(typeof s==='string'&&s.indexOf('calc:')===0)o[s]=1});return o}
function posicoes(total,k){var p=[];for(var i=0;i<k;i++){var x=Math.min(total-1,Math.floor((i+.5)*total/k));while(p.indexOf(x)>=0)x++;p.push(x)}return p}
function entremear(ia,calc,total){
 var pos=posicoes(total,calc.length),r=[],ci=0,ii=0;
 for(var i=0;i<total;i++){if(pos.indexOf(i)>=0&&ci<calc.length)r.push(calc[ci++]);else if(ii<ia.length)r.push(ia[ii++]);else if(ci<calc.length)r.push(calc[ci++])}
 return r;
}
/* args: {tid,nome,vf,sim (da IA, ou vazio),base (inteiro),evitar (lista de strings),total:{vf,sim}}. Devolve {vf,sim,nVf,nSim} ou null se o tópico não tem família. */
function misturar(a){
 var fams=familiasDoTopico(a.tid,a.nome);if(!fams.length)return null;
 var tot=a.total||CONFIG.TOTAL,cfg=topicoPuro(a.tid,a.nome)?CONFIG.MISTURA_PURO:CONFIG.MISTURA;
 var iaVf=(a.vf||[]).slice(),iaSim=(a.sim||[]).slice();
 var kVf=iaVf.length?cfg.vf:tot.vf,kSim=iaSim.length?cfg.sim:tot.sim;
 kVf=Math.max(kVf,tot.vf-iaVf.length);kSim=Math.max(kSim,tot.sim-iaSim.length);
 kVf=Math.min(kVf,tot.vf);kSim=Math.min(kSim,tot.sim);
 var R=rng(hash32('mistura#'+a.tid+'#'+a.base)),evitar=evitarDe(a.evitar),ordem=R.shuffle(fams),itens=[],nec=kVf+kSim;
 for(var j=0;j<nec*3&&itens.length<nec;j++){
  var I=gerar(ordem[j%ordem.length],(a.base+j*7919)>>>0,evitar);
  if(I){evitar[I.assinatura]=1;itens.push(I)}
 }
 if(itens.length<nec){kVf=Math.min(kVf,itens.length);kSim=itens.length-kVf}
 var gabs=R.shuffle(kVf>=5?[true,true,false,false,false]:(kVf===3?[true,false,false]:(kVf===2?[true,false]:[false]))).slice(0,kVf);
 var cv=itens.slice(0,kVf).map(function(I,i){return paraVf(I,gabs[i],R)});
 var cs=itens.slice(kVf,kVf+kSim).map(paraSim);
 return {vf:entremear(iaVf.slice(0,tot.vf-cv.length),cv,Math.min(tot.vf,iaVf.slice(0,tot.vf-cv.length).length+cv.length)),
  sim:entremear(iaSim.slice(0,tot.sim-cs.length),cs,Math.min(tot.sim,iaSim.slice(0,tot.sim-cs.length).length+cs.length)),nVf:cv.length,nSim:cs.length};
}

/* ---------- Mapa local (folha de fórmulas), usado só quando a IA não está disponível ---------- */
function mapaLocal(tid,nome){
 var fams=familiasDoTopico(tid,nome).map(function(i){return FAM[i]}),itens=[],cuid=[],vis={};
 fams.forEach(function(f){(f.formulas||[]).forEach(function(x){if(!vis[x[0]]){vis[x[0]]=1;itens.push({termo:x[0],definicao:x[1]})}});(f.cuidados||[]).forEach(function(c){cuid.push(c)})});
 var caixas=[{tipo:'conceito',titulo:'Folha de fórmulas',texto:'Esta folha foi montada por código, sem IA, com as fórmulas e os cuidados das questões de cálculo deste tópico. Use para relembrar antes de resolver as questões, cujos números e gabaritos também são calculados e conferidos por código.'}];
 for(var i=0;i<itens.length&&caixas.length<5;i+=6)caixas.push({tipo:'pilar',titulo:i===0?'Fórmulas e regras':'Mais fórmulas e regras',itens:itens.slice(i,i+6)});
 if(cuid.length)caixas.push({tipo:'cuidado',titulo:'Erros típicos de cálculo',texto:cuid.slice(0,6).join(' ')});
 caixas.push({tipo:'fixar',titulo:'Para fixar',itens:['Monte a conta com os dados do enunciado antes de olhar as alternativas.','Confira se a unidade pedida é a mesma da conta (reais, percentual, horas, bytes).','Os distratores costumam ser o resultado de um erro de conta comum: desconfie do valor que aparece cedo demais.']});
 return {titulo:'Folha de fórmulas: '+nome,numeros:[],caixas:caixas,local:true};
}

/* ---------- Verificação de um item já gerado (reconstrói pela semente e compara) ---------- */
function verificar(item){
 var fam=FAM[item.familia];if(!fam)return false;
 var I=tentar(fam,item.semente);if(!I||I.assinatura!==item.assinatura)return false;
 if(item.alternativas){return I.enunciado===item.enunciado&&I.correta===item.correta&&I.alternativas.join('|')===item.alternativas.join('|')}
 if(item.afirmacao){var s=item.gabarito?[I.vf.verdadeira]:I.vf.falsas;return s.some(function(x){return x.afirmacao===item.afirmacao})}
 return false;
}

/* ---------- Base comum das famílias ---------- */
var NOMES=['Ana','Bruno','Carla','Diego','Elisa','Fábio','Gabriela','Hugo','Iara','João','Lúcia','Marcos'];
var EMPRESAS=['uma distribuidora','uma indústria','uma empresa comercial','uma cooperativa','uma prestadora de serviços','uma rede de lojas'];

function plural(n,s,p){return n+' '+(Number(n)===1?s:p)}

/* =====================================================================================================
   LÓGICA PROPOSICIONAL. Motor próprio: nós {o:'a'|'n'|'e'|'o'|'i'|'b'}. Via 1: avalia linha por linha (ev1).
   Via 2: máscaras de bits com a tabela-verdade inteira de uma vez (mascara). */
var LET=['p','q','r','s'];
var ATOMS=[['o contribuinte entregou a declaração','o contribuinte não entregou a declaração'],['o sistema está disponível','o sistema não está disponível'],['o auditor emitiu o relatório','o auditor não emitiu o relatório'],['o servidor foi atualizado','o servidor não foi atualizado'],['a nota fiscal foi cancelada','a nota fiscal não foi cancelada'],['o imposto foi pago','o imposto não foi pago'],['o backup foi concluído','o backup não foi concluído'],['o prazo foi prorrogado','o prazo não foi prorrogado'],['a rede está operando','a rede não está operando'],['o chamado foi resolvido','o chamado não foi resolvido']];
function nA(i){return {o:'a',i:i}}
function nN(x){return {o:'n',x:x}}
function nB(o,x,y){return {o:o,x:x,y:y}}
function negL(l){return l.o==='n'?l.x:nN(l)}
function ev1(f,v,m){
 switch(f.o){
  case 'a':return v[f.i];
  case 'n':return !ev1(f.x,v,m);
  case 'e':return ev1(f.x,v,m)&&ev1(f.y,v,m);
  case 'o':{var a=ev1(f.x,v,m),b=ev1(f.y,v,m);return m==='ouex'?a!==b:(a||b)}
  case 'i':{var c=ev1(f.x,v,m),d=ev1(f.y,v,m);return m==='imp_e'?(c&&d):(!c||d)}
  default:{var g=ev1(f.x,v,m),h=ev1(f.y,v,m);return m==='bi_ouex'?g!==h:g===h}
 }
}
function linhaV(r,n){var v=[];for(var i=0;i<n;i++)v.push(((r>>i)&1)===1);return v}
function mascara(f,n){
 var rows=1<<n,full=(1<<rows)-1,vm=[];
 for(var i=0;i<n;i++){var m=0;for(var r=0;r<rows;r++)if((r>>i)&1)m|=(1<<r);vm.push(m)}
 function go(g){switch(g.o){case 'a':return vm[g.i];case 'n':return(~go(g.x))&full;case 'e':return go(g.x)&go(g.y);case 'o':return go(g.x)|go(g.y);case 'i':return((~go(g.x))|go(g.y))&full;default:return(~(go(g.x)^go(g.y)))&full}}
 return go(f);
}
function pop(m){var c=0;while(m){c+=m&1;m>>>=1}return c}
function equiv(f,g,n){return mascara(f,n)===mascara(g,n)}
function symR(f,top){
 if(f.o==='a')return LET[f.i];
 if(f.o==='n')return '¬'+symR(f.x,false);
 var s=symR(f.x,false)+{e:' ∧ ',o:' ∨ ',i:' → ',b:' ↔ '}[f.o]+symR(f.y,false);
 return top?s:'('+s+')';
}
function symV(f,v,top){
 if(f.o==='a')return v[f.i]?'V':'F';
 if(f.o==='n')return '¬'+symV(f.x,v,false);
 var s=symV(f.x,v,false)+{e:' ∧ ',o:' ∨ ',i:' → ',b:' ↔ '}[f.o]+symV(f.y,v,false);
 return top?s:'('+s+')';
}
function nlR(f,at){
 if(f.o==='a')return at[f.i][0];
 if(f.o==='n')return f.x.o==='a'?at[f.x.i][1]:'não é verdade que '+nlR(f.x,at);
 var x=nlR(f.x,at),y=nlR(f.y,at);
 return f.o==='e'?x+' e '+y:(f.o==='o'?x+' ou '+y:(f.o==='i'?'se '+x+', então '+y:x+' se, e somente se, '+y));
}
function litA(R,i,pNeg){var l=nA(i);return R.bool(pNeg)?nN(l):l}
function difLinha(f,g,n){for(var r=0;r<(1<<n);r++){var v=linhaV(r,n);var a=ev1(f,v),b=ev1(g,v);if(a!==b)return {v:v,a:a,b:b}}return null}
function descLinha(v,nomes){return nomes.map(function(s,i){return s+(v[i]?' é verdadeira':' é falsa')}).join(' e ')}
var VF=function(b){return b?'verdadeiro':'falso'};
/* contexto de duas proposições simples em NL ou simbólico */
function lógCtx(modo,at,F,tipo){
 return modo==='nl'?'Considere a proposição composta “'+cap(nlR(F,at))+'”.':'Sejam p e q proposições simples. Considere a proposição composta '+symR(F,true)+'.';
}

def({id:'log-negacao',nome:'Negação de proposições compostas',grupos:['logica'],
 verifica:'Compara por máscaras de bits a tabela-verdade da negação com a de cada alternativa; só a correta é equivalente.',
 formulas:[['Negação de "A e B"','não A ou não B (De Morgan)'],['Negação de "A ou B"','não A e não B (De Morgan)'],['Negação de "se A, então B"','A e não B'],['Negação de "A se, e somente se, B"','A se, e somente se, não B']],
 cuidados:['A negação de uma condicional não é outra condicional: é "A e não B".','Negar os dois termos e manter o conector só vale se o conector for trocado.'],
 gerar:function(R){
  var modo=R.pick(['nl','nl','sym']),ix=R.sample([0,1,2,3,4,5,6,7,8,9],2),at=ix.map(function(i){return ATOMS[i]}),op=R.pick(['e','o','i','b']);
  var x=litA(R,0,.2),y=litA(R,1,.2),F=nB(op,x,y),nx=negL(x),ny=negL(y),NF=nN(F);
  var ren=function(f){return modo==='nl'?cap(nlR(f,at)):symR(f,true)};
  var corr=op==='e'?nB('o',nx,ny):(op==='o'?nB('e',nx,ny):(op==='i'?nB('e',x,ny):nB('b',x,ny)));
  var nomes=modo==='nl'?['“'+at[0][0]+'”','“'+at[1][0]+'”']:['p','q'];
  var raw=[];
  if(op==='e')raw=[[nB('e',nx,ny),'Negou os dois termos mas manteve o "e": a negação de uma conjunção troca o "e" por "ou".'],[nB('o',x,y),'Trocou só o conector e não negou os termos.'],[nB('e',x,ny),'Negou apenas o segundo termo.'],[nB('o',nx,y),'Negou apenas o primeiro termo.']];
  else if(op==='o')raw=[[nB('o',nx,ny),'Negou os dois termos mas manteve o "ou": a negação de uma disjunção troca o "ou" por "e".'],[nB('e',x,y),'Trocou só o conector e não negou os termos.'],[nB('e',x,ny),'Negou apenas o segundo termo.'],[nB('o',x,ny),'Negou apenas o segundo termo e manteve o "ou".']];
  else if(op==='i')raw=[[nB('i',x,ny),'Negou só o consequente e manteve a condicional: a negação de "se A, então B" não é uma condicional.'],[nB('i',nx,ny),'É a inversa da condicional, que não é a sua negação.'],[nB('i',y,x),'É a recíproca da condicional, que não é a sua negação.'],[nB('i',ny,nx),'É a contrapositiva, equivalente à própria condicional e não à sua negação.'],[nB('o',nx,y),'É a condicional reescrita com "ou", equivalente à própria condicional e não à sua negação.']];
  else raw=[[nB('b',nx,ny),'Negou os dois termos, o que mantém a bicondicional equivalente à original.'],[nB('b',x,y),'Repetiu a própria bicondicional.'],[nB('e',x,ny),'Considerou só um dos dois casos em que a bicondicional é falsa.'],[nB('i',x,y),'Trocou a bicondicional por uma condicional.']];
  var geral=[];['e','o','i','b'].forEach(function(o){[x,nx].forEach(function(a){[y,ny].forEach(function(b){geral.push([nB(o,a,b),null])})})});
  var cands=raw.concat(R.shuffle(geral));
  var via2=equiv(corr,NF,2)?ren(corr):'ERRO';
  var dist=[],vis={};vis[ren(corr)]=1;
  cands.forEach(function(c){
   var t=ren(c[0]);if(vis[t]||equiv(c[0],NF,2))return;vis[t]=1;
   var erro=c[1];
   if(!erro){var d=difLinha(NF,c[0],2);erro='Não é a negação: quando '+descLinha(d.v,nomes)+', a negação da proposição vale '+(d.a?'V':'F')+' e esta alternativa vale '+(d.b?'V':'F')+'.'}
   dist.push({t:t,erro:erro});
  });
  var A='“'+ren(x)+'”',Bq='“'+ren(y)+'”';
  var regra={e:'Pela lei de De Morgan, a negação de uma conjunção "A e B" é "não A ou não B".',o:'Pela lei de De Morgan, a negação de uma disjunção "A ou B" é "não A e não B".',i:'A condicional "se A, então B" só é falsa quando A é verdadeira e B é falsa; logo, a sua negação é "A e não B".',b:'A bicondicional é falsa quando A e B têm valores lógicos diferentes; logo, a sua negação é "A se, e somente se, não B".'}[op];
  return {key:'neg|'+op+'|'+modo+'|'+ix.join()+'|'+x.o+y.o,ctx:lógCtx(modo,at,F),pergunta:'A negação lógica dessa proposição é',
   frag:function(v){return 'a negação lógica dessa proposição é “'+v+'”'},
   certa:{t:ren(corr)},via2:via2,dist:dist,ordem:'fixa',truque:'inverteu',
   passos:['Seja A a primeira parte e B a segunda parte da proposição.',regra,'Aplicando a regra, a negação é “'+ren(corr)+'”.','Conferência por código: a tabela-verdade dessa alternativa tem valor oposto ao da proposição em todas as linhas, e nenhuma outra alternativa tem.'],
   confere:'A negação correta é “'+ren(corr)+'”, conforme a regra aplicada e a conferência pela tabela-verdade'};
 }});

def({id:'log-equivalencia',nome:'Proposições logicamente equivalentes',grupos:['logica'],
 verifica:'Compara por máscaras de bits a tabela-verdade da proposição com a de cada alternativa; só a correta é equivalente.',
 formulas:[['Condicional "se A, então B"','equivale à contrapositiva "se não B, então não A" e a "não A ou B"'],['Disjunção "A ou B"','equivale a "se não A, então B"'],['Recíproca e inversa','não são equivalentes à condicional original']],
 cuidados:['Recíproca (B → A) e inversa (¬A → ¬B) não são equivalentes à condicional.'],
 gerar:function(R){
  var modo=R.pick(['nl','nl','sym']),ix=R.sample([0,1,2,3,4,5,6,7,8,9],2),at=ix.map(function(i){return ATOMS[i]}),op=R.pick(['i','o']);
  var x=litA(R,0,.2),y=litA(R,1,.2),F=nB(op,x,y),nx=negL(x),ny=negL(y);
  var ren=function(f){return modo==='nl'?cap(nlR(f,at)):symR(f,true)};
  var eqs=op==='i'?[nB('i',ny,nx),nB('o',nx,y)]:[nB('i',nx,y),nB('i',ny,x)];
  var corr=R.pick(eqs);
  var nomes=modo==='nl'?['“'+at[0][0]+'”','“'+at[1][0]+'”']:['p','q'];
  var raw=op==='i'?[[nB('i',y,x),'É a recíproca da condicional, que não é equivalente a ela.'],[nB('i',nx,ny),'É a inversa da condicional, que não é equivalente a ela.']]:[];
  var geral=[];['e','o','i','b'].forEach(function(o){[x,nx].forEach(function(a){[y,ny].forEach(function(b){geral.push([nB(o,a,b),null]);geral.push([nB(o,b,a),null])})})});
  var cands=raw.concat(R.shuffle(geral));
  var via2=equiv(corr,F,2)?ren(corr):'ERRO';
  var dist=[],vis={};vis[ren(corr)]=1;
  cands.forEach(function(c){
   var t=ren(c[0]);if(vis[t]||equiv(c[0],F,2))return;vis[t]=1;
   var erro=c[1];
   if(!erro){var d=difLinha(F,c[0],2);erro='Não é equivalente: quando '+descLinha(d.v,nomes)+', a proposição original vale '+(d.a?'V':'F')+' e esta alternativa vale '+(d.b?'V':'F')+'.'}
   dist.push({t:t,erro:erro});
  });
  var nome=op==='i'?(corr===eqs[0]?'a contrapositiva (se não B, então não A)':'a forma "não A ou B"'):(corr===eqs[0]?'a forma "se não A, então B"':'a forma "se não B, então A"');
  return {key:'eqv|'+op+'|'+modo+'|'+ix.join()+'|'+x.o+y.o+'|'+(corr===eqs[0]?0:1),ctx:lógCtx(modo,at,F),pergunta:'Uma proposição logicamente equivalente a ela é',
   frag:function(v){return 'uma proposição logicamente equivalente a ela é “'+v+'”'},
   certa:{t:ren(corr)},via2:via2,dist:dist,ordem:'fixa',truque:'inverteu',
   passos:['Seja A a primeira parte e B a segunda parte da proposição.','Entre as formas equivalentes conhecidas está '+nome+'.','A alternativa correta é “'+ren(corr)+'”.','Conferência por código: a tabela-verdade da alternativa coincide linha a linha com a da proposição, e a das demais difere em ao menos uma linha.'],
   confere:'“'+ren(corr)+'” tem a mesma tabela-verdade da proposição dada'};
 }});

function fAle(R,n,d){
 if(d===0||(d<2&&R.bool(.3)))return litA(R,R.int(0,n-1),.3);
 return nB(R.pick(['e','o','i','b']),fAle(R,n,d-1),fAle(R,n,R.int(0,d-1)));
}
function usaTodas(f,n){var u={};(function go(g){if(g.o==='a')u[g.i]=1;else{go(g.x);if(g.y)go(g.y)}})(f);return Object.keys(u).length===n}
def({id:'log-linhas-v',nome:'Linhas verdadeiras de uma tabela-verdade',grupos:['logica'],
 verifica:'Via 1 avalia cada linha da tabela-verdade; via 2 conta os bits de uma máscara calculada com operações de bits.',
 formulas:[['Linhas da tabela-verdade','2 elevado ao número de proposições simples'],['Condicional A → B','só é falsa com A verdadeira e B falsa'],['Bicondicional A ↔ B','é verdadeira quando A e B têm o mesmo valor'],['Disjunção A ∨ B','só é falsa quando A e B são falsas']],
 cuidados:['Contar as linhas falsas em vez das verdadeiras.','Tratar a condicional como se fosse conjunção.'],
 gerar:function(R){
  var n=R.pick([2,3,3]),F=null;
  for(var t=0;t<30;t++){var g=fAle(R,n,2);if(g.o!=='a'&&g.o!=='n'&&usaTodas(g,n)){var c=0;for(var r=0;r<(1<<n);r++)if(ev1(g,linhaV(r,n)))c++;if(c>=1&&c<(1<<n)-1+1&&c<(1<<n)){F=g;break}}}
  req(F);
  var N=1<<n,c1=0;for(var r2=0;r2<N;r2++)if(ev1(F,linhaV(r2,n)))c1++;
  var c2=pop(mascara(F,n));
  var vars=ordinalPt(LET.slice(0,n));
  var mk=function(k,erro){return k>=0&&k<=N?{t:String(k),n:k,erro:erro}:null};
  var cnt=function(m){var c=0;for(var r=0;r<N;r++)if(ev1(F,linhaV(r,n),m))c++;return c};
  var dist=[mk(N-c1,'Contou as linhas com valor F em vez das linhas com valor V.'),mk(cnt('imp_e'),'Tratou a condicional como se fosse uma conjunção: ela é falsa apenas quando o antecedente é V e o consequente é F.'),mk(cnt('bi_ouex'),'Tratou a bicondicional como "ou exclusivo": ela é verdadeira quando os dois termos têm o mesmo valor.'),mk(cnt('ouex'),'Tratou o "ou" como exclusivo: a disjunção também é verdadeira quando os dois termos são verdadeiros.'),mk(N,'Contou todas as linhas da tabela, sem avaliar a proposição.'),mk(c1+1,'Esqueceu de avaliar corretamente uma das linhas e contou uma a mais.'),mk(c1-1,'Esqueceu de avaliar corretamente uma das linhas e contou uma a menos.')].filter(Boolean);
  return {key:'lv|'+symR(F,true),ctx:'Considere a proposição composta '+symR(F,true)+', em que '+vars+' são proposições simples.',pergunta:'Na tabela-verdade dessa proposição, o número de linhas com valor lógico verdadeiro (V) é',
   frag:function(v){return 'o número de linhas com valor V na tabela-verdade dessa proposição é '+v},
   certa:{t:String(c1),n:c1},via2:String(c2),dist:dist,ordem:'num',
   passos:['Com '+n+' proposições simples, a tabela-verdade tem 2^'+n+' = '+N+' linhas.','Avaliando a proposição '+symR(F,true)+' em cada linha, o valor V aparece em '+c1+' delas.','Conferência por código: a contagem por máscara de bits também dá '+c2+'.'],
   confere:'A proposição '+symR(F,true)+' tem '+c1+' das '+N+' linhas com valor V'};
 }});

def({id:'log-valor-formula',nome:'Valor lógico de proposições compostas',grupos:['logica'],
 verifica:'Via 1 avalia a fórmula com os valores dados; via 2 lê o bit da linha correspondente na máscara da tabela-verdade. Exatamente uma alternativa é verdadeira.',
 formulas:[['Conjunção A ∧ B','só é verdadeira se A e B são verdadeiras'],['Disjunção A ∨ B','só é falsa se A e B são falsas'],['Condicional A → B','só é falsa se A é V e B é F'],['Bicondicional A ↔ B','é verdadeira se A e B têm o mesmo valor']],
 cuidados:['Substituir os valores e resolver de dentro para fora dos parênteses.'],
 gerar:function(R){
  var n=3,v=[R.bool(),R.bool(),R.bool()],row=0;v.forEach(function(b,i){if(b)row|=(1<<i)});
  var ver=null,fal=[],vis={};
  for(var t=0;t<80&&(!ver||fal.length<4);t++){
   var g=fAle(R,n,2);if(g.o==='a'||g.o==='n'||!usaTodas(g,n))continue;
   var s=symR(g,true);if(vis[s])continue;vis[s]=1;
   var val=ev1(g,v);
   if(val){if(!ver)ver=g}else if(fal.length<4)fal.push(g);
  }
  req(ver&&fal.length===4);
  var via2=((mascara(ver,n)>>row)&1)===1?symR(ver,true):'ERRO';
  var dist=fal.map(function(g){return {t:symR(g,true),erro:'Substituindo os valores, '+symV(g,v,true)+' resulta em F.'}});
  var vtxt=LET.slice(0,3).map(function(l,i){return l+' é '+(v[i]?'verdadeira':'falsa')});
  return {key:'vf|'+v.map(Number).join('')+'|'+symR(ver,true),ctx:'Sabe-se que '+ordinalPt(vtxt)+'.',pergunta:'Nessas condições, a única proposição composta com valor lógico verdadeiro é',
   frag:function(t){return 'a proposição '+t+' tem valor lógico verdadeiro'},
   certa:{t:symR(ver,true)},via2:via2,dist:dist,ordem:'fixa',truque:'inverteu',
   passos:['Substitua os valores dados em cada proposição.','Na correta: '+symV(ver,v,true)+' resulta em V.'].concat(fal.map(function(g){return 'Em '+symR(g,true)+': '+symV(g,v,true)+' resulta em F.'})),
   confere:'Substituindo '+vtxt.join(', ')+', '+symR(ver,true)+' vale V e as demais valem F'};
 }});

def({id:'log-verdade-mentira',nome:'Quem disse a verdade (problema de lógica)',grupos:['logica'],
 verifica:'Via 1 testa cada suspeito e conta as declarações verdadeiras; via 2 enumera quem fala a verdade (32 combinações) e procura o suspeito coerente. A solução é única.',
 formulas:[['Problema de verdade e mentira','teste cada hipótese e conte quantas declarações ficam verdadeiras'],['Hipótese consistente','a quantidade de declarações verdadeiras bate com a informação do enunciado']],
 cuidados:['Descartar uma hipótese só depois de contar todas as declarações.'],
 gerar:function(R){
  var nm=R.sample(NOMES,5).sort(function(a,b){return a.localeCompare(b,'pt-BR')}),k=R.pick([1,1,2]);
  var st=nm.map(function(_,i){return {t:R.bool(.65)?'foi':'nao',x:R.int(0,4)}});
  var verd=function(i,c){return st[i].t==='foi'?st[i].x===c:st[i].x!==c};
  var cont=function(c){var q=0;for(var i=0;i<5;i++)if(verd(i,c))q++;return q};
  var sol=[];for(var c=0;c<5;c++)if(cont(c)===k)sol.push(c);
  req(sol.length===1);
  var pares=[];
  for(var pm=0;pm<32;pm++){var pc=pop(pm);if(pc!==k)continue;for(var c2=0;c2<5;c2++){var okp=true;for(var i2=0;i2<5;i2++)if(verd(i2,c2)!==(((pm>>i2)&1)===1)){okp=false;break}if(okp)pares.push(c2)}}
  req(pares.length===1);
  var txt=function(i){var s=st[i];return s.t==='foi'?(s.x===i?'Fui eu.':'Foi '+nm[s.x]+'.'):(s.x===i?'Não fui eu.':'Não foi '+nm[s.x]+'.')};
  var decl=nm.map(function(n,i){return n+': “'+txt(i)+'”'}).join('; ');
  var cond=k===1?'Apenas uma das cinco declarações é verdadeira.':'Exatamente duas das cinco declarações são verdadeiras.';
  var dist=[];for(var c3=0;c3<5;c3++)if(c3!==sol[0]){var q3=cont(c3);dist.push({t:nm[c3],erro:'Se '+nm[c3]+' fosse o responsável, '+plural(q3,'declaração seria verdadeira','declarações seriam verdadeiras')+', e não '+k+'.'})}
  return {key:'vm|'+nm.join()+'|'+st.map(function(s){return s.t+s.x}).join()+'|'+k,
   ctx:'Cinco servidores, '+ordinalPt(nm)+', foram interrogados sobre quem apagou um arquivo do sistema, e exatamente um deles o fez. Declarações: '+decl+'. '+cond,
   pergunta:'O servidor que apagou o arquivo é',frag:function(v){return 'quem apagou o arquivo foi '+v},
   certa:{t:nm[sol[0]]},via2:nm[pares[0]],dist:dist,ordem:'texto',truque:'quem',
   passos:['Teste cada servidor como responsável e conte as declarações verdadeiras.'].concat(nm.map(function(n,i){return 'Se foi '+n+': '+plural(cont(i),'declaração verdadeira','declarações verdadeiras')+'.'})).concat(['Só '+nm[sol[0]]+' deixa exatamente '+k+' declaração'+(k>1?'ões verdadeiras':' verdadeira')+'.']),
   confere:'Só a hipótese de '+nm[sol[0]]+' deixa '+k+' declaração'+(k>1?'ões verdadeiras':' verdadeira')};
 }});

/* =====================================================================================================
   CONJUNTOS, PORCENTAGEM, PROPORÇÃO E JUROS */
var MO=mkF(brl),PC=mkF(function(x){return pct(x,2)}),NU=mkF(function(x){return numTxt(x,4)}),IT=mkF(function(x){return x.d===1n&&x.n>=0n?inteiro(x.n):null});
var TEMAS2=[
 {sub:'servidores',v:'fizeram',a:'o curso de Excel',b:'o curso de SQL',ambos:'os dois cursos',nen:'nenhum dos dois cursos'},
 {sub:'analistas',v:'usam',a:'o sistema SEI',b:'o sistema SIAF',ambos:'os dois sistemas',nen:'nenhum dos dois sistemas'},
 {sub:'contribuintes',v:'entregaram',a:'a declaração de ICMS',b:'a declaração de ISS',ambos:'as duas declarações',nen:'nenhuma das duas declarações'},
 {sub:'técnicos',v:'conhecem',a:'a linguagem Java',b:'a linguagem Python',ambos:'as duas linguagens',nen:'nenhuma das duas linguagens'}
];
def({id:'conj-dois',nome:'Dois conjuntos (união e interseção)',grupos:['conjuntos'],
 verifica:'Via 1 aplica |A ∪ B| = |A| + |B| - |A ∩ B| aos dados do enunciado; via 2 reconstrói as quatro regiões do diagrama e confere a contagem pedida.',
 formulas:[['União de dois conjuntos','|A ∪ B| = |A| + |B| - |A ∩ B|'],['Só A','|A| - |A ∩ B|'],['Exatamente um dos dois','|A| + |B| - 2·|A ∩ B|'],['Nenhum dos dois','total - |A ∪ B|']],
 cuidados:['Somar |A| e |B| conta duas vezes quem está nos dois conjuntos.'],
 gerar:function(R){
  var th=R.pick(TEMAS2),a=R.int(8,60),b=R.int(8,60),c=R.int(4,40),d=R.int(4,40),N=a+b+c+d,A=a+c,B=b+c,q=R.pick(['nen','um','soA']);
  var pergunta,ans,via2,dist=[];
  var ctx='Em um grupo de '+N+' '+th.sub+', '+A+' '+th.v+' '+th.a+', '+B+' '+th.v+' '+th.b+' e '+c+' '+th.v+' '+th.ambos+'.';
  var g=function(x,e){return x>0&&x<N?{t:String(x),n:x,erro:e}:null};
  if(q==='nen'){
   pergunta='O número de '+th.sub+' do grupo que não '+th.v+' '+th.nen+' é';ans=N-(A+B-c);via2=d;
   dist=[g(N-A-B,'Subtraiu |A| e |B| do total sem devolver a interseção: quem '+th.v+' '+th.ambos+' foi descontado duas vezes.'),g(A+B-c,'Calculou a união (quem '+th.v+' ao menos um) em vez de quem não '+th.v+' nenhum.'),g(N-A,'Descontou só os de A e esqueceu os de B que não estão em A.'),g(N-B,'Descontou só os de B e esqueceu os de A que não estão em B.'),g(ans+c,'Somou a interseção ao resultado correto.'),g(N-(A+B),'Subtraiu a soma |A| + |B| do total.')];
  }else if(q==='um'){
   pergunta='O número de '+th.sub+' do grupo que '+th.v+' exatamente um dos dois ('+th.a+' ou '+th.b+', mas não ambos) é';ans=A+B-2*c;via2=a+b;
   dist=[g(A+B-c,'Calculou a união, que inclui quem '+th.v+' '+th.ambos+'.'),g(A+B,'Somou |A| e |B| sem tirar a interseção.'),g(A+B-3*c,'Subtraiu a interseção três vezes.'),g(a+c+d,'Misturou os que '+th.v+' só A com os que não '+th.v+' nenhum.'),g(N-c,'Tirou do total apenas a interseção.'),g(A-c,'Calculou só os que '+th.v+' apenas '+th.a+'.')];
  }else{
   pergunta='O número de '+th.sub+' do grupo que '+th.v+' apenas '+th.a+' é';ans=A-c;via2=a;
   dist=[g(A,'Usou |A| inteiro, que inclui quem também '+th.v+' '+th.b+'.'),g(B-c,'Calculou os que '+th.v+' apenas '+th.b+'.'),g(A+c,'Somou a interseção em vez de subtraí-la.'),g(A-B,'Subtraiu |B| em vez da interseção.'),g(N-B,'Tirou |B| do total, o que inclui quem não '+th.v+' nenhum.'),g(a+d,'Somou os que não '+th.v+' nenhum.')];
  }
  req(ans>0&&ans===via2||ans===via2);req(ans>0);
  return {key:'cj2|'+[a,b,c,d,th.sub,q].join(),ctx:ctx,pergunta:pergunta,frag:function(v){return pergunta.replace(/ é$/,'')+' é '+v},
   certa:{t:String(ans),n:ans},via2:String(via2),dist:dist,ordem:'num',
   passos:['|A| = '+A+', |B| = '+B+' e |A ∩ B| = '+c+'.','União: |A ∪ B| = '+A+' + '+B+' - '+c+' = '+(A+B-c)+'.','Só A = '+A+' - '+c+' = '+a+'; só B = '+B+' - '+c+' = '+b+'; nenhum = '+N+' - '+(A+B-c)+' = '+d+'.','Resposta pedida: '+ans+'.'],
   confere:'Pelo diagrama de Venn, só A = '+a+', só B = '+b+', ambos = '+c+' e nenhum = '+d+', o que dá '+ans+' na pergunta'};
 }});

def({id:'conj-tres',nome:'Três conjuntos (inclusão e exclusão)',grupos:['conjuntos'],
 verifica:'Via 1 usa inclusão e exclusão com os totais dados; via 2 monta as oito regiões do diagrama e soma as pedidas.',
 formulas:[['União de três conjuntos','|A| + |B| + |C| - |A∩B| - |A∩C| - |B∩C| + |A∩B∩C|'],['Só A','|A| - |A∩B| - |A∩C| + |A∩B∩C|'],['Exatamente dois','soma das interseções duas a duas - 3·|A∩B∩C|']],
 cuidados:['Ao subtrair as interseções duas a duas, o triplo é retirado demais e precisa ser somado de volta.'],
 gerar:function(R){
  var th=R.pick(['setores da Sefaz','cursos de capacitação','sistemas de arrecadação']),r={a:R.int(3,25),b:R.int(3,25),c:R.int(3,25),ab:R.int(2,15),ac:R.int(2,15),bc:R.int(2,15),t:R.int(2,12),n:R.int(3,20)};
  var A=r.a+r.ab+r.ac+r.t,B=r.b+r.ab+r.bc+r.t,C=r.c+r.ac+r.bc+r.t,AB=r.ab+r.t,AC=r.ac+r.t,BC=r.bc+r.t,T=r.t,N=r.a+r.b+r.c+r.ab+r.ac+r.bc+r.t+r.n;
  var U=A+B+C-AB-AC-BC+T,S2=AB+AC+BC,q=R.pick(['nen','soA','dois','dois+']),ans,via2,pergunta,dist;
  var g=function(x,e){return x>0?{t:String(x),n:x,erro:e}:null};
  var ctx='Em um grupo de '+N+' pessoas, '+A+' conhecem o assunto A, '+B+' conhecem o assunto B e '+C+' conhecem o assunto C. Dessas, '+AB+' conhecem A e B, '+AC+' conhecem A e C, '+BC+' conhecem B e C, e '+T+' conhecem os três assuntos.';
  if(q==='nen'){pergunta='O número de pessoas do grupo que não conhecem nenhum dos três assuntos é';ans=N-U;via2=r.n;
   dist=[g(N-(U-T),'Esqueceu de somar de volta a interseção tripla na união.'),g(N-(U-2*T),'Subtraiu a interseção tripla em vez de somá-la na união.'),g(N-(A+B+C),'Subtraiu do total apenas a soma dos três conjuntos.'),g(U,'Respondeu a união (quem conhece ao menos um assunto) em vez de quem não conhece nenhum.'),g(N-(U+T),'Somou a interseção tripla uma vez a mais na união.')]}
  else if(q==='soA'){pergunta='O número de pessoas que conhecem apenas o assunto A é';ans=A-AB-AC+T;via2=r.a;
   dist=[g(A-AB-AC,'Esqueceu de somar de volta a interseção tripla, retirada duas vezes.'),g(A-AB-AC-T,'Retirou a interseção tripla mais uma vez.'),g(A-AB,'Retirou só a interseção com B.'),g(A,'Usou o total de A, sem tirar quem conhece outro assunto.'),g(A-T,'Retirou só a interseção tripla.')]}
  else if(q==='dois'){pergunta='O número de pessoas que conhecem exatamente dois dos três assuntos é';ans=S2-3*T;via2=r.ab+r.ac+r.bc;
   dist=[g(S2,'Somou as interseções duas a duas, que contam o triplo três vezes.'),g(S2-T,'Retirou o triplo uma só vez.'),g(S2-2*T,'Retirou o triplo duas vezes (isso dá quem conhece pelo menos dois assuntos).'),g(S2-4*T,'Retirou o triplo quatro vezes.'),g(U-S2,'Misturou a união com as interseções.')]}
  else{pergunta='O número de pessoas que conhecem pelo menos dois dos três assuntos é';ans=S2-2*T;via2=r.ab+r.ac+r.bc+r.t;
   dist=[g(S2,'Somou as interseções duas a duas sem corrigir o triplo.'),g(S2-T,'Retirou o triplo uma só vez.'),g(S2-3*T,'Retirou o triplo três vezes (isso dá quem conhece exatamente dois assuntos).'),g(S2-4*T,'Retirou o triplo quatro vezes.'),g(S2+T,'Somou o triplo em vez de subtraí-lo.')]}
  req(ans>0);
  return {key:'cj3|'+JSON.stringify(r)+'|'+q,ctx:ctx,pergunta:pergunta,frag:function(v){return pergunta.replace(/ é$/,'')+' é '+v},
   certa:{t:String(ans),n:ans},via2:String(via2),dist:dist.filter(Boolean),ordem:'num',
   passos:['União: |A ∪ B ∪ C| = '+A+' + '+B+' + '+C+' - '+AB+' - '+AC+' - '+BC+' + '+T+' = '+U+'.','Sem nenhum assunto: '+N+' - '+U+' = '+r.n+'.','Só A: '+A+' - '+AB+' - '+AC+' + '+T+' = '+r.a+'.','Exatamente dois: '+AB+' + '+AC+' + '+BC+' - 3·'+T+' = '+(r.ab+r.ac+r.bc)+'.','Resposta pedida: '+ans+'.'],
   confere:'Montando as oito regiões do diagrama, a contagem pedida é '+ans};
 }});

var PCTCTX=['servidores de uma repartição','processos de um órgão','chamados abertos no mês','notas fiscais conferidas'];
def({id:'pct-simples',nome:'Porcentagem básica',grupos:['conjuntos'],
 verifica:'Via 1 usa a fração exata; via 2 resolve por regra de três (busca o inteiro que satisfaz a proporção).',
 formulas:[['p% de Y','Y · p / 100'],['Quanto por cento a é de b','a / b · 100'],['Aumento de p%','multiplicar por (1 + p/100)']],
 cuidados:['Converter o percentual: 8% é 0,08, e não 8.'],
 gerar:function(R){
  var v=R.pick(['parte','pct','aum']),p=R.pick([5,8,10,12,15,20,25,30,35,40,45,60,75]);
  if(v==='parte'){
   var Y=R.pick([200,240,300,360,400,450,500,600,800,900,1000,1200,1500,2000]),ctxo=R.pick(PCTCTX),x=Y*p/100;req(Number.isInteger(x));
   var via=null;for(var k=0;k<=Y;k++)if(k*100===Y*p){via=k;break}
   var g=function(y,e){return y>0&&Number.isInteger(y)?{t:inteiro(y),n:y,erro:e}:null};
   return {key:'ps1|'+Y+'|'+p,ctx:'Em um grupo de '+inteiro(Y)+' '+ctxo+', '+p+'% foram classificados como urgentes.',pergunta:'O número de itens urgentes é',frag:function(t){return 'o número de itens urgentes é '+t},
    certa:{t:inteiro(x),n:x},via2:inteiro(via),dist:[g(Y*p,'Multiplicou por '+p+' sem converter o percentual (dividir por 100).'),g(Y-x,'Calculou os que não são urgentes.'),g(Math.round(Y/p),'Dividiu o total por '+p+' em vez de aplicar '+p+'%.'),g(x+p,'Somou o valor do percentual à resposta.'),g(Y+x,'Somou o resultado ao total.')],ordem:'num',
    passos:[p+'% = '+p+'/100.','Resultado: '+inteiro(Y)+' · '+p+'/100 = '+inteiro(x)+'.'],confere:p+'% de '+inteiro(Y)+' é '+inteiro(x)};
  }
  if(v==='pct'){
   var b=R.pick([40,50,60,80,120,150,200,250,300,400,500]),a=b*p/100;req(Number.isInteger(a));
   var via2=null;for(var q=1;q<=1000;q++)if(a*100===b*q){via2=q;break}
   var P_=function(n,e){return {t:n+'%',n:n,erro:e}};
   var inv=Math.round(b/a*100);
   return {key:'ps2|'+a+'|'+b,ctx:'Uma divisão arrecadou R$ '+inteiro(a)+' mil de uma meta de R$ '+inteiro(b)+' mil.',pergunta:'O valor arrecadado corresponde, em relação à meta, a',frag:function(t){return 'o valor arrecadado corresponde a '+t+' da meta'},
    certa:{t:p+'%',n:p},via2:via2+'%',dist:[P_(inv,'Inverteu a razão: dividiu a meta pelo arrecadado.'),P_(100-p,'Calculou quanto falta para a meta.'),{t:numTxt(fr(p,100),2)+'%',n:p/100,erro:'Esqueceu de multiplicar a razão por 100.'},P_(p+10,'Somou 10 pontos percentuais ao resultado.'),P_(Math.max(1,p-10),'Subtraiu 10 pontos percentuais do resultado.')],ordem:'num',
    passos:['Razão: '+a+'/'+b+'.','Em porcentagem: '+a+'/'+b+' · 100 = '+p+'%.'],confere:a+' é '+p+'% de '+b};
  }
  var S=R.pick([1500,1800,2000,2400,3000,3500,4000,5000,6000,8000]),pp=R.pick([4,5,8,10,12,15]),nov=fr(S*(100+pp),100);
  var via3=add(fr(S),dv(mul(fr(S),fr(pp)),fr(100)));
  return {key:'ps3|'+S+'|'+pp,ctx:'O salário de um servidor, de R$ '+inteiro(S)+',00, recebeu reajuste de '+pp+'%.',pergunta:'Depois do reajuste, o salário, em reais, passa a ser',frag:function(t){return 'o salário passa a ser '+t},
   certa:MO.K(nov),via2:brl(via3),dist:[MO.C(fr(S*pp,100),'Calculou apenas o valor do aumento.'),MO.C(fr(S*(1+pp)),'Não converteu '+pp+'% em '+pp+'/100 e multiplicou por '+(1+pp)+'.'),MO.C(fr(S*(100-pp),100),'Aplicou um desconto de '+pp+'% em vez de um aumento.'),MO.C(fr(S+pp),'Somou '+pp+' reais ao salário.'),MO.C(fr(S*(100+2*pp),100),'Aplicou o percentual duas vezes.')],ordem:'num',
   passos:['Aumento: '+inteiro(S)+' · '+pp+'/100 = '+brl(fr(S*pp,100))+'.','Novo salário: '+inteiro(S)+' + '+brl(fr(S*pp,100))+' = '+brl(nov)+'.'],confere:'O salário reajustado é '+brl(nov)};
 }});

def({id:'pct-sucessivo',nome:'Variações percentuais sucessivas',grupos:['conjuntos'],
 verifica:'Via 1 multiplica os fatores (1 ± p/100); via 2 aplica cada variação em sequência sobre o valor corrente.',
 formulas:[['Variações sucessivas','multiplicam-se os fatores (1 ± p/100); não se somam os percentuais'],['Desconto de p%','fator 1 - p/100']],
 cuidados:['Aumento de 20% seguido de desconto de 20% não volta ao preço inicial.'],
 gerar:function(R){
  var a=R.pick([10,15,20,25,30,40,50]),b=R.pick([10,15,20,25,30,40,50]),tipo=R.pick(['+-','+-','--','++']),sa=tipo[0]==='+'?1:-1,sb=tipo[1]==='+'?1:-1,P=R.pick([200,400,500,800,1000,1200,2000]);
  var fa=fr(100+sa*a,100),fb=fr(100+sb*b,100),fator=mul(fa,fb),variac=sub(fator,fr(1));
  req(variac.n!==0n);
  var dsc=function(s,x){return (s>0?'aumento de ':'desconto de ')+x+'%'};
  var ctx='O preço de um produto, de R$ '+inteiro(P)+',00, sofreu um '+dsc(sa,a)+' e, em seguida, um '+dsc(sb,b)+'.';
  var out=R.pick(['var','final']);
  var vt=function(x){var s=pct(ab(x),2);return s===null?null:(x.n<0n?'redução de ':(x.n>0n?'aumento de ':'variação nula, ')+'')+s};
  var VT=function(x,e){var s=pct(ab(x),2);if(s===null)return null;return {t:x.n<0n?'redução de '+s:(x.n>0n?'aumento de '+s:'nenhuma variação'),n:num(x),erro:e}};
  if(out==='var'){
   var via=fr(0),v=fr(100);v=add(v,mul(v,fr(sa*a,100)));v=add(v,mul(v,fr(sb*b,100)));via=sub(dv(v,fr(100)),fr(1));
   return {key:'sc|v|'+[a,b,tipo,P].join(),ctx:ctx,pergunta:'Em relação ao preço inicial, a variação total foi de',frag:function(t){return 'em relação ao preço inicial, a variação total foi de '+t},
    certa:{t:vt(variac)||req(null),n:num(variac)},via2:vt(via),dist:[VT(fr(sa*a+sb*b,100),'Somou os percentuais ('+(sa*a)+' e '+(sb*b)+') em vez de multiplicar os fatores.'),VT(fr(sa*a,100),'Considerou apenas a primeira variação.'),VT(fr(sb*b,100),'Considerou apenas a segunda variação.'),VT(fr(-sa*a-sb*b,100),'Inverteu o sinal da soma dos percentuais.'),VT(fr(sa*a*sb*b,100*100),'Multiplicou os percentuais entre si.'),VT(add(variac,fr(a*b,10000)),'Errou o termo cruzado do produto dos fatores.')],ordem:'num',
    passos:['Fator da primeira variação: '+numTxt(fa,4)+'. Fator da segunda: '+numTxt(fb,4)+'.','Fator total: '+numTxt(fa,4)+' · '+numTxt(fb,4)+' = '+numTxt(fator,6)+'.','Variação: '+numTxt(fator,6)+' - 1 = '+numTxt(variac,6)+', isto é, '+vt(variac)+'.'],confere:'O fator total é '+numTxt(fator,6)+', o que representa '+vt(variac)};
  }
  var fin=mul(fr(P),fator),vv=fr(P);vv=add(vv,mul(vv,fr(sa*a,100)));vv=add(vv,mul(vv,fr(sb*b,100)));
  return {key:'sc|f|'+[a,b,tipo,P].join(),ctx:ctx,pergunta:'O preço final do produto, em reais, é',frag:function(t){return 'o preço final do produto é '+t},
   certa:MO.K(fin),via2:brl(vv),dist:[MO.C(mul(fr(P),fr(100+sa*a+sb*b,100)),'Somou os percentuais em vez de multiplicar os fatores.'),MO.C(mul(fr(P),fa),'Considerou apenas a primeira variação.'),MO.C(mul(fr(P),fb),'Considerou apenas a segunda variação.'),MO.C(add(mul(fr(P),fa),fr(sb*b)),'Somou/subtraiu '+b+' reais em vez de '+b+'%.'),MO.C(mul(fr(P),mul(fb,fb)),'Aplicou a segunda variação duas vezes.')],ordem:'num',
   passos:['Depois da primeira variação: '+brl(mul(fr(P),fa))+'.','Depois da segunda: '+brl(mul(mul(fr(P),fa),fb))+'.'],confere:'O preço final é '+brl(fin)};
 }});

def({id:'pct-base-inversa',nome:'Valor original a partir do preço final',grupos:['conjuntos'],
 verifica:'Via 1 divide o preço final pelo fator; via 2 procura o inteiro que, multiplicado pelo fator, dá o preço final.',
 formulas:[['Preço com desconto de p%','final = original · (1 - p/100)'],['Valor original','original = final / fator']],
 cuidados:['O percentual incide sobre o preço original, não sobre o preço final.'],
 gerar:function(R){
  var O=R.pick([100,150,200,250,300,400,500,600,800,1000,1200,1500]),p=R.pick([10,20,25,30,40,50]),des=R.bool(.6),f=des?O*(100-p)/100:O*(100+p)/100;
  req(Number.isInteger(f));
  var fat=des?100-p:100+p,via=null;for(var o=1;o<=O*2;o++)if(o*fat===f*100){via=o;break}
  var cm=function(x,e){return MO.C(fr(x),e)};
  var correto=fr(O);
  var dist=des?[MO.C(fr(f*(100+p),100),'Aplicou um acréscimo de '+p+'% sobre o preço com desconto, em vez de dividir pelo fator '+numTxt(fr(fat,100),2)+'.'),MO.C(fr(f+p),'Somou '+p+' reais ao preço com desconto.'),MO.C(fr(f*100,100+p),'Dividiu por '+numTxt(fr(100+p,100),2)+' em vez de '+numTxt(fr(fat,100),2)+'.'),MO.C(fr(f*(100-p),100),'Aplicou o desconto uma segunda vez.')]
   :[MO.C(fr(f*(100-p),100),'Aplicou um desconto de '+p+'% sobre o preço com aumento, em vez de dividir pelo fator '+numTxt(fr(fat,100),2)+'.'),MO.C(fr(f-p),'Subtraiu '+p+' reais do preço com aumento.'),MO.C(fr(f*100,100-p),'Dividiu por '+numTxt(fr(100-p,100),2)+' em vez de '+numTxt(fr(fat,100),2)+'.'),MO.C(fr(f*(100+p),100),'Aplicou o aumento uma segunda vez.')];
  return {key:'pbi|'+[O,p,des].join(),ctx:'Um produto foi vendido por R$ '+inteiro(f)+',00 depois de um '+(des?'desconto':'aumento')+' de '+p+'% sobre o preço original.',pergunta:'O preço original do produto, em reais, era',frag:function(t){return 'o preço original do produto era '+t},
   certa:MO.K(correto),via2:brl(fr(via)),dist:dist,ordem:'num',
   passos:['O preço final é '+numTxt(fr(fat,100),2)+' do preço original.','Original = '+inteiro(f)+' / '+numTxt(fr(fat,100),2)+' = '+brl(correto)+'.'],confere:brl(correto)+' · '+numTxt(fr(fat,100),2)+' = R$ '+inteiro(f)+',00'};
 }});

def({id:'razao-proporcao',nome:'Divisão proporcional',grupos:['conjuntos'],
 verifica:'Via 1 usa a fração do total; via 2 procura o valor da unidade da razão que reproduz o total.',
 formulas:[['Divisão em partes proporcionais','parte = total · razão / soma das razões'],['Valor da unidade','total / soma das razões']],
 cuidados:['Dividir o total em partes iguais ignora a razão dada.'],
 gerar:function(R){
  var k=R.pick([2,3,3]),rs=R.sample([1,2,3,4,5,6],k).sort(function(a,b){return a-b}),S=rs.reduce(function(a,b){return a+b},0),u=R.pick([100,150,200,250,300,400,500,600]),T=u*S;
  var pedido=R.pick(['maior','menor']),idx=pedido==='maior'?k-1:0,r=rs[idx];
  var via=null;for(var w=1;w<=T;w++)if(w*S===T){via=w*r;break}
  var qq=rs.join(' : ');
  return {key:'rp|'+T+'|'+qq+'|'+pedido,ctx:'Uma verba de R$ '+inteiro(T)+',00 será dividida entre '+k+' setores em partes diretamente proporcionais a '+rs.join(', ')+', nessa ordem.',pergunta:'A '+(pedido==='maior'?'maior':'menor')+' parte, em reais, é',frag:function(t){return 'a '+(pedido==='maior'?'maior':'menor')+' parte é '+t},
   certa:MO.K(fr(u*r)),via2:brl(fr(via)),dist:[MO.C(fr(T,k),'Dividiu a verba em partes iguais, ignorando a razão.'),MO.C(fr(u*(pedido==='maior'?rs[0]:rs[k-1])),'Calculou a parte do outro extremo.'),MO.C(fr(T-u*r),'Calculou a soma das demais partes.'),MO.C(fr(T*r,S+1),'Dividiu por '+(S+1)+' em vez de '+S+'.'),MO.C(fr(T*r,k*r),'Dividiu pelo número de setores multiplicado pela razão.'),MO.C(fr(u),'Respondeu o valor da unidade da razão.')],ordem:'num',
   passos:['Soma das razões: '+rs.join(' + ')+' = '+S+'.','Valor da unidade: '+inteiro(T)+' / '+S+' = '+inteiro(u)+'.','Parte pedida: '+r+' · '+inteiro(u)+' = '+brl(fr(u*r))+'.'],confere:'A parte pedida é '+r+' · '+inteiro(u)+' = '+brl(fr(u*r))};
 }});

def({id:'regra-tres',nome:'Regra de três (direta, inversa e composta)',grupos:['conjuntos'],
 verifica:'Via 1 monta a proporção; via 2 calcula a taxa unitária (por hora, por pessoa) ou procura o inteiro que satisfaz a proporção.',
 formulas:[['Grandezas diretamente proporcionais','razões iguais: a/b = c/d'],['Grandezas inversamente proporcionais','produto constante: a·b = c·d'],['Regra de três composta','compare cada grandeza com a que tem a incógnita']],
 cuidados:['Mais pessoas para a mesma tarefa levam a menos dias: relação inversa.'],
 gerar:function(R){
  var t=R.pick(['dir','inv','comp']);
  if(t==='dir'){
   var H=R.int(2,8),r=R.int(20,300),X=r*H,H2=R.int(3,20);req(H2!==H);
   var ans=r*H2,via=null;for(var y=1;y<=ans+5;y++)if(y*H===X*H2){via=y;break}
   var g=function(f,e){var s=numTxt(f,2);return s&&f.n>0n?{t:s,n:num(f),erro:e}:null};
   return {key:'r3d|'+[X,H,H2].join(),ctx:'Um sistema processa '+inteiro(X)+' notas fiscais em '+H+' horas. Mantido o mesmo ritmo,',pergunta:'o número de notas processadas em '+H2+' horas é',frag:function(v){return 'o número de notas processadas em '+H2+' horas é '+v},pref:'',
    certa:{t:inteiro(ans),n:ans},via2:inteiro(via),dist:[g(fr(X*H,H2),'Tratou como grandezas inversamente proporcionais.'),g(fr(X+(H2-H)),'Somou a diferença de horas ao total de notas.'),g(fr(X*H2),'Multiplicou as notas pelo número de horas, sem dividir.'),g(fr(r*(H2-H)),'Calculou só o acréscimo de horas.'),g(fr(X,H2),'Dividiu as notas pelas novas horas.')],ordem:'num',
    passos:['Taxa: '+inteiro(X)+' / '+H+' = '+inteiro(r)+' notas por hora.','Em '+H2+' horas: '+inteiro(r)+' · '+H2+' = '+inteiro(ans)+'.'],confere:inteiro(r)+' notas por hora em '+H2+' horas dá '+inteiro(ans)};
  }
  if(t==='inv'){
   var n1=R.pick([4,5,6,8,10,12]),d1=R.pick([6,8,9,10,12,15,18,20]),n2=R.pick([2,3,4,5,6,8,9,10,12,15,16,20,24]);req(n2!==n1);
   var tot=n1*d1;req(tot%n2===0);var ans2=tot/n2,via2=null;for(var d=1;d<=tot;d++)if(n2*d===tot){via2=d;break}
   var g2=function(f,e){var s=numTxt(f,2);return s&&f.n>0n?{t:s,n:num(f),erro:e}:null};
   return {key:'r3i|'+[n1,d1,n2].join(),ctx:n1+' auditores concluem a análise de um lote de processos em '+d1+' dias de trabalho, todos no mesmo ritmo.',pergunta:'O número de dias que '+n2+' auditores, no mesmo ritmo, levariam para concluir a mesma análise é',frag:function(v){return 'o número de dias que '+n2+' auditores levariam seria '+v},
    certa:{t:inteiro(ans2),n:ans2},via2:inteiro(via2),dist:[g2(fr(n2*d1,n1),'Tratou como grandezas diretamente proporcionais.'),g2(fr(d1+(n2-n1)),'Somou a diferença de auditores ao número de dias.'),g2(fr(d1*n2),'Multiplicou os dias pelo novo número de auditores.'),g2(fr(d1*n1),'Calculou o total de dias de trabalho de todos os auditores somados.'),g2(fr(d1,n2),'Dividiu os dias pelo novo número de auditores.')],ordem:'num',
    passos:['Mais auditores, menos dias: grandezas inversamente proporcionais.','Trabalho total: '+n1+' · '+d1+' = '+tot+' dias de auditor.','Dias com '+n2+' auditores: '+tot+' / '+n2+' = '+ans2+'.'],confere:n1+' · '+d1+' = '+n2+' · '+ans2};
  }
  var a1=R.pick([2,3,4,5]),h1=R.pick([4,6,8]),dd1=R.pick([5,6,10]),a2=R.pick([4,5,6,8,10]),h2=R.pick([4,6,8]),dd2=R.pick([3,4,6,10,15]);
  var base=a1*h1*dd1,P=R.pick([60,80,120,160,200,240]);
  var exat=fr(P*a2*h2*dd2,base);req(exat.d===1n);
  var prod=dv(fr(P),fr(base)),via3=mul(prod,fr(a2*h2*dd2));
  return {key:'r3c|'+[a1,h1,dd1,a2,h2,dd2,P].join(),ctx:a1+' auditores, trabalhando '+h1+' horas por dia durante '+dd1+' dias, analisam '+P+' processos, todos no mesmo ritmo.',pergunta:'O número de processos que '+a2+' auditores analisariam trabalhando '+h2+' horas por dia durante '+dd2+' dias é',frag:function(v){return 'o número de processos analisados por '+a2+' auditores em '+h2+' horas por dia durante '+dd2+' dias é '+v},
   certa:{t:inteiro(exat.n),n:num(exat)},via2:inteiro(via3.n),dist:[IT.C(dv(fr(P*(a2+h2+dd2)),fr(a1+h1+dd1)),'Somou as grandezas em vez de multiplicá-las.'),IT.C(dv(fr(P*a2*h2),fr(a1*h1)),'Ignorou o número de dias.'),IT.C(dv(fr(P*a2*dd2),fr(a1*dd1)),'Ignorou as horas por dia.'),IT.C(dv(fr(P*a1*h1*dd1),fr(a2*h2*dd2)),'Inverteu a razão: tratou todas as grandezas como inversas.'),IT.C(dv(fr(P*a2*h2*dd1),fr(a1*h1*dd2)),'Tratou os dias como grandeza inversa.'),IT.C(fr(P+(a2-a1)+(h2-h1)+(dd2-dd1)),'Somou as diferenças das grandezas ao total.')].filter(Boolean),ordem:'num',
   passos:['Produtividade: '+P+' / ('+a1+' · '+h1+' · '+dd1+') = '+numTxt(prod,4)+' processo por auditor-hora.','Novo trabalho: '+a2+' · '+h2+' · '+dd2+' = '+(a2*h2*dd2)+' auditores-hora.','Processos: '+numTxt(prod,4)+' · '+(a2*h2*dd2)+' = '+inteiro(exat.n)+'.'],confere:'A produtividade por auditor-hora é constante: '+inteiro(exat.n)+' processos'};
 }});

def({id:'juros-simples',nome:'Juros simples',grupos:['conjuntos'],
 verifica:'Via 1 usa M = C(1 + i·n); via 2 soma os juros período a período.',
 formulas:[['Juros simples','J = C · i · n'],['Montante','M = C + J = C · (1 + i · n)']],
 cuidados:['Taxa de 3% é 0,03, e não 3.','Montante inclui o capital; juros não.'],
 gerar:function(R){
  var C=R.pick([1000,1500,2000,2500,3000,4000,5000,8000,10000,12000]),p=R.pick([1,2,3,4,5,6,8,10]),n=R.int(3,18),i=fr(p,100);
  var J=mul(mul(fr(C),i),fr(n)),M=add(fr(C),J);
  var m2=fr(C);for(var k=0;k<n;k++)m2=add(m2,mul(fr(C),i));
  return {key:'js|'+[C,p,n].join(),ctx:'Um capital de R$ '+inteiro(C)+',00 é aplicado a juros simples, à taxa de '+p+'% ao mês, durante '+n+' meses.',pergunta:'O montante ao final da aplicação, em reais, é',frag:function(t){return 'o montante ao final da aplicação é '+t},
   certa:MO.K(M),via2:brl(m2),dist:[MO.C(J,'Calculou apenas os juros, sem somar o capital.'),MO.C(mul(fr(C),pw(add(fr(1),i),n)),'Usou juros compostos em vez de juros simples.'),MO.C(fr(C*(1+p*n)),'Não converteu '+p+'% em '+numTxt(i,2)+' e usou '+p+' como fator.'),MO.C(mul(fr(C),add(fr(1),mul(i,fr(n-1)))),'Contou um mês a menos.'),MO.C(mul(fr(C),add(fr(1),mul(i,fr(n+1)))),'Contou um mês a mais.')],ordem:'num',
   passos:['Juros: J = '+inteiro(C)+' · '+numTxt(i,2)+' · '+n+' = '+brl(J)+'.','Montante: M = '+inteiro(C)+' + '+brl(J)+' = '+brl(M)+'.'],confere:'M = '+inteiro(C)+' · (1 + '+numTxt(i,2)+' · '+n+') = '+brl(M)};
 }});

def({id:'juros-compostos',nome:'Juros compostos',grupos:['conjuntos'],
 verifica:'Via 1 usa M = C(1 + i)^n; via 2 capitaliza período a período.',
 formulas:[['Juros compostos','M = C · (1 + i)^n'],['Juros','J = M - C']],
 cuidados:['No regime composto os juros de cada período incidem sobre o montante do período anterior.'],
 gerar:function(R){
  var C=R.pick([1000,2000,2500,4000,5000,8000,10000,20000]),p=R.pick([5,10,20,25]),n=R.pick([2,2,3]),i=fr(p,100);
  var M=mul(fr(C),pw(add(fr(1),i),n));req(brl(M));
  var m2=fr(C);for(var k=0;k<n;k++)m2=add(m2,mul(m2,i));
  var ask=R.pick(['M','M','J']),J=sub(M,fr(C));
  var cert=ask==='M'?M:J,via=ask==='M'?m2:sub(m2,fr(C));
  var simp=mul(fr(C),add(fr(1),mul(i,fr(n))));
  var dist=ask==='M'?[MO.C(simp,'Usou juros simples em vez de compostos.'),MO.C(J,'Calculou apenas os juros, sem somar o capital.'),MO.C(mul(fr(C),pw(add(fr(1),i),n-1)),'Capitalizou um período a menos.'),MO.C(mul(fr(C),pw(add(fr(1),i),n+1)),'Capitalizou um período a mais.'),MO.C(fr(C*(1+p*n)),'Não converteu '+p+'% em '+numTxt(i,2)+'.')]
   :[MO.C(sub(simp,fr(C)),'Calculou os juros simples em vez dos compostos.'),MO.C(M,'Respondeu o montante em vez dos juros.'),MO.C(sub(mul(fr(C),pw(add(fr(1),i),n-1)),fr(C)),'Capitalizou um período a menos.'),MO.C(mul(fr(C),mul(i,fr(n+1))),'Usou juros simples por um período a mais.'),MO.C(mul(fr(C),pw(i,n)),'Elevou apenas a taxa ao número de períodos.')];
  return {key:'jc|'+[C,p,n,ask].join(),ctx:'Um capital de R$ '+inteiro(C)+',00 é aplicado a juros compostos, à taxa de '+p+'% ao mês, durante '+n+' meses.',pergunta:ask==='M'?'O montante ao final da aplicação, em reais, é':'Os juros obtidos ao final da aplicação, em reais, são',frag:function(t){return (ask==='M'?'o montante ao final da aplicação é ':'os juros obtidos ao final da aplicação são ')+t},
   certa:MO.K(cert),via2:brl(via),dist:dist,ordem:'num',
   passos:['Fator mensal: 1 + '+numTxt(i,2)+' = '+numTxt(add(fr(1),i),2)+'.','Montante: '+inteiro(C)+' · '+numTxt(add(fr(1),i),2)+'^'+n+' = '+brl(M)+'.'].concat(ask==='J'?['Juros: '+brl(M)+' - '+brl(fr(C))+' = '+brl(J)+'.']:[]),confere:(ask==='M'?'M':'J')+' = '+brl(cert)};
 }});

def({id:'media-ponderada',nome:'Média ponderada',grupos:['conjuntos'],
 verifica:'Via 1 divide a soma dos produtos nota·peso pela soma dos pesos; via 2 repete cada nota tantas vezes quanto o peso e faz a média simples.',
 formulas:[['Média ponderada','soma de (valor · peso) / soma dos pesos']],
 cuidados:['Dividir pela quantidade de notas, e não pela soma dos pesos, dá um valor errado.'],
 gerar:function(R){
  var AV=[['prova objetiva','na'],['prova discursiva','na'],['avaliação de títulos','na'],['entrevista','na'],['prova prática','na'],['redação','na'],['teste de aptidão','no'],['curso de formação','no']];
  var k=R.pick([3,3,4]),av=R.sample(AV,k),notas=[],pesos=[],Pw=R.pick([5,10,20]);
  for(var i=0;i<k;i++){notas.push(R.int(4,10));pesos.push(1)}
  for(var r=Pw-k;r>0;r--)pesos[R.int(0,k-1)]++;
  var S=0;for(var j=0;j<k;j++)S+=notas[j]*pesos[j];
  var media=fr(S,Pw),lista=[];notas.forEach(function(x,j){for(var q=0;q<pesos[j];q++)lista.push(x)});
  var via=dv(fr(lista.reduce(function(a,b){return a+b},0)),fr(lista.length));
  var simples=fr(notas.reduce(function(a,b){return a+b},0),k),inv=0;notas.forEach(function(x,j){inv+=x*pesos[k-1-j]});
  req(numTxt(media,2));
  return {key:'mp|'+notas.join()+'|'+pesos.join()+'|'+av.map(function(a){return a[0]}).join(),ctx:'Em um processo seletivo, um candidato obteve '+ordinalPt(av.map(function(a,j){return notas[j]+' '+a[1]+' '+a[0]+' (peso '+pesos[j]+')'}))+'.',pergunta:'A média ponderada do candidato é',frag:function(t){return 'a média ponderada do candidato é '+t},
   certa:NU.K(media),via2:numTxt(via,4),dist:[NU.C(simples,'Calculou a média aritmética simples, ignorando os pesos.'),NU.C(fr(S),'Somou os produtos nota · peso sem dividir pela soma dos pesos.'),NU.C(fr(S,k),'Dividiu a soma dos produtos pelo número de notas, e não pela soma dos pesos.'),NU.C(fr(inv,Pw),'Trocou a ordem dos pesos entre as notas.'),NU.C(fr(Pw,k),'Calculou a média dos pesos.')],ordem:'num',
   passos:['Soma dos produtos: '+notas.map(function(x,j){return x+'·'+pesos[j]}).join(' + ')+' = '+S+'.','Soma dos pesos: '+pesos.join(' + ')+' = '+Pw+'.','Média: '+S+' / '+Pw+' = '+numTxt(media,4)+'.'],confere:S+' / '+Pw+' = '+numTxt(media,4)};
 }});

/* =====================================================================================================
   CONTAGEM E PROBABILIDADE. A via 2 é sempre a enumeração (força bruta) de todos os casos. */
function fatN(n){var r=1;for(var i=2;i<=n;i++)r*=i;return r}
function Pn(n,k){if(k<0||k>n)return 0;var r=1;for(var i=0;i<k;i++)r*=(n-i);return r}
function Cn(n,k){if(k<0||k>n)return 0;return Pn(n,k)/fatN(k)}
var FR=mkF(fracTxt);
function intC(x,e){return x>0&&isFinite(x)?{t:inteiro(x),n:x,erro:e}:null}

def({id:'cont-senha',nome:'Princípio multiplicativo (senhas)',grupos:['contagem'],
 verifica:'Via 1 multiplica as possibilidades de cada posição; via 2 enumera todas as sequências e conta as válidas.',
 formulas:[['Princípio multiplicativo','multiplicam-se as escolhas de cada posição'],['Sem repetição','arranjo: A(n, k) = n · (n-1) · ... · (n-k+1)'],['Com repetição','n^k']],
 cuidados:['Comece pela posição com restrição: ela diminui as escolhas das demais.'],
 gerar:function(R){
  var m=R.int(5,8),k=R.int(3,4),rep=R.bool(.5),rs=R.pick([['primeiro','par',0],['primeiro','ímpar',1],['último','ímpar',1],['último','par',0]]);
  var par=rs[2]===0,r=par?Math.floor(m/2):Math.ceil(m/2);
  var v1=rep?r*Math.pow(m,k-1):r*Pn(m-1,k-1);
  var v2=0,seq=[];
  (function go(pos){
   if(pos===k){var f=rs[0]==='primeiro'?seq[0]:seq[k-1];if((f%2===0)===par)v2++;return}
   for(var d=1;d<=m;d++){if(!rep&&seq.indexOf(d)>=0)continue;seq.push(d);go(pos+1);seq.pop()}
  })(0);
  var tudo=rep?Math.pow(m,k):Pn(m,k);
  var dist=[intC(tudo,'Ignorou a restrição sobre o '+rs[0]+' algarismo.'),rep?intC(r*Pn(m-1,k-1),'Proibiu a repetição, que o enunciado permite.'):intC(r*Math.pow(m,k-1),'Esqueceu que os algarismos não podem se repetir.'),intC(Cn(m,k),'Tratou como combinação: em uma senha a ordem dos algarismos importa.'),intC(r*Math.pow(m-1,k-1),'Usou '+(m-1)+' escolhas em cada posição restante, sem considerar a repetição corretamente.'),intC(r+Pn(m-1,k-1),'Somou em vez de multiplicar as possibilidades.'),intC(Math.floor(tudo/2),'Supôs que metade das senhas atende à restrição.')];
  return {key:'cs|'+[m,k,rep,rs.join('')].join(),ctx:'Uma senha numérica de '+k+' algarismos é formada com os algarismos de 1 a '+m+', '+(rep?'podendo haver repetição de algarismos':'sem repetição de algarismos')+', e o '+rs[0]+' algarismo deve ser '+rs[1]+'.',pergunta:'O número de senhas distintas que podem ser formadas é',frag:function(t){return 'o número de senhas distintas que podem ser formadas é '+t},
   certa:{t:inteiro(v1),n:v1},via2:inteiro(v2),dist:dist,ordem:'num',
   passos:['Há '+r+' algarismos '+(par?'pares':'ímpares')+' entre 1 e '+m+' para a posição restrita.','As demais '+(k-1)+' posições: '+(rep?m+' escolhas cada, ou seja, '+m+'^'+(k-1)+'.':Array.from({length:k-1},function(_,i){return m-1-i}).join(' · ')+'.'),'Total: '+inteiro(v1)+'.'],confere:'A enumeração de todas as sequências confirma '+inteiro(v1)+' senhas'};
 }});

var PALAVRAS=['SEFAZ','ICMS','ARARA','BANANA','IMPOSTO','TRIBUTO','FISCAL','AUDITOR','LEILAO','REDES','DEBITO','CREDITO','SALDO','LUCRO','CAIXA','ATIVO','PASSIVO','COTA','DADOS','SENHA','BACKUP','SERVIDOR','PROJETO','PRAZO','TESTE','CLASSE','OBJETO','ROTEADOR','CONTROLE','NOTA'];
function multiperm(s){var c={};s.split('').forEach(function(x){c[x]=(c[x]||0)+1});var r=fatN(s.length);Object.keys(c).forEach(function(k){r/=fatN(c[k])});return r}
def({id:'cont-anagrama',nome:'Permutações e anagramas',grupos:['contagem'],
 verifica:'Via 1 usa permutações com repetição (n!/produto dos fatoriais); via 2 gera todas as n! ordenações e conta as sequências distintas que atendem à condição.',
 formulas:[['Permutação simples','n!'],['Permutação com repetição','n! / (a! · b! · ...)'],['Letras que devem ficar juntas','trate-as como um bloco e permute o bloco por dentro']],
 cuidados:['Letras repetidas reduzem o número de anagramas: divida pelo fatorial de cada repetição.'],
 gerar:function(R){
  var w=R.pick(PALAVRAS),n=w.length,tipo=R.pick(['total','vogal','juntas']),cont={};w.split('').forEach(function(x){cont[x]=(cont[x]||0)+1});
  var VOG='AEIOU',v1,pergunta,dist,X=null,Y=null;
  if(tipo==='total'){v1=multiperm(w);pergunta='O número de anagramas distintos da palavra '+w+' é';dist=[intC(fatN(n),'Ignorou as letras repetidas e usou '+n+'!.'),intC(fatN(n)/2,'Dividiu '+n+'! por 2 sem considerar as repetições reais.'),intC(Math.pow(n,2),'Usou '+n+'^2.'),intC(Cn(n,2),'Calculou combinações de duas letras.'),intC(n*(n-1),'Calculou só o arranjo de duas letras.')]}
  else if(tipo==='vogal'){
   var vs=Object.keys(cont).filter(function(x){return VOG.indexOf(x)>=0});req(vs.length>0&&vs.length<Object.keys(cont).length);
   v1=0;vs.forEach(function(v){cont[v]--;var s=Object.keys(cont).map(function(k){return k.repeat(cont[k])}).join('');v1+=multiperm(s);cont[v]++});
   var nv=w.split('').filter(function(x){return VOG.indexOf(x)>=0}).length;
   pergunta='O número de anagramas distintos da palavra '+w+' que começam por vogal é';
   dist=[intC(nv*fatN(n-1),'Multiplicou o número de vogais (com repetição) por '+(n-1)+'!, sem considerar as letras repetidas.'),intC(multiperm(w),'Contou todos os anagramas, sem a condição.'),intC(vs.length*multiperm(w.slice(1)),'Usou o mesmo número de arranjos das demais letras para todas as vogais iniciais.'),intC(fatN(n)/2,'Supôs que metade dos anagramas começa por vogal.'),intC(nv*fatN(n-1)/ (Math.max(...Object.keys(cont).map(function(k){return cont[k]}))>1?2:1),'Dividiu apenas por uma repetição.')]}
  else{
   var unic=Object.keys(cont).filter(function(x){return cont[x]===1});req(unic.length>=2);
   var xy=R.sample(unic,2);X=xy[0];Y=xy[1];
   var resto=w.split('').filter(function(x){return x!==X&&x!==Y}).join('')+'#';
   v1=2*multiperm(resto);
   pergunta='O número de anagramas distintos da palavra '+w+' em que as letras '+X+' e '+Y+' aparecem juntas, em qualquer ordem, é';
   dist=[intC(multiperm(resto),'Esqueceu de permutar as letras '+X+' e '+Y+' dentro do bloco.'),intC(multiperm(w),'Contou todos os anagramas, sem a condição.'),intC(2*fatN(n-1),'Tratou o bloco corretamente, mas ignorou as letras repetidas.'),intC(fatN(n-1),'Ignorou a ordem interna do bloco e as letras repetidas.'),intC(fatN(n-2)*2,'Reduziu o número de elementos em dois, em vez de formar um bloco.')]}
  var v2=0,seen={};
  (function perm(a,i){
   if(i===a.length){var s=a.join(''),ok;if(seen[s])return;seen[s]=1;
    if(tipo==='total')ok=true;else if(tipo==='vogal')ok=VOG.indexOf(s[0])>=0;else ok=s.indexOf(X+Y)>=0||s.indexOf(Y+X)>=0;
    if(ok)v2++;return}
   for(var j=i;j<a.length;j++){var t=a[i];a[i]=a[j];a[j]=t;perm(a,i+1);t=a[i];a[i]=a[j];a[j]=t}
  })(w.split(''),0);
  return {key:'ca|'+w+'|'+tipo+(X||''),ctx:'Considere os anagramas da palavra '+w+', isto é, as ordenações possíveis de suas letras, tenham ou não significado.',pergunta:pergunta,frag:function(t){return pergunta.replace(/ é$/,'')+' é '+t},
   certa:{t:inteiro(v1),n:v1},via2:inteiro(v2),dist:dist,ordem:'num',
   passos:['A palavra tem '+n+' letras'+(Object.keys(cont).some(function(k){return cont[k]>1})?', com repetições: '+Object.keys(cont).filter(function(k){return cont[k]>1}).map(function(k){return k+' aparece '+cont[k]+' vezes'}).join(', '):', todas diferentes')+'.','Resultado: '+inteiro(v1)+' anagramas distintos que atendem à condição.'],confere:'A enumeração de todas as ordenações confirma '+inteiro(v1)};
 }});

def({id:'cont-comissao',nome:'Combinações (comissões)',grupos:['contagem'],
 verifica:'Via 1 usa combinações e complementos; via 2 enumera todos os subconjuntos do grupo e conta os que atendem à condição.',
 formulas:[['Combinação','C(n, k) = n! / (k! · (n-k)!)'],['Pelo menos um','total menos os casos sem nenhum']],
 cuidados:['Em uma comissão a ordem não importa: use combinação, não arranjo.'],
 gerar:function(R){
  var m=R.int(3,6),h=R.int(3,6),n=m+h,k=R.int(3,4),tipo=R.pick(['total','pelo-menos','exato']);
  req(h>=k&&m>=2);
  var v1,pergunta,pred,dist;
  if(tipo==='total'){v1=Cn(n,k);pred=function(){return true};pergunta='O número de comissões diferentes que podem ser formadas é';dist=[intC(Pn(n,k),'Usou arranjo: contou a ordem dos membros, que não importa.'),intC(Math.pow(n,k),'Usou '+n+'^'+k+', que permitiria repetir pessoas.'),intC(Cn(n,k)*2,'Dobrou o resultado sem motivo.'),intC(Cn(n,k-1),'Escolheu '+(k-1)+' pessoas em vez de '+k+'.'),intC(Cn(n+1,k),'Contou uma pessoa a mais no grupo.')]}
  else if(tipo==='pelo-menos'){v1=Cn(n,k)-Cn(h,k);pred=function(mask){var w=0;for(var i=0;i<m;i++)if((mask>>i)&1)w++;return w>=1};pergunta='O número de comissões que têm pelo menos uma mulher é';dist=[intC(Cn(n,k),'Contou todas as comissões, inclusive as só de homens.'),intC(Cn(h,k),'Contou as comissões formadas só por homens.'),intC(m*Cn(n-1,k-1),'Escolheu uma mulher e completou com qualquer pessoa, contando comissões repetidas.'),intC(Cn(n,k)-Cn(m,k),'Subtraiu as comissões só de mulheres em vez das só de homens.'),intC(Pn(n,k)-Pn(h,k),'Usou arranjos, que contam a ordem.')]}
  else{v1=Cn(m,2)*Cn(h,k-2);pred=function(mask){var w=0;for(var i=0;i<m;i++)if((mask>>i)&1)w++;return w===2};pergunta='O número de comissões com exatamente duas mulheres é';dist=[intC(Cn(m,2)+Cn(h,k-2),'Somou em vez de multiplicar as escolhas.'),intC(Pn(m,2)*Cn(h,k-2),'Usou arranjo para as mulheres, contando a ordem.'),intC(Cn(m,2)*Pn(h,k-2),'Usou arranjo para os homens, contando a ordem.'),intC(Cn(n,k),'Contou todas as comissões.'),intC(Cn(m,2)*Cn(h,k-1),'Escolheu homens em excesso.')]}
  var v2=0;for(var mask=0;mask<(1<<n);mask++){var bits=0;for(var b=0;b<n;b++)if((mask>>b)&1)bits++;if(bits===k&&pred(mask))v2++}
  return {key:'cc|'+[m,h,k,tipo].join(),ctx:'Um grupo é formado por '+m+' mulheres e '+h+' homens. Deseja-se formar uma comissão de '+k+' pessoas.',pergunta:pergunta,frag:function(t){return pergunta.replace(/ é$/,'')+' é '+t},
   certa:{t:inteiro(v1),n:v1},via2:inteiro(v2),dist:dist,ordem:'num',
   passos:['Em uma comissão a ordem não importa: usa-se combinação.','Resultado: '+inteiro(v1)+'.'],confere:'A enumeração de todos os subconjuntos do grupo confirma '+inteiro(v1)};
 }});

def({id:'cont-arranjo',nome:'Arranjos (classificação com ordem)',grupos:['contagem'],
 verifica:'Via 1 usa A(n, k) = n·(n-1)·...·(n-k+1); via 2 enumera todas as sequências ordenadas de candidatos distintos.',
 formulas:[['Arranjo','A(n, k) = n! / (n-k)!'],['Combinação','C(n, k) = A(n, k) / k!']],
 cuidados:['Quando as posições são diferentes (1º, 2º, 3º), a ordem importa.'],
 gerar:function(R){
  var n=R.int(6,14),k=R.pick([2,3,3,4]),v1=Pn(n,k),v2=0;
  (function rec(prof,usados){if(prof===k){v2++;return}for(var c=0;c<n;c++){if(usados.indexOf(c)<0)rec(prof+1,usados.concat([c]))}})(0,[]);
  var T={2:[['Em um sorteio interno, '+n+' servidores concorrem a dois cargos distintos: coordenador e vice-coordenador.','preencher esses dois cargos'],['Para uma auditoria, '+n+' auditores são candidatos a dois papéis diferentes: líder e relator.','preencher esses dois papéis']],
   3:[['Em um concurso interno, '+n+' servidores disputam os três primeiros lugares, que recebem prêmios diferentes (1º, 2º e 3º lugares).','distribuir esses três lugares'],['Uma comissão com os cargos de presidente, secretário e tesoureiro será formada entre '+n+' servidores, sem acúmulo de cargos.','preencher esses três cargos']],
   4:[['Em um torneio com '+n+' equipes, os quatro primeiros colocados (1º ao 4º lugar) recebem troféus diferentes.','distribuir esses quatro lugares'],['Uma diretoria com quatro cargos distintos será escolhida entre '+n+' candidatos, sem acúmulo de cargos.','preencher esses quatro cargos']]}[k];
  var t=R.pick(T),pas=[];for(var i=0;i<k;i++)pas.push((i+1)+'ª posição: '+(n-i)+' escolhas');
  return {key:'ar|'+n+'|'+k+'|'+t[1],ctx:t[0],pergunta:'O número de maneiras diferentes de '+t[1]+' é',frag:function(x){return 'o número de maneiras de '+t[1]+' é '+x},
   certa:{t:inteiro(v1),n:v1},via2:inteiro(v2),dist:[intC(Cn(n,k),'Usou combinação: as posições são diferentes, então a ordem importa.'),intC(Math.pow(n,k),'Permitiu que a mesma pessoa ocupasse mais de uma posição.'),intC(n*k,'Multiplicou '+n+' por '+k+'.'),intC(fatN(n),'Permutou todas as '+n+' pessoas.'),intC(Pn(n,k)/2,'Dividiu o arranjo por 2 sem motivo.'),intC(Pn(n,k-1),'Usou uma posição a menos no arranjo.')],ordem:'num',
   passos:[pas.join('; ')+'.','Total: '+Array.from({length:k},function(_,i){return n-i}).join(' · ')+' = '+inteiro(v1)+'.'],confere:'A enumeração das sequências ordenadas confirma '+inteiro(v1)};
 }});

def({id:'prob-urna',nome:'Probabilidade com bolas de uma urna',grupos:['contagem'],
 verifica:'Via 1 usa combinações; via 2 enumera todos os pares ordenados de bolas e conta os casos favoráveis em fração exata.',
 formulas:[['Probabilidade','casos favoráveis / casos possíveis'],['Sem reposição','as quantidades diminuem a cada retirada'],['Pelo menos uma','1 menos a probabilidade de nenhuma']],
 cuidados:['Sem reposição, o total de bolas diminui na segunda retirada.'],
 gerar:function(R){
  var r=R.int(2,7),w=R.int(2,7),n=r+w,ev=R.pick(['verm','mesma','dif','pelomenos']);
  req(n>=5&&n<=12);
  var cr=Cn(r,2),cw=Cn(w,2),tot=Cn(n,2),q={verm:fr(cr,tot),mesma:fr(cr+cw,tot),dif:fr(r*w,tot),pelomenos:sub(fr(1),fr(cw,tot))};
  var bolas=[];for(var i=0;i<n;i++)bolas.push(i<r?'V':'B');
  var fav=0,pos=0;
  for(var a=0;a<n;a++)for(var b=0;b<n;b++){if(a===b)continue;pos++;var x=bolas[a],y=bolas[b],ok=ev==='verm'?(x==='V'&&y==='V'):(ev==='mesma'?x===y:(ev==='dif'?x!==y:(x==='V'||y==='V')));if(ok)fav++}
  var via=fr(fav,pos);
  var nome={verm:'as duas bolas sejam vermelhas',mesma:'as duas bolas tenham a mesma cor',dif:'as duas bolas tenham cores diferentes',pelomenos:'pelo menos uma das bolas seja vermelha'};
  var comRep={verm:fr(r*r,n*n),mesma:fr(r*r+w*w,n*n),dif:fr(2*r*w,n*n),pelomenos:sub(fr(1),fr(w*w,n*n))};
  var outros=['verm','mesma','dif','pelomenos'].filter(function(k){return k!==ev}).map(function(k){return FR.C(q[k],'Calculou a probabilidade de '+nome[k].replace('sejam','serem').replace('tenham','terem')+', que é outro evento.')});
  var dist=[FR.C(comRep[ev],'Calculou como se a primeira bola fosse devolvida à urna (com reposição).'),FR.C(fr(r,n),'Considerou apenas a primeira retirada.')].concat(outros).concat([FR.C(fr(cr,n*n),'Dividiu as combinações pelo quadrado do total de bolas.')]);
  return {key:'pu|'+[r,w,ev].join(),ctx:'Uma urna contém '+r+' bolas vermelhas e '+w+' bolas brancas, idênticas ao tato. Duas bolas são retiradas ao acaso, uma após a outra, sem reposição.',pergunta:'A probabilidade de que '+nome[ev]+' é',frag:function(t){return 'a probabilidade de que '+nome[ev]+' é '+t},
   certa:FR.K(q[ev]),via2:fracTxt(via),dist:dist.filter(Boolean),ordem:'num',
   passos:['Total de pares possíveis: C('+n+', 2) = '+tot+'.','Casos favoráveis: '+fav/2+' pares.','Probabilidade: '+fracTxt(q[ev])+'.'],confere:'A enumeração de todos os pares ordenados de bolas dá '+fracTxt(via)};
 }});

def({id:'prob-condicional',nome:'Probabilidade condicional',grupos:['contagem'],
 verifica:'Via 1 usa P(A|B) = P(A∩B) / P(B) com os dados da tabela; via 2 lista cada pessoa e filtra o grupo condicionante.',
 formulas:[['Probabilidade condicional','P(A|B) = P(A ∩ B) / P(B)'],['Dado que B ocorreu','o espaço amostral passa a ser só B']],
 cuidados:['P(A|B) e P(B|A) são diferentes: o denominador é o grupo dado como condição.'],
 gerar:function(R){
  var a=R.int(6,30),b=R.int(4,25),c=R.int(5,30),d=R.int(8,40),N=a+b+c+d,dir=R.pick(['AB','BA']);
  var gente=[];for(var i=0;i<a;i++)gente.push({ti:1,pos:1});for(i=0;i<b;i++)gente.push({ti:1,pos:0});for(i=0;i<c;i++)gente.push({ti:0,pos:1});for(i=0;i<d;i++)gente.push({ti:0,pos:0});
  var v1=dir==='AB'?fr(a,a+b):fr(a,a+c),sub2=gente.filter(function(g){return dir==='AB'?g.ti===1:g.pos===1}),via=fr(sub2.filter(function(g){return dir==='AB'?g.pos===1:g.ti===1}).length,sub2.length);
  var pergunta=dir==='AB'?'Escolhido ao acaso um servidor da área de TI, a probabilidade de ele ter pós-graduação é':'Escolhido ao acaso um servidor com pós-graduação, a probabilidade de ele ser da área de TI é';
  var contra=dir==='AB'?fr(a,a+c):fr(a,a+b);
  return {key:'pc|'+[a,b,c,d,dir].join(),ctx:'Um órgão tem '+N+' servidores. Entre eles, '+(a+b)+' são da área de TI e, destes, '+a+' têm pós-graduação. Dos demais servidores, '+c+' têm pós-graduação.',pergunta:pergunta,frag:function(t){return pergunta.replace(/ é$/,'')+' é '+t},pref:'Nessas condições, ',
   certa:FR.K(v1),via2:fracTxt(via),dist:[FR.C(contra,'Inverteu a condição: usou o outro grupo como denominador.'),FR.C(fr(a,N),'Calculou P(A ∩ B), dividindo pelo total de servidores.'),FR.C(fr(a+c,N),'Calculou a probabilidade de ter pós-graduação, sem a condição.'),FR.C(fr(a+b,N),'Calculou a probabilidade de ser da área de TI, sem a condição.'),FR.C(fr(a,c),'Dividiu pelos que não são de TI.'),FR.C(fr(a,b),'Comparou os de TI com e sem pós-graduação.')].filter(Boolean),ordem:'num',
   passos:['O espaço amostral passa a ser só o grupo dado como condição.','Probabilidade: '+fracTxt(v1)+'.'],confere:'Listando cada servidor e filtrando o grupo da condição, a probabilidade é '+fracTxt(via)};
 }});

def({id:'prob-pelo-menos',nome:'Probabilidade de pelo menos um evento',grupos:['contagem'],
 verifica:'Via 1 usa 1 - (1 - p)^k; via 2 enumera os 2^k resultados com o seu peso e soma os que têm ao menos uma ocorrência.',
 formulas:[['Pelo menos um evento','1 - P(nenhum)'],['Eventos independentes','P(nenhum) = (1 - p)^k']],
 cuidados:['Somar as probabilidades (k · p) só vale para eventos mutuamente exclusivos.'],
 gerar:function(R){
  var p=R.pick([fr(1,5),fr(1,10),fr(1,4),fr(1,2),fr(3,10),fr(1,20),fr(3,20),fr(2,5),fr(1,8)]),k=R.pick([2,3,4,5]),q=sub(fr(1),p);
  var C=R.pick([['processo analisado','processos','conter um erro','contenha erro','um erro'],['nota fiscal conferida','notas fiscais','ter inconsistência','tenha inconsistência','uma inconsistência'],['chamado atendido','chamados','ser reaberto','seja reaberto','reabertura'],['declaração recebida','declarações','estar incompleta','esteja incompleta','incompletude']]);
  var v1=sub(fr(1),pw(q,k)),v2=fr(0);
  for(var m=0;m<(1<<k);m++){var pr=fr(1),oc=0;for(var i=0;i<k;i++){if((m>>i)&1){pr=mul(pr,p);oc++}else pr=mul(pr,q)}if(oc>=1)v2=add(v2,pr)}
  var P3=function(x,e){var t=pct(x,3);return t===null||cmp(x,fr(1))>0?null:{t:t,n:num(x),erro:e}};
  req(pct(v1,3));
  return {key:'pp|'+fracTxt(p)+'|'+k+'|'+C[0],ctx:'Em um órgão, cada '+C[0]+' tem, de forma independente dos demais, '+pct(p,2)+' de chance de '+C[2]+'. '+cap(['dois','três','quatro','cinco'][k-2])+' desses itens ('+C[1]+') são escolhidos ao acaso.',pergunta:'A probabilidade de que pelo menos um deles '+C[3].split(' ').slice(0,1)[0]+' '+C[3].split(' ').slice(1).join(' ')+' é',frag:function(t){return 'a probabilidade de que pelo menos um dos '+k+' escolhidos '+C[3]+' é '+t},
   certa:{t:pct(v1,3),n:num(v1)},via2:pct(v2,3),dist:[P3(mul(fr(k),p),'Somou as probabilidades ('+k+' · '+pct(p,2)+'), o que só vale para eventos que não ocorrem juntos.'),P3(pw(p,k),'Calculou a probabilidade de todos terem o evento.'),P3(pw(q,k),'Calculou a probabilidade de nenhum ter o evento.'),P3(sub(fr(1),pw(p,k)),'Calculou 1 menos a probabilidade de todos terem o evento.'),P3(p,'Considerou apenas um item.'),P3(sub(fr(1),pw(q,k-1)),'Usou um item a menos no complemento.')].filter(Boolean),ordem:'num',
   passos:['Probabilidade de um item não ter o evento: '+pct(q,2)+'.','Nenhum dos '+k+' ter o evento: '+pct(q,2)+'^'+k+' = '+pct(pw(q,k),3)+'.','Pelo menos um: 1 - '+pct(pw(q,k),3)+' = '+pct(v1,3)+'.'],confere:'A soma das probabilidades dos casos com pelo menos uma ocorrência dá '+pct(v2,3)};
 }});

def({id:'prob-dados',nome:'Probabilidade com dois dados',grupos:['contagem'],
 verifica:'Via 1 conta os casos favoráveis por fórmula de contagem; via 2 enumera os 36 resultados possíveis.',
 formulas:[['Dois dados','36 resultados igualmente prováveis'],['Soma s','número de pares = 6 - |s - 7|']],
 cuidados:['Os resultados (1, 2) e (2, 1) são diferentes: o espaço amostral tem 36 elementos, e não 21.'],
 gerar:function(R){
  var ev=R.pick(['soma','maior','menor','iguais','impar','par','somapar','seis','nenhumseis','primeiro','dif','minimo','maximo']),s=R.int(3,11),fav1,texto,pred;
  if(ev==='soma'){fav1=6-Math.abs(s-7);texto='a soma dos pontos seja igual a '+s;pred=function(a,b){return a+b===s}}
  else if(ev==='maior'){s=R.int(7,11);fav1=0;for(var t=s;t<=12;t++)fav1+=6-Math.abs(t-7);texto='a soma dos pontos seja maior ou igual a '+s;pred=function(a,b){return a+b>=s}}
  else if(ev==='menor'){s=R.int(3,6);fav1=(s-1)*s/2;texto='a soma dos pontos seja menor ou igual a '+s;pred=function(a,b){return a+b<=s}}
  else if(ev==='iguais'){fav1=6;texto='os dois dados mostrem o mesmo número';pred=function(a,b){return a===b}}
  else if(ev==='impar'){fav1=9;texto='o produto dos pontos seja ímpar';pred=function(a,b){return (a*b)%2===1}}
  else if(ev==='par'){fav1=27;texto='o produto dos pontos seja par';pred=function(a,b){return (a*b)%2===0}}
  else if(ev==='somapar'){fav1=18;texto='a soma dos pontos seja um número par';pred=function(a,b){return (a+b)%2===0}}
  else if(ev==='seis'){fav1=11;texto='pelo menos um dos dados mostre o número 6';pred=function(a,b){return a===6||b===6}}
  else if(ev==='nenhumseis'){fav1=25;texto='nenhum dos dados mostre o número 6';pred=function(a,b){return a!==6&&b!==6}}
  else if(ev==='primeiro'){fav1=15;texto='o número do primeiro dado seja maior que o do segundo';pred=function(a,b){return a>b}}
  else if(ev==='dif'){s=R.int(1,5);fav1=2*(6-s);texto='a diferença entre os números dos dois dados, em módulo, seja igual a '+s;pred=function(a,b){return Math.abs(a-b)===s}}
  else if(ev==='minimo'){s=R.int(1,6);fav1=13-2*s;texto='o menor dos dois números seja igual a '+s;pred=function(a,b){return Math.min(a,b)===s}}
  else{s=R.int(1,6);fav1=2*s-1;texto='o maior dos dois números seja igual a '+s;pred=function(a,b){return Math.max(a,b)===s}}
  var f2=0;for(var a=1;a<=6;a++)for(var b=1;b<=6;b++){if(pred(a,b))f2++}
  var v1=fr(fav1,36),via=fr(f2,36);
  var dist=[FR.C(fr(fav1,21),'Usou 21 resultados possíveis, contando (1, 2) e (2, 1) como o mesmo.'),FR.C(fr(fav1,12),'Dividiu pelo número de faces somadas (12).'),FR.C(fr(fav1+1,36),'Contou um caso favorável a mais.'),FR.C(fr(Math.max(fav1-1,1),36),'Deixou de contar um caso favorável.'),FR.C(fr(fav1,6),'Dividiu por 6, o número de faces de um dado.'),FR.C(fr(1,fav1||1),'Calculou o inverso do número de casos favoráveis.'),FR.C(fr(36-fav1,36),'Calculou a probabilidade do evento contrário.')].filter(Boolean);
  return {key:'pd|'+ev+'|'+s,ctx:'Dois dados comuns e honestos, de seis faces, são lançados simultaneamente.',pergunta:'A probabilidade de que '+texto+' é',frag:function(t){return 'a probabilidade de que '+texto+' é '+t},
   certa:FR.K(v1),via2:fracTxt(via),dist:dist,ordem:'num',
   passos:['Há 6 · 6 = 36 resultados igualmente prováveis.','Casos favoráveis: '+fav1+'.','Probabilidade: '+fav1+'/36 = '+fracTxt(v1)+'.'],confere:'Dos 36 resultados, '+f2+' são favoráveis: '+fracTxt(via)};
 }});

/* =====================================================================================================
   CONTABILIDADE GERAL */
def({id:'ctb-balanco',nome:'Balanço patrimonial e patrimônio líquido',grupos:['contabilidade'],
 verifica:'Via 1 calcula Ativo - Passivo; via 2 agrupa as contas (circulante e não circulante) e recompõe o patrimônio líquido. A depreciação acumulada é conta redutora do Ativo.',
 formulas:[['Equação patrimonial','Ativo = Passivo + Patrimônio Líquido'],['Depreciação acumulada','conta redutora: diminui o valor do Imobilizado'],['Patrimônio líquido','PL = Ativo - Passivo exigível']],
 cuidados:['A depreciação acumulada subtrai do Ativo, não soma.'],
 gerar:function(R){
  var ct={caixa:R.int(10,60)*1000,cli:R.int(20,90)*1000,est:R.int(20,80)*1000,imob:R.int(100,300)*1000,dep:R.int(10,60)*1000,forn:R.int(20,80)*1000,sal:R.int(5,25)*1000,emp:R.int(30,120)*1000};
  var A=ct.caixa+ct.cli+ct.est+ct.imob-ct.dep,Pp=ct.forn+ct.sal+ct.emp,PL=A-Pp;req(PL>20000);
  var circ=ct.caixa+ct.cli+ct.est,naoc=ct.imob-ct.dep,pc=ct.forn+ct.sal,pnc=ct.emp;
  var via2=(circ+naoc)-(pc+pnc);
  var dist=[MO.C(fr(A-Pp+2*ct.dep),'Somou a depreciação acumulada ao Imobilizado, em vez de subtraí-la.'),MO.C(fr(A+ct.dep-Pp),'Ignorou a depreciação acumulada (usou o Imobilizado pelo custo).'),MO.C(fr(A-Pp+ct.emp),'Esqueceu de incluir o empréstimo bancário no Passivo.'),MO.C(fr(A+Pp),'Somou o Passivo ao Ativo em vez de subtraí-lo.'),MO.C(fr(A),'Respondeu o total do Ativo.'),MO.C(fr(A-ct.forn),'Considerou só a conta Fornecedores como Passivo.')];
  var m=function(x){return brl(fr(x))};
  return {key:'bal|'+JSON.stringify(ct),ctx:'Uma empresa apresenta as seguintes contas em seu balanço, em reais: Caixa '+inteiro(ct.caixa)+'; Clientes '+inteiro(ct.cli)+'; Estoques '+inteiro(ct.est)+'; Imobilizado '+inteiro(ct.imob)+'; Depreciação acumulada '+inteiro(ct.dep)+' (conta redutora); Fornecedores '+inteiro(ct.forn)+'; Salários a pagar '+inteiro(ct.sal)+'; Empréstimos bancários a pagar '+inteiro(ct.emp)+'. As demais contas, inclusive as do patrimônio líquido, não foram informadas.',pergunta:'Considerando exclusivamente as informações recebidas, o patrimônio líquido da empresa, em reais, é',frag:function(t){return 'o patrimônio líquido da empresa é '+t},
   certa:MO.K(fr(PL)),via2:m(via2),dist:dist,ordem:'num',
   passos:['Ativo: '+inteiro(ct.caixa)+' + '+inteiro(ct.cli)+' + '+inteiro(ct.est)+' + ('+inteiro(ct.imob)+' - '+inteiro(ct.dep)+') = '+m(A)+'.','Passivo: '+inteiro(ct.forn)+' + '+inteiro(ct.sal)+' + '+inteiro(ct.emp)+' = '+m(Pp)+'.','PL = Ativo - Passivo = '+m(PL)+'.'],confere:'PL = '+m(A)+' - '+m(Pp)+' = '+m(PL)};
 }});

var NAT={'Caixa':'A','Estoques':'A','Clientes':'A','Imobilizado':'A','Depreciação acumulada':'AR','Fornecedores':'P','Empréstimos':'P','Financiamentos a pagar':'P','Capital social':'PL','Receita de serviços':'R','Despesa de salários':'D','Despesa de depreciação':'D'};
/* Efeitos de cada fato sobre (Ativo, Passivo, PL), escritos à mão: é a "regra" do fato. */
var EVT=[
 {id:'compra-prazo',txt:function(x){return 'compra mercadorias para revenda, a prazo, por R$ '+inteiro(x)},lan:[['Estoques','D'],['Fornecedores','C']],ef:[1,1,0]},
 {id:'compra-vista',txt:function(x){return 'compra mercadorias para revenda, à vista, por R$ '+inteiro(x)},lan:[['Estoques','D'],['Caixa','C']],ef:[0,0,0]},
 {id:'pag-forn',txt:function(x){return 'paga a fornecedores, em dinheiro, R$ '+inteiro(x)+' de compras feitas anteriormente a prazo'},lan:[['Fornecedores','D'],['Caixa','C']],ef:[-1,-1,0]},
 {id:'capital',txt:function(x){return 'recebe dos sócios R$ '+inteiro(x)+' em dinheiro, como integralização de capital'},lan:[['Caixa','D'],['Capital social','C']],ef:[1,0,1]},
 {id:'emprestimo',txt:function(x){return 'obtém um empréstimo bancário de R$ '+inteiro(x)+', creditado em sua conta'},lan:[['Caixa','D'],['Empréstimos','C']],ef:[1,1,0]},
 {id:'salarios',txt:function(x){return 'paga, em dinheiro, R$ '+inteiro(x)+' de salários referentes ao mês'},lan:[['Despesa de salários','D'],['Caixa','C']],ef:[-1,0,-1]},
 {id:'servico',txt:function(x){return 'presta serviços e recebe R$ '+inteiro(x)+' à vista'},lan:[['Caixa','D'],['Receita de serviços','C']],ef:[1,0,1]},
 {id:'deprec',txt:function(x){return 'reconhece R$ '+inteiro(x)+' de depreciação do período'},lan:[['Despesa de depreciação','D'],['Depreciação acumulada','C']],ef:[-1,0,-1]},
 {id:'recebe-cli',txt:function(x){return 'recebe de clientes, em dinheiro, R$ '+inteiro(x)+' de vendas feitas anteriormente a prazo'},lan:[['Caixa','D'],['Clientes','C']],ef:[0,0,0]},
 {id:'imob-fin',txt:function(x){return 'adquire máquinas por R$ '+inteiro(x)+', financiadas pelo fabricante'},lan:[['Imobilizado','D'],['Financiamentos a pagar','C']],ef:[1,1,0]}
];
/* Via independente: o efeito sai da natureza de cada conta (débito aumenta Ativo e Despesa; crédito aumenta Passivo, PL e Receita). */
function efeitoLan(lan,x){
 var A=0,P=0,L=0;
 lan.forEach(function(l){var nat=NAT[l[0]],s=l[1]==='D'?1:-1;if(nat==='A'||nat==='AR')A+=s*x;else if(nat==='P')P+=-s*x;else L+=-s*x});
 return [A,P,L];
}
function lanTxt(l){var d=l.filter(function(x){return x[1]==='D'})[0][0],c=l.filter(function(x){return x[1]==='C'})[0][0];return 'Débito: '+d+'; Crédito: '+c}

def({id:'ctb-fato',nome:'Efeito de um fato contábil no patrimônio',grupos:['contabilidade'],
 verifica:'Via 1 aplica o efeito conhecido do fato sobre Ativo, Passivo e PL; via 2 deduz o efeito a partir dos débitos e créditos pela natureza de cada conta. A equação patrimonial fecha nas duas.',
 formulas:[['Fato permutativo','troca elementos do patrimônio sem alterar o PL'],['Fato modificativo','altera o PL (receitas e despesas)'],['Débito e crédito','débito aumenta Ativo e Despesa; crédito aumenta Passivo, PL e Receita']],
 cuidados:['Compra de mercadorias a prazo aumenta Ativo e Passivo na mesma medida e não altera o PL.'],
 gerar:function(R){
  var e=R.pick(EVT),x=R.pick([5,8,10,12,15,20,25,30,40])*1000,Ai=R.int(20,60)*10000,Pi=R.int(8,Math.floor(Ai/10000)-4)*10000,PLi=Ai-Pi,ask=R.pick([0,1,2]);
  req(PLi>0);
  var base=[Ai,Pi,PLi][ask],v1=base+e.ef[ask]*x,ef2=efeitoLan(e.lan,x);
  req(ef2[0]-ef2[1]-ef2[2]===0&&e.ef[0]*x-e.ef[1]*x-e.ef[2]*x===0);
  var v2=base+ef2[ask],nome=['o total do Ativo','o total do Passivo exigível','o patrimônio líquido'][ask];
  req(v1>=0);
  var dist=[MO.C(fr(base),'Não considerou o efeito do fato.'),MO.C(fr(base+x),'Somou o valor do fato a '+nome+', sem verificar a natureza das contas.'),MO.C(fr(base-x),'Subtraiu o valor do fato de '+nome+', sem verificar a natureza das contas.'),MO.C(fr(base+2*x),'Somou duas vezes o valor do fato.'),MO.C(fr(base-2*x),'Subtraiu duas vezes o valor do fato.')].filter(function(d){return d&&true});
  return {key:'fa|'+[e.id,x,Ai,Pi,ask].join(),ctx:'Uma empresa tem Ativo de R$ '+inteiro(Ai)+', Passivo exigível de R$ '+inteiro(Pi)+' e patrimônio líquido de R$ '+inteiro(PLi)+'. Em seguida, a empresa '+e.txt(x)+'.',pergunta:'Depois desse fato, '+nome+', em reais, é',frag:function(t){return 'depois desse fato, '+nome+' é '+t},
   certa:MO.K(fr(v1)),via2:brl(fr(v2)),dist:dist,ordem:'num',
   passos:['Lançamento: '+lanTxt(e.lan)+'.','Efeito: Ativo '+(e.ef[0]?(e.ef[0]>0?'aumenta':'diminui')+' R$ '+inteiro(x):'não muda')+'; Passivo '+(e.ef[1]?(e.ef[1]>0?'aumenta':'diminui')+' R$ '+inteiro(x):'não muda')+'; PL '+(e.ef[2]?(e.ef[2]>0?'aumenta':'diminui')+' R$ '+inteiro(x):'não muda')+'.','Novo valor: '+brl(fr(v1))+'.'],confere:'A equação patrimonial continua fechando: '+brl(fr(v1))+' é o novo valor'};
 }});

def({id:'ctb-lancamento',nome:'Lançamento em partidas dobradas',grupos:['contabilidade'],
 verifica:'O lançamento correto reproduz o efeito conhecido do fato sobre Ativo, Passivo e PL, calculado pela natureza das contas; nenhuma outra alternativa produz esse efeito com as contas certas.',
 formulas:[['Partidas dobradas','todo débito tem um crédito de mesmo valor'],['Débito','aumenta Ativo e Despesa; diminui Passivo, PL e Receita'],['Crédito','aumenta Passivo, PL e Receita; diminui Ativo e Despesa']],
 cuidados:['Inverter débito e crédito produz o efeito contrário.'],
 gerar:function(R){
  var e=R.pick(EVT),x=R.pick([5,8,10,12,15,20,25,30,40])*1000,c=e.lan,exp=e.ef.map(function(s){return s*x});
  var ef=efeitoLan(c,x),via2=ef[0]===exp[0]&&ef[1]===exp[1]&&ef[2]===exp[2]?lanTxt(c):'ERRO';
  var contas=Object.keys(NAT),dist=[],vis={};vis[lanTxt(c)]=1;
  var inv=[[c[0][0],'C'],[c[1][0],'D']],ti=lanTxt(inv);vis[ti]=1;dist.push({t:ti,erro:'Inverte débito e crédito: o registro teria o efeito contrário ao do fato.',}) ;
  R.shuffle(contas).forEach(function(nc){
   [0,1].forEach(function(pos){
    var l=[[c[0][0],c[0][1]],[c[1][0],c[1][1]]];if(l[pos][0]===nc||l[1-pos][0]===nc)return;
    var antiga=l[pos][0];l[pos]=[nc,l[pos][1]];
    var t=lanTxt(l);if(vis[t])return;
    var ef3=efeitoLan(l,x);if(ef3[0]===exp[0]&&ef3[1]===exp[1]&&ef3[2]===exp[2])return;
    vis[t]=1;dist.push({t:t,erro:'Usa '+nc+' no lugar de '+antiga+', o que não corresponde ao fato descrito.'});
   });
  });
  return {key:'la|'+e.id+'|'+x,ctx:'No regime de competência, uma empresa '+e.txt(x)+'.',pergunta:'O lançamento contábil que registra esse fato é',frag:function(t){return 'o lançamento contábil que registra esse fato é “'+t+'”'},
   certa:{t:lanTxt(c)},via2:via2,dist:dist.slice(0,8),ordem:'fixa',truque:'inverteu',
   passos:['Identifique as contas afetadas: '+c[0][0]+' e '+c[1][0]+'.','Débito: '+c.filter(function(l){return l[1]==='D'})[0][0]+'. Crédito: '+c.filter(function(l){return l[1]==='C'})[0][0]+'. Valor: R$ '+inteiro(x)+'.','Conferência por código: esse lançamento tem o efeito esperado sobre Ativo, Passivo e PL.'],confere:'O lançamento '+lanTxt(c)+' reproduz o efeito do fato no patrimônio'};
 }});

def({id:'ctb-resultado',nome:'Demonstração do resultado do exercício',grupos:['contabilidade'],
 verifica:'Via 1 calcula degrau a degrau (receita líquida, lucro bruto, resultado); via 2 soma as contas com sinal em uma única passada.',
 formulas:[['Receita líquida','receita bruta - deduções (impostos sobre vendas)'],['Lucro bruto','receita líquida - custo das mercadorias vendidas'],['Resultado antes do IR','lucro bruto - despesas operacionais']],
 cuidados:['As deduções (impostos sobre vendas) saem da receita bruta antes do cálculo do lucro bruto.'],
 gerar:function(R){
  var RB=R.pick([200,300,400,500,600,800,1000])*1000,dp=R.pick([8,10,12,15,18]),cm=R.int(30,50),ds=R.int(5,15),D=RB*dp/100,CMV=RB*cm/100,DO=RB*ds/100;
  req(Number.isInteger(D)&&Number.isInteger(CMV)&&Number.isInteger(DO));
  var RL=RB-D,LB=RL-CMV,RES=LB-DO,ask=R.pick(['LB','RES']);req(RES>0);
  var via=ask==='LB'?(RB-D-CMV):(RB-D-CMV-DO),cert=ask==='LB'?LB:RES;
  var dist=ask==='LB'?[MO.C(fr(RB-CMV),'Esqueceu de deduzir os impostos sobre vendas da receita bruta.'),MO.C(fr(RL),'Respondeu a receita líquida, sem subtrair o custo das mercadorias vendidas.'),MO.C(fr(RB-D-CMV-DO),'Subtraiu também as despesas operacionais, que vêm depois do lucro bruto.'),MO.C(fr(RL+CMV),'Somou o custo em vez de subtraí-lo.'),MO.C(fr(RB-CMV-D*2),'Deduziu os impostos duas vezes.')]
   :[MO.C(fr(LB),'Respondeu o lucro bruto, sem subtrair as despesas operacionais.'),MO.C(fr(RB-CMV-DO),'Esqueceu de deduzir os impostos sobre vendas.'),MO.C(fr(LB+DO),'Somou as despesas em vez de subtraí-las.'),MO.C(fr(RB-D-DO),'Esqueceu de subtrair o custo das mercadorias vendidas.'),MO.C(fr(RL-CMV-DO-D),'Deduziu os impostos duas vezes.')];
  return {key:'dre|'+[RB,dp,cm,ds,ask].join(),ctx:'Uma empresa comercial apresentou, no exercício, em reais: receita bruta de vendas '+inteiro(RB)+'; impostos incidentes sobre as vendas '+inteiro(D)+'; custo das mercadorias vendidas '+inteiro(CMV)+'; despesas operacionais '+inteiro(DO)+'. Desconsidere o imposto de renda e outras contas.',pergunta:ask==='LB'?'O lucro bruto do exercício, em reais, é':'O resultado do exercício antes do imposto de renda, em reais, é',frag:function(t){return (ask==='LB'?'o lucro bruto do exercício é ':'o resultado antes do imposto de renda é ')+t},
   certa:MO.K(fr(cert)),via2:brl(fr(via)),dist:dist,ordem:'num',
   passos:['Receita líquida: '+inteiro(RB)+' - '+inteiro(D)+' = '+inteiro(RL)+'.','Lucro bruto: '+inteiro(RL)+' - '+inteiro(CMV)+' = '+inteiro(LB)+'.'].concat(ask==='RES'?['Resultado: '+inteiro(LB)+' - '+inteiro(DO)+' = '+inteiro(RES)+'.']:[]),confere:'O valor pedido é '+brl(fr(cert))};
 }});

def({id:'ctb-depreciacao',nome:'Depreciação pelo método linear',grupos:['contabilidade'],
 verifica:'Via 1 usa a quota (custo - valor residual) / vida útil; via 2 simula o valor contábil ano a ano até o residual.',
 formulas:[['Quota anual (linear)','(custo - valor residual) / vida útil'],['Valor contábil','custo - depreciação acumulada'],['Primeiro ano proporcional','quota · meses de uso / 12']],
 cuidados:['A depreciação linear desconta o valor residual: ele não é depreciado.'],
 gerar:function(R){
  var q=R.pick([4000,6000,8000,10000,12000,15000,20000]),n=R.pick([4,5,8,10]),V=R.pick([0,0,10000,20000,30000]),C=q*n+V,t=R.int(1,n-1),ask=R.pick(['quota','contabil','acum','prop']);
  var cert,pergunta,dist,via;
  var book=C,anos=0;while(anos<t){book-=Math.min(q,book-V);anos++}
  var lin=Math.round((C-V)/n);
  if(ask==='quota'){cert=q;via=(function(){for(var qq=1;qq<=C;qq++)if(C-qq*n===V)return qq;return -1})();pergunta='A quota anual de depreciação, em reais, é';dist=[MO.C(fr(C,n),'Dividiu o custo total pela vida útil, ignorando o valor residual.'),MO.C(fr(C-V),'Respondeu o valor depreciável, sem dividir pela vida útil.'),MO.C(fr(C-V,n+1),'Dividiu por '+(n+1)+' anos em vez de '+n+'.'),MO.C(fr(C+V,n),'Somou o valor residual ao custo.'),MO.C(fr(V,n),'Dividiu o valor residual pela vida útil.')]}
  else if(ask==='contabil'){cert=C-q*t;via=book;pergunta='Ao final do '+t+'º ano, o valor contábil do bem, em reais, é';dist=[MO.C(fr(C-V-q*t),'Subtraiu o valor residual do custo e depois a depreciação acumulada.'),MO.C(fr(q*t),'Respondeu a depreciação acumulada, não o valor contábil.'),MO.C(fr(C-q*(t+1)),'Considerou um ano a mais de depreciação.'),MO.C(fr(C-q*(t-1)),'Considerou um ano a menos de depreciação.'),MO.C(fr(C-C*t/n),'Usou a quota sem descontar o valor residual.')]}
  else if(ask==='acum'){cert=q*t;via=C-book;pergunta='A depreciação acumulada ao final do '+t+'º ano, em reais, é';dist=[MO.C(fr(C*t,n),'Usou a quota sem descontar o valor residual.'),MO.C(fr(C-q*t),'Respondeu o valor contábil, não a depreciação acumulada.'),MO.C(fr(q*(t+1)),'Considerou um ano a mais.'),MO.C(fr(q*(t-1)),'Considerou um ano a menos.'),MO.C(fr(q),'Respondeu a quota de um único ano.')]}
  else{req(q%4===0);cert=q*9/12;via=(function(){var meses=0,ac=0;for(var m=0;m<9;m++){meses++;ac+=q/12}return ac})();pergunta='A depreciação do primeiro exercício, em reais, é';dist=[MO.C(fr(q),'Depreciou o ano inteiro, sem considerar os meses de uso.'),MO.C(fr(q*3,12),'Contou 3 meses de uso em vez de 9.'),MO.C(fr(q*10,12),'Contou 10 meses de uso em vez de 9.'),MO.C(fr(q*8,12),'Contou 8 meses de uso em vez de 9.'),MO.C(fr(C*9,12*n),'Usou o custo total, sem descontar o valor residual.')]}
  var ctx='Uma empresa adquiriu um equipamento por R$ '+inteiro(C)+', com vida útil de '+n+' anos e valor residual de R$ '+inteiro(V)+', e o deprecia pelo método linear'+(ask==='prop'?', a partir de 1º de abril, no primeiro exercício (ano civil)':'')+'.';
  return {key:'dep|'+[C,n,V,t,ask].join(),ctx:ctx,pergunta:pergunta,frag:function(x){return pergunta.replace(/ é$/,'').replace(/^A /,'a ').replace(/^Ao /,'ao ')+' é '+x},
   certa:MO.K(fr(cert)),via2:brl(fr(Math.round(via*100)/100)),dist:dist,ordem:'num',
   passos:['Valor depreciável: '+inteiro(C)+' - '+inteiro(V)+' = '+inteiro(C-V)+'.','Quota anual: '+inteiro(C-V)+' / '+n+' = '+inteiro(q)+'.'].concat(ask==='quota'?[]:ask==='prop'?['Primeiro exercício (abril a dezembro, 9 meses): '+inteiro(q)+' · 9 / 12 = '+inteiro(cert)+'.']:['Depois de '+t+' ano'+(t>1?'s':'')+': depreciação acumulada de '+inteiro(q*t)+' e valor contábil de '+inteiro(C-q*t)+'.']),confere:'O valor pedido é '+brl(fr(cert))};
 }});

/* Estoques: PEPS (camadas), UEPS (camadas pelo fim), média móvel e média do período. */
function estoque(ev,metodo){
 var cam=[],cmv=fr(0),tq=0,tv=fr(0);
 ev.forEach(function(e){
  if(e.t==='c'||e.t==='i'){cam.push({u:e.u,c:fr(e.c)});tq+=e.u;tv=add(tv,fr(e.u*e.c));return}
  var falta=e.u;
  if(metodo==='peps'||metodo==='ueps'){
   while(falta>0){var l=metodo==='peps'?cam[0]:cam[cam.length-1],u=Math.min(falta,l.u);cmv=add(cmv,mul(fr(u),l.c));l.u-=u;falta-=u;if(l.u===0){if(metodo==='peps')cam.shift();else cam.pop()}}
  }else{var med=dv(tv,fr(tq));cmv=add(cmv,mul(fr(e.u),med));tv=sub(tv,mul(fr(e.u),med));tq-=e.u}
  if(metodo==='peps'||metodo==='ueps'){tq-=e.u}
 });
 var fin=metodo==='peps'||metodo==='ueps'?cam.reduce(function(a,l){return add(a,mul(fr(l.u),l.c))},fr(0)):tv;
 return {cmv:cmv,fin:fin};
}
def({id:'ctb-estoque',nome:'Custo das mercadorias vendidas (PEPS e média)',grupos:['contabilidade'],
 verifica:'Via 1 trabalha com camadas de custo; via 2 enumera cada unidade em uma fila (PEPS) ou usa totais de valor e quantidade (média móvel). Os métodos concorrentes servem de distratores.',
 formulas:[['PEPS','as primeiras unidades que entram são as primeiras a sair'],['UEPS','as últimas unidades que entram são as primeiras a sair'],['Média ponderada móvel','custo médio recalculado a cada compra: valor total / quantidade total']],
 cuidados:['Cada método dá um CMV diferente quando os preços de compra mudam.'],
 gerar:function(R){
  var u0=R.pick([100,200]),c0=R.pick([8,10,12]),u1=R.pick([100,200,300]),c1=c0+R.int(1,3),u2=R.pick([100,200]),c2=c1+R.int(1,2);
  var disp1=u0+u1,v1=R.pick([150,200,250,300]);req(v1<disp1);
  var disp2=disp1-v1+u2,v2=R.pick([100,150,200,250]);req(v2<disp2);
  var ev=[{t:'i',u:u0,c:c0},{t:'c',u:u1,c:c1},{t:'v',u:v1},{t:'c',u:u2,c:c2},{t:'v',u:v2}];
  var metodo=R.pick(['peps','media']),ask=R.pick(['cmv','fin']);
  var r1=estoque(ev,metodo),r2=estoque(ev,metodo==='peps'?'peps':'media');
  // via 2 independente
  var via;
  if(metodo==='peps'){var fila=[];ev.forEach(function(e){if(e.t==='v'){for(var i=0;i<e.u;i++)fila.shift()}else for(var j=0;j<e.u;j++)fila.push(e.c)});
   var cm=fr(0),filaB=[];ev.forEach(function(e){if(e.t==='v'){for(var i=0;i<e.u;i++)cm=add(cm,fr(filaB.shift()))}else for(var j=0;j<e.u;j++)filaB.push(e.c)});
   via=ask==='cmv'?cm:fr(fila.reduce(function(a,b){return a+b},0))}
  else{var Vt=fr(0),Q=0,cm2=fr(0);ev.forEach(function(e){if(e.t==='v'){var vend=mul(fr(e.u),dv(Vt,fr(Q)));cm2=add(cm2,vend);Vt=sub(Vt,vend);Q-=e.u}else{Vt=add(Vt,fr(e.u*e.c));Q+=e.u}});via=ask==='cmv'?cm2:Vt}
  var cert=ask==='cmv'?r1.cmv:r1.fin;
  var outros=['peps','ueps','media'].filter(function(m){return m!==metodo}),rot={peps:'PEPS',ueps:'UEPS',media:'média ponderada móvel'};
  var totU=u0+u1+u2,totV=fr(u0*c0+u1*c1+u2*c2),medP=dv(totV,fr(totU)),vendU=v1+v2;
  var pick=function(r){return ask==='cmv'?r.cmv:r.fin};
  var dist=outros.map(function(m){return MO.C(pick(estoque(ev,m)),'Aplicou o método '+rot[m]+' em vez de '+rot[metodo]+'.')});
  dist.push(MO.C(ask==='cmv'?mul(fr(vendU),medP):mul(fr(totU-vendU),medP),'Usou o custo médio simples do período (valor total das entradas / unidades) para todas as saídas.'));
  dist.push(MO.C(ask==='cmv'?mul(fr(vendU),fr(c0+c1+c2,3)):mul(fr(totU-vendU),fr(c0+c1+c2,3)),'Usou a média simples dos preços unitários de compra.'));
  var outroPedido=ask==='cmv'?r1.fin:r1.cmv;dist.push(MO.C(outroPedido,'Respondeu '+(ask==='cmv'?'o estoque final':'o CMV')+', e não '+(ask==='cmv'?'o CMV':'o estoque final')+'.'));
  req(brl(cert));
  var desc='O saldo inicial do estoque é de '+u0+' unidades a R$ '+inteiro(c0)+',00. No mês ocorreram, nesta ordem: compra de '+u1+' unidades a R$ '+inteiro(c1)+',00; venda de '+v1+' unidades; compra de '+u2+' unidades a R$ '+inteiro(c2)+',00; venda de '+v2+' unidades. A empresa usa o inventário permanente e o método '+rot[metodo]+'.';
  return {key:'est|'+[u0,c0,u1,c1,v1,u2,c2,v2,metodo,ask].join(),ctx:desc,pergunta:ask==='cmv'?'O custo das mercadorias vendidas no mês, em reais, é':'O valor do estoque final, em reais, é',frag:function(t){return (ask==='cmv'?'o custo das mercadorias vendidas no mês é ':'o valor do estoque final é ')+t},
   certa:MO.K(cert),via2:brl(via),dist:dist.filter(Boolean),ordem:'num',
   passos:['Método: '+rot[metodo]+'.',metodo==='peps'?'As saídas consomem primeiro as camadas mais antigas de custo.':'O custo médio é recalculado a cada compra e usado nas saídas seguintes.','Resultado: '+brl(cert)+'.'],confere:'O valor pedido, pelo método '+rot[metodo]+', é '+brl(cert)};
 }});

/* =====================================================================================================
   ESTATÍSTICA */
function mediaF(l){return dv(sum(l.map(function(x){return fr(x)})),fr(l.length))}
function medSort(l){var s=l.slice().sort(function(a,b){return a-b}),n=s.length;return n%2?fr(s[(n-1)/2]):fr(s[n/2-1]+s[n/2],2)}
/* mediana sem ordenar: para cada elemento conta quantos são menores e quantos são iguais e acha o que ocupa a posição central */
function medRank(l){
 var n=l.length;
 var pos=function(p){for(var i=0;i<n;i++){var x=l[i],men=0,ig=0;for(var j=0;j<n;j++){if(l[j]<x)men++;else if(l[j]===x)ig++}if(men<=p&&p<men+ig)return x}return null};
 return n%2?fr(pos((n-1)/2)):fr(pos(n/2-1)+pos(n/2),2);
}
function ssdF(l){var m=mediaF(l);return sum(l.map(function(x){var d=sub(fr(x),m);return mul(d,d)}))}
function modaUnica(l){var c={},mx=0;l.forEach(function(x){c[x]=(c[x]||0)+1;if(c[x]>mx)mx=c[x]});var ks=Object.keys(c).filter(function(k){return c[k]===mx});return mx>=2&&ks.length===1?{v:+ks[0],f:mx}:null}
function listaTxt(l){return l.join(', ')}

def({id:'est-medidas',nome:'Média, mediana e moda',grupos:['estatistica'],
 verifica:'Média: via 1 soma/n, via 2 média móvel incremental. Mediana: via 1 ordena, via 2 localiza o elemento pela contagem de menores e iguais. Moda: via 1 conta em tabela, via 2 filtra por valor.',
 formulas:[['Média','soma dos valores / quantidade'],['Mediana','valor central com os dados ordenados (média dos dois centrais se n é par)'],['Moda','valor de maior frequência']],
 cuidados:['A mediana exige ordenar os dados antes de escolher o valor central.'],
 gerar:function(R){
  var ask=R.pick(['media','mediana','moda']),n=R.pick([5,6,7,8,9]),l=[];
  for(var i=0;i<n;i++)l.push(R.int(2,30));
  if(ask==='moda'){var d=R.pick(l);l[R.int(0,n-1)]=d;l[R.int(0,n-1)]=d}
  var mo=modaUnica(l);if(ask==='moda')req(mo);
  var me=mediaF(l),md=medSort(l),sm=l.reduce(function(a,b){return a+b},0);
  req(numTxt(me,2)&&numTxt(md,2));
  var v1,via;
  if(ask==='media'){v1=me;var m=fr(0);l.forEach(function(x,i){m=add(m,dv(sub(fr(x),m),fr(i+1)))});via=m}
  else if(ask==='mediana'){v1=md;via=medRank(l)}
  else{v1=fr(mo.v);var c={};l.forEach(function(x){c[x]=l.filter(function(y){return y===x}).length});var best=null;Object.keys(c).forEach(function(k){if(best===null||c[k]>c[best])best=k});via=fr(+best)}
  var nao=l.slice(),centroNS=nao[Math.floor((n-1)/2)];
  var mm=fr(Math.min.apply(null,l)+Math.max.apply(null,l),2);
  var dist=[];
  if(ask==='media')dist=[NU.C(md,'Calculou a mediana em vez da média.'),mo?NU.C(fr(mo.v),'Respondeu a moda.'):null,NU.C(fr(sm,n-1),'Dividiu a soma por n-1 em vez de n.'),NU.C(fr(sm,n+1),'Dividiu a soma por n+1.'),NU.C(mm,'Calculou o ponto médio entre o menor e o maior valor.'),NU.C(fr(sm),'Respondeu a soma, sem dividir pela quantidade.')];
  else if(ask==='mediana')dist=[NU.C(me,'Calculou a média em vez da mediana.'),NU.C(fr(centroNS),'Pegou o elemento central sem ordenar os dados.'),mo?NU.C(fr(mo.v),'Respondeu a moda.'):null,NU.C(mm,'Calculou o ponto médio entre o menor e o maior valor.'),NU.C(fr(l[Math.floor(n/2)]),'Pegou o elemento de posição n/2 sem ordenar os dados.'),NU.C(fr(Math.max.apply(null,l)),'Respondeu o maior valor.')];
  else dist=[NU.C(me,'Calculou a média em vez da moda.'),NU.C(md,'Calculou a mediana em vez da moda.'),NU.C(fr(Math.max.apply(null,l)),'Respondeu o maior valor.'),NU.C(fr(mo?mo.f:0),'Respondeu a frequência da moda, e não o valor.'),NU.C(fr(Math.min.apply(null,l)),'Respondeu o menor valor.'),NU.C(mm,'Calculou o ponto médio entre o menor e o maior valor.')];
  var nome={media:'a média aritmética',mediana:'a mediana',moda:'a moda'}[ask];
  return {key:'em|'+ask+'|'+l.join(),ctx:'O número de processos analisados por '+n+' auditores em um mês foi: '+listaTxt(l)+'.',pergunta:'Para esse conjunto de dados, '+nome+' é',frag:function(t){return nome+' desse conjunto de dados é '+t},
   certa:NU.K(v1),via2:numTxt(via,2),dist:dist.filter(Boolean),ordem:'num',
   passos:ask==='media'?['Soma: '+l.join(' + ')+' = '+sm+'.','Média: '+sm+' / '+n+' = '+numTxt(me,2)+'.']:ask==='mediana'?['Dados ordenados: '+listaTxt(l.slice().sort(function(a,b){return a-b}))+'.',n%2?'Com n ímpar, a mediana é o valor central.':'Com n par, a mediana é a média dos dois valores centrais.','Mediana: '+numTxt(md,2)+'.']:['O valor '+mo.v+' aparece '+mo.f+' vezes, mais que qualquer outro.','Moda: '+mo.v+'.'],
   confere:nome+' é '+numTxt(v1,2)};
 }});

function conjVar(R,nmin,nmax,lo,hi,exigeDP){
 for(var t=0;t<500;t++){
  var n=R.int(nmin,nmax),l=[];for(var i=0;i<n;i++)l.push(R.int(lo,hi));
  var s=ssdF(l),vp=dv(s,fr(n));
  if(!numTxt(vp,2)||!numTxt(dv(s,fr(n-1)),2))continue;
  if(exigeDP&&!sqrtExata(vp))continue;
  if(new Set(l).size<3)continue;
  return l;
 }
 throw DESC;
}
def({id:'est-variancia',nome:'Variância e desvio padrão',grupos:['estatistica'],
 verifica:'Via 1 soma os quadrados dos desvios; via 2 usa E[X²] - (E[X])². Os resultados são frações exatas.',
 formulas:[['Variância populacional','soma dos quadrados dos desvios / n'],['Variância amostral','soma dos quadrados dos desvios / (n-1)'],['Desvio padrão','raiz quadrada da variância']],
 cuidados:['Na variância amostral divide-se por n-1; na populacional, por n.'],
 gerar:function(R){
  var ask=R.pick(['varp','vara','dp']),l=conjVar(R,4,6,1,15,ask==='dp'),n=l.length;
  var S=ssdF(l),vp=dv(S,fr(n)),va=dv(S,fr(n-1)),m=mediaF(l),mq=dv(sum(l.map(function(x){return fr(x*x)})),fr(n));
  var via2vp=sub(mq,mul(m,m)),dp=sqrtExata(vp);
  var v1,via,dist;
  if(ask==='varp'){v1=vp;via=via2vp;dist=[NU.C(va,'Dividiu por n-1 (variância amostral), mas o enunciado pede a populacional.'),dp?NU.C(dp,'Respondeu o desvio padrão, e não a variância.'):null,NU.C(S,'Respondeu a soma dos quadrados dos desvios, sem dividir.'),NU.C(mq,'Calculou a média dos quadrados, sem subtrair o quadrado da média.'),NU.C(dv(S,fr(n+1)),'Dividiu por n+1.'),NU.C(dv(sum(l.map(function(x){return ab(sub(fr(x),m))})),fr(n)),'Calculou o desvio médio absoluto em vez da variância.')]}
  else if(ask==='vara'){v1=va;via=dv(sub(sum(l.map(function(x){return fr(x*x)})),mul(fr(n),mul(m,m))),fr(n-1));dist=[NU.C(vp,'Dividiu por n (variância populacional), mas o enunciado pede a amostral.'),NU.C(S,'Respondeu a soma dos quadrados dos desvios, sem dividir.'),NU.C(dv(S,fr(n-2)),'Dividiu por n-2.'),NU.C(dv(sum(l.map(function(x){return fr(x*x)})),fr(n-1)),'Dividiu a soma dos quadrados dos valores (sem centralizar) por n-1.'),sqrtExata(va)?NU.C(sqrtExata(va),'Respondeu o desvio padrão amostral.'):NU.C(dv(S,fr(n+1)),'Dividiu por n+1.')]}
  else{v1=dp;via=sqrtExata(via2vp);dist=[NU.C(vp,'Respondeu a variância, sem extrair a raiz quadrada.'),NU.C(va,'Respondeu a variância amostral.'),NU.C(dv(vp,fr(2)),'Dividiu a variância por 2 em vez de extrair a raiz.'),NU.C(S,'Respondeu a soma dos quadrados dos desvios.'),NU.C(dv(sqrtExata(vp)||dp,fr(1,2)),'Dobrou o desvio padrão.')]}
  var nome={varp:'a variância populacional',vara:'a variância amostral',dp:'o desvio padrão populacional'}[ask];
  return {key:'ev|'+ask+'|'+l.join(),ctx:'Os valores observados são: '+listaTxt(l)+'.',pergunta:'Considerando esses valores como '+(ask==='vara'?'uma amostra':'toda a população')+', '+nome+' é',frag:function(t){return 'considerando esses valores como '+(ask==='vara'?'uma amostra':'toda a população')+', '+nome+' é '+t},pref:'Nessas condições, ',
   certa:NU.K(v1),via2:numTxt(via,2),dist:dist.filter(Boolean),ordem:'num',
   passos:['Média: '+numTxt(m,2)+'.','Soma dos quadrados dos desvios: '+numTxt(S,2)+'.',ask==='vara'?'Dividindo por n-1 = '+(n-1)+': '+numTxt(va,2)+'.':'Dividindo por n = '+n+': '+numTxt(vp,2)+'.'].concat(ask==='dp'?['Raiz quadrada: '+numTxt(dp,2)+'.']:[]),confere:nome+' é '+numTxt(v1,2)};
 }});

def({id:'est-cv',nome:'Coeficiente de variação',grupos:['estatistica'],
 verifica:'Via 1 divide o desvio padrão pela média; via 2 extrai a raiz de variância/média². Dados escolhidos para o desvio padrão ser exato.',
 formulas:[['Coeficiente de variação','CV = desvio padrão / média (em %)']],
 cuidados:['O CV é uma razão: dispensa unidade e permite comparar dispersões.'],
 gerar:function(R){
  var res=null;
  for(var t=0;t<3000&&!res;t++){
   var n=R.pick([4,5,6,8]),l=[];for(var i=0;i<n;i++)l.push(R.int(5,40));
   var S=ssdF(l),vp=dv(S,fr(n)),dp=sqrtExata(vp),m=mediaF(l);
   if(!dp||dp.n===0n||!numTxt(m,2))continue;
   var cv=dv(dp,m);if(!pct(cv,2)||cmp(cv,fr(1))>0)continue;
   res={l:l,dp:dp,m:m,cv:cv,vp:vp};
  }
  req(res);
  var cv2=sqrtExata(dv(res.vp,mul(res.m,res.m)));
  return {key:'cv|'+res.l.join(),ctx:'Os valores observados, considerados como toda a população, são: '+listaTxt(res.l)+'.',pergunta:'O coeficiente de variação desse conjunto é',frag:function(t){return 'o coeficiente de variação desse conjunto é '+t},
   certa:PC.K(res.cv),via2:pct(cv2,2),dist:[PC.C(mul(res.cv,fr(1,100)),'Esqueceu de multiplicar a razão por 100.'),PC.C(dv(res.vp,res.m),'Usou a variância no lugar do desvio padrão.'),PC.C(dv(res.m,res.dp),'Inverteu a razão: dividiu a média pelo desvio padrão.'),PC.C(mul(res.dp,fr(1)),'Respondeu o desvio padrão como se fosse o coeficiente.'),PC.C(mul(res.cv,fr(2)),'Dobrou o coeficiente de variação.'),PC.C(dv(res.dp,add(res.m,res.dp)),'Dividiu o desvio padrão pela soma da média e do desvio.')].filter(Boolean),ordem:'num',
   passos:['Média: '+numTxt(res.m,2)+'. Variância populacional: '+numTxt(res.vp,2)+'.','Desvio padrão: '+numTxt(res.dp,2)+'.','CV = '+numTxt(res.dp,2)+' / '+numTxt(res.m,2)+' = '+pct(res.cv,2)+'.'],confere:'CV = '+pct(res.cv,2)};
 }});

def({id:'est-quartis',nome:'Quartis e amplitude interquartílica',grupos:['estatistica'],
 verifica:'Via 1 ordena e divide ao meio; via 2 separa as metades pela contagem de elementos menores, sem ordenar. O método é declarado no enunciado.',
 formulas:[['Quartis (mediana das metades)','Q2 é a mediana; Q1 e Q3 são as medianas das metades inferior e superior'],['Amplitude interquartílica','Q3 - Q1']],
 cuidados:['Com n ímpar, o método do enunciado exclui a mediana das duas metades.'],
 gerar:function(R){
  var n=R.int(7,12),s=new Set();while(s.size<n)s.add(R.int(1,60));
  var l=R.shuffle(Array.from(s)),srt=l.slice().sort(function(a,b){return a-b}),h=Math.floor(n/2);
  var inf=srt.slice(0,h),sup=srt.slice(n-h);
  var q1=medSort(inf),q3=medSort(sup);
  var lowR=l.filter(function(x){return l.filter(function(y){return y<x}).length<h}),upR=l.filter(function(x){return l.filter(function(y){return y<x}).length>=n-h});
  var q1b=medRank(lowR),q3b=medRank(upR);
  var ask=R.pick(['q1','q3','iqr']);
  req(numTxt(q1,2)&&numTxt(q3,2));
  var inf2=n%2?srt.slice(0,h+1):inf,sup2=n%2?srt.slice(h):sup,q1m=medSort(inf2),q3m=medSort(sup2);
  var v1=ask==='q1'?q1:(ask==='q3'?q3:sub(q3,q1)),via=ask==='q1'?q1b:(ask==='q3'?q3b:sub(q3b,q1b));
  var posQ1=fr(srt[Math.floor(n/4)]),posQ3=fr(srt[Math.floor(3*n/4)]);
  var dist=ask==='q1'?[NU.C(q1m,'Incluiu a mediana na metade inferior (n ímpar).'),NU.C(posQ1,'Usou a posição n/4 sobre os dados ordenados, que não é o método do enunciado.'),NU.C(q3,'Respondeu o terceiro quartil.'),NU.C(medSort(srt),'Respondeu a mediana.'),NU.C(fr(srt[0]),'Respondeu o menor valor.'),NU.C(medSort(l.slice(0,h)),'Calculou a mediana da primeira metade dos dados sem ordená-los.')]
   :ask==='q3'?[NU.C(q3m,'Incluiu a mediana na metade superior (n ímpar).'),NU.C(posQ3,'Usou a posição 3n/4 sobre os dados ordenados, que não é o método do enunciado.'),NU.C(q1,'Respondeu o primeiro quartil.'),NU.C(medSort(srt),'Respondeu a mediana.'),NU.C(fr(srt[n-1]),'Respondeu o maior valor.'),NU.C(medSort(l.slice(n-h)),'Calculou a mediana da última metade dos dados sem ordená-los.')]
   :[NU.C(add(q3,q1),'Somou Q1 e Q3 em vez de subtraí-los.'),NU.C(sub(q3m,q1m),'Incluiu a mediana nas duas metades (n ímpar).'),NU.C(fr(srt[n-1]-srt[0]),'Respondeu a amplitude total (maior menos menor).'),NU.C(q3,'Respondeu apenas o terceiro quartil.'),NU.C(sub(medSort(srt),q1),'Subtraiu Q1 da mediana.'),NU.C(sub(posQ3,posQ1),'Usou as posições n/4 e 3n/4 em vez do método do enunciado.')];
  var nome={q1:'o primeiro quartil (Q1)',q3:'o terceiro quartil (Q3)',iqr:'a amplitude interquartílica (Q3 - Q1)'}[ask];
  return {key:'qt|'+ask+'|'+srt.join(),ctx:'Os valores observados são: '+listaTxt(l)+'. Considere que os quartis Q1 e Q3 são as medianas da metade inferior e da metade superior dos dados ordenados, excluindo a mediana de cada metade quando n é ímpar.',pergunta:'Nesse conjunto, '+nome+' é',frag:function(t){return nome+' desse conjunto é '+t},
   certa:NU.K(v1),via2:numTxt(via,2),dist:dist.filter(Boolean),ordem:'num',
   passos:['Dados ordenados: '+listaTxt(srt)+'.','Metade inferior: '+listaTxt(inf)+'; Q1 = '+numTxt(q1,2)+'.','Metade superior: '+listaTxt(sup)+'; Q3 = '+numTxt(q3,2)+'.'],confere:nome+' é '+numTxt(v1,2)};
 }});

def({id:'est-frequencia',nome:'Frequências relativa e acumulada',grupos:['estatistica'],
 verifica:'Via 1 acumula as frequências da tabela; via 2 reconstrói a lista de observações e conta quantas estão até a classe pedida.',
 formulas:[['Frequência relativa','frequência da classe / total'],['Frequência acumulada','soma das frequências até a classe']],
 cuidados:['A frequência acumulada inclui a própria classe pedida.'],
 gerar:function(R){
  var N=R.pick([20,25,40,50,100]),k=5,fs=[];
  for(var tent=0;tent<50;tent++){fs=[];var rest=N;for(var i=0;i<k-1;i++){var x=R.int(1,Math.max(1,Math.floor(rest/(k-i)*1.8)));x=Math.min(x,rest-(k-1-i));fs.push(x);rest-=x}fs.push(rest);if(fs.every(function(x){return x>=1}))break}
  req(fs.every(function(x){return x>=1})&&fs.reduce(function(a,b){return a+b},0)===N);
  var j=R.int(1,3),acum=fs.slice(0,j+1).reduce(function(a,b){return a+b},0),v1=fr(acum,N);
  var lista=[];fs.forEach(function(f,c){for(var q=0;q<f;q++)lista.push(c)});
  var via=fr(lista.filter(function(c){return c<=j}).length,lista.length);
  var rel=fr(fs[j],N),ant=fr(fs.slice(0,j).reduce(function(a,b){return a+b},0),N),pos=fr(fs.slice(0,j+2).reduce(function(a,b){return a+b},0),N);
  return {key:'fq|'+fs.join()+'|'+j,ctx:'Em '+N+' servidores, o número de faltas injustificadas no semestre teve a seguinte distribuição de frequências absolutas: '+fs.map(function(f,c){return c+' falta'+(c===1?'':'s')+': '+f+' servidor'+(f===1?'':'es')}).join('; ')+'.',pergunta:'A frequência relativa acumulada até '+j+' falta'+(j===1?'':'s')+' (inclusive) é',frag:function(t){return 'a frequência relativa acumulada até '+j+' falta'+(j===1?'':'s')+' é '+t},
   certa:PC.K(v1),via2:pct(via,2),dist:[PC.C(rel,'Calculou a frequência relativa simples da classe, sem acumular.'),PC.C(ant,'Acumulou até a classe anterior, sem incluir a pedida.'),PC.C(pos,'Acumulou uma classe a mais.'),PC.C(sub(fr(1),v1),'Calculou o complemento (quem tem mais faltas).'),PC.C(sub(fr(1),ant),'Calculou a frequência dos que têm a classe pedida ou mais.')].filter(Boolean),ordem:'num',
   passos:['Frequência absoluta acumulada: '+fs.slice(0,j+1).join(' + ')+' = '+acum+'.','Relativa acumulada: '+acum+' / '+N+' = '+pct(v1,2)+'.'],confere:acum+' de '+N+' servidores têm até '+j+' falta'+(j===1?'':'s')+', isto é, '+pct(v1,2)};
 }});

def({id:'est-transformacao',nome:'Transformação linear (média e variância)',grupos:['estatistica'],
 verifica:'Via 1 aplica E[aX+b] = aE[X]+b e Var[aX+b] = a²Var[X]; via 2 transforma cada valor e recalcula a média ou a variância.',
 formulas:[['Média de aX + b','a · média de X + b'],['Variância de aX + b','a² · variância de X (b não altera a dispersão)']],
 cuidados:['Somar uma constante não muda a variância; multiplicar por a multiplica a variância por a².'],
 gerar:function(R){
  var l=conjVar(R,4,6,1,12,false),a=R.pick([2,3,4,5]),b=R.int(1,9),ask=R.pick(['media','var']),n=l.length;
  var mx=mediaF(l),vx=dv(ssdF(l),fr(n)),y=l.map(function(x){return a*x+b});
  var v1=ask==='media'?add(mul(fr(a),mx),fr(b)):mul(fr(a*a),vx),via=ask==='media'?mediaF(y):dv(ssdF(y),fr(n));
  req(numTxt(v1,2));
  var dist=ask==='media'?[NU.C(mul(fr(a),mx),'Esqueceu de somar a constante b.'),NU.C(add(mx,fr(b)),'Esqueceu de multiplicar a média por a.'),NU.C(mul(fr(a),add(mx,fr(b))),'Multiplicou também a constante b por a.'),NU.C(mx,'Não aplicou a transformação à média.'),NU.C(mul(fr(a*a),mx),'Elevou a ao quadrado na média, o que só vale para a variância.')]
   :[NU.C(mul(fr(a),vx),'Multiplicou a variância por a, e não por a ao quadrado.'),NU.C(add(mul(fr(a*a),vx),fr(b)),'Somou a constante b à variância, que ela não altera.'),NU.C(vx,'Considerou que a variância não muda.'),NU.C(add(mul(fr(a),vx),fr(b)),'Aplicou a transformação linear diretamente à variância.'),NU.C(mul(fr(a*a),add(vx,fr(b))),'Somou b à variância antes de multiplicar.')];
  return {key:'tl|'+ask+'|'+l.join()+'|'+a+'|'+b,ctx:'Os valores de uma variável X são: '+listaTxt(l)+'. Define-se Y = '+a+'X + '+b+'. Considere os valores como toda a população.',pergunta:ask==='media'?'A média dos valores de Y é':'A variância dos valores de Y é',frag:function(t){return (ask==='media'?'a média dos valores de Y é ':'a variância dos valores de Y é ')+t},
   certa:NU.K(v1),via2:numTxt(via,2),dist:dist.filter(Boolean),ordem:'num',
   passos:['Média de X: '+numTxt(mx,2)+'; variância de X: '+numTxt(vx,2)+'.',ask==='media'?'Média de Y = '+a+' · '+numTxt(mx,2)+' + '+b+' = '+numTxt(v1,2)+'.':'Variância de Y = '+a+'² · '+numTxt(vx,2)+' = '+numTxt(v1,2)+' (somar '+b+' não altera a variância).'],confere:'Transformando cada valor e recalculando, o resultado é '+numTxt(v1,2)};
 }});

def({id:'est-esperanca',nome:'Esperança de uma variável aleatória discreta',grupos:['estatistica'],
 verifica:'Via 1 soma x·P(x); via 2 monta uma população de 10 resultados igualmente prováveis e calcula a média.',
 formulas:[['Esperança','E(X) = soma de x · P(x)'],['E(aX + b)','a · E(X) + b']],
 cuidados:['A esperança pondera cada valor pela sua probabilidade: não é a média simples dos valores.'],
 gerar:function(R){
  var k=R.pick([3,4]),xs=R.sample([0,1,2,3,4,5,6,7,8,9,10],k).sort(function(a,b){return a-b}),cs=[];
  var rest=10;for(var i=0;i<k-1;i++){var c=R.int(1,rest-(k-1-i));cs.push(c);rest-=c}cs.push(rest);
  var a=R.pick([2,3,4]),b=R.int(1,8),lin=R.bool(.5);
  var E=sum(xs.map(function(x,i){return mul(fr(x),fr(cs[i],10))})),pop=[];xs.forEach(function(x,i){for(var q=0;q<cs[i];q++)pop.push(x)});
  var v1=lin?add(mul(fr(a),E),fr(b)):E,via=lin?mediaF(pop.map(function(x){return a*x+b})):mediaF(pop);
  req(numTxt(v1,3));
  var sx=xs.reduce(function(x,y){return x+y},0),moda=xs[cs.indexOf(Math.max.apply(null,cs))];
  var dist=lin?[NU.C(mul(fr(a),E),'Esqueceu de somar a constante b.'),NU.C(add(E,fr(b)),'Esqueceu de multiplicar a esperança por a.'),NU.C(add(mul(fr(a),fr(sx,k)),fr(b)),'Usou a média simples dos valores de X, sem ponderar pelas probabilidades.'),NU.C(add(mul(fr(a),fr(moda)),fr(b)),'Usou o valor mais provável no lugar da esperança.'),NU.C(mul(fr(a),add(E,fr(b))),'Multiplicou também a constante b por a.')]
   :[NU.C(fr(sx,k),'Calculou a média simples dos valores, sem ponderar pelas probabilidades.'),NU.C(fr(sx),'Somou os valores de X sem ponderar.'),NU.C(fr(moda),'Respondeu o valor mais provável.'),NU.C(sum(xs.map(function(x,i){return mul(fr(x),mul(fr(cs[i],10),fr(cs[i],10)))})),'Multiplicou cada valor pelo quadrado da probabilidade.'),NU.C(sum(xs.map(function(x,i){return mul(fr(x*x),fr(cs[i],10))})),'Calculou E(X²) em vez de E(X).')];
  return {key:'es|'+xs.join()+'|'+cs.join()+'|'+(lin?a+','+b:'x'),ctx:'Uma variável aleatória X assume os valores '+xs.map(function(x,i){return x+' com probabilidade '+numTxt(fr(cs[i],10),1)}).join('; ')+'.',pergunta:lin?'A esperança de Y = '+a+'X + '+b+' é':'A esperança de X, E(X), é',frag:function(t){return (lin?'a esperança de Y = '+a+'X + '+b+' é ':'a esperança de X é ')+t},
   certa:NU.K(v1),via2:numTxt(via,3),dist:dist.filter(Boolean),ordem:'num',
   passos:['E(X) = '+xs.map(function(x,i){return x+' · '+numTxt(fr(cs[i],10),1)}).join(' + ')+' = '+numTxt(E,3)+'.'].concat(lin?['E(Y) = '+a+' · '+numTxt(E,3)+' + '+b+' = '+numTxt(v1,3)+'.']:[]),confere:'Em uma população de 10 resultados com essas frequências, a média é '+numTxt(v1,3)};
 }});

var Z={'1,96':fr(196,100),'2':fr(2)};
def({id:'est-ic',nome:'Intervalo de confiança para a média',grupos:['estatistica'],
 verifica:'Via 1 calcula a margem z·σ/√n e soma à média; via 2 calcula os dois limites e obtém a margem como metade da amplitude.',
 formulas:[['Margem de erro','z · σ / √n'],['Intervalo de confiança','média amostral ± margem de erro']],
 cuidados:['A margem usa √n no denominador, e não n.'],
 gerar:function(R){
  var sg=R.pick([10,12,15,20,24,30,40]),n=R.pick([16,25,36,49,64,81,100,144,225,400]),xb=R.pick([50,80,100,120,200]),z='1,96',zf=Z[z],ask=R.pick(['sup','margem']);
  var rn=Math.round(Math.sqrt(n)),marg=dv(mul(zf,fr(sg)),fr(rn));req(numTxt(marg,4));
  var U=add(fr(xb),marg),L=sub(fr(xb),marg),marg2=dv(sub(U,L),fr(2));
  var v1=ask==='sup'?U:marg,via=ask==='sup'?add(L,mul(fr(2),marg2)):marg2;
  var dist=ask==='sup'?[NU.C(L,'Respondeu o limite inferior do intervalo.'),NU.C(add(fr(xb),mul(zf,fr(sg))),'Esqueceu de dividir por √n.'),NU.C(add(fr(xb),dv(mul(zf,fr(sg)),fr(n))),'Dividiu por n em vez de √n.'),NU.C(add(fr(xb),dv(fr(sg),fr(rn))),'Esqueceu de multiplicar pelo valor crítico z.'),NU.C(add(fr(xb),mul(marg,fr(2))),'Dobrou a margem de erro.')]
   :[NU.C(mul(zf,fr(sg)),'Esqueceu de dividir por √n.'),NU.C(dv(mul(zf,fr(sg)),fr(n)),'Dividiu por n em vez de √n.'),NU.C(dv(fr(sg),fr(rn)),'Esqueceu de multiplicar pelo valor crítico z.'),NU.C(mul(marg,fr(2)),'Respondeu a amplitude do intervalo, e não a margem.'),NU.C(dv(mul(zf,fr(sg*sg)),fr(rn)),'Usou σ² no lugar de σ.')];
  return {key:'ic|'+[sg,n,xb,ask].join(),ctx:'Em uma amostra aleatória de '+n+' processos, o tempo médio de tramitação foi de '+xb+' dias. O desvio padrão populacional é conhecido e igual a '+sg+' dias. Use z = 1,96, valor crítico para 95% de confiança.',pergunta:ask==='sup'?'O limite superior do intervalo de 95% de confiança para a média, em dias, é':'A margem de erro do intervalo de 95% de confiança, em dias, é',frag:function(t){return (ask==='sup'?'o limite superior do intervalo de 95% de confiança é ':'a margem de erro do intervalo de 95% de confiança é ')+t},
   certa:NU.K(v1),via2:numTxt(via,4),dist:dist.filter(Boolean),ordem:'num',
   passos:['Erro padrão: '+sg+' / √'+n+' = '+sg+' / '+rn+' = '+numTxt(dv(fr(sg),fr(rn)),4)+'.','Margem de erro: 1,96 · '+numTxt(dv(fr(sg),fr(rn)),4)+' = '+numTxt(marg,4)+'.'].concat(ask==='sup'?['Limite superior: '+xb+' + '+numTxt(marg,4)+' = '+numTxt(U,4)+'.']:[]),confere:'O valor pedido é '+numTxt(v1,4)};
 }});

def({id:'est-amostra',nome:'Tamanho mínimo da amostra',grupos:['estatistica'],
 verifica:'Via 1 usa n = (z·σ/E)² arredondado para cima; via 2 procura o menor n inteiro que torna a margem z·σ/√n menor ou igual a E.',
 formulas:[['Tamanho da amostra','n = (z · σ / E)², arredondado para cima']],
 cuidados:['O arredondamento é sempre para cima: uma amostra menor não garante a margem de erro desejada.'],
 gerar:function(R){
  var zt=R.pick(['2','1,96']),zf=Z[zt],sg=R.pick([10,15,20,25,30,40,50]),E=R.pick([1,2,3,4,5,10]);
  var ex=pw(dv(mul(zf,fr(sg)),fr(E)),2),v1=ce(ex),via=null;
  var lhs=mul(mul(zf,zf),fr(sg*sg));for(var n=1;n<=200000;n++){if(cmp(mul(fr(n),fr(E*E)),lhs)>=0){via=BigInt(n);break}}
  var outroZ=zt==='2'?Z['1,96']:Z['2'];
  var I=function(x,e){return x>0n?{t:inteiro(x),n:Number(x),erro:e}:null};
  var cz=ce(dv(mul(zf,fr(sg)),fr(E)));
  return {key:'am|'+zt+'|'+sg+'|'+E,ctx:'Deseja-se estimar o tempo médio de atendimento, cujo desvio padrão populacional é de '+sg+' minutos, com margem de erro de no máximo '+E+' minuto'+(E>1?'s':'')+'. Use z = '+zt+' como valor crítico.',pergunta:'O tamanho mínimo da amostra é',frag:function(t){return 'o tamanho mínimo da amostra é '+t},
   certa:{t:inteiro(v1),n:Number(v1)},via2:inteiro(via),dist:[I(fl(ex)===ex.n/ex.d&&ex.d===1n?v1+1n:fl(ex),'Arredondou para baixo ou truncou, o que não garante a margem de erro.'),I(cz,'Esqueceu de elevar (z·σ/E) ao quadrado.'),I(ce(pw(dv(mul(outroZ,fr(sg)),fr(E)),2)),'Usou outro valor crítico z.'),I(ce(dv(mul(zf,fr(sg*sg)),fr(E*E))),'Elevou apenas σ ao quadrado, sem elevar z.'),I(ce(pw(dv(fr(sg),fr(E)),2)),'Esqueceu de multiplicar pelo valor crítico z.'),I(v1*2n,'Dobrou o tamanho necessário.')].filter(Boolean),ordem:'num',
   passos:['n = (z · σ / E)² = ('+zt+' · '+sg+' / '+E+')² = '+numTxt(ex,4)+'.','Arredondando para cima: '+inteiro(v1)+'.'],confere:'Com n = '+inteiro(v1)+' a margem fica dentro do limite, e com n - 1 ela estoura'};
 }});

/* =====================================================================================================
   DIREITO TRIBUTÁRIO (a regra usada vem sempre escrita no enunciado: a questão não afirma lei nenhuma) */
function M(x,erro){var k=Math.round(x*100);return k>0?MO.C(fr(k,100),erro):null}
function dtTxt(y,m,d){var p=function(x){return (x<10?'0':'')+x};return p(d)+'/'+p(m)+'/'+y}
function dtExt(y,m,d){return d+' de '+MESES[m-1]+' de '+y}
function DK(y,m,d){return {t:dtTxt(y,m,d),n:Date.UTC(y,m-1,d)/86400000}}
function DC(y,m,d,erro){var o=DK(y,m,d);o.erro=erro;return o}
function dtMais(y,m,d,anos){var x=new Date(Date.UTC(y,m-1,d));x.setUTCFullYear(x.getUTCFullYear()+anos);return dtTxt(x.getUTCFullYear(),x.getUTCMonth()+1,x.getUTCDate())}

def({id:'trib-base-nf',nome:'Base de cálculo e alíquota',grupos:['tributario'],
 verifica:'Via 1 aplica imposto = base x alíquota (ou a inversa); via 2 procura por tentativa o valor que satisfaz a relação, sem usar a fórmula.',
 formulas:[['Imposto','base de cálculo x alíquota'],['Base de cálculo','imposto / alíquota'],['Alíquota','imposto / base de cálculo']],
 cuidados:['Alíquota de 18% é 0,18 na conta: multiplicar por 18 dá um valor 100 vezes maior.'],
 gerar:function(R){
  var a=R.pick([2,3,4,5,7,10,12,15,17,18,20,25,27]),B=R.int(2,60)*1000,I=B*a/100,ask=R.pick(['imposto','base','aliq']);
  var tr=R.pick([['ITCMD','sobre o valor venal de um bem recebido por doação'],['IPVA','sobre o valor venal de um veículo'],['ISS','sobre o preço de um serviço'],['ICMS','sobre o valor de uma operação de venda']]);
  var regra='Considere que o imposto resulta da aplicação da alíquota sobre a base de cálculo.',ctx,pergunta,frag,cert,via,dist;
  if(ask==='imposto'){
   ctx='O '+tr[0]+' incide '+tr[1]+', com base de cálculo de R$ '+inteiro(B)+' e alíquota de '+a+'%. '+regra;
   pergunta='O valor do imposto, em reais, é';frag=function(t){return 'o valor do imposto é '+t};cert=I;
   via=(function(){var s=0;for(var i=0;i<B/100;i++)s+=a;return s})();
   dist=[M(B*a,'Multiplicou a base por '+a+' em vez de por '+a+'/100.'),M(B+I,'Respondeu a base mais o imposto.'),M(B-I,'Subtraiu o imposto da base.'),M(B/a,'Dividiu a base pela alíquota.'),M(I/10,'Errou a posição da vírgula na alíquota.'),M(B*a/1000,'Dividiu por 1.000 em vez de 100.')]}
  else if(ask==='base'){
   ctx='O '+tr[0]+' devido foi de R$ '+inteiro(I)+', com alíquota de '+a+'%. '+regra;
   pergunta='A base de cálculo, em reais, é';frag=function(t){return 'a base de cálculo é '+t};cert=B;
   via=(function(){for(var b=100;b<=100000000;b+=100){if(b*a/100===I)return b}return -1})();
   dist=[M(I*a/100,'Multiplicou o imposto pela alíquota em vez de dividir.'),M(I*(100+a)/100,'Acrescentou a alíquota ao imposto.'),M(I/a,'Dividiu o imposto por '+a+' em vez de por '+a+'/100.'),M(I*a,'Multiplicou o imposto por '+a+'.'),M(B+I,'Respondeu a base mais o imposto.'),M(I*100/(100+a),'Retirou o imposto como se estivesse incluído no valor.')]}
  else{
   ctx='O '+tr[0]+' devido foi de R$ '+inteiro(I)+' sobre uma base de cálculo de R$ '+inteiro(B)+'. '+regra;
   pergunta='A alíquota aplicada foi de';frag=function(t){return 'a alíquota aplicada foi de '+t};cert=null;
   via=(function(){for(var p=1;p<=100;p++){if(B*p/100===I)return p}return -1})();
   return {key:'bn|aliq|'+[a,B].join(),ctx:ctx,pergunta:pergunta,frag:frag,certa:PC.K(fr(a,100)),via2:via+'%',dist:[PC.C(fr(a,10),'Errou a posição da vírgula: '+numTxt(fr(a,10),1)+'x o valor.'),PC.C(fr(I,B+I),'Dividiu o imposto pela soma da base com o imposto.'),PC.C(fr(a,1000),'Errou a posição da vírgula para menos.'),PC.C(fr(B-I,B),'Calculou a parte da base que não é imposto.'),PC.C(fr(B,I*100),'Inverteu a divisão (base / imposto).'),PC.C(fr(a*2,100),'Dobrou a alíquota.')].filter(Boolean),ordem:'num',
    passos:['Alíquota = imposto / base = '+inteiro(I)+' / '+inteiro(B)+' = '+numTxt(fr(a,100),2)+', isto é, '+a+'%.'],confere:'A alíquota é '+a+'%'};
  }
  return {key:'bn|'+ask+'|'+[a,B].join(),ctx:ctx,pergunta:pergunta,frag:frag,certa:MO.K(fr(cert)),via2:brl(fr(via)),dist:dist.filter(Boolean),ordem:'num',
   passos:ask==='imposto'?['Imposto = '+inteiro(B)+' x '+a+'/100 = '+inteiro(I)+'.']:['Base = '+inteiro(I)+' / ('+a+'/100) = '+inteiro(B)+'.'],confere:'O valor pedido é '+brl(fr(cert))};
 }});

def({id:'trib-por-dentro',nome:'ICMS por dentro e por fora',grupos:['tributario'],
 verifica:'Por dentro: via 1 divide o líquido por (1 - alíquota); via 2 procura o preço final que, descontado o imposto, devolve o líquido. Por fora: via 1 multiplica por (1 + alíquota); via 2 recompõe por unidades de 1%.',
 formulas:[['Por dentro','preço final = valor líquido / (1 - alíquota); o imposto é alíquota x preço final'],['Por fora','imposto = valor da mercadoria x alíquota, somado ao valor da mercadoria']],
 cuidados:['Por dentro, a alíquota incide sobre o preço final, que já contém o imposto: não se multiplica o líquido por (1 + alíquota).'],
 gerar:function(R){
  var a=R.pick([12,17,18,20,25]),ask=R.pick(['T_dentro','I_dentro','T_fora','I_embutido']);
  var RD='Considere que o ICMS é calculado "por dentro": o imposto integra a sua própria base de cálculo, isto é, a alíquota incide sobre o preço final, que já inclui o imposto.';
  var T=R.int(2,40)*100,I=T*a/100,P=T-I,ctx,pergunta,frag,cert,via,dist,passos;
  if(ask==='T_dentro'||ask==='I_dentro'){
   ctx='Um comerciante quer receber R$ '+inteiro(P)+' líquidos pela venda de uma mercadoria, sem o ICMS, cuja alíquota é de '+a+'%. '+RD;
   via=ask==='T_dentro'?(function(){for(var t=P;t<=P*20;t++){if(t*(100-a)===P*100)return t}return -1})():(function(){for(var t=P;t<=P*20;t++){if(t*(100-a)===P*100)return t-P}return -1})();
   if(ask==='T_dentro'){cert=T;pergunta='O preço final de venda, em reais, é';frag=function(t){return 'o preço final de venda é '+t};
    dist=[M(P*(100+a)/100,'Acrescentou a alíquota sobre o valor líquido (cálculo "por fora").'),M(P*100/(100+a),'Dividiu por (1 + alíquota), invertendo a lógica do "por dentro".'),M(P*(100-a)/100,'Subtraiu o imposto do valor líquido, em vez de somar.'),M(P+a,'Somou '+a+' reais ao valor líquido.'),M(P*a/100+P+I,'Somou duas vezes o imposto.'),M(T*(100+a)/100,'Aplicou a alíquota novamente sobre o preço já com imposto.')];
    passos=['Preço final = '+inteiro(P)+' / (1 - '+numTxt(fr(a,100),2)+') = '+inteiro(P)+' / '+numTxt(fr(100-a,100),2)+' = '+inteiro(T)+'.','Conferência: ICMS = '+a+'% de '+inteiro(T)+' = '+inteiro(I)+', e '+inteiro(T)+' - '+inteiro(I)+' = '+inteiro(P)+'.']}
   else{cert=I;pergunta='O valor do ICMS, em reais, é';frag=function(t){return 'o valor do ICMS é '+t};
    dist=[M(P*a/100,'Aplicou a alíquota sobre o valor líquido, e não sobre o preço final.'),M(P*a/(100-a),'Dividiu o líquido pela alíquota ajustada.'),M(T*(100+a)/100-T,'Calculou o imposto sobre o preço final acrescido da alíquota.'),M(T,'Respondeu o preço final, e não o imposto.'),M(P*a/(100+a),'Retirou o imposto como se fosse "por fora".'),M(I*2,'Dobrou o imposto.')];
    passos=['Preço final = '+inteiro(P)+' / (1 - '+numTxt(fr(a,100),2)+') = '+inteiro(T)+'.','ICMS = '+a+'% de '+inteiro(T)+' = '+inteiro(I)+'.']}
  }else if(ask==='T_fora'){
   P=R.int(2,50)*100;
   ctx='Uma mercadoria de R$ '+inteiro(P)+' é vendida com ICMS de '+a+'%. Considere que o imposto é calculado "por fora": incide sobre o valor da mercadoria e é acrescentado a ele.';
   cert=P*(100+a)/100;via=(function(){var u=P/100,s=0;for(var i=0;i<100+a;i++)s+=u;return s})();
   pergunta='O valor total cobrado do comprador, em reais, é';frag=function(t){return 'o valor total cobrado do comprador é '+t};
   dist=[M(P*100/(100-a),'Dividiu por (1 - alíquota), o que corresponde ao cálculo "por dentro".'),M(P*(100-a)/100,'Subtraiu o imposto em vez de somar.'),M(P*a/100,'Respondeu apenas o imposto.'),M(P+a,'Somou '+a+' reais ao valor da mercadoria.'),M(P*(100+a)*(100+a)/10000,'Aplicou o acréscimo duas vezes.'),M(P*100/(100+a),'Dividiu por (1 + alíquota).')];
   passos=['ICMS = '+a+'% de '+inteiro(P)+' = '+numTxt(fr(P*a,100),2)+'.','Total = '+inteiro(P)+' + '+numTxt(fr(P*a,100),2)+' = '+numTxt(fr(cert),2)+'.'];
  }else{
   ctx='O preço final de uma mercadoria é de R$ '+inteiro(T)+', já incluído o ICMS de '+a+'%. '+RD;
   cert=I;via=(function(){for(var i=0;i<=T;i++){if(i*100===T*a)return i}return -1})();
   pergunta='O valor do ICMS embutido no preço, em reais, é';frag=function(t){return 'o valor do ICMS embutido no preço é '+t};
   dist=[M(T*a/(100+a),'Tratou o imposto como "por fora", dividindo o preço por (1 + alíquota).'),M(P*a/100,'Aplicou a alíquota sobre o valor sem imposto.'),M(T*(100-a)/100,'Respondeu o valor líquido, e não o imposto.'),M(T*a/1000,'Errou a posição da vírgula.'),M(T*a,'Multiplicou o preço por '+a+'.'),M(T*(100+a)/100*a/100,'Aplicou a alíquota sobre o preço acrescido da própria alíquota.')];
   passos=['Como o imposto está incluído no preço, a alíquota incide direto sobre o preço final.','ICMS = '+a+'% de '+inteiro(T)+' = '+inteiro(I)+'.'];
  }
  return {key:'pd|'+ask+'|'+[a,T,P].join(),ctx:ctx,pergunta:pergunta,frag:frag,certa:MO.K(fr(Math.round(cert*100),100)),via2:brl(fr(Math.round(via*100),100)),dist:dist.filter(Boolean),ordem:'num',passos:passos,confere:'O valor pedido é '+brl(fr(Math.round(cert*100),100))};
 }});

def({id:'trib-credito-debito',nome:'ICMS: débitos, créditos e não cumulatividade',grupos:['tributario'],
 verifica:'Via 1 compara o total de débitos com o total de créditos; via 2 percorre as operações uma a uma em um livro de lançamentos com sinal.',
 formulas:[['Imposto a recolher','débitos (saídas) - créditos (entradas)'],['Saldo credor','créditos - débitos, quando os créditos superam os débitos']],
 cuidados:['Cada crédito usa a alíquota da operação de entrada, que pode ser diferente da alíquota da saída.'],
 gerar:function(R){
  var av=R.pick([17,18,20]),ac=R.pick([7,12,12,18]),C1=R.int(2,20)*1000,C2=R.int(2,20)*1000,V=R.int(2,30)*1000,mode=R.pick(['pagar','pagar','saldo']);
  var deb=V*av/100,cred=(C1+C2)*ac/100,ok=mode==='pagar'?deb>cred:cred>deb;req(ok);
  var cert=mode==='pagar'?deb-cred:cred-deb;
  var led=[{v:V,a:av,s:1},{v:C1,a:ac,s:-1},{v:C2,a:ac,s:-1}],r=0;led.forEach(function(o){r+=o.s*o.v*o.a/100});
  var via=mode==='pagar'?r:-r;
  var dist=mode==='pagar'?[M(deb,'Considerou apenas os débitos, sem abater os créditos.'),M(deb-C1*ac/100,'Abateu o crédito de apenas uma das compras.'),M((V-C1-C2)*av/100,'Aplicou a alíquota da venda também às compras.'),M(deb+cred,'Somou o crédito ao débito.'),M(cred,'Respondeu o total de créditos.'),M(deb-(C1+C2)*av/100,'Calculou o crédito com a alíquota da saída, e não com a da entrada.')]
   :[M(cred,'Respondeu o total de créditos, sem abater os débitos.'),M(cred+deb,'Somou o débito ao crédito.'),M((C1+C2-V)*ac/100,'Aplicou a alíquota das compras também à venda.'),M(C1*ac/100-deb,'Considerou o crédito de apenas uma das compras.'),M((C1+C2-V)*av/100,'Aplicou a alíquota da venda também às compras.'),M(deb,'Respondeu apenas o débito.')];
  return {key:'cd|'+[mode,av,ac,C1,C2,V].join(),ctx:'Considere que o ICMS é não cumulativo: em cada período, compensa-se o imposto devido nas saídas (débito) com o imposto cobrado nas entradas (crédito). Em um mês, uma empresa fez duas compras, de R$ '+inteiro(C1)+' e de R$ '+inteiro(C2)+', ambas com ICMS de '+ac+'%, e uma venda de R$ '+inteiro(V)+', com ICMS de '+av+'%. Os valores das operações não incluem outros tributos.',
   pergunta:mode==='pagar'?'O ICMS a recolher no período, em reais, é':'O saldo credor do período, em reais, é',frag:function(t){return (mode==='pagar'?'o ICMS a recolher no período é ':'o saldo credor do período é ')+t},
   certa:MO.K(fr(cert)),via2:brl(fr(via)),dist:dist.filter(Boolean),ordem:'num',
   passos:['Débito: '+av+'% de '+inteiro(V)+' = '+inteiro(deb)+'.','Crédito: '+ac+'% de ('+inteiro(C1)+' + '+inteiro(C2)+') = '+inteiro(cred)+'.',mode==='pagar'?'A recolher: '+inteiro(deb)+' - '+inteiro(cred)+' = '+inteiro(cert)+'.':'Saldo credor: '+inteiro(cred)+' - '+inteiro(deb)+' = '+inteiro(cert)+'.'],confere:'O valor pedido é '+brl(fr(cert))};
 }});

def({id:'trib-prazo',nome:'Prazos de decadência e prescrição (contagem de datas)',grupos:['tributario'],
 verifica:'Via 1 faz a conta pelos anos (ano + 5 e dia 31/12); via 2 soma cinco anos a uma data com calendário real e confere o dia anterior ao início.',
 formulas:[['Contagem declarada na questão','a regra de início e de término sempre vem escrita no enunciado']],
 cuidados:['Leia onde o prazo começa: na data do fato gerador, no primeiro dia do exercício seguinte ou na data da interrupção.'],
 gerar:function(R){
  var tipo=R.pick(['dec','hom','presc']),y=R.int(2014,2020),m=R.int(1,12),d=R.int(1,28),ctx,pergunta,frag,cert,via,dist,passos;
  if(tipo==='dec'){
   ctx='Considere que o direito de a Fazenda constituir o crédito tributário extingue-se em cinco anos, contados do primeiro dia do exercício seguinte àquele em que o lançamento poderia ter sido efetuado. O fato gerador de um tributo ocorreu em '+dtExt(y,m,d)+', e o lançamento já podia ser feito naquele mesmo exercício.';
   pergunta='O último dia desse prazo é';frag=function(t){return 'o último dia do prazo é '+t};
   cert=DK(y+5,12,31);var ini=Date.UTC(y+1,0,1),fimD=new Date(ini);fimD.setUTCFullYear(fimD.getUTCFullYear()+5);fimD=new Date(fimD.getTime()-86400000);via=dtTxt(fimD.getUTCFullYear(),fimD.getUTCMonth()+1,fimD.getUTCDate());
   dist=[DC(y+4,12,31,'Contou os cinco anos incluindo o exercício do próprio fato gerador, e não a partir do exercício seguinte.'),DC(y+5,m,d,'Contou cinco anos a partir da data do fato gerador, e não do primeiro dia do exercício seguinte.'),DC(y+6,12,31,'Começou a contar um exercício depois do correto.'),DC(y+6,1,1,'Indicou o primeiro dia depois do prazo, e não o último.'),DC(y+3,12,31,'Contou apenas quatro exercícios completos.')];
   passos=['O lançamento poderia ser feito em '+y+', então o prazo começa em 01/01/'+(y+1)+'.','Cinco anos completos terminam em 31/12/'+(y+5)+'.'];
  }else if(tipo==='hom'){
   ctx='Considere que, no lançamento por homologação, havendo pagamento antecipado, o prazo de cinco anos conta-se da data do fato gerador e se completa na mesma data (dia e mês) do quinto ano seguinte. Um fato gerador ocorreu em '+dtExt(y,m,d)+', com pagamento antecipado.';
   pergunta='A data em que se completa o prazo é';frag=function(t){return 'a data em que se completa o prazo é '+t};
   cert=DK(y+5,m,d);via=dtMais(y,m,d,5);
   dist=[DC(y+5,12,31,'Aplicou a regra de início no exercício seguinte, que não é a do enunciado.'),DC(y+4,m,d,'Contou apenas quatro anos.'),DC(y+6,m,d,'Contou seis anos.'),DC(y+4,12,31,'Contou até o fim do quarto ano.'),DC(y+10,m,d,'Contou dez anos.')];
   passos=['O prazo conta-se da data do fato gerador: '+dtTxt(y,m,d)+'.','Cinco anos depois, na mesma data: '+dtTxt(y+5,m,d)+'.'];
  }else{
   var m2=R.int(1,12),d2=R.int(1,28),yc=y,yi=yc+R.int(1,3);
   ctx='Considere que a ação de cobrança prescreve em cinco anos, contados da constituição definitiva do crédito, mas que o despacho que ordena a citação interrompe o prazo, que passa a correr por inteiro, de novo, a partir da data da interrupção. O prazo se completa na mesma data (dia e mês) do quinto ano seguinte. O crédito foi constituído definitivamente em '+dtExt(yc,m,d)+', e o despacho que ordenou a citação foi proferido em '+dtExt(yi,m2,d2)+'.';
   pergunta='A data em que a prescrição se completa é';frag=function(t){return 'a data em que a prescrição se completa é '+t};
   cert=DK(yi+5,m2,d2);via=dtMais(yi,m2,d2,5);
   dist=[DC(yc+5,m,d,'Ignorou a interrupção e contou da constituição definitiva.'),DC(yc+10,m,d,'Somou dois prazos de cinco anos à constituição definitiva.'),DC(yi+10,m2,d2,'Somou dois prazos de cinco anos à data da interrupção.'),DC(yi+4,m2,d2,'Contou apenas quatro anos a partir da interrupção.'),DC(yi+6,m2,d2,'Contou seis anos a partir da interrupção.')];
   passos=['A interrupção zera o prazo, que recomeça em '+dtTxt(yi,m2,d2)+'.','Cinco anos depois, na mesma data: '+dtTxt(yi+5,m2,d2)+'.'];
  }
  return {key:'pz|'+[tipo,y,m,d,ctx.length].join(),ctx:ctx,pergunta:pergunta,frag:frag,certa:cert,via2:via,dist:dist.filter(function(o){return o.t!==cert.t}),ordem:'num',passos:passos,confere:'A data pedida é '+cert.t};
 }});

def({id:'trib-base-reduzida',nome:'Redução de base de cálculo e carga efetiva',grupos:['tributario'],
 verifica:'Via 1 reduz a base e aplica a alíquota; via 2 calcula a carga efetiva (alíquota x percentual da base mantida) e aplica ao valor da operação.',
 formulas:[['Base reduzida','valor da operação x (1 - redução)'],['Carga efetiva','alíquota x (1 - redução)']],
 cuidados:['Reduzir a base em 40% não reduz a alíquota em 40 pontos percentuais: a alíquota fica a mesma, sobre uma base menor.'],
 gerar:function(R){
  var a=R.pick([12,17,18,20,25]),r=R.pick([20,25,40,50,60]),X=R.int(2,30)*10000,ask=R.pick(['imposto','carga']);
  var base=X*(100-r)/100,imp=base*a/100,carga=fr(a*(100-r),10000);
  var regra='Considere que a operação tem redução de base de cálculo de '+r+'%, de modo que o imposto incide apenas sobre '+(100-r)+'% do valor da operação.';
  if(ask==='imposto'){
   var via=Math.round(X*(a*(100-r)/10000));
   return {key:'br|imp|'+[a,r,X].join(),ctx:'Uma operação de R$ '+inteiro(X)+' é tributada com alíquota de '+a+'%. '+regra,pergunta:'O imposto devido, em reais, é',frag:function(t){return 'o imposto devido é '+t},
    certa:MO.K(fr(imp)),via2:brl(fr(via)),dist:[M(X*a/100,'Não aplicou a redução de base.'),M(X*(100-r)/100,'Respondeu a base reduzida, e não o imposto.'),M(X*(a-r)/100,'Subtraiu a redução da alíquota, em vez de reduzir a base.'),M(X*(100+r)/100*a/100,'Aumentou a base em vez de reduzi-la.'),M(imp*2,'Aplicou a alíquota duas vezes sobre a base reduzida.'),M(X*r/100*a/100,'Calculou o imposto sobre a parte reduzida, e não sobre a que sobrou.')].filter(Boolean),ordem:'num',
    passos:['Base reduzida: '+(100-r)+'% de '+inteiro(X)+' = '+inteiro(base)+'.','Imposto: '+a+'% de '+inteiro(base)+' = '+inteiro(imp)+'.'],confere:'O imposto é '+brl(fr(imp))};
  }
  var via2=pct(fr(Math.round(imp),X),2);
  return {key:'br|car|'+[a,r,X].join(),ctx:'Uma operação de R$ '+inteiro(X)+' é tributada com alíquota de '+a+'%. '+regra,pergunta:'A carga tributária efetiva sobre o valor da operação é de',frag:function(t){return 'a carga tributária efetiva sobre o valor da operação é de '+t},
   certa:PC.K(carga),via2:via2,dist:[PC.C(fr(a,100),'Ignorou a redução de base.'),(a>r?PC.C(fr(a-r,100),'Subtraiu a redução da alíquota.'):null),PC.C(fr(a*r,10000),'Multiplicou a alíquota pelo percentual reduzido, e não pelo mantido.'),PC.C(fr(100-r,100),'Respondeu o percentual da base mantida.'),PC.C(fr(a*(100+r),10000),'Aumentou a base em vez de reduzi-la.')].filter(Boolean),ordem:'num',
   passos:['Carga efetiva = '+a+'% x '+(100-r)+'% = '+pct(carga,2)+'.'],confere:'A carga efetiva é '+pct(carga,2)};
 }});

def({id:'trib-multa-juros',nome:'Multa e juros de mora (regra dada no enunciado)',grupos:['tributario'],
 verifica:'Via 1 aplica a fórmula (multa limitada ao teto, juros por mês completo); via 2 simula dia a dia o acúmulo da multa com o teto.',
 formulas:[['Multa de mora','taxa por dia x dias de atraso, limitada ao teto'],['Juros simples','taxa mensal x meses completos de atraso']],
 cuidados:['A multa para de crescer no teto; os juros continuam contando mês a mês.'],
 gerar:function(R){
  var T=R.int(2,30)*10000,d=R.pick([20,30,45,60,90,120]),tx=R.pick([0.5,0.5,1]),teto=R.pick([20,20,15]),ask=R.pick(['total','multa']);
  var mu=Math.min(tx*d,teto),multa=T*mu/100,meses=Math.floor(d/30),juros=T*meses/100,total=T+multa+juros;
  req(Number.isInteger(multa));
  var acc=0;for(var k=1;k<=d;k++){acc=Math.min(acc+tx,teto)}var via=ask==='multa'?T*acc/100:T+T*acc/100+T*Math.floor(d/30)/100;
  var cert=ask==='multa'?multa:total,txT=numTxt(dec(String(tx)),1);
  var dist=ask==='multa'?[M(T*tx*d/100,'Não aplicou o teto de '+teto+'% à multa.'),M(T*teto/100,'Aplicou o teto como se fosse a multa, sem calcular os dias.'),M(T*tx/100,'Calculou a multa de apenas um dia.'),M(multa+juros,'Somou os juros à multa.'),M(T*tx*d/1000,'Errou a posição da vírgula da taxa diária.'),M(T*(tx*d>teto?tx*d-teto:tx*d)/100,'Respondeu o excesso acima do teto, e não o valor limitado.')]
   :[M(T+T*tx*d/100+juros,'Não aplicou o teto à multa.'),M(T+multa,'Esqueceu os juros.'),M(T+juros,'Esqueceu a multa.'),M(T+multa+T*d/100,'Contou os juros por dia, e não por mês completo.'),M(T+multa+T*Math.ceil(d/30)/100,'Contou mês incompleto como completo.'),M(multa+juros,'Respondeu apenas multa e juros, sem o tributo.')];
  return {key:'mj|'+[ask,T,d,tx,teto].join(),ctx:'Considere que a lei prevê, para o pagamento em atraso de um tributo, multa de mora de '+txT+'% por dia de atraso, limitada a '+teto+'% do valor do tributo, e juros de mora simples de 1% ao mês sobre o valor do tributo, contados por mês completo de atraso (30 dias). Um tributo de R$ '+inteiro(T)+' foi pago com '+d+' dias de atraso.',
   pergunta:ask==='multa'?'O valor da multa de mora, em reais, é':'O valor total pago, em reais, é',frag:function(t){return (ask==='multa'?'o valor da multa de mora é ':'o valor total pago é ')+t},
   certa:MO.K(fr(cert)),via2:brl(fr(Math.round(via))),dist:dist.filter(Boolean),ordem:'num',
   passos:['Multa: '+txT+'% x '+d+' dias = '+numTxt(dec(String(tx*d)),1)+'%, limitada a '+teto+'%, logo '+numTxt(dec(String(mu)),1)+'% de '+inteiro(T)+' = '+inteiro(multa)+'.'].concat(ask==='total'?[(meses===0?'Juros: nenhum mês completo de atraso, logo 0.':'Juros: '+meses+(meses===1?' mês completo':' meses completos')+' x 1% = '+meses+'% de '+inteiro(T)+' = '+inteiro(juros)+'.'),'Total: '+inteiro(T)+' + '+inteiro(multa)+' + '+inteiro(juros)+' = '+inteiro(total)+'.']:[]),confere:'O valor pedido é '+brl(fr(cert))};
 }});

def({id:'trib-faixas',nome:'Imposto progressivo por faixas',grupos:['tributario'],
 verifica:'Via 1 soma o imposto de cada faixa (alíquota marginal); via 2 usa alíquota da faixa x base - parcela a deduzir, com a parcela calculada em separado.',
 formulas:[['Imposto progressivo','soma, faixa a faixa, de alíquota x parte da base que cai na faixa'],['Atalho','alíquota da faixa x base - parcela a deduzir']],
 cuidados:['A alíquota maior incide só sobre o que passa do limite da faixa, e não sobre a base inteira.'],
 gerar:function(R){
  var l1=R.pick([10,20,30])*1000,l2=l1+R.pick([10,20,30])*1000,r1=R.pick([5,10]),r2=R.pick([15,20]);
  var B=l2+R.int(2,40)*1000,ask=R.pick(['imposto','efetiva']);
  var imp=(l2-l1)*r1/100+(B-l2)*r2/100;
  // atalho: r2*B - parcela, com parcela = r2*l2 - ((l2-l1)*r1) - 0 (a faixa até l1 é isenta)
  var parcela=(r2*l2)/100-((l2-l1)*r1)/100,via=r2*B/100-parcela;
  req(Number.isInteger(imp));
  var tab='Faixas da base de cálculo: até R$ '+inteiro(l1)+', isento; acima de R$ '+inteiro(l1)+' até R$ '+inteiro(l2)+', alíquota de '+r1+'%; acima de R$ '+inteiro(l2)+', alíquota de '+r2+'%. Cada alíquota incide somente sobre a parte da base que está dentro da respectiva faixa.';
  if(ask==='imposto'){
   return {key:'fx|imp|'+[l1,l2,r1,r2,B].join(),ctx:tab+' Uma base de cálculo é de R$ '+inteiro(B)+'.',pergunta:'O imposto devido, em reais, é',frag:function(t){return 'o imposto devido é '+t},
    certa:MO.K(fr(imp)),via2:brl(fr(Math.round(via*100),100)),dist:[M(B*r2/100,'Aplicou a alíquota maior sobre toda a base.'),M((B-l1)*r2/100,'Aplicou a alíquota maior sobre tudo o que passa da faixa isenta.'),M((B-l1)*r1/100,'Aplicou a alíquota menor sobre tudo o que passa da faixa isenta.'),M((l2-l1)*r1/100,'Tributou apenas a segunda faixa, esquecendo o que passa do limite superior.'),M((B-l2)*r2/100,'Tributou apenas o que passa do limite superior, esquecendo a faixa intermediária.'),M(B*(r1+r2)/200,'Aplicou a média das alíquotas sobre toda a base.')].filter(Boolean),ordem:'num',
    passos:['Faixa isenta (até '+inteiro(l1)+'): 0.','Faixa de '+r1+'%: '+r1+'% de ('+inteiro(l2)+' - '+inteiro(l1)+') = '+inteiro((l2-l1)*r1/100)+'.','Faixa de '+r2+'%: '+r2+'% de ('+inteiro(B)+' - '+inteiro(l2)+') = '+inteiro((B-l2)*r2/100)+'.','Total: '+inteiro(imp)+'.'],confere:'O imposto é '+brl(fr(imp))};
  }
  var ef=fr(Math.round(imp),B);req(pct(ef,2));
  return {key:'fx|ef|'+[l1,l2,r1,r2,B].join(),ctx:tab+' Uma base de cálculo é de R$ '+inteiro(B)+'.',pergunta:'A alíquota efetiva, isto é, o imposto dividido pela base de cálculo, é de',frag:function(t){return 'a alíquota efetiva é de '+t},
   certa:PC.K(ef),via2:pct(fr(Math.round(via*100),B*100),2),dist:[PC.C(fr(r2,100),'Respondeu a alíquota da última faixa.'),PC.C(fr((r1+r2),200),'Calculou a média simples das alíquotas das faixas.'),PC.C(fr(Math.round((B-l1)*r2/100),B),'Aplicou a alíquota maior sobre tudo o que passa da faixa isenta.'),PC.C(fr(Math.round((l2-l1)*r1/100),B),'Considerou o imposto apenas da faixa intermediária.'),PC.C(fr(Math.round(imp),B-l1),'Dividiu o imposto pela base descontada da faixa isenta.')].filter(Boolean),ordem:'num',
   passos:['Imposto pelas faixas: '+inteiro(imp)+'.','Alíquota efetiva: '+inteiro(imp)+' / '+inteiro(B)+' = '+pct(ef,2)+'.'],confere:'A alíquota efetiva é '+pct(ef,2)};
 }});

/* =====================================================================================================
   TI: REDES, BASES NUMÉRICAS, ARMAZENAMENTO E RAID */
function ip4(n){n=n>>>0;return [(n>>>24)&255,(n>>>16)&255,(n>>>8)&255,n&255].join('.')}
function IPK(n){n=n>>>0;return {t:ip4(n),n:n}}
function IPC(n,erro){n=n>>>0;return {t:ip4(n),n:n,erro:erro}}
function maskP(p){return p<=0?0:((0xFFFFFFFF<<(32-p))>>>0)}
function pot2(k){return Math.pow(2,k)}

def({id:'ti-subrede',nome:'Endereçamento IPv4: máscara, rede, broadcast e hosts',grupos:['redes'],
 verifica:'Via 1 usa operações bit a bit com a máscara; via 2 usa aritmética de blocos (tamanho 2^(32-p)) ou enumera os endereços do bloco.',
 formulas:[['Endereços de uma sub-rede /p','2^(32 - p), dos quais 2 não são utilizáveis (rede e broadcast)'],['Endereço de rede','IP AND máscara'],['Broadcast','IP OR (NOT máscara)']],
 cuidados:['Hosts utilizáveis = 2^(32 - p) - 2: o primeiro endereço é o da rede e o último é o de broadcast.'],
 gerar:function(R){
  var p=R.int(20,29),b0=R.pick([10,172,192]),b1=b0===172?R.int(16,31):(b0===192?168:R.int(0,255)),o=[b0,b1,R.int(0,255),R.int(1,254)];
  var ip=((o[0]<<24)|(o[1]<<16)|(o[2]<<8)|o[3])>>>0,sz=pot2(32-p),mk=maskP(p),net=(ip&mk)>>>0,bc=(ip|(~mk))>>>0;
  req(ip!==net&&ip!==bc);
  var ask=R.pick(['hosts','mask','bcast','rede','primeiro']),k=32-p,pas=['O prefixo /'+p+' deixa '+k+' bits para hosts, então cada bloco tem 2^'+k+' = '+inteiro(sz)+' endereços.'];
  var cert,via,dist,perg,frag;
  if(ask==='hosts'){
   var c=0;for(var a=net;a<net+sz;a++){if(a!==net&&a!==net+sz-1)c++}
   return {key:'sn|hosts|'+ip+'|'+p,ctx:'Um host recebeu o endereço IP '+ip4(ip)+'/'+p+'.',pergunta:'O número de endereços utilizáveis por hosts na sub-rede a que ele pertence é',frag:function(t){return 'o número de endereços utilizáveis por hosts na sub-rede a que ele pertence é '+t},
    certa:IT.K(fr(sz-2)),via2:inteiro(c),dist:[IT.C(fr(sz),'Esqueceu de excluir os endereços de rede e de broadcast.'),IT.C(fr(sz-1),'Excluiu apenas um dos dois endereços reservados.'),IT.C(fr(sz/2-2),'Usou um bit a mais para a rede (prefixo /'+(p+1)+').'),IT.C(fr(sz*2-2),'Usou um bit a menos para a rede (prefixo /'+(p-1)+').'),IT.C(fr(p*p),'Elevou o prefixo ao quadrado.'),IT.C(fr(sz-4),'Excluiu quatro endereços.')].filter(Boolean),ordem:'num',
    passos:pas.concat(['Hosts utilizáveis: '+inteiro(sz)+' - 2 = '+inteiro(sz-2)+'.']),confere:'Há '+inteiro(sz-2)+' endereços utilizáveis'};
  }
  if(ask==='mask'){
   via=(function(){var r=[];for(var i=0;i<4;i++){var bits=Math.max(0,Math.min(8,p-8*i));r.push(256-pot2(8-bits))}return r.join('.')})();
   perg='A máscara de sub-rede, em notação decimal, é';frag=function(t){return 'a máscara de sub-rede, em notação decimal, é '+t};
   cert=IPK(mk);dist=[IPC(maskP(p+1),'Usou um bit a mais na máscara (prefixo /'+(p+1)+').'),IPC(maskP(p-1),'Usou um bit a menos na máscara (prefixo /'+(p-1)+').'),IPC((~mk)>>>0,'Respondeu a máscara invertida (wildcard).'),IPC(maskP(32-p),'Trocou o número de bits de rede pelo de bits de host.'),IPC(maskP(p+2),'Usou dois bits a mais na máscara.'),IPC(maskP(p-2),'Usou dois bits a menos na máscara.')];
   pas.push('A máscara tem '+p+' bits 1 seguidos de '+k+' bits 0: '+ip4(mk)+'.');
  }else if(ask==='bcast'){
   via=ip4(Math.floor(ip/sz)*sz+sz-1);perg='O endereço de broadcast dessa sub-rede é';frag=function(t){return 'o endereço de broadcast dessa sub-rede é '+t};
   cert=IPK(bc);dist=[IPC(net,'Respondeu o endereço de rede, e não o de broadcast.'),IPC(bc-1,'Respondeu o último host utilizável, e não o broadcast.'),IPC(bc+1,'Respondeu o início da próxima sub-rede.'),IPC((ip|(~maskP(p+1)))>>>0,'Usou a máscara /'+(p+1)+' em vez de /'+p+'.'),IPC((ip|(~maskP(p-1)))>>>0,'Usou a máscara /'+(p-1)+' em vez de /'+p+'.'),IPC((ip|255)>>>0,'Colocou 255 apenas no último octeto, sem respeitar a máscara.')];
   pas.push('Rede: '+ip4(net)+'. Broadcast = rede + '+inteiro(sz)+' - 1 = '+ip4(bc)+'.');
  }else if(ask==='rede'){
   via=ip4(Math.floor(ip/sz)*sz);perg='O endereço de rede dessa sub-rede é';frag=function(t){return 'o endereço de rede dessa sub-rede é '+t};
   cert=IPK(net);dist=[IPC((ip&maskP(p+1))>>>0,'Usou a máscara /'+(p+1)+' em vez de /'+p+'.'),IPC((ip&maskP(p-1))>>>0,'Usou a máscara /'+(p-1)+' em vez de /'+p+'.'),IPC(bc,'Respondeu o broadcast, e não a rede.'),IPC(net+1,'Respondeu o primeiro host utilizável, e não a rede.'),IPC((ip&0xFFFFFF00)>>>0,'Zerou apenas o último octeto, sem respeitar a máscara.'),IPC(ip,'Respondeu o próprio endereço do host.')];
   pas.push('Rede = IP AND máscara = '+ip4(ip)+' AND '+ip4(mk)+' = '+ip4(net)+'.');
  }else{
   via=ip4(Math.floor(ip/sz)*sz+1);perg='O primeiro endereço utilizável para hosts dessa sub-rede é';frag=function(t){return 'o primeiro endereço utilizável para hosts dessa sub-rede é '+t};
   cert=IPK(net+1);dist=[IPC(net,'Respondeu o endereço de rede, que não é utilizável.'),IPC(bc-1,'Respondeu o último host utilizável.'),IPC(ip,'Respondeu o próprio endereço do host.'),IPC((ip&maskP(p+1))+1,'Usou a máscara /'+(p+1)+' em vez de /'+p+'.'),IPC((ip&maskP(p-1))+1,'Usou a máscara /'+(p-1)+' em vez de /'+p+'.'),IPC(net+2,'Pulou dois endereços a partir da rede.')];
   pas.push('Rede: '+ip4(net)+'. O primeiro host é o endereço seguinte: '+ip4(net+1)+'.');
  }
  return {key:'sn|'+ask+'|'+ip+'|'+p,ctx:'Um host recebeu o endereço IP '+ip4(ip)+'/'+p+'.',pergunta:perg,frag:frag,certa:cert,via2:via,dist:dist,ordem:'num',passos:pas,confere:'O endereço pedido é '+cert.t};
 }});

def({id:'ti-prefixo',nome:'Dimensionamento de sub-redes (prefixo)',grupos:['redes'],
 verifica:'Via 1 usa logaritmo de base 2 com arredondamento para cima; via 2 testa os prefixos um a um (ou enumera as sub-redes).',
 formulas:[['Bits de host para N hosts','menor h tal que 2^h - 2 >= N; prefixo = 32 - h'],['Sub-redes ao dividir /p em /q','2^(q - p)']],
 cuidados:['Ao pedir hosts, some os 2 endereços reservados (rede e broadcast) antes de procurar a potência de 2.'],
 gerar:function(R){
  var ask=R.pick(['hosts','sub','qtd']);
  if(ask==='hosts'){
   var N=R.pick([6,12,25,30,50,60,100,120,200,250,500,1000,2000]),h=0;while(pot2(h)-2<N)h++;var pc=32-h;
   var via=0;for(var p=30;p>=1;p--){if(pot2(32-p)-2>=N){via=p;break}}
   return {key:'pf|hosts|'+N,ctx:'Uma sub-rede IPv4 precisa comportar '+inteiro(N)+' hosts, e o menor bloco possível deve ser usado.',pergunta:'O maior prefixo (menor sub-rede) que atende a necessidade é',frag:function(t){return 'o maior prefixo que atende a necessidade é '+t},
    certa:{t:'/'+pc,n:pc},via2:'/'+via,dist:[{t:'/'+(pc+1),n:pc+1,erro:'Escolheu um bloco pequeno demais: um /'+(pc+1)+' comporta apenas '+inteiro(pot2(32-pc-1)-2)+' hosts utilizáveis.'},{t:'/'+(pc-1),n:pc-1,erro:'Usou um bloco maior que o necessário, o que desperdiça endereços.'},{t:'/'+(pc+2),n:pc+2,erro:'Usou um bloco menor ainda, que não comporta os hosts.'},{t:'/'+(pc-2),n:pc-2,erro:'Usou um bloco quatro vezes maior que o necessário.'},{t:'/'+(pc+3),n:pc+3,erro:'Errou a conta dos bits de host.'}].filter(function(o){return o.n>0&&o.n<=30}),ordem:'num',
    passos:['Hosts mais 2 endereços reservados: '+inteiro(N)+' + 2 = '+inteiro(N+2)+'.','Menor potência de 2 que comporta: 2^'+h+' = '+inteiro(pot2(h))+'.','Prefixo = 32 - '+h+' = /'+pc+'.'],confere:'O prefixo é /'+pc+' ('+inteiro(pot2(h)-2)+' hosts utilizáveis)'};
  }
  if(ask==='sub'){
   var p0=R.int(16,24),S=R.pick([3,5,6,9,10,14,20,30,50,60,100]),b=Math.ceil(Math.log2(S)),q=p0+b,v=0;while(pot2(v)<S)v++;
   return {key:'pf|sub|'+p0+'|'+S,ctx:'A rede 192.168.0.0/'+p0+' será dividida em, no mínimo, '+S+' sub-redes de mesmo tamanho.',pergunta:'O prefixo de cada sub-rede resultante é',frag:function(t){return 'o prefixo de cada sub-rede resultante é '+t},
    certa:{t:'/'+q,n:q},via2:'/'+(p0+v),dist:[{t:'/'+(q-1),n:q-1,erro:'Arredondou para baixo: com '+pot2(b-1)+' sub-redes não se chega a '+S+'.'},{t:'/'+(q+1),n:q+1,erro:'Usou um bit a mais, gerando mais sub-redes do que o necessário.'},{t:'/'+(p0+S),n:p0+S,erro:'Somou o número de sub-redes ao prefixo, em vez de somar os bits emprestados.'},{t:'/'+(q+2),n:q+2,erro:'Emprestou dois bits a mais que o necessário.'},{t:'/'+(q-2),n:q-2,erro:'Emprestou bits de menos.'}].filter(function(o){return o.n<=30&&o.n>=8}),ordem:'num',
    passos:['Bits emprestados: menor b com 2^b >= '+S+', isto é, b = '+b+' (2^'+b+' = '+pot2(b)+').','Novo prefixo: '+p0+' + '+b+' = /'+q+'.'],confere:'O prefixo é /'+q};
  }
  var p1=R.int(16,22),q1=p1+R.int(2,7),sb=0,cur=0,total=pot2(32-p1),tam=pot2(32-q1);while(cur<total){sb++;cur+=tam}
  return {key:'pf|qtd|'+p1+'|'+q1,ctx:'Uma rede /'+p1+' será dividida em sub-redes /'+q1+'.',pergunta:'O número de sub-redes /'+q1+' obtidas é',frag:function(t){return 'o número de sub-redes /'+q1+' obtidas é '+t},
   certa:IT.K(fr(pot2(q1-p1))),via2:inteiro(sb),dist:[IT.C(fr(pot2(q1-p1)-2),'Subtraiu 2 sub-redes, como se fossem hosts.'),IT.C(fr(q1-p1),'Respondeu o número de bits emprestados, e não 2 elevado a ele.'),IT.C(fr(pot2(q1-p1+1)),'Contou um bit a mais.'),IT.C(fr(pot2(q1-p1-1)),'Contou um bit a menos.'),IT.C(fr(pot2(32-q1)-2),'Respondeu o número de hosts por sub-rede.'),IT.C(fr((q1-p1)*(q1-p1)),'Elevou o número de bits ao quadrado, em vez de usar potência de 2.')].filter(Boolean),ordem:'num',
   passos:['Bits emprestados: '+q1+' - '+p1+' = '+(q1-p1)+'.','Número de sub-redes: 2^'+(q1-p1)+' = '+inteiro(pot2(q1-p1))+'.'],confere:'São '+inteiro(pot2(q1-p1))+' sub-redes'};
 }});

/* ---- bases numéricas ---- */
function binW(v,w){var s=v.toString(2);while(s.length<w)s='0'+s;return s}
function manualBin(v){if(v===0)return '0';var s='';while(v>0){s=(v%2)+s;v=Math.floor(v/2)}return s}
function manualDec(s){var r=0;for(var i=0;i<s.length;i++)r=r*2+(s.charAt(i)==='1'?1:0);return r}
function manualHex(v){var H='0123456789ABCDEF',s='';if(v===0)return '0';while(v>0){s=H.charAt(v%16)+s;v=Math.floor(v/16)}return s}
function manualHexDec(s){var H='0123456789ABCDEF',r=0;for(var i=0;i<s.length;i++)r=r*16+H.indexOf(s.charAt(i));return r}
function flipBit(s,i){return s.slice(0,i)+(s.charAt(i)==='1'?'0':'1')+s.slice(i+1)}
function TXT(t,erro){return {t:t,erro:erro}}
def({id:'ti-bases',nome:'Conversão entre bases numéricas',grupos:['infra'],
 verifica:'Via 1 usa as funções nativas de conversão; via 2 usa o algoritmo manual (divisões sucessivas ou soma das potências).',
 formulas:[['Decimal para binário','divisões sucessivas por 2, lendo os restos de baixo para cima'],['Hexadecimal','cada dígito vale 4 bits; A=10, B=11, C=12, D=13, E=14, F=15']],
 cuidados:['Os restos das divisões sucessivas são lidos do último para o primeiro.'],
 gerar:function(R){
  var ask=R.pick(['d2b','b2d','h2d','d2h','soma','b2h']),v=R.int(23,250),w=Math.max(8,v.toString(2).length),cert,via,dist,ctx,perg,frag,pas;
  var hx=function(x){return x.toString(16).toUpperCase()};
  if(ask==='d2b'){
   cert=binW(v,8);via=('00000000'+manualBin(v)).slice(-8);perg='Em binário (8 bits), o número decimal '+v+' é';ctx='';frag=function(t){return 'Em binário (8 bits), o número decimal '+v+' é '+t};
   dist=[TXT(binW(v+1,8),'Errou o último resto: representa '+(v+1)+'.'),TXT(binW(v-1,8),'Errou o último resto: representa '+(v-1)+'.'),TXT(cert.split('').reverse().join(''),'Leu os restos da divisão do primeiro para o último, invertendo a ordem dos bits.'),TXT(flipBit(cert,R.int(2,6)),'Trocou um bit no meio do número.'),TXT(binW(255-v,8),'Respondeu o complemento (bits invertidos).'),TXT(binW((v*2)&255,8),'Deslocou os bits uma posição à esquerda (multiplicou por 2).')];
   pas=['Divisões sucessivas por 2 de '+v+' dão, lidas de baixo para cima, '+manualBin(v)+'.','Com 8 bits: '+cert+'.'];
  }else if(ask==='b2d'){
   var bs=binW(v,8);cert=String(v);via=String(manualDec(bs));perg='O número binário '+bs+', em decimal, é';ctx='';frag=function(t){return 'O número binário '+bs+', em decimal, é '+t};
   dist=[TXT(String(manualDec(bs.split('').reverse().join(''))),'Leu os bits de trás para a frente.'),TXT(String(v+1),'Errou o peso do bit menos significativo.'),TXT(String(v-1),'Errou o peso do bit menos significativo.'),TXT(String(255-v),'Respondeu o complemento do número.'),TXT(String(v+16),'Somou um peso de 16 a mais.'),TXT(String(v-16),'Esqueceu o peso 16.'),TXT(String(v*2),'Deslocou os bits uma posição.')];
   var termos=[];for(var i=0;i<8;i++)if(bs.charAt(i)==='1')termos.push(pot2(7-i));pas=['Soma das potências de 2 dos bits 1: '+termos.join(' + ')+' = '+v+'.'];
  }else if(ask==='h2d'){
   var hs=hx(v);cert=String(v);via=String(manualHexDec(hs));perg='O número hexadecimal '+hs+', em decimal, é';ctx='';frag=function(t){return 'O número hexadecimal '+hs+', em decimal, é '+t};
   var hi=Math.floor(v/16),lo=v%16;
   dist=[TXT(String(lo*16+hi),'Trocou a ordem dos dígitos hexadecimais.'),TXT(String(hi*10+lo),'Tratou o número como se os dígitos fossem decimais (base 10).'),TXT(String(hi*8+lo),'Usou o peso 8 no dígito mais significativo.'),TXT(String(v+16),'Somou um peso de 16 a mais.'),TXT(String(v-16),'Esqueceu um peso de 16.'),TXT(String(hi*16+lo+1),'Contou o dígito menos significativo a mais.')];
   pas=['Dígitos: '+hs.charAt(0)+' = '+hi+' e '+hs.charAt(1)+' = '+lo+' (A=10, B=11, C=12, D=13, E=14, F=15).',hi+' x 16 + '+lo+' = '+v+'.'];
  }else if(ask==='d2h'){
   cert=hx(v);via=manualHex(v);perg='Em hexadecimal, o número decimal '+v+' é';ctx='';frag=function(t){return 'Em hexadecimal, o número decimal '+v+' é '+t};
   var q=Math.floor(v/16),r=v%16;
   dist=[TXT(hx(r*16+q),'Trocou a ordem dos dígitos.'),TXT(hx(v+1),'Errou o resto da divisão por 16.'),TXT(hx(v-1),'Errou o resto da divisão por 16.'),TXT(String(q)+String(r),'Escreveu quociente e resto em decimal, sem converter os valores de 10 a 15 em letras.'),TXT(hx(v+16),'Errou o quociente da divisão por 16.'),TXT(hx(Math.floor(v/8)*16+v%8),'Dividiu por 8 em vez de por 16.')];
   pas=[v+' / 16 = '+q+' com resto '+r+'.','Quociente '+q+' = '+hx(q)+' e resto '+r+' = '+hx(r)+', logo '+cert+'.'];
  }else if(ask==='soma'){
   var a=R.int(9,90),b2=R.int(9,100),s=a+b2;req(s<256);var as=binW(a,8),bs2=binW(b2,8);
   cert=binW(s,8);via=binW(manualDec(manualBin(a))+manualDec(manualBin(b2)),8);perg='A soma dos números binários '+as+' e '+bs2+' é';ctx='';frag=function(t){return 'A soma dos números binários '+as+' e '+bs2+' é '+t};
   dist=[TXT(binW(a^b2,8),'Somou bit a bit sem propagar o "vai um".'),TXT(binW(a|b2,8),'Fez o OU lógico em vez da soma.'),TXT(binW(s+1,8),'Propagou um "vai um" a mais.'),TXT(binW(s-1,8),'Perdeu um "vai um".'),TXT(binW(Math.abs(a-b2),8),'Subtraiu em vez de somar.'),TXT(binW(s^(1<<R.int(2,6)),8),'Errou um "vai um" no meio da soma.')];
   pas=[as+' = '+a+' e '+bs2+' = '+b2+'.','Soma: '+a+' + '+b2+' = '+s+' = '+cert+' em binário.'];
  }else{
   var bs3=binW(v,8);cert=hx(v).length<2?'0'+hx(v):hx(v);via=(manualHex(manualDec(bs3))+'');if(via.length<2)via='0'+via;perg='O número binário '+bs3+', em hexadecimal, é';ctx='';frag=function(t){return 'O número binário '+bs3+', em hexadecimal, é '+t};
   var n1=bs3.slice(0,4),n2=bs3.slice(4),g=function(x){return hx(parseInt(x,2))};
   dist=[TXT(g(n2)+g(n1),'Trocou a ordem dos dois grupos de 4 bits.'),TXT(String(parseInt(n1,2))+String(parseInt(n2,2)),'Converteu cada grupo de 4 bits para decimal, sem usar as letras de A a F.'),TXT(g(flipBit(n1,3))+g(n2),'Errou o peso do bit menos significativo do primeiro grupo.'),TXT(g(n1)+g(flipBit(n2,3)),'Errou o peso do bit menos significativo do segundo grupo.'),TXT(hx(v+1).padStart(2,'0'),'Errou o último dígito.'),TXT(hx(255-v).padStart(2,'0'),'Respondeu o complemento do número.')];
   pas=['Grupos de 4 bits: '+n1+' = '+g(n1)+' e '+n2+' = '+g(n2)+'.','Hexadecimal: '+cert+'.'];
  }
  var dd=dist.filter(function(o){return o.t&&o.t!==cert});
  return {key:'bs|'+ask+'|'+v+'|'+(ask==='soma'?perg:''),ctx:'',pergunta:perg,frag:frag,pref:'',certa:{t:cert},via2:via,dist:dd,ordem:'fixa',passos:pas,confere:'O valor pedido é '+cert};
 }});

def({id:'ti-armazenamento',nome:'Armazenamento e taxa de transferência',grupos:['infra'],
 verifica:'Transferência: via 1 converte o arquivo para bits; via 2 converte o link para bytes por segundo. Capacidade: via 1 divide; via 2 vai enchendo o disco arquivo a arquivo.',
 formulas:[['Tempo de transferência','tamanho em bits / velocidade em bits por segundo (1 byte = 8 bits)'],['Quantidade que cabe','capacidade / tamanho de cada arquivo, arredondado para baixo']],
 cuidados:['Velocidades de rede vêm em bits por segundo (Mbps) e arquivos em bytes (MB): converta antes de dividir.'],
 gerar:function(R){
  if(R.bool(.55)){
   var Sp=R.pick([8,16,40,64,80,100,200,400,800]),M2=R.pick([5,10,20,25,50,100,125,200,250,400,500]),t=fr(8*M2,Sp);req(numTxt(t,2));
   var via=dv(fr(M2),dv(fr(Sp),fr(8)));
   return {key:'ar|t|'+Sp+'|'+M2,ctx:'Um arquivo de '+inteiro(M2)+' MB (megabytes) é enviado por um enlace de '+inteiro(Sp)+' Mbps (megabits por segundo). Considere 1 byte = 8 bits, 1 MB = 8 Mb e desconsidere qualquer sobrecarga de protocolo.',pergunta:'O tempo mínimo de transferência, em segundos, é',frag:function(x){return 'o tempo mínimo de transferência é '+x+' segundos'},
    certa:NU.K(t),via2:numTxt(via,2),dist:[NU.C(fr(M2,Sp),'Não converteu bytes em bits: dividiu megabytes por megabits por segundo.'),NU.C(fr(M2*Sp,8),'Multiplicou o tamanho pela velocidade.'),NU.C(fr(64*M2,Sp),'Multiplicou por 8 duas vezes.'),NU.C(fr(8*Sp,M2),'Inverteu a divisão (velocidade sobre tamanho).'),NU.C(fr(M2,Sp*8),'Dividiu por 8 em vez de multiplicar.'),NU.C(fr(8*M2*1024,Sp*1000),'Misturou potências de 1.024 e de 1.000 sem necessidade.')].filter(Boolean),ordem:'num',
    passos:['Tamanho em megabits: '+inteiro(M2)+' x 8 = '+inteiro(M2*8)+' Mb.','Tempo: '+inteiro(M2*8)+' / '+inteiro(Sp)+' = '+numTxt(t,2)+' s.'],confere:'O tempo é '+numTxt(t,2)+' segundos'};
  }
  var G=R.pick([2,4,8,16,32,64,128,256]),X=R.pick([3,5,6,12,20,24,40,48,100]),cap=G*1024,cert=Math.floor(cap/X);
  var cnt=0,used=0;while(used+X<=cap){used+=X;cnt++}
  return {key:'ar|c|'+G+'|'+X,ctx:'Um disco tem capacidade de '+G+' GB. Cada fotografia ocupa '+X+' MB. Considere 1 GB = 1.024 MB.',pergunta:'O número máximo de fotografias inteiras que cabem no disco é',frag:function(t){return 'o número máximo de fotografias inteiras que cabem no disco é '+t},
   certa:IT.K(fr(cert)),via2:inteiro(cnt),dist:[IT.C(fr(Math.floor(G*1000/X)),'Usou 1 GB = 1.000 MB, mas o enunciado define 1.024.'),IT.C(fr(Math.ceil(cap/X)),'Arredondou para cima, contando uma fotografia que não cabe inteira.'),IT.C(fr(Math.floor(G/X)),'Dividiu gigabytes por megabytes sem converter a unidade.'),IT.C(fr(Math.floor(cap*8/X)),'Multiplicou a capacidade por 8 sem necessidade.'),IT.C(fr(Math.floor(cap/X)-1),'Descontou uma fotografia por engano.'),IT.C(fr(Math.floor(cap/X)+1),'Contou uma fotografia a mais.')].filter(Boolean),ordem:'num',
   passos:['Capacidade em MB: '+G+' x 1.024 = '+inteiro(cap)+'.','Fotografias inteiras: '+inteiro(cap)+' / '+X+' = '+inteiro(cert)+', com sobra de '+inteiro(cap-cert*X)+' MB.'],confere:'Cabem '+inteiro(cert)+' fotografias'};
 }});

def({id:'ti-raid',nome:'RAID: capacidade útil e tolerância a falhas',grupos:['infra'],
 verifica:'Capacidade: via 1 usa a fórmula do nível; via 2 percorre as faixas (stripes) contando blocos de dados e de paridade. Tolerância: via 1 usa a regra do nível; via 2 testa todas as combinações de discos falhos.',
 formulas:[['RAID 0','n x c (sem redundância)'],['RAID 1','c (espelhamento)'],['RAID 5','(n - 1) x c, tolera 1 falha'],['RAID 6','(n - 2) x c, tolera 2 falhas'],['RAID 10','(n / 2) x c, tolera ao menos 1 falha']],
 cuidados:['RAID 0 não é redundante: a falha de qualquer disco perde os dados.','No RAID 10, a segunda falha só é suportada se cair em um par diferente.'],
 gerar:function(R){
  var nivel=R.pick([0,1,5,6,10]),n=nivel===1?2:(nivel===5?R.int(3,8):(nivel===6?R.int(4,8):(nivel===10?R.pick([4,6,8]):R.int(2,6)))),c=R.pick([1,2,4,6,8,10,12,16]);
  var ask=R.pick(['cap','falhas']);
  var cap={0:n*c,1:c,5:(n-1)*c,6:(n-2)*c,10:n/2*c}[nivel];
  var fal={0:0,1:n-1,5:1,6:2,10:1}[nivel];
  var nome='RAID '+nivel;
  var ctxA='Um arranjo '+nome+' é montado com '+n+' discos idênticos de '+c+' TB cada'+(nivel===1?', todos espelhando os mesmos dados':'')+'.';
  if(ask==='cap'){
   var dados=0,paridade={0:0,1:n-1,5:1,6:2,10:n/2}[nivel];
   for(var s=0;s<n;s++){for(var d=0;d<n;d++){var isPar=nivel===5?(d===s%n):(nivel===6?(d===s%n||d===(s+1)%n):false);if(!isPar)dados++}}
   var porStripe=nivel===1?1:(nivel===10?n/2:null),blocos=porStripe!==null?porStripe*n:dados;
   var via=blocos*c/n;
   var Cap=function(x,erro){return x>0&&x!==cap?{t:inteiro(x),n:x,erro:erro}:null};
   return {key:'rd|cap|'+[nivel,n,c].join(),ctx:ctxA,pergunta:'A capacidade útil do arranjo, em TB, é',frag:function(t){return 'a capacidade útil do arranjo é '+t+' TB'},
    certa:{t:inteiro(cap),n:cap},via2:inteiro(via),dist:[Cap(n*c,'Somou a capacidade de todos os discos, sem descontar a redundância.'),Cap((n-1)*c,'Aplicou a fórmula do RAID 5 (um disco de paridade).'),Cap((n-2)*c,'Aplicou a fórmula do RAID 6 (dois discos de paridade).'),Cap(c,'Considerou apenas a capacidade de um disco (espelhamento total).'),Cap(n/2*c,'Aplicou a fórmula do RAID 1+0 (metade da capacidade bruta).'),Cap(n*c-2*c+c,'Descontou a redundância de forma incorreta.'),Cap(2*c,'Considerou apenas dois discos.')].filter(Boolean),ordem:'num',
    passos:['Capacidade bruta: '+n+' x '+c+' = '+inteiro(n*c)+' TB.',{0:'RAID 0 não tem redundância: toda a capacidade é útil.',1:'No RAID 1 todos os discos guardam o mesmo dado: a capacidade útil é a de um disco.',5:'RAID 5 usa o equivalente a um disco para paridade: (n - 1) x c.',6:'RAID 6 usa o equivalente a dois discos para paridade: (n - 2) x c.',10:'RAID 10 espelha pares de discos: metade da capacidade bruta.'}[nivel],'Capacidade útil: '+inteiro(cap)+' TB.'],confere:'A capacidade útil é '+inteiro(cap)+' TB'};
  }
  var sobrevive=function(f){
   if(nivel===0)return f.length===0;
   if(nivel===1)return f.length<n;
   if(nivel===5)return f.length<=1;
   if(nivel===6)return f.length<=2;
   for(var i=0;i<n;i+=2){if(f.indexOf(i)>=0&&f.indexOf(i+1)>=0)return false}return true;
  };
  var comb=function(k,ini,acc,fn){if(acc.length===k)return fn(acc);for(var i=ini;i<n;i++){acc.push(i);var r=comb(k,i+1,acc,fn);acc.pop();if(r===false)return false}return true};
  var via2=0;for(var k=1;k<=n;k++){var todos=comb(k,0,[],function(f){return sobrevive(f)});if(todos)via2=k;else break}
  var F=function(x,erro){return x>=0&&x!==fal?{t:String(x),n:x,erro:erro}:null};
  return {key:'rd|fal|'+[nivel,n].join(),ctx:'Um arranjo '+nome+' é montado com '+n+' discos idênticos'+(nivel===1?', todos espelhando os mesmos dados':'')+'.',pergunta:'O maior número de discos que podem falhar ao mesmo tempo, em qualquer combinação, sem perda de dados é',frag:function(t){return 'o maior número de discos que podem falhar ao mesmo tempo, em qualquer combinação, sem perda de dados é '+t},
   certa:{t:String(fal),n:fal},via2:String(via2),dist:[F(0,'Considerou que não há tolerância a falhas.'),F(1,'Considerou tolerância a uma falha, como no RAID 5.'),F(2,'Considerou tolerância a duas falhas, como no RAID 6.'),F(n/2,'Considerou que metade dos discos pode falhar, o que só vale se as falhas caírem em pares diferentes.'),F(n-1,'Considerou que todos menos um podem falhar, como no espelhamento total.'),F(3,'Superestimou a tolerância do arranjo.')].filter(Boolean),ordem:'num',
   passos:[{0:'RAID 0 divide os dados sem redundância: a falha de qualquer disco perde tudo.',1:'No RAID 1 todos os discos têm uma cópia completa: sobrevive enquanto restar um.',5:'RAID 5 tem paridade distribuída equivalente a um disco: tolera 1 falha.',6:'RAID 6 tem paridade dupla: tolera 2 falhas.',10:'No RAID 10, com falhas em qualquer combinação, só se garante 1 falha: duas no mesmo par espelhado perdem dados.'}[nivel]],confere:'O valor pedido é '+fal};
 }});

/* =====================================================================================================
   TI: DISPONIBILIDADE, PONTOS DE FUNÇÃO, COMPLEXIDADE, PERT, CAMINHO CRÍTICO E VALOR AGREGADO */
function MS(x,erro){return MO.C(fr(Math.round(x*100),100),erro)}

def({id:'ti-disponibilidade',nome:'Disponibilidade de serviços',grupos:['governanca','infra'],
 verifica:'Série: via 1 multiplica as disponibilidades; via 2 usa 1 - P(alguma falha) por inclusão e exclusão. Paralelo: via 1 usa 1 - produto das indisponibilidades; via 2 usa a união a + b - a x b. MTBF/MTTR: via 1 usa MTBF/(MTBF+MTTR); via 2 usa 1 - MTTR/(MTBF+MTTR). Indisponibilidade anual: via 1 em horas; via 2 em minutos.',
 formulas:[['Disponibilidade','MTBF / (MTBF + MTTR)'],['Componentes em série','produto das disponibilidades'],['Componentes redundantes em paralelo','1 - produto das indisponibilidades']],
 cuidados:['Em série o conjunto fica menos disponível que o pior componente; em paralelo, mais disponível que o melhor.'],
 gerar:function(R){
  var ask=R.pick(['serie','paralelo','down','mtbf']);
  if(ask==='serie'||ask==='paralelo'){
   var a1=R.pick([80,90,95,96,98,99]),a2=R.pick([50,60,70,80,90,95,99]),A1=fr(a1,100),A2=fr(a2,100),U1=sub(fr(1),A1),U2=sub(fr(1),A2);
   var ser=mul(A1,A2),par=sub(fr(1),mul(U1,U2)),v1=ask==='serie'?ser:par;req(pct(v1,2));
   var via=ask==='serie'?sub(fr(1),sub(add(U1,U2),mul(U1,U2))):sub(add(A1,A2),mul(A1,A2));
   var dist=ask==='serie'?[PC.C(par,'Calculou a disponibilidade de componentes em paralelo (redundantes).'),PC.C(fr(Math.min(a1,a2),100),'Respondeu a do pior componente, ignorando o efeito da combinação.'),PC.C(fr(a1+a2,200),'Calculou a média das disponibilidades.'),PC.C(sub(fr(1),mul(U1,U2)),'Usou 1 menos o produto das indisponibilidades.'),PC.C(fr(Math.max(a1,a2),100),'Respondeu a do melhor componente.'),PC.C(sub(A1,U2),'Subtraiu a indisponibilidade em vez de multiplicar.')]
    :[PC.C(ser,'Calculou a disponibilidade de componentes em série.'),PC.C(fr(Math.max(a1,a2),100),'Respondeu a do melhor componente, ignorando a redundância.'),PC.C(fr(a1+a2,200),'Calculou a média das disponibilidades.'),PC.C(mul(U1,U2),'Respondeu a indisponibilidade do conjunto, e não a disponibilidade.'),PC.C(fr(Math.min(a1,a2),100),'Respondeu a do pior componente.'),PC.C(add(U1,U2),'Somou as indisponibilidades.')];
   return {key:'dp|'+ask+'|'+a1+'|'+a2,ctx:'Um serviço depende de dois componentes independentes, um com disponibilidade de '+a1+'% e outro de '+a2+'%'+(ask==='serie'?', ligados em série: o serviço só funciona se os dois funcionarem.':', ligados em paralelo, como redundância: o serviço funciona se pelo menos um deles funcionar.'),pergunta:'A disponibilidade do serviço é de',frag:function(t){return 'a disponibilidade do serviço é de '+t},
    certa:PC.K(v1),via2:pct(via,2),dist:dist.filter(Boolean),ordem:'num',
    passos:ask==='serie'?['Em série, multiplicam-se as disponibilidades: '+numTxt(A1,2)+' x '+numTxt(A2,2)+' = '+numTxt(ser,4)+'.','Em percentual: '+pct(ser,2)+'.']:['Indisponibilidades: '+numTxt(U1,2)+' e '+numTxt(U2,2)+'. O serviço só cai se os dois caírem: '+numTxt(U1,2)+' x '+numTxt(U2,2)+' = '+numTxt(mul(U1,U2),4)+'.','Disponibilidade: 1 - '+numTxt(mul(U1,U2),4)+' = '+numTxt(par,4)+', ou seja, '+pct(par,2)+'.'],confere:'A disponibilidade é '+pct(v1,2)};
  }
  if(ask==='down'){
   var A=R.pick([97,98,99,99.5,99.9,99.95]),AF=dec(String(A)).n===0n?fr(0):dv(dec(String(A)),fr(100)),U=sub(fr(1),AF),hrs=mul(U,fr(8760));req(numTxt(hrs,3));
   var min=mul(U,fr(525600));
   return {key:'dp|down|'+A,ctx:'Um serviço tem disponibilidade contratada de '+numTxt(dec(String(A)),2)+'% ao longo do ano. Considere um ano de 365 dias, isto é, 8.760 horas.',pergunta:'O tempo máximo de indisponibilidade no ano, em horas, é',frag:function(t){return 'o tempo máximo de indisponibilidade no ano é '+t+' horas'},
    certa:NU.K(hrs),via2:numTxt(dv(min,fr(60)),3),dist:[NU.C(mul(AF,fr(8760)),'Calculou o tempo disponível, e não o indisponível.'),NU.C(mul(U,fr(365)),'Multiplicou pela quantidade de dias em vez de horas.'),NU.C(mul(U,fr(525600)),'Deixou o resultado em minutos.'),NU.C(mul(U,fr(730)),'Usou as horas de um mês, e não as de um ano.'),NU.C(mul(U,fr(87600)),'Errou a posição da vírgula (multiplicou por 87.600).'),NU.C(mul(U,fr(876)),'Errou a posição da vírgula (multiplicou por 876).')].filter(Boolean),ordem:'num',
    passos:['Indisponibilidade: 1 - '+numTxt(AF,4)+' = '+numTxt(U,4)+'.','Horas: '+numTxt(U,4)+' x 8.760 = '+numTxt(hrs,3)+'.'],confere:'O tempo máximo é '+numTxt(hrs,3)+' horas'};
  }
  var T=R.pick([100,200,400,500,1000]),Ap=R.pick([90,95,96,98,99]),mtbf=T*Ap/100,mttr=T-mtbf;req(Number.isInteger(mtbf)&&Number.isInteger(mttr)&&mttr>0);
  var Ad=fr(mtbf,mtbf+mttr);
  return {key:'dp|mtbf|'+mtbf+'|'+mttr,ctx:'Um servidor tem tempo médio entre falhas (MTBF) de '+inteiro(mtbf)+' horas e tempo médio de reparo (MTTR) de '+inteiro(mttr)+' horas'+(mttr===1?'':'')+'.',pergunta:'A disponibilidade do servidor é de',frag:function(t){return 'a disponibilidade do servidor é de '+t},
   certa:PC.K(Ad),via2:pct(sub(fr(1),fr(mttr,mtbf+mttr)),2),dist:[PC.C(fr(mtbf,mttr*100),'Dividiu o MTBF pelo MTTR, sem somar o reparo ao denominador.'),PC.C(fr(mttr,mtbf+mttr),'Respondeu a indisponibilidade, e não a disponibilidade.'),PC.C(fr(mtbf,mtbf-mttr),'Subtraiu o MTTR do denominador.'),PC.C(fr(mtbf+mttr,mtbf*2),'Montou a razão com o numerador errado.'),PC.C(fr(mtbf-mttr,mtbf+mttr),'Subtraiu o MTTR do numerador.'),PC.C(sub(fr(1),fr(mttr,mtbf)),'Dividiu o MTTR apenas pelo MTBF.')].filter(Boolean),ordem:'num',
   passos:['Disponibilidade = MTBF / (MTBF + MTTR) = '+inteiro(mtbf)+' / ('+inteiro(mtbf)+' + '+inteiro(mttr)+') = '+inteiro(mtbf)+' / '+inteiro(mtbf+mttr)+' = '+pct(Ad,2)+'.'],confere:'A disponibilidade é '+pct(Ad,2)};
 }});

var PFP={EE:{b:3,m:4,a:6},SE:{b:4,m:5,a:7},CE:{b:3,m:4,a:6},ALI:{b:7,m:10,a:15},AIE:{b:5,m:7,a:10}};
var PFN={EE:'entradas externas (EE)',SE:'saídas externas (SE)',CE:'consultas externas (CE)',ALI:'arquivos lógicos internos (ALI)',AIE:'arquivos de interface externa (AIE)'};
var PFS={EE:'entrada externa (EE)',SE:'saída externa (SE)',CE:'consulta externa (CE)',ALI:'arquivo lógico interno (ALI)',AIE:'arquivo de interface externa (AIE)'};
var CPX={b:'baixa',m:'média',a:'alta'};
def({id:'ti-pontos-funcao',nome:'Análise de pontos de função (simplificada)',grupos:['engsw'],
 verifica:'Via 1 multiplica quantidade por peso em cada grupo; via 2 percorre as funções uma a uma somando o peso de cada uma em uma tabela de consulta.',
 formulas:[['PF não ajustados','soma de (quantidade x peso da complexidade) de EE, SE, CE, ALI e AIE'],['PF ajustados','PF não ajustados x fator de ajuste'],['Esforço','PF ajustados x horas por PF']],
 cuidados:['O peso depende do tipo da função e da complexidade: a tabela vem no enunciado.'],
 gerar:function(R){
  var tipos=R.sample(['EE','SE','CE','ALI','AIE'],R.int(3,4)),itens=[];
  tipos.forEach(function(t){var cs=R.sample(['b','m','a'],R.int(1,2));cs.forEach(function(c){itens.push({t:t,c:c,q:R.int(1,6)})})});
  var bruto=0;itens.forEach(function(i){bruto+=i.q*PFP[i.t][i.c]});
  var via=0;itens.forEach(function(i){for(var k=0;k<i.q;k++)via+=PFP[i.t][i.c]});
  var ask=R.pick(['bruto','ajust','esforco']),s=R.pick([20,30,35,40,45,50]),vaf=fr(65+s,100),hpf=R.pick([4,6,8,10]);
  var aj=mul(fr(bruto),vaf),ef=mul(aj,fr(hpf));
  var tab='Pesos (baixa, média, alta): EE 3, 4 e 6; SE 4, 5 e 7; CE 3, 4 e 6; ALI 7, 10 e 15; AIE 5, 7 e 10.';
  var lista=itens.map(function(i){return i.q+' '+(i.q===1?PFS[i.t]:PFN[i.t])+' de complexidade '+CPX[i.c]}).join('; ');
  var ctx='Em um sistema, foram identificadas: '+lista+'. '+tab;
  var cert,viaT,perg,dist,pas;
  var mediaT=0;itens.forEach(function(i){mediaT+=i.q*PFP[i.t].m});
  var semArq=0;itens.forEach(function(i){if(i.t!=='ALI'&&i.t!=='AIE')semArq+=i.q*PFP[i.t][i.c]});
  var soQ=0;itens.forEach(function(i){soQ+=i.q});
  if(ask==='bruto'){
   cert=fr(bruto);viaT=inteiro(via);perg='O total de pontos de função não ajustados é';
   dist=[IT.C(fr(mediaT),'Aplicou o peso de complexidade média a todas as funções.'),IT.C(fr(semArq),'Desconsiderou os arquivos lógicos (ALI e AIE).'),IT.C(fr(soQ),'Contou apenas a quantidade de funções, sem os pesos.'),IT.C(fr(bruto+itens[0].q*PFP[itens[0].t][itens[0].c]),'Contou duas vezes a primeira função.'),IT.C(fr(bruto-itens[itens.length-1].q*PFP[itens[itens.length-1].t][itens[itens.length-1].c]),'Esqueceu a última função da lista.'),IT.C(fr(bruto*2),'Dobrou o total.')];
   pas=itens.map(function(i){return i.q+' x '+PFP[i.t][i.c]+' ('+i.t+', '+CPX[i.c]+') = '+(i.q*PFP[i.t][i.c])+'.'}).concat(['Total: '+bruto+'.']);
  }else{
   var vtxt='O fator de ajuste é 0,65 + 0,01 x S, em que S é a soma dos graus de influência das características gerais, e S = '+s+'.';
   ctx+=' '+vtxt+(ask==='esforco'?' A produtividade é de '+hpf+' horas por ponto de função ajustado.':'');
   var DN=mkF(function(x){return numTxt(x,2)});
   if(ask==='ajust'){cert=aj;viaT=numTxt(mul(fr(bruto),fr(65+s,100)),2);perg='O total de pontos de função ajustados é';
    dist=[DN.C(mul(fr(bruto),fr(s,100)),'Usou 0,01 x S como fator, sem somar 0,65.'),DN.C(add(fr(bruto),fr(s,100)),'Somou o fator ao total em vez de multiplicar.'),DN.C(mul(fr(bruto),fr(65+s)),'Usou 65 + S sem dividir por 100.'),DN.C(fr(bruto),'Não aplicou o fator de ajuste.'),DN.C(mul(fr(bruto),add(fr(1),vaf)),'Somou 1 ao fator antes de multiplicar.'),DN.C(dv(fr(bruto),vaf),'Dividiu pelo fator em vez de multiplicar.')];
    pas=['PF não ajustados: '+bruto+'.','Fator de ajuste: 0,65 + 0,01 x '+s+' = '+numTxt(vaf,2)+'.','PF ajustados: '+bruto+' x '+numTxt(vaf,2)+' = '+numTxt(aj,2)+'.'];
    return {key:'pf|aj|'+lista+'|'+s,ctx:ctx,pergunta:perg,frag:function(t){return 'o total de pontos de função ajustados é '+t},certa:DN.K(cert),via2:viaT,dist:dist.filter(Boolean),ordem:'num',passos:pas,confere:'O total ajustado é '+numTxt(aj,2)};
   }
   cert=ef;viaT=numTxt(mul(mul(fr(65+s,100),fr(hpf)),fr(via)),2);perg='O esforço estimado, em horas, é';
   dist=[DN.C(mul(fr(bruto),fr(hpf)),'Multiplicou os PF não ajustados pela produtividade, sem o fator de ajuste.'),DN.C(aj,'Respondeu os PF ajustados, sem converter em horas.'),DN.C(dv(aj,fr(hpf)),'Dividiu os PF ajustados pela produtividade.'),DN.C(mul(mul(fr(bruto),fr(s,100)),fr(hpf)),'Usou 0,01 x S como fator, sem somar 0,65.'),DN.C(mul(aj,fr(hpf*2)),'Dobrou a produtividade.'),DN.C(mul(fr(bruto),fr(65+s)),'Usou 65 + S sem dividir por 100, e esqueceu a produtividade.')];
   pas=['PF não ajustados: '+bruto+'.','Fator de ajuste: 0,65 + 0,01 x '+s+' = '+numTxt(vaf,2)+'.','PF ajustados: '+numTxt(aj,2)+'.','Esforço: '+numTxt(aj,2)+' x '+hpf+' = '+numTxt(ef,2)+' horas.'];
   return {key:'pf|ef|'+lista+'|'+s+'|'+hpf,ctx:ctx,pergunta:perg,frag:function(t){return 'o esforço estimado é '+t+' horas'},certa:DN.K(cert),via2:viaT,dist:dist.filter(Boolean),ordem:'num',passos:pas,confere:'O esforço é '+numTxt(ef,2)+' horas'};
  }
  return {key:'pf|br|'+lista,ctx:ctx,pergunta:perg,frag:function(t){return 'o total de pontos de função não ajustados é '+t},certa:IT.K(cert),via2:viaT,dist:dist.filter(Boolean),ordem:'num',passos:pas,confere:'O total é '+bruto};
 }});

def({id:'ti-complexidade',nome:'Contagem de operações e complexidade',grupos:['logprog'],
 verifica:'Via 1 usa a fórmula fechada; via 2 executa o laço (ou a busca) passo a passo e conta.',
 formulas:[['Laços aninhados independentes','n x n execuções'],['Laço interno começando em i','n + (n-1) + ... + 1 = n(n+1)/2'],['Laço que dobra a variável','log2(n) execuções quando n é potência de 2'],['Busca binária (pior caso)','floor(log2(n)) + 1 comparações']],
 cuidados:['Conte quantas vezes a instrução executa, e não apenas a ordem de grandeza.'],
 gerar:function(R){
  var ask=R.pick(['duplo','triang','dobra','binaria']),n,cert,via,perg,ctx,dist,pas;
  if(ask==='duplo'){n=R.int(5,40);cert=n*n;via=0;for(var i=1;i<=n;i++)for(var j=1;j<=n;j++)via++;
   ctx='Um algoritmo executa uma instrução X dentro de dois laços aninhados: o externo varia i de 1 até n e o interno varia j de 1 até n.';perg='Para n = '+n+', o número de vezes que a instrução X é executada é';
   dist=[n*(n+1)/2,n*(n-1)/2,2*n,n,n*n*n,n*n+n].map(function(v,k){return IT.C(fr(v),['Contou como se o laço interno começasse em i.','Contou como se o laço interno terminasse antes do último valor.','Somou os dois laços em vez de multiplicá-los.','Contou apenas um dos laços.','Contou como se houvesse três laços.','Somou n ao quadrado.'][k])});
   pas=['O laço externo executa '+n+' vezes e, em cada uma, o interno executa '+n+' vezes.',n+' x '+n+' = '+inteiro(cert)+'.'];
  }else if(ask==='triang'){n=R.int(5,40);cert=n*(n+1)/2;via=0;for(var i2=1;i2<=n;i2++)for(var j2=i2;j2<=n;j2++)via++;
   ctx='Um algoritmo executa uma instrução X dentro de dois laços aninhados: o externo varia i de 1 até n e o interno varia j de i até n.';perg='Para n = '+n+', o número de vezes que a instrução X é executada é';
   dist=[n*n,n*(n-1)/2,n*(n+1),n*n/2,2*n,n*(n+1)*(2*n+1)/6].map(function(v,k){return IT.C(fr(Math.round(v*2),2),['Ignorou que o laço interno começa em i.','Fez o laço interno terminar antes do último valor.','Esqueceu de dividir por 2.','Dividiu n ao quadrado por 2, sem o termo n/2.','Somou os dois laços em vez de multiplicá-los.','Usou a soma dos quadrados em vez da soma dos inteiros.'][k])});
   pas=['Para i = 1, o interno executa '+n+' vezes; para i = 2, '+(n-1)+'; e assim por diante, até 1.','Soma: n(n+1)/2 = '+n+' x '+(n+1)+' / 2 = '+inteiro(cert)+'.'];
  }else if(ask==='dobra'){var e=R.int(4,12);n=pot2(e);cert=e;via=0;for(var x=1;x<n;x*=2)via++;
   ctx='Um algoritmo executa uma instrução X dentro de um laço em que a variável i começa em 1, e a cada passo é multiplicada por 2, enquanto i < n.';perg='Para n = '+inteiro(n)+', o número de vezes que a instrução X é executada é';
   dist=[e+1,e-1,n/2,n,2*e,Math.round(Math.sqrt(n))].map(function(v,k){return IT.C(fr(v),['Contou uma execução a mais, incluindo i = n.','Contou uma execução a menos.','Considerou que o laço anda de 2 em 2.','Considerou que o laço anda de 1 em 1.','Dobrou o valor do logaritmo.','Usou a raiz quadrada de n.'][k])});
   pas=['i assume os valores 1, 2, 4, ..., '+inteiro(n/2)+' enquanto i < '+inteiro(n)+'.','Isso dá log2('+inteiro(n)+') = '+e+' execuções.'];
  }else{var e2=R.int(4,14);n=pot2(e2)-1;cert=e2;var lo=0,hi=n-1,cnt=0;while(lo<=hi){cnt++;var mid=Math.floor((lo+hi)/2);hi=mid-1}via=cnt;
   ctx='Uma busca binária é feita em um vetor ordenado com n elementos, e o elemento procurado não está no vetor. Considere o pior caso, em que cada comparação descarta a metade do intervalo restante.';perg='Para n = '+inteiro(n)+', o número de comparações é';
   dist=[e2+1,e2-1,Math.ceil(n/2),n,Math.round(Math.sqrt(n)),2*e2].map(function(v,k){return IT.C(fr(v),['Contou uma comparação a mais.','Contou uma comparação a menos.','Considerou apenas a metade dos elementos.','Considerou uma busca linear.','Usou a raiz quadrada de n.','Dobrou o valor do logaritmo.'][k])});
   pas=['Com n = '+inteiro(n)+' = 2^'+e2+' - 1, cada comparação elimina a metade superior do intervalo.','O número de comparações é floor(log2(n)) + 1 = '+(e2-1)+' + 1 = '+e2+'.'];
   if(via!==e2)throw DESC;
  }
  return {key:'cx|'+ask+'|'+n,ctx:ctx,pergunta:perg,frag:function(t){return perg.charAt(0).toLowerCase()+perg.slice(1)+' '+t},
   certa:IT.K(fr(cert)),via2:inteiro(via),dist:dist.filter(Boolean),ordem:'num',passos:pas,confere:'O valor pedido é '+inteiro(cert)};
 }});

def({id:'ti-pert',nome:'PERT: tempo esperado e desvio padrão',grupos:['projetos'],
 verifica:'Via 1 usa (o + 4m + p) / 6 em cada atividade; via 2 usa (o + p) / 6 + 2m / 3, e soma a série em um só bloco.',
 formulas:[['Tempo esperado (beta)','(otimista + 4 x mais provável + pessimista) / 6'],['Desvio padrão','(pessimista - otimista) / 6']],
 cuidados:['A estimativa PERT dá peso 4 ao valor mais provável.'],
 gerar:function(R){
  var ask=R.pick(['te','dp','serie']);
  var tri=function(){var o=R.int(2,10),m=o+R.int(1,6),p=m+R.int(1,9);return {o:o,m:m,p:p}};
  if(ask==='serie'){
   var ts=[tri(),tri(),tri()],tot=fr(0);ts.forEach(function(t){tot=add(tot,fr(t.o+4*t.m+t.p,6))});req(numTxt(tot,2));
   var so=ts.reduce(function(a,t){return a+t.o},0),sm=ts.reduce(function(a,t){return a+t.m},0),sp=ts.reduce(function(a,t){return a+t.p},0);
   var via=add(fr(so+sp,6),fr(2*sm,3));
   return {key:'pt|s|'+ts.map(function(t){return [t.o,t.m,t.p].join(',')}).join(';'),ctx:'Um projeto tem três atividades em sequência, com estimativas em dias (otimista, mais provável e pessimista): '+ts.map(function(t,i){return String.fromCharCode(65+i)+' ('+t.o+', '+t.m+' e '+t.p+')'}).join('; ')+'. Use a estimativa PERT de cada atividade (distribuição beta).',pergunta:'O tempo esperado para concluir as três atividades, em dias, é',frag:function(t){return 'o tempo esperado para concluir as três atividades é '+t+' dias'},
    certa:NU.K(tot),via2:numTxt(via,2),dist:[NU.C(fr(sm,1),'Somou apenas as estimativas mais prováveis.'),NU.C(fr(so+sm+sp,3),'Calculou a média simples das três estimativas de cada atividade (distribuição triangular).'),NU.C(fr(so+sp,2),'Calculou o ponto médio entre otimista e pessimista.'),NU.C(fr(sp,1),'Somou as estimativas pessimistas.'),NU.C(fr(so,1),'Somou as estimativas otimistas.'),NU.C(fr(so+2*sm+sp,4),'Usou peso 2 no valor mais provável e dividiu por 4.')].filter(Boolean),ordem:'num',
    passos:ts.map(function(t,i){return String.fromCharCode(65+i)+': ('+t.o+' + 4 x '+t.m+' + '+t.p+') / 6 = '+numTxt(fr(t.o+4*t.m+t.p,6),2)+'.'}).concat(['Soma: '+numTxt(tot,2)+' dias.']),confere:'O tempo esperado é '+numTxt(tot,2)+' dias'};
  }
  var t,o,m,p;for(var k=0;k<100;k++){t=tri();if((ask==='te'&&(t.o+4*t.m+t.p)%3===0)||(ask==='dp'&&(t.p-t.o)%3===0))break}
  o=t.o;m=t.m;p=t.p;
  var te=fr(o+4*m+p,6),dp=fr(p-o,6),v1=ask==='te'?te:dp;req(numTxt(v1,2));
  var via2=ask==='te'?add(fr(o+p,6),fr(2*m,3)):dv(sub(fr(p),fr(o)),fr(6));
  var dist=ask==='te'?[NU.C(fr(o+m+p,3),'Calculou a média simples (distribuição triangular).'),NU.C(fr(o+p,2),'Calculou o ponto médio entre otimista e pessimista.'),NU.C(fr(m),'Respondeu apenas a estimativa mais provável.'),NU.C(fr(o+2*m+p,4),'Usou peso 2 no valor mais provável e dividiu por 4.'),NU.C(fr(o+4*m+p,4),'Dividiu por 4 em vez de por 6.'),NU.C(fr(o+4*m+p,5),'Dividiu por 5 em vez de por 6.')]
   :[NU.C(fr(p-o,3),'Dividiu a amplitude por 3.'),NU.C(fr(p-o,4),'Dividiu a amplitude por 4.'),NU.C(fr(p-o),'Respondeu a amplitude, sem dividir.'),NU.C(fr((p-o)*(p-o),36),'Respondeu a variância, e não o desvio padrão.'),NU.C(fr(p-m,6),'Usou a diferença para o valor mais provável.'),NU.C(fr(p-o,2),'Dividiu a amplitude por 2.')];
  return {key:'pt|'+ask+'|'+[o,m,p].join(),ctx:'Uma atividade tem estimativas de duração, em dias, otimista de '+o+', mais provável de '+m+' e pessimista de '+p+'. Use a distribuição beta do PERT.',pergunta:ask==='te'?'O tempo esperado da atividade, em dias, é':'O desvio padrão da duração da atividade, em dias, é',frag:function(x){return (ask==='te'?'o tempo esperado da atividade é ':'o desvio padrão da duração da atividade é ')+x+' dias'},
   certa:NU.K(v1),via2:numTxt(via2,2),dist:dist.filter(Boolean),ordem:'num',
   passos:ask==='te'?['Tempo esperado = ('+o+' + 4 x '+m+' + '+p+') / 6 = '+(o+4*m+p)+' / 6 = '+numTxt(te,2)+'.']:['Desvio padrão = ('+p+' - '+o+') / 6 = '+numTxt(dp,2)+'.'],confere:'O valor pedido é '+numTxt(v1,2)};
 }});

var REDES={
 t1:{n:['A','B','C','D','E'],p:{B:['A'],C:['A'],D:['B','C'],E:['D']}},
 t2:{n:['A','B','C','D','E','F'],p:{B:['A'],C:['A'],D:['B'],E:['C'],F:['D','E']}},
 t3:{n:['A','B','C','D','E','F'],p:{C:['A'],D:['A','B'],E:['C'],F:['D','E']}},
 t4:{n:['A','B','C','D','E','F','G'],p:{B:['A'],C:['A'],D:['A'],E:['B','C'],F:['D'],G:['E','F']}}
};
function caminhos(rd){
 var suc={};rd.n.forEach(function(x){suc[x]=[]});rd.n.forEach(function(x){(rd.p[x]||[]).forEach(function(q){suc[q].push(x)})});
 var out=[];function dfs(x,pa){pa=pa.concat([x]);if(!suc[x].length)out.push(pa);else suc[x].forEach(function(y){dfs(y,pa)})}
 rd.n.filter(function(x){return !(rd.p[x]||[]).length}).forEach(function(x){dfs(x,[])});
 return {paths:out,suc:suc};
}
def({id:'ti-caminho-critico',nome:'Caminho crítico e folga',grupos:['projetos'],
 verifica:'Via 1 faz as passadas para frente e para trás (ES, EF, LS, LF); via 2 enumera todos os caminhos da rede e compara as somas.',
 formulas:[['Duração do projeto','soma das durações do caminho mais longo (caminho crítico)'],['Folga total de uma atividade','duração do caminho crítico - duração do caminho mais longo que passa por ela']],
 cuidados:['Atividades em paralelo não somam: vale o ramo mais longo.'],
 gerar:function(R){
  var key=R.pick(['t1','t2','t3','t4']),rd=REDES[key],d={};rd.n.forEach(function(x){d[x]=R.int(2,12)});
  var cm=caminhos(rd),soma=function(pa){return pa.reduce(function(a,x){return a+d[x]},0)};
  var ord=cm.paths.slice().sort(function(a,b){return soma(b)-soma(a)});req(soma(ord[0])>soma(ord[1]));
  var ES={},EF={},LS={},LF={};
  rd.n.forEach(function(x){var pr=rd.p[x]||[];ES[x]=pr.length?Math.max.apply(null,pr.map(function(q){return EF[q]})):0;EF[x]=ES[x]+d[x]});
  var T=Math.max.apply(null,rd.n.map(function(x){return EF[x]}));
  rd.n.slice().reverse().forEach(function(x){LF[x]=cm.suc[x].length?Math.min.apply(null,cm.suc[x].map(function(y){return LS[y]})):T;LS[x]=LF[x]-d[x]});
  var crit=rd.n.filter(function(x){return LS[x]===ES[x]}),critStr=crit.join('-');
  req(critStr===ord[0].join('-'));
  var desc=rd.n.map(function(x){var pr=rd.p[x]||[];return x+' ('+d[x]+' dias'+(pr.length?', depois de '+ordinalPt(pr):', sem predecessora')+')'}).join('; ');
  var ctx='Um projeto tem as atividades: '+desc+'.';
  var ask=R.pick(['dur','crit','folga']);
  if(ask==='dur'){
   var Tm=soma(ord[0]),tot=rd.n.reduce(function(a,x){return a+d[x]},0),forA=rd.n.find(function(x){return crit.indexOf(x)<0});
   return {key:'cc|dur|'+key+'|'+rd.n.map(function(x){return d[x]}).join(),ctx:ctx,pergunta:'A duração mínima do projeto, em dias, é',frag:function(t){return 'a duração mínima do projeto é '+t+' dias'},
    certa:IT.K(fr(T)),via2:inteiro(Tm),dist:[IT.C(fr(tot),'Somou as durações de todas as atividades, ignorando o paralelismo.'),IT.C(fr(soma(ord[ord.length-1])),'Respondeu a duração do caminho mais curto.'),IT.C(fr(soma(ord[1])),'Respondeu a duração do segundo caminho mais longo.'),IT.C(fr(T+d[forA]),'Somou a duração de uma atividade que está fora do caminho crítico.'),IT.C(fr(T-1),'Errou por um dia ao contar o caminho.'),IT.C(fr(Math.max.apply(null,rd.n.map(function(x){return d[x]}))),'Respondeu a maior duração individual.')].filter(Boolean),ordem:'num',
    passos:['Caminho crítico: '+critStr+'.','Duração: '+crit.map(function(x){return d[x]}).join(' + ')+' = '+T+' dias.'],confere:'A duração mínima é '+T+' dias'};
  }
  if(ask==='crit'){
   var wrong=[];ord.slice(1).forEach(function(pa){wrong.push(pa.join('-'))});
   wrong.push(ord[0].slice(1).join('-'));wrong.push(ord[0].slice(0,-1).join('-'));ord.slice(1).forEach(function(pa){wrong.push(pa.slice(1).join('-'))});
   return {key:'cc|crit|'+key+'|'+rd.n.map(function(x){return d[x]}).join(),ctx:ctx,pergunta:'O caminho crítico é',frag:function(t){return 'o caminho crítico é '+t},
    certa:{t:critStr},via2:ord[0].join('-'),dist:wrong.filter(function(w){return w&&w!==critStr}).map(function(w,i){return {t:w,erro:i<ord.length-1?'Esse caminho é mais curto que o crítico: soma '+soma(ord[i+1])+' dias, contra '+T+' dias.':'Esse trecho não é um caminho completo do início ao fim da rede.'}}),ordem:'texto',
    passos:['Caminhos possíveis e durações: '+ord.map(function(pa){return pa.join('-')+' = '+soma(pa)}).join('; ')+'.','O mais longo é '+critStr+', com '+T+' dias.'],confere:'O caminho crítico é '+critStr};
  }
  var nc=rd.n.filter(function(x){return crit.indexOf(x)<0});req(nc.length);var a=R.pick(nc),slack=LS[a]-ES[a];
  var longThrough=Math.max.apply(null,cm.paths.filter(function(pa){return pa.indexOf(a)>=0}).map(soma));
  return {key:'cc|folga|'+key+'|'+a+'|'+rd.n.map(function(x){return d[x]}).join(),ctx:ctx,pergunta:'A folga total da atividade '+a+', em dias, é',frag:function(t){return 'a folga total da atividade '+a+' é '+t+' dias'},
   certa:IT.K(fr(slack)),via2:inteiro(T-longThrough),dist:[IT.C(fr(ES[a]),'Respondeu o início mais cedo da atividade.'),IT.C(fr(d[a]),'Respondeu a duração da atividade.'),IT.C(fr(T-d[a]),'Subtraiu apenas a duração da atividade do caminho crítico.'),IT.C(fr(slack+1),'Contou um dia a mais.'),IT.C(fr(slack*2),'Dobrou a folga.'),IT.C(fr(longThrough),'Respondeu o caminho mais longo que passa pela atividade, e não a folga.'),IT.C(fr(T),'Respondeu a duração do projeto.')].filter(Boolean),ordem:'num',
   passos:['Duração do projeto (caminho crítico): '+T+' dias.','Caminho mais longo que passa por '+a+': '+longThrough+' dias.','Folga total de '+a+' = '+T+' - '+longThrough+' = '+slack+' dias.'],confere:'A folga é '+slack+' dias'};
 }});

def({id:'ti-evm',nome:'Gerenciamento do valor agregado',grupos:['projetos'],
 verifica:'Via 1 usa as razões e diferenças definidas; via 2 usa as formas equivalentes (CV = AC x (IDC - 1), SV = PV x (IDP - 1), EAC = AC + (BAC - VA) / IDC, índices como 1 menos a diferença relativa).',
 formulas:[['IDC (CPI)','VA / CR'],['IDP (SPI)','VA / VP'],['Variação de custos (CV)','VA - CR'],['Variação de prazos (SV)','VA - VP'],['EAC (desempenho mantido)','BAC / IDC']],
 cuidados:['Variação é diferença (VA menos o outro valor); índice é razão (VA dividido pelo outro valor).'],
 gerar:function(R){
  var cpi=R.pick([fr(4,5),fr(9,10),fr(5,4),fr(6,5),fr(3,4),fr(1,2)]),spi=R.pick([fr(4,5),fr(9,10),fr(5,4),fr(6,5),fr(3,4),fr(1,2)]);
  var EV=fr(R.int(2,20)*10000),AC=dv(EV,cpi),PV=dv(EV,spi),BAC=fr(R.pick([10,20,25,30,40,50,60,80,100])*10000);req(cmp(BAC,EV)>0&&cmp(BAC,AC)>0);
  var ask=R.pick(['idc','idp','cv','sv','eac']);
  var base='Em um projeto, o valor planejado (VP) até a data é de R$ '+inteiro(PV.n)+', o valor agregado (VA) é de R$ '+inteiro(EV.n)+' e o custo real (CR) é de R$ '+inteiro(AC.n)+'. O orçamento total do projeto (BAC) é de R$ '+inteiro(BAC.n)+'.';
  req(PV.d===1n&&AC.d===1n);
  var DN=mkF(function(x){return numTxt(x,4)}),res;
  if(ask==='idc'){res={c:DN.K(cpi),v:numTxt(sub(fr(1),dv(sub(AC,EV),AC)),4),pg:'O índice de desempenho de custos (IDC) é',fr:'o índice de desempenho de custos (IDC) é ',d:[DN.C(dv(AC,EV),'Inverteu a razão (CR / VA).'),DN.C(dv(EV,PV),'Calculou o índice de prazos (VA / VP).'),DN.C(sub(EV,AC),'Calculou a diferença em vez da razão.'),DN.C(dv(PV,AC),'Dividiu o valor planejado pelo custo real.'),DN.C(dv(AC,PV),'Dividiu o custo real pelo valor planejado.')],p:['IDC = VA / CR = '+inteiro(EV.n)+' / '+inteiro(AC.n)+' = '+numTxt(cpi,4)+'.'],mo:false}}
  else if(ask==='idp'){res={c:DN.K(spi),v:numTxt(sub(fr(1),dv(sub(PV,EV),PV)),4),pg:'O índice de desempenho de prazos (IDP) é',fr:'o índice de desempenho de prazos (IDP) é ',d:[DN.C(dv(PV,EV),'Inverteu a razão (VP / VA).'),DN.C(dv(EV,AC),'Calculou o índice de custos (VA / CR).'),DN.C(sub(EV,PV),'Calculou a diferença em vez da razão.'),DN.C(dv(AC,PV),'Dividiu o custo real pelo valor planejado.'),DN.C(dv(PV,AC),'Dividiu o valor planejado pelo custo real.')],p:['IDP = VA / VP = '+inteiro(EV.n)+' / '+inteiro(PV.n)+' = '+numTxt(spi,4)+'.'],mo:false}}
  else if(ask==='cv'){var cv=sub(EV,AC);res={c:MO.K(cv),v:brl(mul(AC,sub(cpi,fr(1)))),pg:'A variação de custos (CV), em reais, é',fr:'a variação de custos (CV) é ',d:[MO.C(sub(AC,EV),'Inverteu o sinal: subtraiu VA de CR.'),MO.C(sub(EV,PV),'Calculou a variação de prazos (VA - VP).'),MO.C(sub(PV,EV),'Calculou a variação de prazos com sinal trocado.'),MO.C(sub(BAC,EV),'Calculou o trabalho restante (BAC - VA).'),MO.C(sub(PV,AC),'Subtraiu CR do valor planejado.'),MO.C(sub(AC,PV),'Subtraiu o valor planejado do custo real.')],p:['CV = VA - CR = '+inteiro(EV.n)+' - '+inteiro(AC.n)+' = '+inteiro(cv.n)+'.'],mo:true}}
  else if(ask==='sv'){var sv=sub(EV,PV);res={c:MO.K(sv),v:brl(mul(PV,sub(spi,fr(1)))),pg:'A variação de prazos (SV), em reais, é',fr:'a variação de prazos (SV) é ',d:[MO.C(sub(PV,EV),'Inverteu o sinal: subtraiu VA de VP.'),MO.C(sub(EV,AC),'Calculou a variação de custos (VA - CR).'),MO.C(sub(AC,EV),'Calculou a variação de custos com sinal trocado.'),MO.C(sub(BAC,PV),'Subtraiu o valor planejado do orçamento.'),MO.C(sub(AC,PV),'Subtraiu o valor planejado do custo real.'),MO.C(sub(PV,AC),'Subtraiu CR do valor planejado.')],p:['SV = VA - VP = '+inteiro(EV.n)+' - '+inteiro(PV.n)+' = '+inteiro(sv.n)+'.'],mo:true}}
  else{var eac=dv(BAC,cpi);res={c:MO.K(eac),v:brl(add(AC,dv(sub(BAC,EV),cpi))),pg:'A estimativa no término (EAC), em reais, é',fr:'a estimativa no término (EAC) é ',d:[MO.C(mul(BAC,cpi),'Multiplicou o BAC pelo IDC em vez de dividir.'),MO.C(dv(BAC,spi),'Usou o índice de prazos no lugar do de custos.'),MO.C(add(AC,sub(BAC,EV)),'Somou ao custo real o trabalho restante, sem corrigir pelo IDC.'),MO.C(BAC,'Respondeu o próprio orçamento, ignorando o desempenho.'),MO.C(add(BAC,sub(AC,EV)),'Somou a variação de custos ao orçamento sem a correção pelo IDC.'),MO.C(dv(AC,cpi),'Dividiu o custo real pelo IDC.')],p:['IDC = VA / CR = '+numTxt(cpi,4)+'.','EAC = BAC / IDC = '+inteiro(BAC.n)+' / '+numTxt(cpi,4)+' = '+inteiro(eac.n)+'.'],mo:true}}
  var dd=res.d.filter(Boolean);
  return {key:'ev|'+ask+'|'+[EV.n,AC.n,PV.n,BAC.n].join(),ctx:base+(ask==='eac'?' Considere que o desempenho de custos até agora se mantém até o fim do projeto.':''),pergunta:res.pg,frag:function(t){return res.fr+t},
   certa:res.c,via2:res.v,dist:dd,ordem:'num',passos:res.p,confere:'O valor pedido é '+res.c.t};
 }});

/*@@FAMILIAS*/

return {CONFIG:CONFIG,FAMS:FAMS,FAM:FAM,TOPICOS:TOPICOS,estatisticas:function(){return ST},
 gerar:gerar,tentar:function(id,s){return tentar(FAM[id],s)},paraSim:paraSim,paraVf:paraVf,misturar:misturar,mapaLocal:mapaLocal,verificar:verificar,
 familiasDoTopico:familiasDoTopico,familiasDoTexto:familiasDoTexto,GATILHOS:GATILHOS,temFamilia:temFamilia,topicoPuro:topicoPuro,hash32:hash32,rng:rng,
 util:{fr:fr,add:add,sub:sub,mul:mul,dv:dv,num:num,brl:brl,pct:pct,numTxt:numTxt,fracTxt:fracTxt}};
});
