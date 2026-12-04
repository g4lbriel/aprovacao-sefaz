/* Repetição espaçada com ts-fsrs (vendor/ts-fsrs.umd.js), rodando no aparelho. */
(function(){
'use strict';
var F=FSRS.fsrs(FSRS.generatorParameters({enable_short_term:false,enable_fuzz:true}));
var mapa={},cache=null;
var NOTAS=[[1,'Errei'],[2,'Difícil'],[3,'Bom'],[4,'Fácil']];

function paraFsrs(c){var x=c.fsrs;return {due:new Date(x.due),stability:x.stability,difficulty:x.difficulty,elapsed_days:x.elapsed_days,scheduled_days:x.scheduled_days,reps:x.reps,lapses:x.lapses,learning_steps:x.learning_steps||0,state:x.state,last_review:x.last_review?new Date(x.last_review):undefined}}
function deFsrs(k){return {due:new Date(k.due).toISOString(),stability:k.stability,difficulty:k.difficulty,elapsed_days:k.elapsed_days,scheduled_days:k.scheduled_days,reps:k.reps,lapses:k.lapses,learning_steps:k.learning_steps||0,state:k.state,last_review:k.last_review?new Date(k.last_review).toISOString():null}}

function novo(d){var k=FSRS.createEmptyCard(new Date());var c={id:d.id,disciplina:d.disciplina,topico:d.topico||null,frente:d.frente,verso:d.verso,due:k.due.toISOString(),fsrs:deFsrs(k)};if(d.topico_id)c.topico_id=d.topico_id;if(d.fonte)c.fonte=d.fonte;return c}
// Cartão criado depois do início (aprovado a partir de sugestão da IA).
function adicionar(d){var c=novo(d);mapa[c.id]=c;return DB.cards.put(c).then(function(){return c})}

function iniciar(defs){
 return DB.cards.semear(defs.map(novo)).then(function(){return DB.cards.todos()}).then(function(l){mapa={};l.forEach(function(c){mapa[c.id]=c})});
}
function get(id){return mapa[id]}
function todos(){return Object.keys(mapa).map(function(k){return mapa[k]})}
// Cartões a estudar agora: novos e vencidos, os mais atrasados primeiro.
function vencidos(agora){
 var t=(agora||new Date()).getTime();
 return todos().filter(function(c){return new Date(c.due).getTime()<=t}).sort(function(a,b){return new Date(a.due)-new Date(b.due)});
}
// Revisões de fato: já avaliados ao menos uma vez e com data vencida.
function revisoesVencidas(agora){return vencidos(agora).filter(function(c){return c.fsrs.reps>0})}

// Calcula uma única vez por cartão e estado, para o rótulo mostrado ser o agendamento que será gravado.
function previa(c){
 var chave=c.id+'|'+c.fsrs.reps+'|'+c.fsrs.last_review;
 if(!cache||cache.chave!==chave)cache={chave:chave,rec:F.repeat(paraFsrs(c),new Date())};
 return NOTAS.map(function(n){var r=cache.rec[n[0]].card;return {nota:n[0],rotulo:n[1],due:r.due,dias:r.scheduled_days}});
}
function avaliar(c,nota){
 previa(c);
 var r=cache.rec[nota],fs=deFsrs(r.card),antes=c.fsrs;
 var novoC={id:c.id,disciplina:c.disciplina,topico:c.topico,frente:c.frente,verso:c.verso,due:fs.due,fsrs:fs};if(c.topico_id)novoC.topico_id=c.topico_id;if(c.fonte)novoC.fonte=c.fonte;
 var evento={cartao:{id:c.id,disciplina:c.disciplina,topico:c.topico,frente:c.frente,verso:c.verso},nota:nota,fsrs:fs,
  revisao:{estado_antes:antes.state,dias_desde_a_ultima:r.log.elapsed_days,dias_agendados:r.log.scheduled_days}};
 if(c.topico_id)evento.topico_id=c.topico_id;if(c.fonte)evento.fonte=c.fonte;
 cache=null;mapa[c.id]=novoC;
 return DB.cards.put(novoC).then(function(){return {cartao:novoC,evento:evento}});
}
// Edição opcional de um cartão (frente e verso); o agendamento não muda.
function editar(id,frente,verso){var c=mapa[id];if(!c)return Promise.resolve(null);c.frente=frente;c.verso=verso;cache=null;return DB.cards.put(c).then(function(){return c})}
// Sincronização entre aparelhos: entra sem emitir evento. Cartão novo do servidor; ou só o agendamento (a frente e o verso locais ficam).
function aplicarRemoto(c){mapa[c.id]=c;cache=null;return DB.cards.put(c)}
function aplicarFsrs(id,fsrs){var c=mapa[id];if(!c||!fsrs)return Promise.resolve();c.fsrs=fsrs;c.due=fsrs.due;cache=null;return DB.cards.put(c)}
function remover(ids){ids.forEach(function(i){delete mapa[i]});return DB.cards.apagar(ids)}
function limpar(){mapa={};cache=null;return DB.cards.limpar()}
// Texto do intervalo: "amanhã", "em 5 dias", "em 2 meses".
function rotuloDias(d){if(d<=1)return 'amanhã';if(d<30)return 'em '+d+' dias';var m=Math.round(d/30);return 'em '+m+(m===1?' mês':' meses')}

window.SRS={aplicarRemoto:aplicarRemoto,aplicarFsrs:aplicarFsrs,adicionar:adicionar,iniciar:iniciar,get:get,todos:todos,vencidos:vencidos,revisoesVencidas:revisoesVencidas,previa:previa,avaliar:avaliar,limpar:limpar,remover:remover,editar:editar,rotuloDias:rotuloDias,NOTAS:NOTAS};
})();
