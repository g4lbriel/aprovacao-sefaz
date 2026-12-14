/* Sincronização entre aparelhos (window.SINC; a parte pura também roda em Node, em SINC.nucleo).
   O aparelho só ENVIAVA para o servidor (sync.js). Aqui está o caminho de VOLTA: ao abrir o app (ou voltar a rede, ou voltar à aba),
   o aparelho compara o que o servidor tem com o que tem e traz o que falta. Regras de ouro:
   - nunca apaga nem sobrescreve dado local por dado do servidor: tudo é UNIÃO por id;
   - o que desce é aplicado sem emitir evento (nada sobe de volta como "novo", sem eco);
   - tudo pode ser interrompido e retomado: cursores no kv do IndexedDB (sinc_cur_*, sinc_fim_*), trechos retomam pelo que já está local;
   - lotes pequenos, sem travar a tela, e a geração por IA espera a sincronização terminar (para não gerar de novo o que já existe).

   Política de fusão por tipo de dado (documentada também em CLAUDE.md):
   - disciplinas, tópicos, arquivos: id novo entra; id existente mantém o local, exceto (a) remoção lógica vale, (b) registro que veio do servidor
     (marca _sv) acompanha mudanças posteriores do servidor em nome, ordem, tópico do arquivo; (c) "lido" nunca volta atrás.
   - trechos: imutáveis; baixa só os que faltam, por arquivo, na ordem. O arquivo fica "extraindo" até estar completo (nunca entra em janela parcial).
   - mapas (materiais): imutáveis; só entra o que falta. Marcas de cartões e questões gerados: OU dos dois lados.
   - cartões e questões: id novo entra; mesmo id vence o de última revisão mais recente (last_review do FSRS; empate: mais repetições; empate: local).
     Remoção lógica vale e nunca recria o removido (cartão cuja frente está em S.cartRem não volta).
   - estado do app (snapshot): aparelho vazio adota o do servidor; aparelho com estado funde campo a campo (ver fundirEstado). */
(function(root,factory){
 var g=typeof globalThis!=='undefined'?globalThis:root;
 var M=factory(g);
 if(typeof module==='object'&&module.exports)module.exports=M;
 if(typeof window!=='undefined')g.SINC=M;
})(this,function(W){
'use strict';

var CONFIG={
 ROTA:'/api/historico',
 MARGEM_MS:120000,          // ao começar uma passada nova, relê os últimos 2 min antes do cursor (linhas que o servidor gravou em transação concorrente)
 LISTA:200,                 // linhas por página de catálogo
 INDICE:300,                // itens por página de índice
 BAIXAR:40,                 // ids por pedido de linhas completas
 TRECHOS:120,               // trechos por pedido (o servidor ainda corta por tamanho)
 MIN_INTERVALO_MS:45000,    // sincronizações automáticas não se repetem antes disso
 PERIODO_MS:300000,         // com o app aberto e visível, confere o servidor a cada 5 min
 OUTRO_ATIVO_S:600,         // outro aparelho gerou material há menos disso: este não disputa a leitura
 ATIVIDADE_MS:60000         // frequência da consulta de atividade enquanto lê
};

/* ====================== Parte pura (testada em Node) ====================== */
function tempo(v){var n=Date.parse(v);return isFinite(n)?n:0}
function clone(o){return o===undefined?undefined:JSON.parse(JSON.stringify(o))}
function igual(a,b){return JSON.stringify(a)===JSON.stringify(b)}
function ehObj(o){return o&&typeof o==='object'&&!Array.isArray(o)}

// >0 se `a` é mais recente que `b` (estado FSRS: last_review, depois repetições). 0 se empatam.
function cmpFsrs(a,b){
 var ta=tempo(a&&a.last_review),tb=tempo(b&&b.last_review);
 if(ta!==tb)return ta>tb?1:-1;
 var ra=(a&&+a.reps)||0,rb=(b&&+b.reps)||0;
 return ra===rb?0:(ra>rb?1:-1);
}
// Início de uma passada nova: o último fim menos a margem (ou null: do começo).
function inicioPasse(fim,margemMs){
 if(!fim)return null;
 var t=tempo(fim);if(!t)return null;
 return {r:new Date(Math.max(0,t-(margemMs===undefined?CONFIG.MARGEM_MS:margemMs))).toISOString(),id:null};
}
function maisRecenteDe(a,b){return !a?b:(!b?a:(a>b?a:b))}

/* ---- Cartões ---- */
// local: cartão do aparelho (ou null); remoto: linha do servidor ({fsrs,removido_em,...}) ou item do índice ({lr,reps,removido_em}).
// ctx.removidoLocal: a frente deste cartão está em S.cartRem (o usuário já removeu aqui).
// -> 'criar' | 'atualizar' | 'remover' | 'manter' | 'ignorar'
function decidirCartao(local,remoto,ctx){
 ctx=ctx||{};
 if(remoto.removido_em)return local?'remover':'ignorar';
 if(!local)return ctx.removidoLocal?'ignorar':'criar';
 var rf=remoto.fsrs||{last_review:remoto.lr,reps:remoto.reps};
 return cmpFsrs(rf,local.fsrs)>0?'atualizar':'manter';
}
// Cartão local no formato do aparelho a partir da linha do servidor.
function cartaoDeLinha(l){
 var f=l.fsrs||{},c={id:l.id,disciplina:l.disciplina,topico:l.topico||null,frente:l.frente,verso:l.verso,due:f.due||new Date().toISOString(),fsrs:f};
 if(l.topico_id)c.topico_id=l.topico_id;
 if(l.fonte)c.fonte=l.fonte;
 return c;
}

/* ---- Questões ---- */
function decidirQuestao(local,remoto){
 if(remoto.removida_em)return local?(local.removida?'manter':'remover'):'ignorar';
 if(!local)return 'criar';
 var rs=remoto.estado||(remoto.lr?{last_review:remoto.lr,reps:remoto.reps}:null);
 if(!rs)return 'manter';
 return cmpFsrs(rs,local.fsrs)>0?'atualizar':'manter';
}
// O índice basta para decidir se vale baixar a linha completa?
function questaoPrecisaBaixar(local,item){
 var d=decidirQuestao(local,item);
 return d==='criar'||d==='atualizar';
}
function questaoDeLinha(l,ordem){
 var q={id:l.id,topico_id:l.topico_id,janela:String(l.janela),enunciado:l.enunciado,alternativas:l.alternativas||[],correta:l.correta,porques:l.porques||[],
  truque:l.truque||null,tema:l.tema||null,fonte:l.fonte||null,origem:l.origem||'ia',assinatura:l.assinatura||null,criada_em:l.criada_em||l.atualizado_em||null,ordem:ordem||0,
  fsrs:l.estado||null,vista:+l.vista||0,ultima:l.ultima||null,removida:!!l.removida_em};
 if(l.familia){q.familia=l.familia;q.semente=l.semente;q.resolucao=(l.extra&&l.extra.resolucao)||null;q.verificacao=(l.extra&&l.extra.verificacao)||null}
 if(l.modelo)q.modelo=l.modelo;
 return q;
}

/* ---- Mapas (materiais) ---- */
// local: material do aparelho ou null; item: índice ({cartoes,questoes,tit}) ou linha completa.
function materialPrecisaBaixar(local,item){
 if(!local)return true;
 if(item.cartoes&&!local.cartoes)return true;
 if(item.questoes&&!local.questoes)return true;
 if((item.tit||item.mapa)&&!local.mapa)return true;
 if(versaoMapa(item.mv!==undefined?{v:+item.mv||0}:item.mapa)>versaoMapa(local.mapa))return true;   // mapa refeito com a regra nova (pontos centrais)
 if((item.aul||item.aula)&&!local.aula)return true;   // a aula viaja no mesmo registro do mapa
 return false;
}
function versaoMapa(mp){return mp&&+mp.v||0}
function assinaturaFlags(m){return (m.cartoes?'1':'0')+(m.questoes?'1':'0')+':'+(m.n_cartoes||0)}
// Funde a linha do servidor no material local (cria se não houver). Retorna {m, mudou}.
function fundirMaterial(local,l){
 var m=local||{id:l.id,topico_id:l.topico_id,janela:+l.janela||0,chave:l.chave||'',total_janelas:l.total_janelas||0,mapa:null,cartoes:false,questoes:false,estado:'parcial'},mudou=!local;
 if(l.mapa&&(!m.mapa||versaoMapa(l.mapa)>versaoMapa(m.mapa))){m.mapa=l.mapa;m.mapa_estado='ok';m.modelo=l.modelo||null;m.em=l.gerado_em||m.em||null;mudou=true}
 if(!m.aula&&l.aula){m.aula=l.aula;mudou=true}
 if(l.cartoes&&!m.cartoes){m.cartoes=true;mudou=true}
 if(l.questoes&&!m.questoes){m.questoes=true;mudou=true}
 if((l.n_cartoes||0)>(m.n_cartoes||0)){m.n_cartoes=l.n_cartoes;mudou=true}
 if(mudou)m.fl_sig=assinaturaFlags(m);   // o que veio do servidor já está lá: o backfill de marcas não reemite
 return {m:m,mudou:mudou};
}

/* ---- Catálogo ---- */
// tipo: 'disciplinas' | 'topicos' | 'arquivos'. -> {acao:'criar'|'atualizar'|'remover'|'ignorar', campos?}
function decidirCatalogo(tipo,local,r){
 if(!local)return r.removido_em?{acao:'ignorar'}:{acao:'criar'};
 var c={};
 if(r.removido_em&&!local.removido)c.removido=true;
 if(tipo==='arquivos'&&r.lido_em&&!local.lido){c.lido=true;c.lido_em=r.lido_em}
 // Registro que veio do servidor acompanha o servidor (nome, ordem, tópico); o de autoria local só aceita remoção e "lido".
 if(local._sv&&r.recebido_em>local._sv&&!r.removido_em){
  if(r.nome&&r.nome!==local.nome)c.nome=r.nome;
  if(tipo==='arquivos'){
   if(r.topico_id&&r.topico_id!==local.topico_id)c.topico_id=r.topico_id;
  }else{
   if(typeof r.ordem==='number'&&r.ordem!==local.ordem)c.ordem=r.ordem;
   if(tipo==='topicos'&&r.disciplina_id&&r.disciplina_id!==local.disciplina_id)c.disciplina_id=r.disciplina_id;
   if(local.removido)c.removido=false;   // o servidor reativou (grupo "Sem tópico" voltou a ser usado)
  }
 }
 if(!Object.keys(c).length)return {acao:'ignorar'};
 if(local._sv)c._sv=r.recebido_em;
 return {acao:'atualizar',campos:c};
}
function registroDeLinha(tipo,l){
 if(tipo==='disciplinas')return {id:l.id,nome:l.nome,questoes:l.questoes>0?l.questoes:null,progresso:l.progresso||0,ordem:l.ordem||0,removido:!!l.removido_em,_sv:l.recebido_em};
 if(tipo==='topicos')return {id:l.id,disciplina_id:l.disciplina_id,nome:l.nome,progresso:l.progresso||0,situacao:l.situacao||'Não iniciado',ordem:l.ordem||0,removido:!!l.removido_em,_sv:l.recebido_em};
 var tr=l.total_trechos||0,sem=!!l.sem_texto||!tr;
 return {id:l.id,topico_id:l.topico_id,nome:l.nome,tipo:l.tipo,tamanho:+l.tamanho||0,paginas:l.paginas===undefined?null:l.paginas,total_trechos:tr,sem_texto:sem,
  // Enquanto os trechos não chegam todos, o arquivo fica "extraindo": o app ignora arquivo nesse estado (nunca monta janela parcial).
  status:sem?'sem_texto':'extraindo',baixando:!sem,enviado:true,caminho:l.caminho||null,lido:!!l.lido_em,lido_em:l.lido_em||null,criado:l.criado_em||l.atualizado_em||new Date().toISOString(),
  removido:!!l.removido_em,_sv:l.recebido_em};
}

/* ---- Estado do app (snapshot S) ---- */
// Campos do dia e da tela: nunca fundidos em aparelho com estado próprio.
var TRANSIENTES=['miss','prox','dia','step','q','cd','started','done','why','plan','chk','opened','area','recall','collapsed','topSel','mapaVer','redDia','diaMissao','limpo','xpv','off'];
var PACOTE_DIA=['done','dia','miss','step','q','cd','started','recall','redDia','why','plan','chk','opened','area'];

function vazioObj(o){return !o||(typeof o==='object'&&!Object.keys(o).length)}
// Aparelho sem estado próprio relevante: nada estudado, nada respondido, nada lido.
function estadoVazio(S){
 if(!S)return true;
 return vazioObj(S.cob)&&vazioObj(S.dom)&&vazioObj(S.mapas)&&vazioObj(S.rel)&&vazioObj(S.vistos)&&
  !(S.dias&&S.dias.length)&&!(S.resp&&S.resp.length)&&!(S.erros&&S.erros.length)&&!(S.redacoes&&S.redacoes.length)&&!(S.descansos&&S.descansos.length)&&
  !(+S.xp>0)&&!S.ler&&!S.red;
}
function uniaoLista(loc,rem,max){
 if(!Array.isArray(rem))return false;
 var vis={};loc.forEach(function(x){vis[x]=1});
 var add=rem.filter(function(x){if(vis[x])return false;vis[x]=1;return true});
 if(!add.length)return false;
 add.forEach(function(x){loc.push(x)});
 if(max&&loc.length>max)loc.splice(0,loc.length-max);
 return true;
}
function chaveResp(r){return [r.t,r.tipo,r.i,r.topico].join('|')}
function fundirResp(loc,rem){
 if(!Array.isArray(rem))return false;
 var vis={};loc.forEach(function(r){vis[chaveResp(r)]=1});
 var add=rem.filter(function(r){if(!r||vis[chaveResp(r)])return false;vis[chaveResp(r)]=1;return true});
 if(!add.length)return false;
 var todos=loc.concat(add).sort(function(a,b){return a.t<b.t?-1:(a.t>b.t?1:0)});
 if(todos.length>2000)todos=todos.slice(-2000);
 loc.length=0;todos.forEach(function(x){loc.push(x)});
 return true;
}
function fundirErros(loc,rem){
 if(!Array.isArray(rem))return false;
 var por={},mud=false;loc.forEach(function(e){por[e.id]=e});
 rem.forEach(function(e){
  if(!e||!e.id)return;
  var l=por[e.id];
  if(!l){loc.push(clone(e));por[e.id]=e;mud=true;return}
  if(!l.caixa&&e.caixa){l.caixa=e.caixa;mud=true;if(!l.truque&&e.truque)l.truque=e.truque}
  else if(!l.truque&&e.truque&&l.caixa===e.caixa){l.truque=e.truque;mud=true}
  if(e.resolvido&&!l.resolvido){l.resolvido=true;mud=true}
 });
 if(mud)loc.sort(function(a,b){return a.t<b.t?-1:(a.t>b.t?1:0)});
 return mud;
}
function pontosRed(it){return (it.texto?1:0)+(it.avaliacao?2:0)}
function fundirRedacoes(loc,rem){
 if(!Array.isArray(rem))return false;
 var por={},mud=false;loc.forEach(function(r,i){por[r.id]=i});
 rem.forEach(function(r){
  if(!r||!r.id)return;
  if(por[r.id]===undefined){loc.push(clone(r));por[r.id]=loc.length-1;mud=true;return}
  var l=loc[por[r.id]];
  if(pontosRed(r)>pontosRed(l)){   // o servidor tem a correção que este aparelho ainda não tem: leva a redação inteira, sem perder versões
   var mel=(l.melhorias||[]).slice(),novo=clone(r);
   novo.melhorias=(novo.melhorias||[]);
   mel.forEach(function(m){if(!novo.melhorias.some(function(x){return x.id===m.id}))novo.melhorias.push(m)});
   loc[por[r.id]]=novo;mud=true;return;
  }
  (r.melhorias||[]).forEach(function(m){
   l.melhorias=l.melhorias||[];
   if(!l.melhorias.some(function(x){return x.id===m.id})){l.melhorias.push(clone(m));mud=true}
  });
  if(mud&&l.melhorias)l.melhorias.sort(function(a,b){return a.em<b.em?1:(a.em>b.em?-1:0)});
 });
 if(mud){loc.sort(function(a,b){return a.em<b.em?1:(a.em>b.em?-1:0)});if(loc.length>30)loc.length=30}
 return mud;
}
// cobertura: maior rodada, depois maior parte lida, depois "fim".
function melhorCob(a,b){
 var ra=a.rodada||0,rb=b.rodada||0;
 if(ra!==rb)return ra>rb?a:b;
 if((a.j||0)!==(b.j||0))return (a.j||0)>(b.j||0)?a:b;
 if(!!a.fim!==!!b.fim)return a.fim?a:b;
 return tempo(b.ult)>tempo(a.ult)?b:a;
}
function fundirCob(loc,rem){
 if(!ehObj(rem))return false;
 var mud=false;
 Object.keys(rem).forEach(function(t){
  if(!ehObj(rem[t]))return;
  if(!ehObj(loc[t])){loc[t]=clone(rem[t]);mud=true;return}
  if(melhorCob(loc[t],rem[t])===rem[t]&&!igual(loc[t],rem[t])){loc[t]=clone(rem[t]);mud=true}
 });
 return mud;
}
// releituras: vence a data mais recente; empate, mais releituras.
function fundirRel(loc,rem){
 if(!ehObj(rem))return false;
 var mud=false;
 Object.keys(rem).forEach(function(t){
  if(!ehObj(rem[t]))return;
  if(!ehObj(loc[t])){loc[t]=clone(rem[t]);mud=true;return}
  Object.keys(rem[t]).forEach(function(j){
   var a=loc[t][j],b=rem[t][j];
   if(!b)return;
   if(!a||(b.ult>a.ult)||(b.ult===a.ult&&(b.n||0)>(a.n||0))){if(!igual(a,b)){loc[t][j]=clone(b);mud=true}}
  });
 });
 return mud;
}
// mapas já estudados: vence a rodada maior, depois o mais recente.
function fundirMapas(loc,rem){
 if(!ehObj(rem))return false;
 var mud=false;
 Object.keys(rem).forEach(function(t){
  if(!ehObj(rem[t]))return;
  if(!ehObj(loc[t])){loc[t]=clone(rem[t]);mud=true;return}
  Object.keys(rem[t]).forEach(function(j){
   var a=loc[t][j],b=rem[t][j];
   if(!b)return;
   if(!a||((b.rodada||0)>(a.rodada||0))||((b.rodada||0)===(a.rodada||0)&&b.em>a.em)){if(!igual(a,b)){loc[t][j]=clone(b);mud=true}}
  });
 });
 return mud;
}
// domínio: cada marca (e, r, q) fica com a data MAIS ANTIGA entre os aparelhos (a primeira vez que aconteceu).
function fundirDom(loc,rem){
 if(!ehObj(rem))return false;
 var mud=false;
 Object.keys(rem).forEach(function(t){
  if(!ehObj(rem[t]))return;
  var l=loc[t]||(loc[t]={});
  Object.keys(rem[t]).forEach(function(c){
   var v=rem[t][c];if(!v)return;
   if(!l[c]||v<l[c]){l[c]=v;mud=true}
  });
  if(!Object.keys(l).length)delete loc[t];
 });
 return mud;
}
function fundirVistos(loc,rem){
 if(!ehObj(rem))return false;
 var mud=false;
 Object.keys(rem).forEach(function(t){
  if(!Array.isArray(rem[t]))return;
  var l=loc[t]||(loc[t]=[]);
  if(uniaoLista(l,rem[t],400))mud=true;
 });
 return mud;
}
// Funde o snapshot do servidor `R` em `S` (no lugar). hoje: 'AAAA-MM-DD' do aparelho. -> {mudou, vazio}
function fundirEstado(S,R,hoje){
 var res={mudou:false,vazio:false};
 if(!ehObj(S)||!ehObj(R))return res;
 var vazio=estadoVazio(S);res.vazio=vazio;
 function pacote(){
  PACOTE_DIA.forEach(function(k){if(R[k]!==undefined&&!igual(S[k],R[k])){S[k]=clone(R[k]);res.mudou=true}});
  if(R.diaMissao&&S.diaMissao!==R.diaMissao){S.diaMissao=R.diaMissao;res.mudou=true}
 }
 var diaFeitoNoOutro=R.diaMissao===hoje&&R.done===true;
 if(vazio){
  Object.keys(R).forEach(function(k){
   if(TRANSIENTES.indexOf(k)>=0)return;
   if(!igual(S[k],R[k])){S[k]=clone(R[k]);res.mudou=true}
  });
  if(diaFeitoNoOutro)pacote();
  return res;
 }
 if(!ehObj(S.cob))S.cob={};if(!ehObj(S.rel))S.rel={};if(!ehObj(S.mapas))S.mapas={};if(!ehObj(S.dom))S.dom={};if(!ehObj(S.vistos))S.vistos={};
 ['dias','descansos','cartRem','resp','erros','redacoes'].forEach(function(k){if(!Array.isArray(S[k]))S[k]=[]});
 if(fundirCob(S.cob,R.cob))res.mudou=true;
 if(fundirRel(S.rel,R.rel))res.mudou=true;
 if(fundirMapas(S.mapas,R.mapas))res.mudou=true;
 if(fundirDom(S.dom,R.dom))res.mudou=true;
 if(fundirVistos(S.vistos,R.vistos))res.mudou=true;
 if(uniaoLista(S.dias,R.dias)){S.dias.sort();res.mudou=true}
 if(uniaoLista(S.descansos,R.descansos)){S.descansos.sort();res.mudou=true}
 if(uniaoLista(S.cartRem,R.cartRem,500))res.mudou=true;
 if(fundirResp(S.resp,R.resp))res.mudou=true;
 if(fundirErros(S.erros,R.erros))res.mudou=true;
 if(fundirRedacoes(S.redacoes,R.redacoes))res.mudou=true;
 if((+R.xp||0)>(+S.xp||0)){S.xp=+R.xp;res.mudou=true}
 if(!S.ler&&R.ler){S.ler=clone(R.ler);res.mudou=true}
 if(diaFeitoNoOutro&&!S.done&&!S.started)pacote();
 return res;
}

/* ====================== Parte com o aparelho ====================== */
var X=null,E={ativo:false,fase:'',feitos:0,total:0,erro:'',ultimo:null,primeira:false,trouxe:0,outroEm:0,outroDisp:'',pendente:0},
    rodando=null,ultimaTentativa=0,ultimaAtividade=0,ultimaGeracao=0,ouvintes=[],timer=null;
function D(){return W.DB}
function token(){try{return W.localStorage.getItem('aprovacao-sefaz-token')||''}catch(e){return ''}}
function notificar(){ouvintes.forEach(function(f){try{f(E)}catch(e){}})}
function onMudou(f){ouvintes.push(f)}
function chamar(corpo){
 return W.fetch(CONFIG.ROTA,{method:'POST',headers:{'content-type':'application/json','x-token':token()},body:JSON.stringify(corpo)}).then(function(r){
  if(r.status===401){var e=new Error('nao_autorizado');e.codigo='nao_autorizado';throw e}
  if(!r.ok)throw new Error('http '+r.status);
  return r.json();
 }).then(function(j){if(!j||!j.ok)throw new Error((j&&j.erro)||'resposta');return j});
}
function passo(fase,total){E.fase=fase;if(total)E.total+=total;notificar()}
function contou(n){E.feitos+=n;E.trouxe+=n;notificar()}
function lerKv(k){return D().get(k)}

// Lista paginada com cursor guardado no kv. onPagina(itens,pagina) -> Promise; só depois de aplicada a página o cursor avança.
function passada(tabela,modo,limite,onPagina){
 var kCur='sinc_cur_'+tabela,kFim='sinc_fim_'+tabela;
 return Promise.all([lerKv(kCur),lerKv(kFim)]).then(function(a){
  var cur=a[0]||inicioPasse(a[1]),fim=a[1]||null,ultR=fim;
  function pag(c,n){
   return chamar({acao:'lista',tabela:tabela,modo:modo,depois:c,limite:limite}).then(function(j){
    return Promise.resolve(j.itens.length?onPagina(j.itens):0).then(function(){
     if(j.ultimo){ultR=maisRecenteDe(ultR,j.ultimo.r);}
     if(j.mais&&j.ultimo&&n<2000)return D().set(kCur,j.ultimo).then(function(){return pag(j.ultimo,n+1)});
    });
   });
  }
  return pag(cur,0).then(function(){return D().set(kFim,ultR||fim||new Date(0).toISOString())}).then(function(){return D().del(kCur)});
 });
}

function baixarIds(tabela,ids,aplicar){
 var lotes=[];
 for(var i=0;i<ids.length;i+=CONFIG.BAIXAR)lotes.push(ids.slice(i,i+CONFIG.BAIXAR));
 function lote(k){
  if(k>=lotes.length)return Promise.resolve();
  function pedir(restantes,vezes){
   return chamar({acao:'baixar',tabela:tabela,ids:restantes}).then(function(j){
    return Promise.resolve(j.linhas.length?aplicar(j.linhas):0).then(function(){
     if(j.faltam&&j.faltam.length&&j.linhas.length&&vezes<20)return pedir(j.faltam,vezes+1);
    });
   });
  }
  return pedir(lotes[k],0).then(function(){return lote(k+1)});
 }
 return lote(0);
}

function fasesCatalogo(){
 var C=W.CONT;
 return ['disciplinas','topicos','arquivos'].reduce(function(p,t){
  return p.then(function(){
   passo('catálogo');
   return passada(t,'completo',CONFIG.LISTA,function(itens){return C.aplicarRemoto(t,itens,decidirCatalogo,registroDeLinha).then(function(r){contou(r.novos+r.atualizados)})});
  });
 },Promise.resolve());
}
function faseTrechos(){
 var C=W.CONT;
 return C.arquivosIncompletos().then(function(lista){
  if(!lista.length)return;
  passo('textos',lista.reduce(function(s,x){return s+Math.max(0,x.total-x.desde)},0));
  function um(i){
   if(i>=lista.length)return Promise.resolve();
   var it=lista[i];
   function pag(desde){
    return chamar({acao:'trechos',arquivo_id:it.id,desde:desde,limite:CONFIG.TRECHOS}).then(function(j){
     if(!j.linhas.length){E.pendente++;return}   // o servidor ainda não tem todos (o outro aparelho está enviando): tenta na próxima
     return C.aplicarTrechos(it.id,j.linhas).then(function(){contou(j.linhas.length);if(j.proximo!==null&&j.proximo!==undefined)return pag(j.proximo)});
    });
   }
   return pag(it.desde).then(function(){return um(i+1)});
  }
  return um(0);
 });
}
function fasePorIndice(tabela,rotulo,decidir,aplicar,totalEst){
 passo(rotulo,totalEst);
 return passada(tabela,'indice',CONFIG.INDICE,function(itens){
  var ids=[],direto=[];
  itens.forEach(function(it){
   var d=decidir(it);
   if(d==='baixar')ids.push(it.id);else if(d==='remover')direto.push(it);
  });
  return Promise.resolve(direto.length?aplicar.remover(direto):0).then(function(){
   return baixarIds(tabela,ids,function(linhas){return aplicar.linhas(linhas).then(function(n){contou(n)})});
  });
 });
}
function faseMateriais(est){
 return W.LEIT.carregar().then(function(){
  return fasePorIndice('materiais','mapas',function(it){return materialPrecisaBaixar(W.LEIT.materialPorId(it.id),it)?'baixar':'ignorar'},{
   linhas:function(ls){return W.LEIT.aplicarRemoto(ls,fundirMaterial)},remover:function(){return 0}},est);
 });
}
function faseCartoes(est){
 var S=X&&X.S,rem={};((S&&S.cartRem)||[]).forEach(function(f){rem[f]=1});
 var norm=(X&&X.normT)||function(x){return x};
 return fasePorIndice('cards','cartões',function(it){
  var d=decidirCartao(W.SRS.get(it.id),it);
  return d==='criar'||d==='atualizar'?'baixar':(d==='remover'?'remover':'ignorar');
 },{
  linhas:function(ls){
   var n=0;
   return ls.reduce(function(p,l){return p.then(function(){
    var loc=W.SRS.get(l.id),d=decidirCartao(loc,l,{removidoLocal:!!(l.frente&&rem[norm(l.frente)])});
    if(d==='criar'){n++;return W.SRS.aplicarRemoto(cartaoDeLinha(l))}
    if(d==='atualizar'){n++;return W.SRS.aplicarFsrs(l.id,l.fsrs)}   // só o agendamento: a frente e o verso locais (talvez editados) ficam
    if(d==='remover')return W.SRS.remover([l.id]);
   })},Promise.resolve()).then(function(){return n});
  },
  remover:function(its){return W.SRS.remover(its.map(function(i){return i.id}))}
 },est);
}
function faseQuestoes(est){
 return W.QB.iniciar().then(function(){
  return fasePorIndice('questoes','questões',function(it){
   var d=decidirQuestao(W.QB.get(it.id),it);
   return d==='criar'||d==='atualizar'?'baixar':(d==='remover'?'remover':'ignorar');
  },{
   linhas:function(ls){
    var criar=[],estado=[],remover=[];
    ls.forEach(function(l){
     var d=decidirQuestao(W.QB.get(l.id),l);
     if(d==='criar')criar.push(questaoDeLinha(l));
     else if(d==='atualizar')estado.push({id:l.id,fsrs:l.estado,vista:+l.vista||0,ultima:l.ultima||null});
     else if(d==='remover')remover.push(l.id);
    });
    return W.QB.aplicarRemoto({criar:criar,estado:estado,remover:remover});
   },
   remover:function(its){return W.QB.aplicarRemoto({criar:[],estado:[],remover:its.map(function(i){return i.id})})}
  },est);
 });
}
function faseEstado(resumo){
 if(!resumo.estado_ts||!X)return Promise.resolve();
 return Promise.all([lerKv('sinc_estado_ts'),lerKv('estado_ts')]).then(function(a){
  var visto=a[0]||'',meu=a[1]||'';
  if(resumo.estado_ts===meu||resumo.estado_ts<=visto)return;   // é o que este aparelho mesmo enviou, ou já foi fundido
  passo('estado');
  return chamar({acao:'estado'}).then(function(j){
   if(!j.valor)return;
   var vazio=estadoVazio(X.S);
   return Promise.resolve(vazio?D().set('hist_legado',true):0).then(function(){
    var r=fundirEstado(X.S,j.valor,X.hoje());
    if(r.mudou){X.save();contou(1)}
    return D().set('sinc_estado_ts',j.ts||resumo.estado_ts);
   });
  });
 });
}

function executar(){
 var disp;
 E.feitos=0;E.total=0;E.pendente=0;E.trouxe=0;
 return D().dispositivo().then(function(d){disp=d;
  // primeiro entrega o que este aparelho ainda não enviou (uma remoção ou resposta pendente não pode ser desfeita pelo que descer)
  return (W.SYNC&&W.SYNC.estado&&W.SYNC.estado.fila>0&&navigator.onLine?W.SYNC.enviar():Promise.resolve()).catch(function(){});
 }).then(function(){
  passo('conferindo');
  return chamar({acao:'resumo',dispositivo:disp});
 }).then(function(res){
  registrarAtividade(res);
  var tot=res.totais||{};
  return W.LEIT.carregar().then(function(){return W.QB.iniciar()}).then(function(){
   var est={cartoes:Math.max(0,(tot.cards||0)-W.SRS.todos().length),questoes:Math.max(0,(tot.questoes||0)-W.QB.total()),mapas:Math.max(0,(tot.materiais||0)-W.LEIT.materiais().length)};
   return fasesCatalogo().then(faseTrechos).then(function(){return faseMateriais(est.mapas)}).then(function(){return faseCartoes(est.cartoes)}).then(function(){return faseQuestoes(est.questoes)}).then(function(){return faseEstado(res)});
  });
 });
}
function registrarAtividade(res){
 ultimaAtividade=Date.now();
 if(res&&typeof res.outro_gerou_ha_s==='number'){E.outroEm=Date.now()-res.outro_gerou_ha_s*1000;E.outroDisp=res.outro_dispositivo||''}
 else{E.outroEm=0;E.outroDisp=''}
}

function sincronizar(o){
 o=o||{};
 if(rodando)return rodando;
 if(!W.DB||!X)return Promise.resolve({ok:false,erro:'sem_app'});
 if(!W.navigator.onLine){E.primeira=true;return Promise.resolve({ok:false,erro:'sem_rede'})}
 if(!token()){E.primeira=true;return Promise.resolve({ok:false,erro:'sem_token'})}
 if(!o.forcar&&Date.now()-ultimaTentativa<CONFIG.MIN_INTERVALO_MS)return Promise.resolve({ok:true,pulou:true});
 ultimaTentativa=Date.now();
 E.ativo=true;E.erro='';notificar();
 rodando=W.DB.pronto.then(executar).then(function(){
  E.ultimo=new Date();E.erro='';
  return D().set('sinc_ultimo',E.ultimo.toISOString());
 }).then(function(){return {ok:true,trouxe:E.trouxe}},function(e){
  E.erro=(e&&e.codigo)||'falha';return {ok:false,erro:E.erro};
 }).then(function(r){
  rodando=null;E.ativo=false;E.fase='';E.primeira=true;notificar();
  posSincronia(r);
  return r;
 });
 return rodando;
}
function posSincronia(r){
 try{
  if(r&&r.ok&&E.trouxe>0){
   if(W.LEIT&&W.LEIT.atualizar)W.LEIT.atualizar();
   if(X.rerender)X.rerender();
  }
  if(X&&X.tick)X.tick(600);
 }catch(e){}
}

// Consulta só a atividade do outro aparelho (barata), no máximo uma vez por minuto.
function atualizarAtividade(){
 if(rodando||!W.navigator.onLine||!token()||Date.now()-ultimaAtividade<CONFIG.ATIVIDADE_MS)return Promise.resolve();
 ultimaAtividade=Date.now();
 return D().dispositivo().then(function(d){return chamar({acao:'resumo',dispositivo:d})}).then(registrarAtividade).catch(function(){});
}
function marcarGeracao(){ultimaGeracao=Date.now()}
// Motivo (texto) de a leitura por IA não poder gerar agora, ou '' se pode.
// Gera material só depois da primeira sincronização e se outro aparelho não estiver gerando (atividade recente nos eventos).
function leituraBloqueada(){
 if(!X)return '';
 if(E.ativo||(!E.primeira&&W.navigator.onLine&&token()))return 'Trazendo o material do outro aparelho antes de continuar a leitura.';
 atualizarAtividade();
 var seg=E.outroEm?(Date.now()-E.outroEm)/1000:1e9;
 if(seg<CONFIG.OUTRO_ATIVO_S){
  var eu=!!ultimaGeracao&&(Date.now()-ultimaGeracao)/1000<CONFIG.OUTRO_ATIVO_S;
  // Os dois lendo ao mesmo tempo: o de menor identificador continua, o outro espera.
  var cedo=!eu||(E.outroDisp&&E.outroDisp<(X.disp||''));
  if(cedo)return 'Outro aparelho está lendo agora. Esta leitura espera para não gerar o mesmo material duas vezes.';
 }
 return '';
}
function ocupado(){return E.ativo||(!E.primeira&&W.navigator&&W.navigator.onLine&&!!token())}
function texto(){
 if(!E.ativo)return '';
 if(E.total>0)return 'Trazendo seu material deste outro aparelho, '+Math.min(E.feitos,E.total)+' de '+E.total+'.';
 return E.fase==='conferindo'?'Conferindo o que há de novo em outro aparelho.':'Trazendo seu material deste outro aparelho.';
}

// Frase para Ajustes.
function resumoTexto(){
 if(E.ativo)return texto()||'Conferindo o servidor.';
 var h=function(d){return d.toLocaleTimeString('pt-BR',{hour:'2-digit',minute:'2-digit'})};
 if(E.erro==='nao_autorizado')return 'O código de acesso expirou neste aparelho. Entre de novo.';
 if(E.erro)return 'Não foi possível falar com o servidor agora. Tenta de novo sozinho.';
 if(!W.navigator.onLine)return 'Sem rede. Este aparelho continua funcionando com o que já tem.';
 if(!E.ultimo)return 'Ainda não conferido neste aparelho.';
 var extra=E.pendente?' Falta chegar o texto de '+E.pendente+(E.pendente===1?' arquivo':' arquivos')+', que o outro aparelho ainda está enviando.':'';
 return 'Conferido às '+h(E.ultimo)+(E.trouxe?', trouxe '+E.trouxe+(E.trouxe===1?' item':' itens')+' de outro aparelho.':'. Nada de novo em outro aparelho.')+extra;
}
function agendarPeriodico(){
 clearTimeout(timer);
 timer=setTimeout(function(){
  if(W.document.visibilityState==='visible')sincronizar();
  agendarPeriodico();
 },CONFIG.PERIODO_MS);
}
function iniciar(ponte){
 X=ponte;
 W.DB.dispositivo().then(function(d){X.disp=d});
 // Sem rede ou sem token não há o que esperar: a geração por IA também precisa deles.
 if(!W.navigator.onLine||!token())E.primeira=true;
 W.addEventListener('online',function(){sincronizar({forcar:true})});
 W.document.addEventListener('visibilitychange',function(){if(W.document.visibilityState==='visible')sincronizar()});
 agendarPeriodico();
 return sincronizar({forcar:true});
}

var SINC={CONFIG:CONFIG,iniciar:iniciar,sincronizar:sincronizar,onMudou:onMudou,estado:E,texto:texto,resumoTexto:resumoTexto,leituraBloqueada:leituraBloqueada,ocupado:ocupado,marcarGeracao:marcarGeracao,atualizarAtividade:atualizarAtividade,
 nucleo:{cmpFsrs:cmpFsrs,inicioPasse:inicioPasse,decidirCartao:decidirCartao,cartaoDeLinha:cartaoDeLinha,decidirQuestao:decidirQuestao,questaoPrecisaBaixar:questaoPrecisaBaixar,questaoDeLinha:questaoDeLinha,
  materialPrecisaBaixar:materialPrecisaBaixar,fundirMaterial:fundirMaterial,assinaturaFlags:assinaturaFlags,decidirCatalogo:decidirCatalogo,registroDeLinha:registroDeLinha,
  fundirEstado:fundirEstado,estadoVazio:estadoVazio,TRANSIENTES:TRANSIENTES,PACOTE_DIA:PACOTE_DIA,passada:passada}};
return SINC;
});
