(function(){
'use strict';
var $=function(s,r){return (r||document).querySelector(s)};
var $$=function(s,r){return Array.prototype.slice.call((r||document).querySelectorAll(s))};
function esc(s){return String(s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;')}

var IC={
 home:'<path d="M3 11l9-8 9 8v9a1 1 0 0 1-1 1h-5v-6H9v6H4a1 1 0 0 1-1-1z"/>',
 study:'<path d="M4 5a2 2 0 0 1 2-2h13v16H6a2 2 0 0 0-2 2z"/><path d="M4 19V5"/><path d="M9 8h6"/>',
 layers:'<path d="M12 3l9 5-9 5-9-5z"/><path d="M3 13l9 5 9-5"/>',
 cal:'<rect x="3" y="5" width="18" height="16" rx="2"/><path d="M3 10h18M8 3v4M16 3v4"/>',
 sliders:'<path d="M4 7h10M18 7h2M4 17h2M10 17h10"/><circle cx="16" cy="7" r="2"/><circle cx="8" cy="17" r="2"/>',
 left:'<path d="M15 6l-6 6 6 6"/>',
 right:'<path d="M9 6l6 6-6 6"/>',
 x:'<path d="M6 6l12 12M18 6L6 18"/>',
 mic:'<rect x="9" y="3" width="6" height="11" rx="3"/><path d="M5 11a7 7 0 0 0 14 0M12 18v3"/>',
 check:'<path d="M5 12l5 5 9-10"/>',
 play:'<path d="M7 5l12 7-12 7z"/>',
 upload:'<path d="M12 16V4M7 9l5-5 5 5M4 20h16"/>',
 hour:'<path d="M7 3h10M7 21h10M8 3c0 5 8 5 8 9s-8 4-8 9M16 3c0 5-8 5-8 9s8 4 8 9"/>',
 plus:'<path d="M12 5v14M5 12h14"/>',
 chart:'<path d="M5 20V11M12 20V4M19 20v-6"/>',
 hist:'<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>'
};
function ic(n){return '<svg class="ic" viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">'+IC[n]+'</svg>'}

/* Sequência do dia = unidade do dia (agenda.js, AGENDA.compor): revisões, releitura, parte nova e redação. Não há escolha de modo nem
   de versão: quem decide o que entra é o plano. A redação só entra nos dias em que o sistema decide (REDPLANO.redacaoHoje, espaçada);
   a decisão é tomada uma vez por dia e guardada em S.redDia. A unidade fica em S.dia e congela quando o dia começa. */
function redHoje(){
 if(!S.redDia||S.redDia.dia!==hoje()){
  var r=REDPLANO.redacaoHoje({hoje:hoje(),dias:S.dias,descansos:S.descansos,redacoes:S.redacoes.map(function(x){return {em:x.em}}),rascunho:!!(S.red&&S.red.proposta)});
  S.redDia={dia:hoje(),sim:r.sim,motivo:r.motivo,faltam:r.faltam};
 }
 return S.redDia;
}
var PM={u:null,val:[]};
function passosDe(u){
 if(PM.u===u)return PM.val;
 var p=[];
 (u.blocos||[]).forEach(function(b){
  if(b.tipo==='rev_cartoes')p.push({k:'cards',b:b.id,t:'Revisão de cartões',m:b.min,rev:true});
  else if(b.tipo==='rev_questoes')p.push({k:'q',b:b.id,t:'Revisão de questões',m:b.min,rev:true});
  else if(b.tipo==='releitura')(b.itens||[]).forEach(function(it){p.push({k:'mapa',b:b.id,t:'Releitura: '+it.tn+', parte '+(it.j+1),m:b.porItem,rec:true,ref:it})});
  else if(b.tipo==='novo'){if(b.aula&&!(b.rodada>0))p.push({k:'aula',b:b.id,t:'Aula guiada',m:b.min_aula});p.push({k:'mapa',b:b.id,t:b.rodada>0?'Mapa em recordação':'Mapa do assunto',m:b.min_mapa,rec:b.rodada>0});p.push({k:'q',b:b.id,t:'Questões da parte',m:b.min_q});p.push({k:'cards',b:b.id,t:'Cartões novos',m:b.min_c})}
  else if(b.tipo==='redacao')p.push({k:'disc',b:b.id,t:'Redação',m:b.min});
 });
 PM={u:u,val:p};return p;
}
function diaAtual(){var u=S.dia;if(u&&u.dia===hoje()&&(u.congelado||S.started||S.done))return u;return diaHoje()}
function passos(){return passosDe(diaAtual())}
function passoK(){var p=passos()[S.step];return p?p.k:null}
function stepAtual(){return passos()[S.step]||null}
function temPasso(k){return passos().some(function(p){return p.k===k})}
function minutos(){return passos().reduce(function(a,x){return a+x.m},0)}
function blocoDe(id){return (diaAtual().blocos||[]).filter(function(b){return b.id===id})[0]||null}
/* Pegadinhas usuais da banca (mesma lista fechada do servidor, questoes.js). Etiquetam as questões e os seus erros. */
var TRUQUES=(window.QB&&QB.TRUQUES)||[['absoluta','Palavra absoluta'],['vizinho','Conceito vizinho'],['quem','Trocou quem faz'],['inverteu','Inverteu requisito ou relação'],['numero','Trocou prazo ou número'],['nao_responde','Verdadeira, mas não responde'],['sigla','Sigla ou versão trocada'],['generaliza','Generalização indevida'],['excecao','Exceção esquecida'],['norma','Contrariou a norma ou o padrão']];
var CAIXAS=[['nao_sabia','Não sabia'],['li_errado','Li errado'],['banca','A banca enganou']];
function rotuloDe(l,k){for(var i=0;i<l.length;i++){if(l[i][0]===k)return l[i][1]}return ''}

/* ---------- Estado ---------- */
var KEY='aprovacao-proto-'+(document.body.dataset.tema||'x');
var S={limpo:1,ler:null,au:null,miss:null,cob:{},rel:{},dia:null,agenda:{semNovo:0},mapas:{},vistos:{},step:0,q:{i:0,fila:null,pick:[],err:{},rev:{}},cd:{i:0,flip:false,rated:0,fila:null},xp:0,xpv:2,done:false,collapsed:null,recall:false,opened:{},area:-1,hrs:120,day:1.5,openD:'inf',started:false,why:'',plan:'',modo:'integral',diaMissao:'',dom:{},resp:[],erros:[],dias:[],descansos:[],pend:[],cartRem:[],prox:null,gen:{},ger:{},red:null,redacoes:[],gerD:{},redDia:null};
var lastSaved='',saveT=null;
function snapshot(){return JSON.parse(JSON.stringify(S))}
function flushSave(){
 saveT=null;
 if(window.HIST){try{HIST.observar(S)}catch(e){}}
 var snap=snapshot(),js=JSON.stringify(snap);
 if(js===lastSaved)return;
 lastSaved=js;
 var ts=new Date().toISOString();
 DB.set('estado',snap).then(function(){return DB.set('estado_ts',ts)}).then(function(){SYNC.estadoMudou()}).catch(function(){lastSaved=''});
}
function save(){if(!saveT)saveT=setTimeout(flushSave,200)}
document.addEventListener('visibilitychange',function(){if(document.visibilityState==='hidden'&&saveT){clearTimeout(saveT);flushSave()}});
window.addEventListener('pagehide',function(){if(saveT){clearTimeout(saveT);flushSave()}});
function A_(id){var t=S.topSel,l=t?CONT.arquivosDe(t):[];return l.filter(function(a){return a.id===id})[0]}
function verTexto(id){
 var a=A_(id);if(!a)return;
 CONT.trechosDe(id).then(function(l){
  var mostra=l.slice(0,6).map(function(t){return (t.pagina?'<p class="src"><b>Página '+t.pagina+'</b></p>':'')+'<p>'+esc(t.texto)+'</p>'}).join('');
  UI.ver={topico:a.topico_id,nome:a.nome,html:(mostra||'<p class="muted">Sem texto.</p>')+(l.length>6?'<p class="src">Mostrando 6 de '+l.length+' trechos.</p>':'')};
  render(true);var e=$('#texto-ver');if(e)e.scrollIntoView({behavior:'smooth',block:'nearest'});
 });
}
function importarVarios(tid,lista){
 var n=lista.length,erros=[],ok=0;
 function msg(t){UI.msg[tid]=t;var e=$('#imp-msg');if(e)e.textContent=t}
 function um(i){
  if(i>=n)return;
  msg('Arquivo '+(i+1)+' de '+n+': '+lista[i].name+'...');
  return CONT.importar(lista[i],tid,function(t){msg('Arquivo '+(i+1)+' de '+n+': '+t)}).then(function(){ok++},function(e){erros.push(e.message)}).then(function(){return um(i+1)});
 }
 return Promise.resolve(um(0)).then(function(){
  msg((ok?ok+(ok===1?' arquivo lido e guardado. ':' arquivos lidos e guardados. '):'')+erros.join(' '));
  render(true);AUTO.tick(500);
 });
}
function emit(tipo,payload){SYNC.registrar(tipo,window.HIST?HIST.enriquecer(tipo,payload,S):payload)}
function route(){return (location.hash||'#inicio').slice(1)||'inicio'}
function go(h){if(location.hash==='#'+h){render(true)}else{location.hash=h}}
/* Pontos de contato com o Histórico (historico.js). */
window.APP={emit:emit,rota:route,render:function(k){render(k)},go:go,mapaHtml:function(m,meta){return mapaHtml(m,meta)}};

/* ---------- Peças visuais ---------- */
function ring(p,size,sw,label){var vazio=(p===null||p===undefined);if(vazio)p=0;var r=(size-sw)/2,c=2*Math.PI*r,m=size/2;
 return '<div class="ring" style="--s:'+size+'px"><svg viewBox="0 0 '+size+' '+size+'" role="img" aria-label="'+esc(label)+(vazio?' sem dados':' '+p+' por cento')+'"><circle class="rt" cx="'+m+'" cy="'+m+'" r="'+r+'" stroke-width="'+sw+'"/><circle class="rf" cx="'+m+'" cy="'+m+'" r="'+r+'" stroke-width="'+sw+'" stroke-dasharray="'+c.toFixed(1)+'" stroke-dashoffset="'+(c*(1-p/100)).toFixed(1)+'" transform="rotate(-90 '+m+' '+m+')"/></svg><span class="ring-c"><b>'+(vazio?'-':p+'<small>%</small>')+'</b></span></div>'}
function redeInfo(){
 var o=SYNC.estado,n=o.fila,f=n+' na fila';
 if(o.erro==='nao_autorizado'||o.erro==='sem_token')return {cl:' off',t:'Entrar de novo, '+f,b:'auth'};
 if(!navigator.onLine)return {cl:' off',t:n?'Sem rede, '+f:'Sem rede, nada pendente',b:'off'};
 if(o.erro==='falha')return {cl:' off',t:'Servidor sem resposta, '+f,b:'falha'};
 if(o.enviando)return {cl:'',t:'Enviando '+(n||'estado'),b:''};
 if(n||o.sujo)return {cl:'',t:'Online, '+f,b:''};
 return {cl:'',t:'Online, sincronizado',b:''};
}
function bannerRede(){
 var i=redeInfo();
 if(i.b==='off')return '<div class="page" style="margin-bottom:12px"><div class="banner">Sem rede. Seu progresso está salvo neste aparelho e sobe quando a conexão voltar.</div></div>';
 if(i.b==='auth')return '<div class="page" style="margin-bottom:12px"><div class="banner">O código de acesso precisa ser digitado de novo neste aparelho para sincronizar. <button class="btn" type="button" id="reauth" style="margin-left:8px">Digitar o código</button></div></div>';
 return '';
}
function atualizarRede(){
 var i=redeInfo(),b=$('#net'),bn=$('#bn');
 if(b){b.className='net'+i.cl;b.title=i.t;b.setAttribute('aria-label',i.t);var t=$('.net-t',b);if(t)t.textContent=i.t}
 if(bn){var h=bannerRede();if(bn.dataset.h!==h){bn.dataset.h=h;bn.innerHTML=h}}
 if(route()==='ajustes')preencherArmazenamento();
}
function toast(t){var d=document.createElement('div');d.className='toast';d.textContent=t;document.body.appendChild(d);setTimeout(function(){d.remove()},1600)}
function p2(n){return (n<10?'0':'')+n}
function hoje(){var d=new Date();return d.getFullYear()+'-'+p2(d.getMonth()+1)+'-'+p2(d.getDate())}
function dataBr(iso){var a=String(iso).slice(0,10).split('-');return a[2]+'/'+a[1]}
function uuid(){return (crypto&&crypto.randomUUID)?crypto.randomUUID():'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g,function(c){var r=Math.random()*16|0;return (c==='x'?r:(r&3|8)).toString(16)})}
/* Estado de domínio do tópico, só pelo que foi registrado: 0 sem registro, 1 estudado, 2 revisado, 3 dominado.
   Revisado: um cartão do tópico foi revisto (já aprendido) e lembrado. Dominado: depois de revisar, acertou questão. */
function domTop(tid){var x=S.dom[tid];if(!x||!x.e)return 0;if(x.r&&x.q&&x.q>=x.r)return 3;if(x.r)return 2;return 1}
function domReg(tid,campo){var x=S.dom[tid]||(S.dom[tid]={});if(campo==='e'&&x.e)return;if(campo==='q'&&!(x.r&&x.e))return;if(campo!=='e'&&!x.e)return;x[campo]=new Date().toISOString()}
function resumoDom(ts){var r=[0,0,0,0];ts.forEach(function(t){r[domTop(t[3])]++});return {sem:r[0],est:r[1],rev:r[2],dom:r[3],n:ts.length,visto:r[1]+r[2]+r[3]}}
function pctDisc(d){var r=resumoDom(d.t);return r.visto?Math.round(r.dom/r.n*100):null}
function registrarResp(tipo,i,ok,q){var tp=(q&&q.topico_id)||missTid(),rr={t:new Date().toISOString(),tipo:tipo,i:i,ok:!!ok,topico:tp};if(ehCalc(q)){rr.o='calculo';rr.f=q.familia}if(q&&q.truque)rr.tq=q.truque;S.resp.push(rr);if(S.resp.length>2000)S.resp=S.resp.slice(-2000);if(ok&&tp)domReg(tp,'q')}
function registrarErro(tipo,i,pensou,certo,fonte,enunciado,tp){var e={id:uuid(),t:new Date().toISOString(),tipo:tipo,topico:tp||missTid(),enunciado:enunciado,pensou:pensou,certo:certo,fonte:fonte,caixa:null,truque:null,resolvido:false};S.erros.push(e);emit('erro_registrado',e);return e.id}
function erroPorId(id){for(var i=0;i<S.erros.length;i++){if(S.erros[i].id===id)return S.erros[i]}return null}
function addXp(n){S.xp+=n;toast('+'+n+' XP')}
function nivel(){return Math.floor(S.xp/250)+1}

var NAV=[['inicio','Missão','play'],['disciplinas','Edital','layers'],['plano','Plano','cal'],['raiox','Raio-X','chart'],['historico','Histórico','hist'],['ajustes','Ajustes','sliders']];
function shell(inner,focus){
 var r=route(),col=S.collapsed===null?(window.innerWidth<1100):S.collapsed;
 var cur=function(id){return (r===id||(id==='inicio'&&r==='sessao')||(id==='disciplinas'&&(r==='mapa'||r==='aula')))?' aria-current="page"':''};
 var nav=NAV.map(function(n){return '<a href="#'+n[0]+'"'+cur(n[0])+'>'+ic(n[2])+'<span class="lb">'+n[1]+'</span></a>'}).join('');
 var tab=NAV.map(function(n){return '<a href="#'+n[0]+'"'+cur(n[0])+'>'+ic(n[2])+'<span>'+n[1]+'</span></a>'}).join('');
 return '<div class="shell'+(col?' collapsed':'')+(focus?' focus':'')+'">'+
 '<aside class="side"><div class="brand"><span class="brand-mark">A</span><span class="brand-t">Aprovação Sefaz<small>Agente de Tributos, TI</small></span></div><nav class="nav" aria-label="Principal">'+nav+'</nav>'+
 '<div class="side-foot"><button class="net'+redeInfo().cl+'" id="net" type="button" title="'+esc(redeInfo().t)+'" aria-label="'+esc(redeInfo().t)+'"><i></i><span class="net-t">'+redeInfo().t+'</span></button><button class="collapse" id="col" type="button" aria-label="Recolher ou expandir o menu">'+ic(col?'right':'left')+'<span class="lb">Recolher menu</span></button></div></aside>'+
 '<main class="main" id="main"><div id="bn" data-h="'+esc(bannerRede())+'">'+bannerRede()+'</div>'+inner+'</main><nav class="tabbar" aria-label="Principal">'+tab+'</nav></div>'}

/* ---------- Páginas ---------- */

function plano(){
 var dias=Math.ceil(S.hrs/S.day),fim=new Date(Date.now()+dias*864e5).toLocaleDateString('pt-BR',{day:'numeric',month:'long',year:'numeric'});
 var ph=[['Cobertura',.5],['Consolidação',.3],['Reta final',.2]].map(function(p){return '<div class="phase"><span>'+p[0]+'</span><div class="bar"><i style="width:'+p[1]*100+'%"></i></div><span class="num muted">'+Math.round(S.hrs*p[1])+' h</span></div>'}).join('');
 var hj=new Date(),dw=(hj.getDay()+6)%7;
 var wk=['S','T','Q','Q','S','S','D'].map(function(l,i){var d=new Date(hj.getFullYear(),hj.getMonth(),hj.getDate()-dw+i),iso=d.getFullYear()+'-'+p2(d.getMonth()+1)+'-'+p2(d.getDate());return '<div>'+l+'<b class="'+(S.dias.indexOf(iso)>=0?'d':(S.descansos.indexOf(iso)>=0?'r':''))+(iso===hoje()?' t':'')+'">'+d.getDate()+'</b></div>'}).join('');
 return '<div class="page"><header class="page-head"><div><p class="eyebrow">Projeto</p><h1 class="h1">Plano de estudo</h1></div><span class="chip warn">Simulação</span></header>'+calendarioHtml()+
 '<section class="card"><div class="card-h"><h2 class="h2">Sefaz-BA, Agente de Tributos, Tecnologia</h2><span class="chip">Banca: Cesgranrio</span></div><div class="form"><div class="field"><label for="hrs">Tempo total, em horas</label><input id="hrs" class="input" type="number" min="10" max="1000" value="'+S.hrs+'"></div><div class="field"><label for="day">Tempo por dia, em horas</label><input id="day" class="input" type="number" min="0.5" max="10" step="0.5" value="'+S.day+'"></div></div>'+
 '<p style="margin-top:14px"><b>'+dias+' dias</b> de estudo. Se começar hoje, termina em <b>'+fim+'</b>.</p><p class="src" style="margin-top:4px">Valores definitivos de prazo e tempo diário ficam para depois do edital.</p></section>'+
 '<section class="grid cols-2"><div class="card"><h2 class="h2" style="margin-bottom:12px">Fases</h2><div style="display:flex;flex-direction:column;gap:12px">'+ph+'</div></div><div class="card"><h2 class="h2" style="margin-bottom:12px">Esta semana</h2><div class="days">'+wk+'</div><p class="src" style="margin-top:12px">Laranja: dia estudado. Azul: descanso registrado. Dia sem estudo não zera nada.</p>'+descansoHoje()+'</div></section></div>'}
/* Calendário automático: projeção dos próximos dias a partir do que existe agora (agenda.js). Não há edição nem escolha: muda sozinho quando chega arquivo,
   quando a leitura termina uma parte, quando o FSRS marca revisões ou quando um dia é perdido. */
var DIAS_SEM=['dom','seg','ter','qua','qui','sex','sáb'];
function calRotuloBloco(b){
 if(b.tipo==='rev_cartoes')return b.n+(b.n===1?' cartão para rever':' cartões para rever');
 if(b.tipo==='rev_questoes')return b.n+(b.n===1?' questão para rever':' questões para rever');
 if(b.tipo==='releitura')return b.n===1?'Releitura: '+esc((b.itens&&b.itens[0]&&b.itens[0].nome)||'mapa')+(b.itens&&b.itens[0]?', parte '+(b.itens[0].j+1):''):b.n+' releituras de mapa';
 if(b.tipo==='novo')return (b.rodada>0?'Consolidação: ':'Parte nova: ')+esc(b.nome||'')+(b.total?', parte '+(b.j+1)+' de '+b.total:'')+(b.aula?', com aula':'');
 if(b.tipo==='redacao')return 'Redação';
 return esc(b.rotulo||b.tipo);
}
function calendarioHtml(){
 var E=ctxAgora();
 if(E.carregando){carregarPlano();return '<section class="card" id="cal"><div class="card-h"><div><p class="eyebrow">Calendário automático</p><h2 class="h2">Próximos dias</h2></div></div><p class="muted">Montando o calendário a partir do seu material.</p></section>'}
 var R=AGENDA.projetar(E,AGENDA.CONFIG.PROJECAO.dias),h=hoje(),orc=AGENDA.CONFIG.ORCAMENTO_MIN;
 var linhas=R.dias.map(function(d){
  var dt=new Date(d.data+'T12:00:00'),rot=d.indice===0?'Hoje':(d.indice===1?'Amanhã':DIAS_SEM[dt.getDay()]);
  var cont=d.livre?'<p class="cal-l">'+esc(AGENDA.textoMotivo(d.motivo||'livre'))+'</p>':'<ul class="cal-b">'+d.blocos.map(function(b){return '<li class="cb-'+b.tipo+'">'+calRotuloBloco(b)+'</li>'}).join('')+'</ul>';
  var pc=Math.min(100,Math.round(d.minutos/orc*100));
  return '<li class="cal-r'+(d.indice===0?' hoje':'')+(d.feito?' feito':'')+(d.livre?' livre':'')+'" data-dia="'+d.data+'"><div class="cal-d"><b>'+dt.getDate()+'</b><span>'+rot+'</span><small>'+p2(dt.getMonth()+1)+'/'+p2(dt.getDate())+'</small></div><div class="cal-c">'+cont+(d.livre?'':'<div class="cal-m"><span class="cal-bar"><i style="width:'+pc+'%"></i></span><span class="cal-min">'+d.minutos+' min'+(d.feito?' · feito':'')+(d.pesada?' · dia pesado':'')+'</span></div>')+'</div></li>';
 }).join('');
 var rs=R.resumo,horas=rs.minutos?(rs.minutos>=60?(Math.round(rs.minutos/6)/10).toString().replace('.',',')+' h':rs.minutos+' min'):'-';
 var pes=R.dias.filter(function(d){return d.pesada}).length;
 var lim=AGENDA.textoLimite(R.limite);
 return '<section class="card" id="cal"><div class="card-h"><div><p class="eyebrow">Calendário automático</p><h2 class="h2">Próximos '+rs.dias+' dias</h2></div><span class="chip">Sem edição manual</span></div>'+
  '<p>'+(rs.diasDeEstudo?'<b>'+rs.diasDeEstudo+'</b> de '+rs.dias+' dias com estudo, cerca de <b>'+horas+'</b> no total, até '+AGENDA.CONFIG.ORCAMENTO_MIN+' minutos por dia.':'Nenhum dia com estudo previsto ainda.')+(pes?' '+pes+(pes===1?' dia com a carga mais alta, em que a parte nova espera.':' dias com a carga mais alta, em que a parte nova espera.'):'')+'</p>'+
  (lim?'<p class="src" id="cal-lim">'+esc(lim)+'</p>':'')+
  '<ol class="cal">'+linhas+'</ol><p class="src">O calendário é uma projeção: ele se refaz sozinho quando chega arquivo novo, quando a leitura termina uma parte, quando o FSRS marca revisões ou quando você perde um dia. Dia perdido não zera nada, o que venceu entra nos dias seguintes, os mais atrasados primeiro, até o limite do dia.</p></section>';
}
function descansoHoje(){var h=hoje();if(S.dias.indexOf(h)>=0)return '';if(S.descansos.indexOf(h)>=0)return '<p style="margin-top:12px"><span class="chip ok">Descanso de hoje registrado</span> <button class="btn ghost" type="button" id="desfazer-descanso">Desfazer</button></p>';return '<div style="margin-top:12px"><button class="btn" type="button" id="descanso">Registrar descanso de hoje</button><p class="src" style="margin-top:8px">Só marca o dia. Nada zera e as revisões continuam esperando.</p></div>'}

function ajustes(){
 return '<div class="page"><header class="page-head"><div><p class="eyebrow">Conta</p><h1 class="h1">Ajustes</h1></div></header>'+
 iaCard()+
 '<section class="card"><div class="card-h"><h2 class="h2">Armazenamento e sincronização</h2><span class="chip" id="st-rede">...</span></div><div class="list"><div class="row"><div><b>Armazenamento persistente</b><div class="muted" style="font-size:13px" id="st-pers">Verificando...</div></div></div><div class="row"><div><b>Espaço usado neste aparelho</b><div class="muted" style="font-size:13px" id="st-uso">Verificando...</div></div></div><div class="row"><div><b>Fila de envio</b><div class="muted" style="font-size:13px" id="st-fila">...</div></div><button class="btn" type="button" id="sync-now">Sincronizar agora</button></div><div class="row"><div><b>Outros aparelhos</b><div class="muted" style="font-size:13px" id="st-sinc">...</div></div></div><div class="row"><div><b>Aparelho</b><div class="muted" style="font-size:13px" id="st-disp">...</div></div></div></div></section>'+
 VOZ.cartao('<div class="row"><div><b>Refazer a missão de hoje</b><div class="muted" style="font-size:13px">Volta a missão de hoje ao começo. Domínio, erros e cartões não mudam.</div></div><button class="btn" type="button" id="reset">Refazer</button></div>')+'</div>'}

/* ---------- IA: token, teste e modelos (o token fica só no servidor) ---------- */
var IA={est:null,modelos:null,msg:'',erro:false,ocupado:'',tok:'',p:'',f:'',carregou:false};
function tokenApp(){try{return localStorage.getItem('aprovacao-sefaz-token')||''}catch(e){return ''}}
function iaChamar(corpo,rota){
 return fetch(rota||'/api/ia',{method:'POST',headers:{'content-type':'application/json','x-token':tokenApp()},body:JSON.stringify(corpo)}).then(function(r){
  return r.json().catch(function(){return {ok:false,mensagem:'Resposta inválida do servidor.'}}).then(function(j){
   if(r.status===401)return {ok:false,erro:'nao_autorizado',mensagem:'O código de acesso expirou neste aparelho. Entre de novo.'};
   return j;
  });
 }).catch(function(){return {ok:false,erro:'rede',mensagem:'Sem conexão. Esta ação precisa de internet.'}});
}
function iaAplicar(j){
 if(j.configurado!==undefined)IA.est={configurado:j.configurado,final:j.final,modelo_principal:j.modelo_principal,modelo_fallback:j.modelo_fallback};
 if(j.modelos){IA.modelos=j.modelos;if(!IA.p)IA.p=j.modelo_principal||'';if(!IA.f)IA.f=j.modelo_fallback||''}
}
function iaCarregar(){
 if(IA.carregou||!navigator.onLine||!tokenApp())return;
 IA.carregou=true;
 return iaChamar({acao:'estado'}).then(function(j){
  if(!j.ok){IA.carregou=false;return}
  iaAplicar(j);
  if(IA.est.configurado)return iaChamar({acao:'modelos'}).then(function(m){if(m.ok)iaAplicar(m);else{IA.msg=m.mensagem||'';IA.erro=true}});
 }).then(function(){if(route()==='ajustes'||route()==='disciplinas'||route()==='redacao'||route()==='inicio')render(true)});
}
function opcoesModelo(sel,salvo){
 var l=(IA.modelos||[]).slice();
 if(salvo&&l.indexOf(salvo)<0)l.unshift(salvo);
 return '<option value="">Escolha um modelo</option>'+l.map(function(m){return '<option value="'+esc(m)+'"'+(m===sel?' selected':'')+'>'+esc(m)+(IA.modelos&&IA.modelos.indexOf(m)<0?' (indisponível agora)':'')+'</option>'}).join('');
}
function iaCard(){
 var e=IA.est||{configurado:false},oc=IA.ocupado,dis=oc?' disabled':'';
 var ph=e.configurado?'Salvo, termina em '+esc(e.final||'')+'. Cole outro para trocar':'Cole o token da API';
 var chip=e.configurado?(e.modelo_principal&&e.modelo_fallback?'<span class="chip ok">Pronto</span>':'<span class="chip warn">Falta escolher modelos</span>'):'<span class="chip">Sem token</span>';
 var modelos=IA.modelos?'<div class="form" style="margin-top:14px"><div class="field"><label for="mod-p">Modelo principal</label><select id="mod-p" class="input">'+opcoesModelo(IA.p,e.modelo_principal)+'</select></div><div class="field"><label for="mod-f">Modelo de reserva (fallback)</label><select id="mod-f" class="input">'+opcoesModelo(IA.f,e.modelo_fallback)+'</select></div></div><div class="ia-a"><button class="btn primary" type="button" id="ia-salvar"'+dis+'>'+(oc==='salvar'?'Salvando...':'Salvar modelos')+'</button><button class="btn" type="button" id="ia-atualizar"'+dis+'>'+(oc==='atualizar'?'Atualizando...':'Atualizar lista')+'</button></div><p class="src">O principal faz o trabalho. O de reserva entra se o principal falhar. A lista vem da sua conta na OpenAI.</p>':'';
 return '<section class="card" id="ia-card"><div class="card-h"><h2 class="h2">Inteligência artificial</h2>'+chip+'</div>'+
 '<div class="form"><div class="field"><label for="prov">Provedor</label><select id="prov" class="input"><option value="openai">OpenAI (GPT)</option></select></div><div class="field"><label for="tok">Token da API</label><input id="tok" class="input" type="password" autocomplete="off" autocapitalize="none" autocorrect="off" spellcheck="false" placeholder="'+ph+'" value="'+esc(IA.tok)+'"></div></div>'+
 '<div class="ia-a"><button class="btn primary" type="button" id="ia-testar"'+dis+'>'+(oc==='testar'?'Testando...':'Testar e salvar token')+'</button>'+(e.configurado?'<button class="btn ghost" type="button" id="ia-remover"'+dis+'>Remover token</button>':'')+'</div>'+
 '<p class="src ia-msg'+(IA.erro?' err':'')+'" id="ia-msg" role="status">'+esc(IA.msg)+'</p>'+modelos+
 '<p class="src">O token é enviado uma vez ao servidor, guardado cifrado e nunca volta para o navegador. Não há limite mensal no app: o limite vale na própria conta da OpenAI.</p></section>'}
function iaMsg(t,erro){IA.msg=t;IA.erro=!!erro;var m=$('#ia-msg');if(m){m.textContent=t;m.classList.toggle('err',!!erro)}}
function iaAgir(acao){
 if(IA.ocupado)return;
 if(!navigator.onLine){iaMsg('Sem rede. Esta ação precisa de internet.',true);return}
 var corpo={acao:acao==='testar'?'testar':(acao==='salvar'?'salvar_modelos':(acao==='remover'?'remover_token':'testar')),provedor:'openai'};
 if(acao==='testar'){corpo.token=IA.tok.trim()}
 if(acao==='atualizar'){corpo.acao='modelos'}
 if(acao==='salvar'){corpo.modelo_principal=IA.p;corpo.modelo_fallback=IA.f}
 IA.ocupado=acao;iaMsg(acao==='testar'?'Testando o token na OpenAI...':'',false);render(true);
 iaChamar(corpo).then(function(j){
  IA.ocupado='';
  if(!j.ok){IA.msg=j.mensagem||'Não deu certo.';IA.erro=true;render(true);return}
  iaAplicar(j);IA.erro=false;
  if(acao==='testar'){IA.msg=(j.salvou?'Token válido e salvo (termina em '+j.final+'). ':'Token válido. ')+(j.modelos.length?j.modelos.length+' modelos disponíveis. Escolha o principal e o de reserva.':'Nenhum modelo de texto encontrado nesta conta.');IA.tok=''}
  else if(acao==='salvar'){IA.msg='Modelos salvos.';AUTO.tick(800)}
  else if(acao==='atualizar')IA.msg='Lista atualizada.';
  else if(acao==='remover'){IA.est={configurado:false};IA.modelos=null;IA.p='';IA.f='';IA.msg='Token removido do servidor.'}
  render(true);
 });
}

/* ---------- Sessão de estudo em passos ---------- */
var PIC={
 bulb:'<path d="M9 18h6M10 21h4M12 3a6 6 0 0 0-3.5 10.9c.6.5 1 1.2 1 2.1h5c0-.9.4-1.6 1-2.1A6 6 0 0 0 12 3z"/>',
 warn:'<path d="M12 3l10 18H2z"/><path d="M12 10v5M12 18h.01"/>',
 magnifier:'<circle cx="11" cy="11" r="7"/><path d="M21 21l-5-5"/>',
 target:'<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="5"/><circle cx="12" cy="12" r="1"/>',
 layers:'<path d="M12 3l9 5-9 5-9-5z"/><path d="M3 13l9 5 9-5"/>',
 calc:'<rect x="5" y="3" width="14" height="18" rx="2"/><path d="M8 7h8M8 12h2M12 12h2M8 16h2M12 16h2"/>',
 list:'<path d="M4 6l2 2 3-3M4 14l2 2 3-3M12 7h8M12 15h8"/>',
 flag:'<path d="M5 21V4M5 4h11l-2 4 2 4H5"/>',
 shield:'<path d="M12 3l8 3v6c0 5-3.5 8-8 9-4.5-1-8-4-8-9V6z"/><path d="M8.5 12l2.5 2.5 4.5-5"/>',
 flow:'<circle cx="5" cy="12" r="2"/><rect x="9" y="9" width="6" height="6" rx="1"/><path d="M7 12h2M15 12h2M19 9l3 3-3 3-3-3z"/>'
};
var KI={conceito:'bulb',ideia:'target',pilar:'layers',como:'magnifier',exemplo:'calc',cuidado:'warn',passo:'list',lembre:'flag',fixar:'shield'};
function pic(n){return '<svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">'+PIC[n]+'</svg>'}
function rvH(id,html){return '<div class="rv'+(S.opened[id]?' open':'')+'" data-rv="'+id+'">'+html+'</div>'}
function PN(span,kind,label,body,id,ico){return '<section class="pn k-'+kind+'" style="--sp:'+span+'"><header class="pn-h">'+pic(ico||KI[kind])+label+'</header><div class="pn-b">'+rvH(id,body)+'</div></section>'}
function coverH(eb,title,sub,stats){return '<div class="cover"><div><p class="eyebrow" style="color:var(--accent)">'+eb+'</p><h2 class="h1" style="font-size:clamp(28px,4.4vw,40px)">'+title+'</h2><p class="muted">'+sub+'</p></div><div class="cstats">'+stats.map(function(x){return '<div><b>'+x[0]+'</b>'+x[1]+'</div>'}).join('')+'</div></div>'}
function mapbar(){return recAtivo()?'<div class="mapbar"><span class="chip">Você já leu esta parte: tente lembrar antes de abrir cada caixa</span></div>':''}
function fixar(prefix,items){return '<section class="pn k-fixar" style="--sp:6"><header class="pn-h">'+pic('shield')+'Para fixar</header><div class="pn-b ckl">'+items.map(function(c,i){var k=prefix+i,on=S.chk&&S.chk[k];return '<button type="button" class="ck'+(on?' on':'')+'" data-ck="'+k+'" aria-pressed="'+!!on+'"><i>'+ic('check')+'</i><span>'+c+'</span></button>'}).join('')+'</div></section>'}
/* ---------- Missão do dia, feita dos arquivos do próprio usuário ---------- */
function ehCalc(x){return !!(x&&(x.origem==='calculo'||x.tipo==='calculo'))}
function fonteTxt(f){return f?(f.tipo==='calculo'?'questão de cálculo gerada por código'+(f.nome?' ('+f.nome+')':''):(f.arquivo||'arquivo')+(f.pagina?', página '+f.pagina:'')):''}
function fonteLinha(f){return f&&f.tipo!=='calculo'?'<p class="src">Fonte: '+esc(fonteTxt(f))+'. “'+esc(f.citacao||'')+'”</p>':''}
function fonteCurta(f){return f?(f.tipo==='calculo'?fonteTxt(f)+', conferida por dois caminhos de cálculo':fonteTxt(f)+': “'+(f.citacao||'')+'”'):'Arquivo do tópico'}
/* Questão de cálculo: resolução passo a passo e a marca de que foi conferida por código (calculo.js). */
function calcResHtml(q){
 if(!ehCalc(q))return '';
 return '<div class="calc-res"><p class="eyebrow" style="margin-top:12px">Resolução</p><ol class="clean">'+(q.resolucao||[]).map(function(x){return '<li>'+esc(x)+'</li>'}).join('')+'</ol><p class="src"><b>Conferido por código.</b> O resultado saiu de dois caminhos de cálculo independentes, que chegaram ao mesmo valor. '+esc(q.verificacao||'')+'</p></div>'}
/* Questões da parte: o banco (questoes.js, window.QB) guarda as questões; a missão só guarda os ids em m.q. */
var NQ_MIN=4,NQ_N=6;
function questoesOk(m){return !!(m&&m.q&&m.q.filter(function(id){var q=window.QB&&QB.get(id);return q&&!q.removida}).length>=NQ_MIN)}
function missPronta(){var m=S.miss;return !!(m&&m.mapa&&questoesOk(m))}
function filaQ(){if(!S.q.fila||!S.q.fila.length)S.q.fila=montarFilaQ();return S.q.fila}
function nQ(){return filaQ().length}
function qAtual(){var f=filaQ();return S.q.i<f.length?QB.get(f[S.q.i]):null}
/* Fila do passo de questões: as da parte nova (bloco novo) ou as revisões vencidas pelo FSRS escolhidas pela unidade do dia (bloco de revisão, erradas primeiro). */
function montarFilaQ(){
 var ps=stepAtual(),rev={},vivo=function(id){var q=QB.get(id);return q&&!q.removida};
 if(ps&&ps.rev){   // bloco de revisão: as questões escolhidas pela unidade do dia (erradas primeiro)
  var b=blocoDe(ps.b),r=((b&&b.ids)||[]).filter(vivo);
  r.forEach(function(id){rev[id]=1});S.q.rev=rev;return r;
 }
 var m=S.miss,nb=blocoDe('novo'),ids=((m&&m.q)||[]).filter(vivo);
 if(nb&&nb.qLimite)ids=ids.slice(0,nb.qLimite);
 S.q.rev=rev;
 return ids;
}
function missTid(){return S.miss?S.miss.tid:null}

/* Janelas de leitura: o texto do tópico é cortado em partes de uns 10 mil caracteres, sempre na mesma ordem. */
var JAN={},JANp={};
function sigTopico(tid){return CONT.arquivosDe(tid).filter(function(a){return !a.sem_texto&&a.total_trechos>0&&a.status!=='extraindo'}).map(function(a){return a.id+':'+a.total_trechos}).join('|')}
function janelasDe(tid){
 var sig=sigTopico(tid);
 if(JAN[tid]&&JAN[tid].sig===sig)return Promise.resolve(JAN[tid].val);
 var arqs=CONT.arquivosDe(tid).filter(function(a){return !a.sem_texto&&a.total_trechos>0&&a.status!=='extraindo'});
 return Promise.all(arqs.map(function(a){return CONT.trechosDe(a.id).then(function(l){return l.filter(function(x){return String(x.texto).trim()}).map(function(x){return {id:a.id+':'+x.n,arquivo:a.nome,pagina:x.pagina||null,texto:x.texto}})})})).then(function(ls){
  // partes: nunca misturam arquivos e cortam de preferência num título (pontos.js); cada parte guarda o título pendurado antes dela
  var tudo=[].concat.apply([],ls),js=PONTOS.janelas(tudo),ant=js.map(function(j){return PONTOS.anteriorDe(tudo,j[0])});
  var val={tudo:tudo,js:js,ant:ant,pts:{}};JAN[tid]={sig:sig,val:val};return val;
 });
}
function topicosComTexto(){
 var l=[];
 CONT.discs().forEach(function(d){d.t.forEach(function(t){var tid=t[3];if(CONT.arquivosDe(tid).some(function(a){return !a.sem_texto&&a.total_trechos>0&&a.status!=='extraindo'}))l.push({tid:tid,nome:t[0],disc:d.n})})});
 return l;
}
/* Planejador: o sistema decide o assunto de hoje. Cobertura: lê os tópicos em ordem, uma parte por dia. Quando tudo foi lido, consolidação: volta ao tópico mais fraco. */
// Liga os tópicos do catálogo aos pesos de prioridade pelo NOME (prioridade.js + prioridade-aliases.json). Recalcula só quando o catálogo muda.
var PV='';
function prioVinc(){
 if(!(window.PRIO&&PRIO.pronto()))return;
 var l=[];CONT.discs().forEach(function(d){d.t.forEach(function(t){l.push({tid:t[3],nome:t[0],disc:d.n})})});
 var sig=l.map(function(x){return x.tid+'|'+x.nome+'|'+x.disc}).join(';');
 if(sig!==PV){PV=sig;PRIO.vincular(l)}
}
// cob e dom podem ser simulados (calendário e ordem de leitura): sem argumentos valem o estado de hoje.
function alvoCom(l,cob,dom){
 if(!l.length)return null;
 if(window.PRIO&&PRIO.pronto()){var pr=PRIO.escolher(l,cob,dom);if(pr!==undefined)return pr}   // por prioridade (prioridade.js); sem prioridade carregada, vale a lógica abaixo
 for(var i=0;i<l.length;i++){var c=cob[l[i].tid];if(!c||!c.fim)return {tid:l[i].tid,nome:l[i].nome,disc:l[i].disc,fase:'cobertura',rodada:c?(c.rodada||0):0}}
 var pior=l.slice().sort(function(a,b){var da=dom(a.tid),db=dom(b.tid);if(da!==db)return da-db;return String((cob[a.tid]||{}).ult||'').localeCompare(String((cob[b.tid]||{}).ult||''))})[0];
 return {tid:pior.tid,nome:pior.nome,disc:pior.disc,fase:'consolidacao',rodada:((cob[pior.tid]||{}).rodada||0)+1,reinicia:true};
}
function alvo(){prioVinc();return alvoCom(topicosComTexto(),S.cob,domTop)}
/* Prioridade (Pareto): textos e selos que explicam o plano. Só mostram fatos do edital de referência e contagens de tópicos, nunca chance de cair. */
function faseRot(f){return {nucleo:'fase de núcleo',consolidacao:'fase de consolidação',complementar:'fase de complementares'}[f]||'fase de cobertura'}
function provisorioTxt(){var d=window.PRIO&&PRIO.dados();return d&&d.provisorio?'Estimativa provisória (edital de 2022 como referência).':''}
function porqueHtml(m,al){
 var t=m?m.motivo:(al?al.motivo:'');if(!t)return '';
 return '<p class="src prio-why">'+esc(t)+' '+esc(provisorioTxt())+'</p>'}
function seloPrio(tid){
 var i=window.PRIO&&PRIO.pronto()?PRIO.info(tid):null;if(!i)return '';
 return '<small class="selo s-'+i.classe+'" title="'+esc(i.motivo||'')+'">'+i.rotulo+'</small>'}
function prioResumo(){
 if(!(window.PRIO&&PRIO.pronto()))return '';
 var ids=[];CONT.discs().forEach(function(d){d.t.forEach(function(t){ids.push(t[3])})});
 var r=PRIO.resumo(ids);if(!r.n)return '';
 var st=PRIO.semTopico(),pd=PRIO.pontosPorDisciplina(),pts=pd.length?'<p class="src">Pontos por disciplina no edital de referência (Sefaz-BA 2022, banca FGV, 175 no total): '+pd.map(function(x){return esc(x.nome)+' '+x.pontos}).join(', ')+'.</p>':'';
 return '<section class="card" id="prio-res"><div class="card-h"><div><p class="eyebrow">Plano por prioridade</p><h2 class="h2">O núcleo tem '+r.nucleo+' de '+r.n+(r.n===1?' tópico':' tópicos')+'</h2></div><span class="chip warn">Estimativa provisória</span></div>'+
  '<p>O sistema estuda primeiro o núcleo, os tópicos de maior peso que juntos concentram cerca de 80% do peso estimado. Depois consolida o núcleo e só então entram os complementares ('+r.complementar+'). '+(r.fora?'Fora do foco: '+r.fora+(r.fora===1?' tópico, que não entra sozinho na missão':' tópicos, que não entram sozinhos na missão')+'. ':'')+'Você não escolhe nada: a ordem sai do peso de cada tópico.</p>'+pts+
  (st.length?'<p class="src">Nas provas analisadas, '+st.length+(st.length===1?' assunto do edital de referência tem questões e ainda não tem tópico':' assuntos do edital de referência têm questões e ainda não têm tópico')+' no catálogo, como '+st.slice(0,3).map(function(e){return esc(e.nome)+' ('+e.questoes+')'}).join(', ')+'. Eles não entram no plano até existirem como tópico.</p>':'')+
  '<p class="src">'+esc(provisorioTxt()||'Peso estimado de cada tópico.')+' O peso vem dos pontos do edital e, quando houver, da frequência nas provas analisadas. Não é chance de cair, e o programa de 2022 não é garantia para 2026-2027.'+(r.semPeso?' '+r.semPeso+(r.semPeso===1?' tópico sem peso é tratado como médio.':' tópicos sem peso são tratados como médios.'):'')+'</p></section>'}
function planejar(){
 var a=alvo();if(!a)return Promise.resolve(null);
 return janelasDe(a.tid).then(function(J){
  if(!J.js.length)return null;
  var c=S.cob[a.tid];
  if(a.reinicia||!c)c=S.cob[a.tid]={j:0,fim:false,rodada:a.rodada};
  var j=Math.min(c.j||0,J.js.length-1);
  return {tid:a.tid,tn:a.nome,dn:a.disc,fase:a.fase,motivo:a.motivo||'',rodada:c.rodada||0,j:j,n:J.js.length,mapa:null,q:null,cart:null,concluida:false};
 });
}
function evitarLista(tid){
 var l=SRS.todos().map(function(c){return c.frente}).concat(S.pend.map(function(p){return p.frente})).concat((S.vistos[tid]||[]).filter(function(s){return String(s).indexOf('calc:')!==0}));   // as assinaturas de cálculo ficam fora do que vai para a IA
 return l.slice(-300);
}
/* Chave estável da janela de leitura (a mesma de auto.js): as questões do banco são guardadas por janela. */
function chaveJan(J,i){var j=J.js[i];return J.tudo[j[0]].id+'..'+J.tudo[j[1]-1].id+'#'+(j[1]-j[0])}
function missRender(){if(route()==='inicio')render(true)}
function prontaDe(m){return !!(m&&m.mapa&&questoesOk(m))}
/* Escolhe as questões da parte no banco. Gera as que faltam (IA, mais as de cálculo verificadas por código, que não precisam de rede).
   Sem IA e sem rede, usa o que já está no banco; para tópicos com cálculo, as questões saem de código. */
/* Pontos ensinados nas partes já estudadas de um tópico: {parte: [ids dos pontos que o mapa estudado cobriu]}. */
function ensinadosDe(tid){var o={},mp=S.mapas[tid]||{};Object.keys(mp).forEach(function(j){var c=mp[j]&&PONTOS.cobertosDe(mp[j].mapa);if(c)o[j]=c});return o}
/* Questões da parte (regra nova): só as que caem nos pontos que o mapa do dia cobriu, mais as de cálculo cujo assunto aparece no texto ensinado.
   Faltando, gera só a partir do texto desses pontos. A missão nunca cobra o que não mostrou. */
function questoesDaParte(m,J,k,lista,semIA){
 var cob=PONTOS.cobertosDe(m.mapa);
 if(semIA||m.local||!cob||!window.LEIT)return questoesDaParteAntiga(m,J,k,lista,semIA);   // missão local de cálculo (sem IA): folha de fórmulas e cálculo
 var chave=chaveJan(J,k),pts=LEIT.pontosDe(J,k);
 var txt=pts.filter(function(p){return cob.indexOf(p.id)>=0}).map(function(p){return p.titulo+'\n'+p.texto}).join('\n');
 var fams=window.CALC&&CALC.familiasDoTexto?CALC.familiasDoTexto(m.tid,m.tn,txt):[];
 function ensinadaHoje(I,q){var x=I.pos[q.id];return !!(x&&x.k===k&&x.p&&cob.indexOf(x.p)>=0)}
 function pegar(){
  var I=LEIT.indice(m.tid,J),ia=[],ca=[];
  QB.todas().forEach(function(q){if(q.topico_id!==m.tid||q.removida||q.vista)return;if(q.origem==='calculo'){if(fams.indexOf(q.familia)>=0)ca.push(q)}else if(ensinadaHoje(I,q))ia.push(q)});
  return QB.sync.misturar(ia,ca,NQ_N,m.tid,m.tn);
 }
 var corpo={tid:m.tid,j:m.j,janela:chave+'#v'+PONTOS.CONFIG.VERSAO,trechos:PONTOS.trechosDosPontos(pts,cob,lista),disciplina:m.dn,topico:m.tn,evitar:evitarLista(m.tid),parte:{n:m.j+1,total:m.n},familias:fams,meta:NQ_N};
 return QB.iniciar().then(function(){
  if(pegar().length>=NQ_N||!cob.length)return null;
  return QB.gerarJanela(corpo);   // só o necessário para a missão; as lacunas por ponto saem em segundo plano (leitura.js)
 }).then(function(r){
  var l=pegar();
  if(l.length<NQ_MIN){   // último recurso: questões já vistas dos pontos ensinados deste tópico, as mais próximas de vencer
   var ja={},I=LEIT.indice(m.tid,J),ens=ensinadosDe(m.tid);ens[k]=cob;l.forEach(function(q){ja[q.id]=1});
   l=l.concat(QB.todas().filter(function(q){var x=I.pos[q.id];return q.topico_id===m.tid&&q.vista>0&&!q.removida&&!ja[q.id]&&((q.origem==='calculo'&&fams.indexOf(q.familia)>=0)||(x&&x.p&&ens[x.k]&&ens[x.k].indexOf(x.p)>=0))}).sort(function(a,b){return String(a.due).localeCompare(String(b.due))}).slice(0,NQ_N-l.length));
  }
  if(l.length>=NQ_MIN){m.q=l.map(function(q){return q.id});m.modelo_q=((l.filter(function(q){return q.origem!=='calculo'})[0]||{}).modelo||'banco de questões');return {ok:true}}
  return {ok:false,mensagem:(r&&r.mensagem)||'Poucas questões sobre o que o mapa de hoje ensinou.'};
 });
}
function questoesDaParteAntiga(m,J,k,lista,semIA){
 var chave=chaveJan(J,k);
 function pegar(){
  var l=QB.sync.novas(m.tid,{janela:chave,n:NQ_N,topico:m.tn});
  if(l.length<NQ_N){var ja={};l.forEach(function(q){ja[q.id]=1});l=l.concat(QB.sync.naoVistas([m.tid],NQ_N-l.length).filter(function(q){return !ja[q.id]}))}
  return l;
 }
 var corpo={tid:m.tid,j:m.j,janela:chave,trechos:semIA?[]:lista,disciplina:m.dn,topico:m.tn,evitar:evitarLista(m.tid),parte:{n:m.j+1,total:m.n},semIA:!!semIA};
 return QB.iniciar().then(function(){
  if(pegar().length>=NQ_N)return null;
  return QB.gerarJanela(Object.assign({meta:semIA?QB.CONFIG.POR_JANELA:NQ_N},corpo));   // só o necessário para a missão; o resto sai em segundo plano
 }).then(function(r){
  if(!semIA&&navigator.onLine&&!(window.SINC&&SINC.leituraBloqueada()))setTimeout(function(){QB.gerarJanela(corpo).catch(function(){})},50);   // completa o banco desta janela sem bloquear a missão
  var l=pegar();
  if(l.length<NQ_MIN){   // último recurso: questões já vistas do tópico, as mais próximas de vencer
   var ja={};l.forEach(function(q){ja[q.id]=1});
   l=l.concat(QB.todas().filter(function(q){return q.topico_id===m.tid&&q.vista>0&&!ja[q.id]}).sort(function(a,b){return String(a.due).localeCompare(String(b.due))}).slice(0,NQ_N-l.length));
  }
  if(l.length>=NQ_MIN){m.q=l.map(function(q){return q.id});m.modelo_q=semIA?'calculo (sem IA)':((l.filter(function(q){return q.origem!=='calculo'})[0]||{}).modelo||'banco de questões');return {ok:true}}
  return {ok:false,mensagem:(r&&r.mensagem)||'Poucas questões disponíveis para esta parte.'};
 });
}
function preMissao(){if(missPronta()||S.done)return '';if(!navigator.onLine)return 'Sem rede. A missão é preparada sozinha assim que a conexão voltar.';if(!IA.est)return '';if(!iaPronta())return 'Cadastre o token e escolha os dois modelos em Ajustes para a missão ser preparada sozinha.';return ''}
function garantirIA(){
 if(IA.est||!navigator.onLine||!tokenApp())return Promise.resolve();
 return iaChamar({acao:'estado'}).then(function(j){if(j.ok)iaAplicar(j)});
}
/* Preenche mapa e questões de uma missão (a de hoje ou a de amanhã). Os cartões saem do gerador em segundo plano (auto.js). */
function preencherMissao(m,mostrar){
 return janelasDe(m.tid).then(function(J){
  var kj=Math.min(m.j,J.js.length-1),jn=J.js[kj],lista=J.tudo.slice(jn[0],jn[1]);
  var base={disciplina:m.dn,topico:m.tn,trechos:lista,parte:{n:m.j+1,total:m.n}},tarefas=[],st=mostrar?(UI.mst||(UI.mst={})):{};
  if(mostrar)UI.mmsg='Preparando o mapa e as questões. Pode levar até um minuto.';
  var kj=Math.min(m.j,J.js.length-1),pre=!m.mapa&&window.LEIT?LEIT.mapaDe(m.tid,J,kj):null;
  if(pre){m.mapa=pre.mapa;m.modelo_mapa=pre.modelo||null}   // mapa já gerado pela leitura gradual
  // o mapa vem primeiro: as questões da missão são escolhidas pelos pontos que ele cobriu
  var pMapa=Promise.resolve();
  if(!m.mapa){st.mapa='Preparando';pMapa=iaChamar(Object.assign({acao:'mapa',anterior:J.ant?J.ant[kj]||undefined:undefined},base),'/api/missao').then(function(j){
   if(j.ok&&j.mapa){m.mapa=j.mapa;m.modelo_mapa=j.modelo;st.mapa='Pronto';if(window.LEIT)LEIT.guardarMapaMissao(m.tid,J,kj,j.mapa,j.modelo)}else{st.mapa='Falhou: '+(j.mensagem||'sem detalhe')}if(mostrar)missRender()})}else{st.mapa='Pronto'}
  if(!questoesOk(m)){st.q='Preparando';tarefas.push(pMapa.then(function(){
   if(!m.mapa){st.q='Esperando o mapa';if(mostrar)missRender();return}
   return questoesDaParte(m,J,kj,lista,false).then(function(r){
    if(r.ok){st.q='Pronto'}else{st.q='Falhou: '+(r.mensagem||'sem detalhe')}if(mostrar)missRender()});
  }))}else{st.q='Pronto';tarefas.push(pMapa)}
  // Aula guiada: só na primeira vez da parte. Melhor esforço, nunca bloqueia: sem aula (falha, demora, sem rede) o dia segue só com o mapa.
  if(!(m.rodada>0)&&!m.aula&&window.LEIT&&window.AULA){
   var pa=LEIT.aulaDe(m.tid,J,kj);
   if(pa){m.aula=pa}
   else if(navigator.onLine&&iaPronta()){
    st.aula='Preparando';
    tarefas.push(Promise.race([LEIT.gerarAula(m.tid,J,kj),new Promise(function(ok){setTimeout(function(){ok({ok:false,erro:'tempo'})},AULA.CONFIG.ESPERA_MS)})]).then(function(r){
     if(r&&r.ok&&r.aula){m.aula=r.aula;st.aula='Pronta'}else{st.aula='Sem aula hoje, o dia segue pelo mapa'}
     if(mostrar)missRender();
    },function(){st.aula='Sem aula hoje, o dia segue pelo mapa'}));
   }
  }
  if(mostrar)render(true);
  return Promise.all(tarefas);
 });
}
function rerenderSeguro(){if(UI.modal)return;var r=route();if(r==='inicio'||r==='disciplinas')render(true)}
/* Prepara a missão de hoje. Sem argumento (ou com auto:false) é o toque em Iniciar: mostra o progresso e entra sozinho no mapa quando ficar pronta.
   Com auto:true roda em segundo plano, em silêncio. */
// Chegou texto de um tópico de prioridade maior antes de a missão do dia começar: a missão preparada é descartada e o planejador escolhe de novo.
function reavaliarMissao(){
 var m=S.miss;if(!m||S.started||m.concluida||UI.mprom||S.done)return;
 var a=alvo();if(a&&a.tid!==m.tid){S.miss=null;S.recall=false;if(window.AUTO)AUTO.tick(300)}
}
/* Sem IA (sem rede, sem token ou sem modelos): se o tópico do dia tem questões de cálculo, a missão sai só de código, com a folha de fórmulas no lugar do mapa.
   Só no toque em Iniciar: em segundo plano o sistema espera a IA, para o mapa do dia ser o completo. A parte do texto não conta como lida (m.local). */
function semIA(motivo,auto){
 var a=S.miss?{tid:S.miss.tid,nome:S.miss.tn}:alvo();
 if(auto||!a){if(!auto){UI.entrar=false;toast(motivo);render(true)}else missRender();return Promise.resolve(false)}
 var temCalc=!!(window.CALC&&CALC.temFamilia(a.tid,a.nome));
 var p=S.miss?Promise.resolve(S.miss):planejar().then(function(m){
  if(!m)return null;
  var px=S.prox;if(px&&px.tid===m.tid&&px.j===m.j&&(px.rodada||0)===(m.rodada||0))m=px;   // a que ficou preparada em segundo plano
  return m});
 return p.then(function(m){
  if(!m||!(m.mapa||temCalc)){UI.entrar=false;toast(motivo);render(true);return false}   // sem mapa só vale com cálculo (folha de fórmulas local)
  if(S.miss!==m){S.prox=null;S.miss=m;S.recall=m.rodada>0}
  return janelasDe(m.tid).then(function(J){
   var kj=Math.min(m.j,J.js.length-1);
   return questoesDaParte(m,J,kj,[],true).then(function(r){
    if(!r.ok){UI.entrar=false;toast(motivo);render(true);return false}
    if(!m.mapa){m.mapa=CALC.mapaLocal(m.tid,m.tn);m.modelo_mapa='calculo (sem IA)';m.local=true}   // sem mapa da IA: a parte do texto não conta como lida
    return true;
   });
  });
 });
}
function prepararMissao(op){
 op=op||{};var auto=!!op.auto;
 if(!auto){UI.entrar=true;UI.mmsg=''}
 if(S.done)return Promise.resolve();
 reavaliarMissao();
 if(missPronta()){if(UI.entrar&&!auto)entrarMissao();return Promise.resolve()}
 if(UI.mprom){if(!auto)render(true);return UI.mprom}
 UI.mprom=garantirIA().then(function(){
  var motivo=preMissao();
  if(motivo)return semIA(motivo,auto);
  UI.mbusy=true;UI.mst={mapa:'',q:''};
  if(!auto)UI.mmsg='Escolhendo o assunto de hoje e lendo o texto.';
  missRender();
  var p=S.miss?Promise.resolve(S.miss):planejar().then(function(m){
   if(!m)return null;
   var px=S.prox;
   if(px&&px.tid===m.tid&&px.j===m.j&&(px.rodada||0)===(m.rodada||0))m=px;   // a missão preparada ontem continua valendo
   S.prox=null;S.miss=m;S.recall=m.rodada>0;return m});
  return p.then(function(m){
   if(!m){UI.mbusy=false;UI.mmsg=auto?'':'Nenhum arquivo com texto para estudar. Envie um no Edital.';UI.entrar=false;missRender();return false}
   return preencherMissao(m,true).then(function(){return true});
  });
 }).then(function(rodou){
  UI.mbusy=false;UI.mprom=null;
  if(!rodou){return}
  if(missPronta()){UI.mmsg='';UI.mfalha=null;if(UI.entrar)entrarMissao();else{missRender();if(window.AUTO)AUTO.tick(300)}}
  else{UI.mmsg=UI.entrar?'Faltou uma parte da missão. Toque para tentar de novo, só o que faltou é refeito.':'';UI.mfalha={ate:Date.now()+60000};UI.entrar=false;missRender()}
 }).catch(function(){UI.mbusy=false;UI.mprom=null;UI.mmsg=UI.entrar?'Não foi possível preparar a missão agora.':'';UI.mfalha={ate:Date.now()+60000};UI.entrar=false;missRender()});
 return UI.mprom;
}
// O usuário tocou em Iniciar antes da missão ficar pronta: entra sozinho no mapa, se ainda estiver no Início.
function entrarMissao(){
 UI.entrar=false;
 if(route()==='inicio'){iniciarDia();go('sessao');render(false)}else{toast('A missão de hoje está pronta');missRender()}
}
/* ---------- Unidade do dia e calendário (agenda.js) ---------- */
/* Tudo é calculado no aparelho, sem IA: a unidade de hoje (S.dia) e a projeção dos próximos dias saem do que existe agora
   (leitura pronta, cobertura, datas do FSRS, releituras e espaçamento da redação). O que o Gabriel faz é abrir e estudar. */
function diaLocal(ts){var d=new Date(ts);return d.getFullYear()+'-'+p2(d.getMonth()+1)+'-'+p2(d.getDate())}
function janelasCarregadas(){return topicosComTexto().every(function(o){return JAN[o.tid]&&JAN[o.tid].sig===sigTopico(o.tid)})}
var PLANO_CARGA=null;
function carregarPlano(){
 if(janelasCarregadas()||PLANO_CARGA)return;
 PLANO_CARGA=Promise.all(topicosComTexto().map(function(o){return janelasDe(o.tid)})).catch(function(){}).then(function(){PLANO_CARGA=null;var r=route();if(r==='inicio'||r==='plano')render(true)});
}
function dadosAgenda(){
 var l=topicosComTexto(),tops=[],carregando=false,estudadas={};
 prioVinc();
 l.forEach(function(o){
  var J=JAN[o.tid]&&JAN[o.tid].sig===sigTopico(o.tid)?JAN[o.tid].val:null;
  if(!J){carregando=true;return}
  var inf=window.PRIO&&PRIO.pronto()?PRIO.info(o.tid):null,pr=[];
  var au=[];
  for(var k=0;k<J.js.length;k++){var mt=window.LEIT&&LEIT.material(o.tid,chaveJan(J,k));pr.push(!!(mt&&mt.mapa&&(!window.QB||mt.questoes)));au.push(!!(mt&&mt.aula&&mt.aula.versao>=2&&window.AULA&&AULA.valida(mt.aula)))}
  tops.push({tid:o.tid,nome:o.nome,disc:o.disc,n:J.js.length,prontas:pr,aulas:au,peso:inf?inf.peso:50,classe:inf?(inf.conhecido?inf.classe:'sem_peso'):'sem_peso'});
  var c=S.cob[o.tid];if(c){var ate=c.fim?J.js.length:Math.min(c.j||0,J.js.length);for(var q=0;q<ate;q++)estudadas[o.tid+'|'+chaveJan(J,q)]=1}
 });
 var cart=SRS.todos().filter(function(c){return c.fsrs.reps>0}).map(function(c){return {id:c.id,tid:c.topico_id||null,due:diaLocal(c.due),reps:c.fsrs.reps,estab:c.fsrs.stability||0}});
 var qs=[],nvs=[];
 if(window.QB){QB.todas().forEach(function(q){
  if(q.vista>0)qs.push({id:q.id,tid:q.topico_id,due:diaLocal(q.due),errou:!!(q.ultima&&q.ultima.correta===false)});
  else if(estudadas[q.topico_id+'|'+q.janela])nvs.push({id:q.id,tid:q.topico_id,ordem:q.ordem||0});
 })}
 nvs.sort(function(a,b){return a.ordem-b.ordem||(a.id<b.id?-1:1)});
 var rel={};
 Object.keys(S.rel||{}).forEach(function(tid){Object.keys(S.rel[tid]).forEach(function(j){if(S.mapas[tid]&&S.mapas[tid][j]&&S.mapas[tid][j].mapa)(rel[tid]=rel[tid]||{})[j]=S.rel[tid][j]})});
 var dom=function(cob){return function(t){return Math.max(domTop(t),(cob[t]&&cob[t].fim)?1:0)}};
 return {topicos:tops,carregando:carregando,cartoes:cart,questoes:qs,naoVistas:nvs,rel:rel,cob:JSON.parse(JSON.stringify(S.cob||{})),lerAtivo:!!(S.ler&&S.ler.ativo),semNovoSeguidos:S.agenda.semNovo||0,
  redacao:{dias:S.dias.slice(),descansos:S.descansos.slice(),redacoes:S.redacoes.map(function(r){return {em:r.em}}),rascunho:!!(S.red&&S.red.proposta)},
  escolher:function(cob){return alvoCom(l,cob,dom(cob))}};
}
// Ordem em que a leitura (Ler com a IA) deve preparar o material: a ordem do próprio plano (hoje, amanhã, núcleo por peso, resto).
// Devolve null enquanto as janelas de texto não estão todas carregadas (a leitura cai na ordem do catálogo nesse caso).
var ORD={k:'',v:null};
function ordemPlano(){
 if(!(window.AGENDA&&janelasCarregadas()))return null;
 var l=topicosComTexto();if(!l.length)return [];
 var k=JSON.stringify(S.cob)+'|'+PV+'|'+l.map(function(o){return o.tid+':'+sigTopico(o.tid)}).join(';')+'|'+(window.PRIO&&PRIO.pronto()?1:0);
 if(ORD.k===k)return ORD.v;
 var E=dadosAgenda();ORD={k:k,v:AGENDA.sequenciaNovo(E,3000).map(function(x){return {tid:x.tid,j:x.j}})};return ORD.v;
}
// A aula gerada depois de a missão ficar pronta (passou do tempo de espera) entra no dia enquanto ele não começou.
function aulaTardia(m){
 if(S.started||m.aula||m.rodada>0||!window.LEIT||!window.AULA)return;
 var c=JAN[m.tid];if(!c||!c.val||!c.val.js.length)return;
 var pa=LEIT.aulaDe(m.tid,c.val,Math.min(m.j,c.val.js.length-1));if(pa)m.aula=pa;
}
function ctxAgora(){
 var E=dadosAgenda(),m=S.miss;
 E.hoje=hoje();E.descanso=S.descansos.indexOf(E.hoje)>=0;E.redHoje=redHoje();
 if(S.done){E.hojeFeito=true;E.hojeUnidade=S.dia&&S.dia.dia===E.hoje?S.dia:{blocos:[],minutos:0}}
 else if(m&&!m.concluida&&missPronta()){
  var nq=(m.q||[]).filter(function(id){var q=QB.get(id);return q&&!q.removida}).length,nc=SRS.todos().filter(function(c){return c.fsrs.reps===0}).length;
  aulaTardia(m);
  E.novo={tid:m.tid,nome:m.tn,disc:m.dn,j:m.j,n:m.n,rodada:m.rodada||0,fase:m.fase||'cobertura',motivo:m.motivo||'',reinicia:false,pronta:true,qN:nq,cartoesNovos:nc,aula:!!(m.aula&&!(m.rodada>0)&&window.AULA&&AULA.valida(m.aula))};
 }else if(UI.mbusy){E.novo=null;E.novoMotivo='preparando'}
 return E;
}
function assinDia(u){return JSON.stringify([u.dia,u.motivo,u.motivoNovo,u.novoAdiado,(u.blocos||[]).map(function(b){return [b.id,b.n,b.min,b.tid||'',b.j===undefined?'':b.j,(b.ids||[]).length]})])}
// A unidade de hoje. Antes de começar é recalculada a cada vez (a leitura pode ter chegado, uma revisão pode ter vencido); depois de começar, fica congelada.
function diaHoje(){
 var u=S.dia,h=hoje();
 if(u&&u.dia===h&&(u.congelado||S.started||S.done))return u;
 if(!janelasCarregadas())carregarPlano();
 var nu=AGENDA.compor(ctxAgora());nu._sig=assinDia(nu);
 if(!u||u.dia!==h||u._sig!==nu._sig)S.dia=nu;
 return S.dia;
}
// Começa o dia: congela a unidade (sem a parte nova que ainda não ficou pronta) e abre a sessão.
function iniciarDia(){
 var u=diaHoje();
 if(!u.congelado){
  u=JSON.parse(JSON.stringify(u));
  u.blocos=u.blocos.filter(function(b){return b.tipo!=='novo'||missPronta()});
  u.minutos=u.blocos.reduce(function(a,b){return a+b.min},0);u.congelado=true;u.res={q:0,qok:0,cards:0,rel:0};
  S.dia=u;
 }
 if(!S.started){S.step=0;S.started=true;prepararPasso()}
 return u;
}
// Estado do passo que começa: filas de questões e de cartões e caixas fechadas. Passo de cartões vazio é pulado.
function prepararPasso(){
 for(;;){
  var p=passos()[S.step];if(!p)return;
  if(p.k==='aula'){
   if(S.miss&&S.miss.aula&&window.AULA&&AULA.valida(S.miss.aula)){S.au=AULA.novoEstado(Date.now());return}
   emit('etapa_concluida',{etapa:S.step,passo:'aula',pulada:true,bloco:p.b});S.step++;continue;   // sem aula pronta: o dia segue pelo mapa
  }
  if(p.k==='mapa'){S.opened={};S.chk={};return}
  if(p.k==='q'){S.q={i:0,fila:null,pick:[],err:{},rev:{}};filaQ();return}
  if(p.k==='cards'){
   S.cd={i:0,flip:false,rated:0,fila:null};
   if(filaCartoes().length||(p.b==='novo'&&AUTO.gerando()))return;
   emit('etapa_concluida',{etapa:S.step,passo:'cards',pulada:true,bloco:p.b});S.step++;continue;
  }
  return;
 }
}
function acumular(ps){
 var u=S.dia;if(!u)return;
 var r=u.res||(u.res={q:0,qok:0,cards:0,rel:0});
 if(ps.k==='q'){(S.q.fila||[]).forEach(function(id,i){if(S.q.pick[i]!==undefined){var q=QB.get(id);r.q++;if(q&&S.q.pick[i]===q.correta)r.qok++}})}
 if(ps.k==='cards')r.cards+=S.cd.rated||0;
 if(ps.k==='mapa'&&ps.ref)r.rel++;
}
function registrarRelitura(r){
 var t=S.rel[r.tid]=S.rel[r.tid]||{},p=t[r.j];
 t[r.j]={ult:hoje(),n:(p?p.n:0)+1};
 emit('releitura_concluida',{topico_id:r.tid,parte:r.j+1,vez:t[r.j].n,dia:hoje()});
}
function virarDia(){
 if(S.diaMissao===hoje()||route()==='sessao')return;
 zerarMissao();S.diaMissao=hoje();save();rerenderSeguro();
}

/* ---------- Mapa gerado: composição montada a partir dos tipos de caixa ---------- */
function mk(t){return esc(t).replace(/\*\*(.+?)\*\*/g,'<mark class="hl">$1</mark>')}
function spanCaixa(c){
 if(c.tipo==='ideia')return 2;
 if(c.tipo==='conceito')return 4;
 if(c.tipo==='pilar')return (c.itens&&c.itens.length>5)?6:3;
 if(c.tipo==='lembre')return (c.colunas&&c.colunas.length>2)?6:3;
 if(c.tipo==='cuidado'&&c.itens&&c.itens.length>4)return 6;
 return 3;
}
function corpoCaixa(c){
 var b='';
 if(c.tipo==='ideia')b='<p class="big-i">'+esc(c.frase)+'</p>';
 else if(c.tipo==='pilar')b='<dl class="pil">'+(c.itens||[]).map(function(i){return '<dt>'+esc(i.termo)+'</dt><dd>'+esc(i.definicao)+'</dd>'}).join('')+'</dl>';
 else if(c.tipo==='cuidado'&&Array.isArray(c.itens))b=(c.texto?'<p>'+mk(c.texto)+'</p>':'')+'<ul class="clean">'+c.itens.map(function(i){return '<li>'+mk(i)+'</li>'}).join('')+'</ul>';
 else if(c.tipo==='passo')b='<ol class="clean">'+(c.itens||[]).map(function(i){return '<li>'+esc(i)+'</li>'}).join('')+'</ol>';
 else if(c.tipo==='lembre')b='<table class="mt"><tr>'+(c.colunas||[]).map(function(h){return '<th>'+esc(h)+'</th>'}).join('')+'</tr>'+(c.linhas||[]).map(function(r){return '<tr>'+r.map(function(x){return '<td>'+esc(x)+'</td>'}).join('')+'</tr>'}).join('')+'</table>';
 else b='<p>'+mk(c.texto)+'</p>';
 return b+(c.fonte?'<p class="pn-n">Fonte: '+esc(fonteTxt(c.fonte))+'</p>':'');
}
function mapaHtml(m,meta){
 var cx=(m.caixas||[]).filter(function(c){return c.tipo!=='fixar'}),fx=(m.caixas||[]).filter(function(c){return c.tipo==='fixar'})[0];
 var linha=6,linhas=[[]];
 cx.forEach(function(c,i){
  var sp=spanCaixa(c);
  if(sp>linha){var ult=linhas[linhas.length-1];if(ult.length)ult[ult.length-1].sp+=linha;linhas.push([]);linha=6}
  linhas[linhas.length-1].push({c:c,i:i,sp:sp});linha-=sp;
  if(linha===0){linhas.push([]);linha=6}
 });
 var ult=linhas[linhas.length-1];if(ult.length&&linha>0)ult[ult.length-1].sp+=linha;
 var pn=linhas.map(function(l){return l.map(function(x){return PN(x.sp,x.c.tipo,esc(x.c.titulo||''),corpoCaixa(x.c),'m'+x.i)}).join('')}).join('');
 var cover=coverH(esc(meta.dn)+' · parte '+(meta.j+1)+' de '+meta.n,esc(m.titulo||meta.tn),esc(meta.tn)+' · folha de revisão visual',(m.numeros||[]).map(function(x){return [esc(x.valor),esc(x.rotulo)]}));
 return mapbar()+cover+'<div class="sheet'+(recAtivo()?' recall':'')+'">'+pn+(fx?fixar('f',(fx.itens||[]).map(esc)):'')+'</div>'+(m.local?'<p class="src">Folha montada por código, sem IA, a partir das fórmulas das questões de cálculo deste tópico. O texto desta parte continua pendente: o mapa completo vem quando a IA estiver disponível.</p>':'<p class="src">Mapa gerado por IA a partir dos seus arquivos. Cada caixa traz a fonte, e a citação foi conferida contra o texto.</p>');
}
function mapaStep(){
 var ps=stepAtual();
 if(ps&&ps.ref){   // releitura: o mapa guardado da parte, em recordação
  var e=(S.mapas[ps.ref.tid]||{})[ps.ref.j];
  if(!e||!e.mapa)return '<p class="muted">O mapa desta parte não está guardado neste aparelho.</p>';
  return mapaHtml(e.mapa,{dn:e.dn||ps.ref.dn,tn:e.tn||ps.ref.tn,j:ps.ref.j,n:e.n||ps.ref.n});
 }
 if(!missPronta())return '<p class="muted">A missão de hoje ainda não foi preparada.</p>';
 var m=S.miss;
 return mapaHtml(m.mapa,{dn:m.dn,tn:m.tn,j:m.j,n:m.n});
}

/* O mapa de cada parte concluída fica guardado no próprio tópico, no Edital. */
function mapaCard(){
 var t=S.topSel&&CONT.topico(S.topSel),mp=t&&S.mapas[t.id];if(!mp)return '';
 var ks=Object.keys(mp).map(Number).sort(function(a,b){return a-b});if(!ks.length)return '';
 return '<section class="card" id="mapa-top"><div class="card-h"><div><p class="eyebrow">Mapas deste tópico</p><h2 class="h2">'+esc(t.nome)+'</h2></div></div><div class="list">'+ks.map(function(k){var e=mp[k];return '<div class="row"><div><b>Parte '+(k+1)+(e.n?' de '+e.n:'')+': '+esc((e.mapa&&e.mapa.titulo)||t.nome)+'</b><div class="muted" style="font-size:13px">'+dataBr(e.em)+'</div></div><button class="btn" type="button" data-mapa="'+k+'">Abrir o mapa</button></div>'}).join('')+'</div></section>'}
function mapaTopico(){
 var t=S.topSel&&CONT.topico(S.topSel),e=t&&S.mapas[t.id]&&S.mapas[t.id][S.mapaVer];
 if(!e)return '<div class="page"><header class="page-head"><div><p class="eyebrow">Mapa do tópico</p><h1 class="h1">Sem mapa para mostrar</h1></div><a class="btn" href="#disciplinas">Voltar ao edital</a></header><p class="muted">Escolha um tópico no Mapa do edital. O mapa de cada parte aparece ali depois que você conclui a missão dela.</p></div>';
 return '<div class="page"><header class="page-head"><div><p class="eyebrow">'+esc(e.dn||'')+'</p><h1 class="h1">Mapa do tópico</h1></div><a class="btn" href="#disciplinas">Voltar ao edital</a></header>'+mapaHtml(e.mapa,{dn:e.dn,tn:e.tn,j:e.j,n:e.n})+'</div>'}
function rotuloTop(tid,d){var c=S.cob[tid];if(d===0&&c&&c.j>0&&!c.fim)return 'Em estudo, '+c.j+(c.j===1?' parte lida':' partes lidas');return ['Sem registro','Estudado','Revisado','Dominado'][d]}

function micBox(id,ph,val){return VOZ.caixa(id,ph,val)}
VOZ.ligar({ctx:function(id){return id+':'+hoje()+':'+(S.miss?S.miss.tid+':'+S.miss.j:'')+':'+(S.q?S.q.i:0)}});
function classificador(id,compacto){
 var e=id&&erroPorId(id);if(!e)return '';
 var cx=CAIXAS.map(function(c){return '<button type="button" class="sw sm" data-cx="'+id+':'+c[0]+'" aria-pressed="'+(e.caixa===c[0])+'">'+c[1]+'</button>'}).join('');
 var tr=e.caixa==='banca'?'<p class="src" style="margin-top:10px">Qual foi o truque?</p><div class="tabs">'+TRUQUES.map(function(t){return '<button type="button" class="sw sm" data-tq="'+id+':'+t[0]+'" aria-pressed="'+(e.truque===t[0])+'">'+t[1]+'</button>'}).join('')+'</div>':'';
 if(compacto)return '<details class="clf opc"'+(UI.clfAberto[id]?' open':'')+'><summary data-opc="clf:'+id+'">Por que errou? (opcional)</summary><div class="tabs" style="margin-top:6px">'+cx+'</div>'+tr+'</details>';
 return '<div class="clf"><p class="eyebrow">Por que errou? (opcional)</p><div class="tabs">'+cx+'</div>'+tr+'</div>'}
/* Passo de questões: uma questão por tela, no estilo da banca (5 alternativas). Depois de responder aparece o porquê de cada alternativa e a pegadinha. */
function qStep(){
 var f=filaQ(),i=S.q.i,q=qAtual();
 if(!q)return '<p class="eyebrow">Questões</p><div class="stmt">Nenhuma questão disponível agora.</div><p class="muted">Quando houver questões para esta parte ou revisões vencidas, elas aparecem aqui.</p>';
 var p=S.q.pick[i],d=p!==undefined,ok=d&&p===q.correta,rev=S.q.rev&&S.q.rev[q.id];
 var opts=q.alternativas.map(function(o,k){var cl=d?(k===q.correta?' right':(k===p?' wrong':'')):'';return '<button type="button" class="opt'+cl+'" data-o="'+k+'"'+(d?' disabled':'')+'><b>'+'ABCDE'[k]+'</b><span>'+esc(o)+(d?'<small>'+esc((q.porques&&q.porques[k])||'')+'</small>':'')+'</span></button>'}).join('');
 var tq=(d&&q.truque)?'<p class="src">Pegadinha da banca nesta questão: '+esc(rotuloDe(TRUQUES,q.truque))+'.</p>':'';
 var fb=d?'<div class="fb '+(ok?'ok':'bad')+'"><b>'+(ok?'Você acertou':'Você errou')+'</b>'+tq+fonteLinha(q.fonte)+calcResHtml(q)+'</div>':'';
 var duv=(d&&window.VIA&&VIA.duvidaHtml)?VIA.duvidaHtml({tipo:'questao',id:q.id,enunciado:q.enunciado,alternativas:q.alternativas,correta:q.correta,fonte:q.fonte}):'';
 return '<p class="eyebrow">Questão '+(i+1)+' de '+f.length+(rev?' · revisão':'')+'</p><div class="stmt qst" style="font-size:clamp(18px,2.8vw,22px)">'+esc(q.enunciado)+'</div><div class="qopts" style="display:flex;flex-direction:column;gap:8px">'+opts+'</div>'+fb+
 (d&&!ok?classificador(S.q.err&&S.q.err[i],true):'')+duv+
 (d?'':'<details class="opc" style="margin-top:10px"'+(UI.optAberto.why?' open':'')+'><summary data-opc="why">Explicar por quê (opcional)</summary><div class="field" style="margin-top:6px">'+micBox('why','Fale ou escreva em uma frase',S.why)+'</div><p class="src">Fale ou escreva. O texto aparece no campo para você corrigir antes de responder.</p></details>')}
function filaCartoes(){
 if(!S.cd.fila||!S.cd.fila.length){
  var ps=stepAtual();
  if(ps&&ps.rev){var b=blocoDe(ps.b);S.cd.fila=((b&&b.ids)||[]).filter(function(id){return !!SRS.get(id)})}   // revisão: os cartões vencidos escolhidos pela unidade do dia
  else{var nb=blocoDe('novo');var NV=AGENDA.CONFIG.NOVO;S.cd.fila=AUTO.montarFila(missTid(),{modo:'novos',limite:nb&&(nb.reduzido?NV.cartoes_novos_redacao:NV.cartoes_novos)})}
 }
 return S.cd.fila;
}
function cardAtual(){var f=filaCartoes();return S.cd.i<f.length?SRS.get(f[S.cd.i]):null}
function cartaoMenu(c){
 var ed=UI.edCard&&UI.edCard.id===c.id;
 if(ed)return '<div class="ced"><div class="field"><label for="ced-f">Frente</label><textarea id="ced-f" class="input" data-cef rows="2">'+esc(UI.edCard.frente)+'</textarea></div><div class="field"><label for="ced-v">Verso</label><textarea id="ced-v" class="input" data-cev rows="3">'+esc(UI.edCard.verso)+'</textarea></div><div class="reg-a"><button class="btn primary" type="button" id="ced-salvar">Salvar</button><button class="btn ghost" type="button" id="ced-cancelar">Cancelar</button></div></div>';
 return '<details class="cmenu"><summary>Opções do cartão</summary><div class="reg-a"><button class="btn ghost" type="button" id="ced-editar">Editar</button><button class="btn ghost" type="button" id="ced-remover">Remover este cartão</button></div></details>';
}
function cardStep(){
 var f=filaCartoes(),c=cardAtual();
 if(!c){
  if(AUTO.gerando())return '<p class="eyebrow">Cartões</p><div class="stmt">Gerando os cartões de hoje.</div><p class="muted">Eles aparecem aqui sozinhos. Se preferir, siga em frente.</p>';
  return '<p class="eyebrow">Cartões</p><div class="stmt">Nenhum cartão vencido hoje.</div><p class="muted">Quando houver revisões marcadas para hoje, elas aparecem aqui.</p>';
 }
 var i=S.cd.i,novo=c.fsrs.reps===0;
 var op=S.cd.flip?SRS.previa(c):[];
 var btns=op.map(function(o){return '<button class="btn'+(o.nota===3?' primary':'')+(window.VIA&&VIA.notaSugerida(c.id)===o.nota?' sug':'')+'" data-r="'+o.nota+'" type="button">'+o.rotulo+'<small>'+SRS.rotuloDias(o.dias)+'</small></button>'}).join('');
 return '<p class="eyebrow">Cartão '+(i+1)+' de '+f.length+' · '+(novo?'novo':'revisão')+'</p><button type="button" class="flip" id="flip" aria-label="Virar o cartão">'+(S.cd.flip?'<div><span class="lbl">Resposta</span><div class="a">'+esc(c.verso)+'</div></div>':'<div><span class="lbl">Pergunta</span><div class="q">'+esc(c.frente)+'</div><p class="muted" style="margin-top:14px;font-size:14px">Tente responder em voz alta e toque para conferir</p></div>')+'</button>'+
 (S.cd.flip?(c.fonte?'<p class="src">Fonte: '+esc(c.fonte.arquivo||'arquivo')+(c.fonte.pagina?', página '+c.fonte.pagina:'')+'. “'+esc(c.fonte.citacao||'')+'”</p>':'')+(window.VIA?VIA.cartaoHtml(c):'')+'<div class="rate rate4">'+btns+'</div><p class="src">O intervalo vem da repetição espaçada (FSRS): quanto mais fácil, mais tarde o cartão volta.</p>'+cartaoMenu(c):'')}
function discStep(){
 var pend=S.red&&S.red.proposta,feita=redFeitaHoje(),lab=pend?'Continuar o rascunho':(feita?'Ver a correção de hoje':'Abrir a redação de hoje');
 return '<p class="eyebrow">Redação</p><div class="stmt" style="font-size:clamp(18px,2.8vw,22px)">Hoje é dia de redação</div><p class="muted">Texto dissertativo sobre a área de TI, com textos de apoio, escrito sem microfone, como na prova. A correção dá nota de 0 a 10 em 5 critérios. Concluir a missão não exige enviar o texto hoje: o rascunho fica salvo e continua disponível amanhã.</p>'+(pend?'<p><span class="chip warn">Rascunho em andamento</span></p>':'')+'<div class="reg-a"><button class="btn primary" type="button" id="disc-hoje">'+lab+'</button></div>'}

function sessao(){
 var s=S.step,fim=s>=passos().length;
 var seg='<div class="seg">'+passos().map(function(_,i){return '<i class="'+(i<s?'d':(i===s?'c':''))+'"></i>'}).join('')+'</div>';
 var body=fim?fimOps():({aula:aulaStep,mapa:mapaStep,q:qStep,cards:cardStep,disc:discStep})[passoK()]();
 var k=passoK(),ult=s===passos().length-1,lab='Continuar',dis=false,hint='';
 var pr=passos()[s+1];
 var para=function(p){if(!p)return '';if(p.ref)return 'a releitura';if(p.rev)return p.k==='q'?'a revisão de questões':'a revisão de cartões';return {aula:'a aula',mapa:'o mapa',q:'as questões',cards:'os cartões',disc:'a redação'}[p.k]};
 var fimLab=ult?'Concluir a missão':'Continuar para '+para(pr);
 var rodA=(!fim&&k==='aula'&&aulaAtual())?AULA.rodape(aulaAtual(),aulaEst(),fimLab):null;
 if(fim){lab='Voltar ao início'}
 else if(rodA){lab=rodA.rotulo;dis=rodA.desabilitado;hint=rodA.dica}
 else if(k==='mapa'){lab=fimLab}
 else if(k==='q'){if(!nQ()){lab=fimLab;hint='Sem questões hoje'}else{var pq=S.q.pick[S.q.i];dis=pq===undefined;lab=dis?'Escolha uma alternativa':(S.q.i<nQ()-1?'Próxima questão':fimLab);hint='Questão '+(S.q.i+1)+' de '+nQ()}}
 else if(k==='cards'){var fl=filaCartoes();if(!fl.length){dis=false;lab=fimLab;hint=AUTO.gerando()?'Gerando cartões':'Sem cartões hoje'}else{dis=true;lab=S.cd.flip?'Avalie o cartão':'Toque no cartão';hint='Cartão '+(S.cd.i+1)+' de '+fl.length}}
 else if(k==='disc'){lab='Concluir a missão';hint='Última fase'}
 var top='<header class="study-top"><div class="study-top-in"><div class="study-row"><button class="x" id="exit" type="button" aria-label="Sair, progresso salvo">'+ic('x')+'</button>'+seg+'</div><div class="study-t"><span>'+(fim?'Resumo':'Fase '+(s+1)+' de '+passos().length+': '+passos()[s].t)+'</span><span>Ponto de controle salvo</span></div></div></header>';
 var voltaA=rodA?(rodA.voltar?'<button class="btn aula-bt-volta" type="button" data-au="voltar" aria-label="Voltar um passo da aula">Voltar</button>':'<span class="aula-bt-vazio" aria-hidden="true"></span>'):'';
 var foot='<footer class="study-foot"><div class="study-foot-in">'+voltaA+'<span class="muted'+(rodA?' aula-hint':'')+'" style="font-size:13px">'+hint+'</span><button class="btn primary big" id="next" type="button"'+(dis?' disabled':'')+'>'+lab+'</button></div></footer>';
 return '<div class="study">'+top+'<div class="study-body"'+(k==='mapa'?' style="max-width:1120px"':'')+'>'+body+'</div>'+foot+'</div>'}


/* ---------- Aula guiada (aula.js): dados estruturados da IA, desenhados pelo player do app ---------- */
// Na sessão: a aula da missão preparada (S.miss.aula) e o estado do player em S.au. Na revisão (#aula, aberta no Edital): UI.aulaVer, sem registro.
function aulaRevisao(){return route()==='aula'}
function aulaAtual(){
 if(!window.AULA)return null;
 var a=aulaRevisao()?(UI.aulaVer&&UI.aulaVer.aula):(S.miss&&S.miss.aula);
 return a&&AULA.valida(a)?a:null;
}
function aulaEst(){
 var a=aulaAtual();if(!a)return null;
 if(aulaRevisao())return UI.aulaVer.est=AULA.sane(a,UI.aulaVer.est);
 return S.au=AULA.sane(a,S.au);
}
function aulaStep(){
 var a=aulaAtual();
 if(!a)return '<p class="eyebrow">Aula guiada</p><div class="stmt">A aula desta parte não está disponível. O dia segue pelo mapa.</div>';
 return AULA.corpo(a,aulaEst(),{rotuloTruque:function(k){return rotuloDe(TRUQUES,k)||k}});
}
function aulaMostrar(manterRolagem){
 render(!!manterRolagem);
 var n=document.querySelector('.aula .novo');
 if(n&&n.scrollIntoView){try{n.scrollIntoView({block:'nearest',behavior:window.matchMedia&&matchMedia('(prefers-reduced-motion: reduce)').matches?'auto':'smooth'})}catch(e){}}
}
function aulaResponder(k){
 var a=aulaAtual(),est=aulaEst();if(!a||!est)return;
 var r=AULA.responder(a,est,k,Date.now());if(!r)return;
 if(!aulaRevisao()&&r.ok)addXp(AULA.CONFIG.XP_PRATICA);
 render(true);
}
function aulaAvancar(){
 var a=aulaAtual(),est=aulaEst();if(!a||!est)return;
 var antes=est.i,r=AULA.avancar(a,est,Date.now());
 if(r.bloqueado){toast('Escolha uma resposta para continuar');return}
 if(r.fim){if(aulaRevisao()){go('disciplinas')}else concluirAula();return}
 aulaMostrar(est.i===antes);
}
function aulaVoltar(){
 var a=aulaAtual(),est=aulaEst();if(!a||!est)return;
 var antes=est.i;if(AULA.voltar(a,est,Date.now()))aulaMostrar(est.i===antes);
}
function concluirAula(){
 var a=aulaAtual(),est=aulaEst(),m=S.miss;if(!a||!est||!m)return nextStep();
 AULA.tique(est,Date.now());
 var rs=AULA.resumo(a,est);
 emit('aula_concluida',{topico_id:m.tid,parte:m.j+1,de:m.n,telas:rs.telas,praticas:rs.praticas,respondidas:rs.respondidas,acertos:rs.acertos,tempo:rs.tempo_s,titulo:a.titulo||null,modelo:a.modelo||null,respostas:rs.respostas});
 addXp(AULA.CONFIG.XP_CONCLUIR);
 nextStep();
}
// Revisão de uma aula já estudada (Edital): mesma tela, mesmo player, sem XP e sem registro.
function aulaAbrirRevisao(tid,j){
 var e=S.mapas[tid]&&S.mapas[tid][j];
 if(!e||!e.aula||!window.AULA||!AULA.valida(e.aula)){toast('Esta aula não está guardada neste aparelho');return}
 UI.aulaVer={tid:tid,j:+j,aula:e.aula,est:AULA.novoEstado(Date.now()),dn:e.dn,tn:e.tn,n:e.n};
 go('aula');
}
function aulaRever(){
 var a=aulaAtual(),v=UI.aulaVer;
 if(!a||!v)return '<div class="page"><header class="page-head"><div><p class="eyebrow">Aula guiada</p><h1 class="h1">Sem aula para mostrar</h1></div><a class="btn" href="#disciplinas">Voltar ao edital</a></header><p class="muted">Escolha um tópico no Mapa do edital e abra uma aula da lista.</p></div>';
 var est=aulaEst(),rod=AULA.rodape(a,est,'Voltar ao edital');
 var top='<header class="study-top"><div class="study-top-in"><div class="study-row"><button class="x" id="au-sair" type="button" aria-label="Sair da aula">'+ic('x')+'</button><div class="seg"><i class="c"></i></div></div><div class="study-t"><span>Rever a aula: '+esc(v.tn||'')+(v.n?', parte '+(v.j+1)+' de '+v.n:'')+'</span><span>Sem registro</span></div></div></header>';
 var volta=rod.voltar?'<button class="btn aula-bt-volta" type="button" data-au="voltar" aria-label="Voltar um passo da aula">Voltar</button>':'<span class="aula-bt-vazio" aria-hidden="true"></span>';
 var foot='<footer class="study-foot"><div class="study-foot-in">'+volta+'<span class="muted aula-hint" style="font-size:13px">'+esc(rod.dica)+'</span><button class="btn primary big" id="au-next" type="button"'+(rod.desabilitado?' disabled':'')+'>'+esc(rod.rotulo)+'</button></div></footer>';
 return '<div class="study">'+top+'<div class="study-body">'+aulaStep()+'</div>'+foot+'</div>';
}
function aulaCard(){
 var t=S.topSel&&CONT.topico(S.topSel),mp=t&&S.mapas[t.id];if(!mp)return '';
 var ks=Object.keys(mp).map(Number).sort(function(a,b){return a-b}).filter(function(k){return mp[k]&&mp[k].aula&&window.AULA&&AULA.valida(mp[k].aula)});
 if(!ks.length)return '';
 return '<section class="card aula-lista" id="aulas-top"><div class="card-h"><div><p class="eyebrow">Aulas deste tópico</p><h2 class="h2">'+esc(t.nome)+'</h2></div></div><div class="list">'+ks.map(function(k){var e=mp[k];return '<div class="row"><div><b>Parte '+(k+1)+(e.n?' de '+e.n:'')+': '+esc(e.aula.titulo||t.nome)+'</b><div class="muted">'+dataBr(e.em)+' · cerca de '+(e.aula.minutos||AULA.CONFIG.MINUTOS)+' min</div></div><button class="btn" type="button" data-au-rever="'+k+'">Rever a aula</button></div>'}).join('')+'</div></section>';
}
document.addEventListener('keydown',function(ev){
 if(ev.defaultPrevented||ev.altKey||ev.ctrlKey||ev.metaKey||UI.modal)return;
 var r=route();if(r!=='sessao'&&r!=='aula')return;
 if(r==='sessao'&&passoK()!=='aula')return;
 var el=ev.target,tag=el&&el.tagName;
 if(tag==='INPUT'||tag==='TEXTAREA'||tag==='SELECT'||(el&&el.isContentEditable))return;
 if(ev.key==='ArrowRight'||(ev.key===' '&&(el===document.body||!el||tag==='MAIN'))){ev.preventDefault();aulaAvancar()}
 else if(ev.key==='ArrowLeft'){ev.preventDefault();aulaVoltar()}
});

var RANKS=[['Aspirante',0],['Analista',500],['Agente',1500],['Agente pleno',3000]];
function patente(){var i=0;for(var k=0;k<RANKS.length;k++){if(S.xp>=RANKS[k][1])i=k}var nx=RANKS[i+1];return {n:RANKS[i][0],next:nx?nx[0]:null,pct:nx?Math.round((S.xp-RANKS[i][1])/(nx[1]-RANKS[i][1])*100):100,falta:nx?nx[1]-S.xp:0}}
function briefing(){
 var dt=new Date().toLocaleDateString('pt-BR',{weekday:'long',day:'numeric',month:'long'}),pt=patente();
 reavaliarMissao();
 var u=diaHoje(),P=passos(),inprog=S.started&&!S.done;
 var nb=blocoDe('novo'),revN=0,revMin=0;
 (u.blocos||[]).forEach(function(b){if(b.tipo==='rev_cartoes'||b.tipo==='rev_questoes'){revN+=b.n;revMin+=b.min}});
 var m=S.miss,al=m?null:alvo();
 if(al){var jk=al.tid+sigTopico(al.tid);if(!JANp[jk]){JANp[jk]=1;janelasDe(al.tid).then(function(){missRender()})}}
 var tn=m?m.tn:(al?al.nome:''),dn=m?m.dn:(al?al.disc:''),fase=m?m.fase:(al?al.fase:'cobertura');
 var jn=m?m.j:((al&&S.cob[al.tid]&&!al.reinicia)?S.cob[al.tid].j:0),nn=m?m.n:((al&&JAN[al.tid])?JAN[al.tid].val.js.length:null);
 var fases=P.map(function(x,i){var st=(S.done||i<S.step)?'ok':((inprog&&i===S.step)||(!S.started&&i===0)?'now':'next');return '<li class="fase '+st+'"><i>'+(st==='ok'?ic('check'):(i+1))+'</i><span><b>'+x.t+'</b><small>'+x.m+' min</small></span><em>'+(st==='ok'?'Concluída':(st==='now'?(inprog?'Você parou aqui':'Primeira fase'):'Bloqueada'))+'</em></li>'}).join('');
 var btn=S.done?'Rever o resumo':(inprog&&S.step>0?'Continuar: fase '+(S.step+1)+' de '+P.length:'Iniciar missão');
 var descHoje=S.descansos.indexOf(hoje())>=0&&!inprog&&!S.done,podeIniciar=S.done||inprog||P.length>0||(!!(m||al)&&!descHoje);
 var ds=CONT.discs(),todos=[];ds.forEach(function(d){todos=todos.concat(d.t)});
 var rt=resumoDom(todos),conq=rt.visto?Math.round(rt.dom/rt.n*100):null;
 var rings=ds.map(function(x,i){var pc=pctDisc(x);return '<div class="rg d'+(i%6)+'">'+ring(pc,84,8,x.n)+'<span>'+esc(x.n)+'<small>'+x.q+'</small></span></div>'}).join('');
 var mes=hoje().slice(0,7),nd=S.dias.filter(function(x){return x.slice(0,7)===mes}).length;
 var lim=Date.now()-7*864e5,rw=S.resp.filter(function(x){return Date.parse(x.t)>=lim}),ac=rw.length?Math.round(rw.filter(function(x){return x.ok}).length/rw.length*100):null;
 var stt=UI.mst||{},mm=UI.mmsg||preMissao(),espera=UI.entrar&&UI.mbusy;
 var prep=mm?'<p class="src" id="m-msg" role="status">'+esc(mm)+(/Ajustes/.test(mm)?' <a href="#ajustes">Abrir Ajustes</a>':'')+'</p>':'';
 if(UI.mbusy&&!missPronta()&&!UI.entrar)prep+='<p class="src" id="m-bg" role="status">Preparando a missão de hoje em segundo plano.</p>';
 if(espera&&UI.mst&&!missPronta())prep+='<p class="src">A missão abre sozinha quando ficar pronta.</p><ul class="clean mst-l"><li>Mapa: '+esc(stt.mapa||'-')+'</li><li>Questões: '+esc(stt.q||'-')+'</li>'+'</ul>';
 prep+='<p class="src" id="auto-st" role="status">'+esc(AUTO.texto())+'</p>';
 var miolo='<div>'+(P.length?'<ol class="fases">'+fases+'</ol>':'')+(descHoje?'<button class="btn big brief-b" id="desfazer-descanso" type="button">Estudar hoje mesmo assim</button>':'')+(podeIniciar?'<button class="btn primary big brief-b" id="start" type="button"'+(espera?' disabled':'')+'>'+ic(S.done?'check':'play')+(espera?'Preparando...':btn)+'</button>':'')+prep+'</div>';
 var semMaterial=!m&&!al&&!P.length&&!topicosComTexto().length;
 var cab;
 if(semMaterial)cab='<div class="brief-l"><p class="eyebrow" style="color:var(--accent)">Sem conteúdo</p><h2 class="brief-t">Nada para estudar ainda</h2><p class="brief-o">Importe seu zip no Edital. Uma pasta por disciplina, dentro dela uma pasta por tópico, com os arquivos dentro. Depois é só tocar em Ler com a IA: o sistema lê aos poucos e prepara o dia de estudo sozinho, com as revisões, a parte nova e a redação nos dias certos.</p><div class="reg-a" style="margin-top:14px"><a class="btn primary" href="#disciplinas">Importar no Edital</a></div></div>';
 else{
  var temTop=!!(m||al)&&!descHoje,sem=!P.length;
  var tit=nb?nb.tn:(temTop&&sem?tn:(P.length?'Dia de revisão':(descHoje?'Dia de descanso':'Dia livre')));
  var eb=nb?nb.dn:(temTop&&sem?dn:'Hoje');
  var resumo=P.length?AGENDA.resumoTexto(u):'';
  var legado=(temTop&&(!nb)&&!missPronta()&&!S.done)?'<b>'+(sem?'Hoje:':'Depois:')+'</b> parte '+(jn+1)+(nn?' de '+nn:'')+' do tópico '+esc(tn)+', lida direto dos seus arquivos. O mapa, as questões e os cartões saem desse trecho, e cada um traz a fonte.'+(sem?' Basta tocar em Iniciar.':' Ela é preparada quando você toca em Iniciar.'):'';
  var corpoO=resumo?esc(resumo)+(legado?'</p><p class="brief-o">'+legado:''):(legado||esc(AGENDA.textoMotivo(descHoje?'descanso':(u.motivo||'livre'))));
  cab='<div class="brief-l"><p class="eyebrow" style="color:var(--accent)">'+esc(eb)+'</p><h2 class="brief-t">'+esc(tit)+'</h2><p class="brief-o">'+corpoO+'</p>'+(nb||(temTop&&sem)?porqueHtml(m,al):'')+(P.length?'<div class="brief-m"><span>'+ic('hour')+minutos()+' min</span><span>'+P.length+(P.length===1?' fase':' fases')+'</span></div>':'')+'</div>';
 }
 if(semMaterial)miolo='';
 return '<div class="page">'+
 '<header class="page-head"><div><p class="eyebrow">'+dt+' · '+faseRot(fase)+'</p><h1 class="h1">Missão de hoje</h1></div><span class="chip rank">'+pt.n+' · '+S.xp+' XP</span></header>'+
 '<section class="card brief">'+cab+miolo+'</section>'+leituraCard()+
 '<section class="grid cols-2"><div class="card"><div class="card-h"><h2 class="h2">Patente</h2></div><p><b>'+pt.n+'</b>'+(pt.next?' · faltam <b class="num">'+pt.falta+' XP</b> para '+pt.next:'')+'</p><div class="bar" style="margin-top:10px"><i style="width:'+pt.pct+'%"></i></div><p class="src" style="margin-top:10px">XP vem das suas respostas. A patente nunca desce.</p></div>'+
 '<div class="card"><div class="card-h"><h2 class="h2">Edital dominado</h2></div><div style="display:flex;gap:18px;align-items:center">'+ring(conq,112,11,'Edital dominado')+'<p style="font-size:14px">'+(rt.visto?'<b>'+rt.dom+'</b> de '+rt.n+' tópicos dominados. Revisados: <b>'+rt.rev+'</b>. Só estudados: <b>'+rt.est+'</b>.':'Nenhum tópico com registro ainda. O painel mostra um traço até você concluir uma missão.')+'</p></div></div></section>'+
 '<section class="grid kpis" style="grid-template-columns:repeat(auto-fit,minmax(150px,1fr))"><div class="card kpi"><span class="kpi-n">'+(nd||'-')+'</span><span class="kpi-l">Dias estudados no mês</span><span class="kpi-d">sem corrente que zera</span></div><div class="card kpi"><span class="kpi-n">'+(ac===null?'-':ac+'%')+'</span><span class="kpi-l">Acerto na semana</span><span class="kpi-d">'+(rw.length?rw.length+(rw.length===1?' resposta':' respostas'):'sem respostas ainda')+'</span></div><div class="card kpi"><span class="kpi-n">'+revN+'</span><span class="kpi-l">Revisões para hoje</span><span class="kpi-d">'+(revN?'cerca de '+revMin+' min':'nenhuma para hoje')+'</span></div></section>'+
 '<section class="card red-entrada"><div class="card-h"><div><p class="eyebrow">Prática</p><h2 class="h2">Redação</h2></div>'+(S.red&&S.red.proposta?'<span class="chip warn">Rascunho em andamento</span>':(redHoje().sim&&!redFeitaHoje()?'<span class="chip ok">Hoje</span>':''))+'</div><p>'+esc(redPlanoTxt())+'</p><p class="muted" style="margin-top:6px">Texto dissertativo sobre a área de TI, com textos de apoio e correção de 0 a 10 em 5 critérios. Sem microfone. Modelo provisório até chegarem os gabaritos.</p><div class="reg-a" style="margin-top:12px"><a class="btn primary" href="#redacao">'+(S.red&&S.red.proposta?'Continuar o rascunho':(redHoje().sim&&!redFeitaHoje()?'Abrir a redação':'Ver redações e histórico'))+'</a></div></section>'+
 '<section class="card"><div class="card-h"><h2 class="h2">Por disciplina</h2><span class="chip">Anel: tópicos dominados</span></div><div class="rings">'+rings+'</div></section></div>'}

function normT(x){return String(x||'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().replace(/[^a-z0-9]+/g,' ').trim()}
function iaPronta(){return !!(IA.est&&IA.est.configurado&&IA.est.modelo_principal&&IA.est.modelo_fallback)}
// Janela de texto para a IA: uns 10 mil caracteres por vez, continuando de onde a última geração parou.
function janelaTrechos(tid,ptr){
 var PT=ptr||S.ger;
 var arqs=CONT.arquivosDe(tid).filter(function(a){return !a.sem_texto&&a.total_trechos>0&&a.status!=='extraindo'});
 return Promise.all(arqs.map(function(a){return CONT.trechosDe(a.id).then(function(l){return l.filter(function(x){return String(x.texto).trim()}).map(function(x){return {id:a.id+':'+x.n,arquivo:a.nome,pagina:x.pagina||null,texto:x.texto}})})})).then(function(ls){
  var tudo=[].concat.apply([],ls),n=tudo.length;if(!n)return {lista:[],prox:0};
  var ini=(PT[tid]||0)%n,lista=[],tot=0,k=0;
  while(k<n&&lista.length<20){var x=tudo[(ini+k)%n];if(lista.length&&tot+x.texto.length>10000)break;lista.push(x);tot+=x.texto.length;k++}
  return {lista:lista,prox:(ini+k)%n,total:n,usados:k};
 });
}
/* ---------- Redação (modelo provisório, a calibrar com os gabaritos da banca) ---------- */
/* Só existe redação: texto dissertativo sobre a área de TI, com textos de apoio, aspectos a analisar e correção de 0 a 10.
   Quando fazer é decisão do sistema (REDPLANO.redacaoHoje). Não há escolha de modo, disciplina ou tópico. */
var CPL=85;
var AVISO_PROV='Modelo provisório, a calibrar com os gabaritos da banca.';
var TIPOS_ERRO={ortografia:'Ortografia',acentuacao:'Acentuação',pontuacao:'Pontuação',concordancia:'Concordância',regencia:'Regência',crase:'Crase',gramatica:'Gramática',registro:'Registro',outro:'Outro'};
var AV_CIT={pertinente:['Pertinente','teal'],generica:['Genérica','mute'],duvidosa:['Duvidosa, confira a fonte','warn'],incorreta:['Incorreta, confira a fonte','rose']};
function redUI(){return UI.red||(UI.red={busy:'',msg:'',erro:false,ver:'',tela:'',vv:'melhorada',ap:{},cron:{acum:0,ini:0}})}
function fmtNota(n){return String(Math.round(+n*10)/10).replace('.',',')}
function mmss(ms){var t=Math.floor(ms/1000),m=Math.floor(t/60);return p2(m)+':'+p2(t%60)}
function semTrav(s){return String(s==null?'':s).replace(/[ \t]*[—–][ \t]*/g,', ')}
function redCpl(){var f=S.red&&S.red.proposta&&S.red.proposta.formato;return (f&&f.caracteres_por_linha)||CPL}
function redContar(t){
 var txt=String(t||''),pal=txt.trim()?txt.trim().split(/\s+/).length:0,lin=0,cpl=redCpl();
 txt.split(/\n/).forEach(function(p){var l=p.trim().length;if(l)lin+=Math.ceil(l/cpl)});
 return {pal:pal,car:txt.length,lin:lin};
}
function redContHtml(){
 var c=redContar(S.red&&S.red.texto),f=(S.red&&S.red.proposta&&S.red.proposta.formato)||{},mn=f.linhas_min,mx=f.linhas_max;
 var abaixo=mn&&c.lin<mn,acima=mx&&c.lin>mx,cl=!c.lin?' mute':(abaixo?' warn':(acima?' bad':' ok'));
 return '<span><b>'+c.pal+'</b> palavras</span><span><b>'+c.car+'</b> caracteres</span><span class="chip'+cl+'">≈ '+c.lin+(c.lin===1?' linha':' linhas')+(mn&&mx?' (de '+mn+' a '+mx+')':'')+(c.lin&&abaixo?', abaixo do mínimo: na prova isso zera a nota':'')+(acima?', acima do máximo':'')+'</span>'}
function redParas(t){return semTrav(t).split(/\n+/).filter(function(x){return x.trim()}).map(function(x){return '<p>'+esc(x)+'</p>'}).join('')}
/* O comando traz os aspectos a analisar em linhas que começam com um marcador. */
function redComando(c){
 var ls=semTrav(c).split(/\n+/).filter(function(x){return x.trim()}),ab=[],txt=[];
 ls.forEach(function(x){if(/^\s*[•*-]\s+/.test(x))ab.push(x.replace(/^\s*[•*-]\s+/,''));else txt.push(x)});
 return txt.map(function(x){return '<p>'+esc(x)+'</p>'}).join('')+(ab.length?'<ul class="red-asp">'+ab.map(function(x){return '<li>'+esc(x)+'</li>'}).join('')+'</ul>':'');
}
function redTick(){
 var e=$('#red-tempo');if(!e)return;
 var c=redUI().cron,ms=c.acum+(c.ini?Date.now()-c.ini:0),f=S.red&&S.red.proposta&&S.red.proposta.formato;
 e.textContent=mmss(ms);if(f&&f.tempo_sugerido_min)e.classList.toggle('over',ms>f.tempo_sugerido_min*60000)}
setInterval(redTick,1000);

/* Qual conteúdo inspira o tema: o tópico da missão de hoje, senão o tópico com texto menos usado em redações. Sem texto, o servidor sorteia um tema da área. */
function redTopicoAuto(){
 var l=topicosComTexto();if(!l.length)return null;
 if(S.miss&&S.miss.tid){var f=l.filter(function(x){return x.tid===S.miss.tid})[0];if(f)return f}
 var usos={};S.redacoes.forEach(function(r){if(r.topico_id)usos[r.topico_id]=(usos[r.topico_id]||0)+1});
 var i=0;return l.map(function(x){return {x:x,u:usos[x.tid]||0,i:i++}}).sort(function(a,b){return a.u-b.u||a.i-b.i})[0].x;
}
function redFeitaHoje(){var r=S.redacoes[0];return r&&String(r.em).slice(0,10)===hoje()?r:null}
function redPlanoTxt(){
 var rh=redHoje();
 if(S.red&&S.red.proposta)return 'Há uma redação em andamento. O rascunho está salvo e continua aqui até você enviar.';
 if(rh.sim)return redFeitaHoje()?'A redação de hoje já foi corrigida.':'Hoje a missão inclui uma redação.';
 if(rh.motivo==='descanso')return 'Hoje é dia de descanso: nenhuma redação.';
 return 'Hoje não há redação no plano. A próxima vem depois de mais '+rh.faltam+(rh.faltam===1?' dia':' dias')+' de estudo.';
}
function redEscolha(){
 var R=redUI(),off=!navigator.onLine,naoPronta=!!(IA.est&&!iaPronta()),rh=redHoje();
 var dica=off?'Sem rede. Gerar a proposta exige internet. Escrever funciona sem rede, mas a proposta vem do servidor.':(naoPronta?'Cadastre o token e escolha os dois modelos em Ajustes.':'');
 var msg=R.msg||dica,dis=R.busy||off||naoPronta;
 var al=redTopicoAuto();
 var base=al?'O tema parte do conteúdo dos seus arquivos ('+esc(al.nome)+').':'Sem arquivos com texto, o tema vem da lista de assuntos da área (segurança e LGPD, governança, dados, transformação digital e outros).';
 return '<section class="card"><div class="card-h"><h2 class="h2">'+(rh.sim?'Redação de hoje':'Nova redação')+'</h2><span class="chip warn">Modelo provisório</span></div>'+
  '<p>'+esc(redPlanoTxt())+'</p>'+
  '<p class="muted" style="margin-top:8px">Texto dissertativo sobre a área de TI no serviço público, com textos de apoio, informações e uma lista de aspectos a analisar. Sem microfone, como na prova. A correção dá nota de 0 a 10, em 5 critérios de 0 a 2,0. '+base+'</p>'+
  '<div class="reg-a"><button class="btn primary big" type="button" id="red-gerar"'+(dis?' disabled':'')+'>'+(R.busy==='gerar'?'Montando a proposta...':(rh.sim?'Gerar a proposta de hoje':'Treinar uma redação extra'))+'</button></div>'+
  '<p class="src ia-msg'+(R.erro?' err':'')+'" id="red-msg" role="status" style="margin-top:8px">'+esc(msg)+'</p>'+
  '<p class="src">'+AVISO_PROV+' A proposta é elaborada para treino, os textos de apoio são originais e não citam fontes reais. A prova da banca pode ter outro formato.</p></section>'}
function redCriteriosBox(pr){
 var cs=pr.criterios||[];if(!cs.length)return '';
 return '<section class="card"><details class="red-crit"><summary><b>Como será corrigida</b> <span class="muted">5 critérios de 0 a 2,0, nota final de 0 a 10</span></summary><ul class="clean" style="margin-top:8px">'+cs.map(function(c){return '<li><b>'+esc(c.nome)+'</b> (até '+fmtNota(c.maximo)+'). '+esc(c.descricao)+'</li>'}).join('')+'</ul><p class="src">Texto a lápis, com menos linhas que o mínimo ou que fuja ao tema recebe nota zero, como nos editais da banca.</p></details></section>'}
function redEscrever(){
 var R=redUI(),r=S.red,pr=r.proposta,f=pr.formato||{},off=!navigator.onLine,c=R.cron;
 var apoio=(pr.textos_apoio||[]).map(function(t,i){
  var aberto=R.ap[t.id]===undefined?i===0:R.ap[t.id];
  return '<div class="red-apoio'+(aberto?' open':'')+'"><button type="button" class="red-apoio-t" data-red-ap="'+esc(t.id)+'" aria-expanded="'+aberto+'"><span>'+esc(t.titulo||('Texto '+(i+1)))+'</span><span class="chip mute">'+esc(t.natureza||'elaborado para treino')+'</span></button>'+(aberto?'<div class="red-apoio-b">'+redParas(t.texto)+'</div>':'')+'</div>'}).join('');
 var infos=(pr.informacoes_apoio||[]).length?'<section class="card"><h2 class="h2" style="margin-bottom:8px">Informações de apoio</h2><ul class="clean">'+pr.informacoes_apoio.map(function(x){return '<li>'+esc(semTrav(x))+'</li>'}).join('')+'</ul></section>':'';
 var tempo=f.tempo_sugerido_min?'<span class="chip">Tempo sugerido: '+f.tempo_sugerido_min+' min</span>':'';
 var ms=c.acum+(c.ini?Date.now()-c.ini:0);
 var cron='<div class="red-cron"><span class="num red-tempo'+(f.tempo_sugerido_min&&ms>f.tempo_sugerido_min*60000?' over':'')+'" id="red-tempo" aria-label="Cronômetro">'+mmss(ms)+'</span><button type="button" class="btn" id="red-cron">'+(c.ini?'Pausar':(c.acum?'Continuar':'Iniciar cronômetro'))+'</button>'+(c.acum||c.ini?'<button type="button" class="btn ghost" id="red-cron0">Zerar</button>':'')+'</div><p class="src">O cronômetro é só uma referência. Nada trava quando o tempo acaba.</p>';
 return '<section class="card red-prop"><div class="card-h"><div><p class="eyebrow">Redação'+(r.topico?' · '+esc(r.topico):'')+'</p><h2 class="h2">'+esc(pr.titulo||'Proposta')+'</h2></div><span class="chip warn">Modelo provisório</span></div><div class="stmt">'+esc(semTrav(pr.tema||''))+'</div><div class="red-cmd">'+redComando(pr.comando)+'</div></section>'+
  (apoio?'<section class="card"><h2 class="h2" style="margin-bottom:8px">Textos de apoio</h2><div class="red-apoios">'+apoio+'</div></section>':'')+infos+redCriteriosBox(pr)+
  '<section class="card"><div class="card-h"><h2 class="h2">Sua resposta</h2>'+tempo+'</div>'+
  '<p class="src">'+esc((f.genero?f.genero.charAt(0).toUpperCase()+f.genero.slice(1)+'. ':'')+(f.linhas_min&&f.linhas_max?'Entre '+f.linhas_min+' e '+f.linhas_max+' linhas. ':'')+'Sem microfone nesta caixa, como na prova.')+'</p>'+cron+
  '<div class="field" style="margin-top:12px"><label for="red-texto">Texto</label><textarea id="red-texto" class="input red-area" spellcheck="true" autocomplete="off" autocapitalize="sentences" placeholder="Escreva aqui. O rascunho é salvo neste aparelho a cada letra e continua disponível nos próximos dias.">'+esc(r.texto||'')+'</textarea></div>'+
  '<div class="red-cont" id="red-cont" aria-live="polite">'+redContHtml()+'</div>'+
  (off?'<p class="banner" style="margin-top:10px">Sem rede. Você pode continuar escrevendo, o texto fica salvo. A correção precisa de internet.</p>':'')+
  '<p class="src ia-msg'+(R.erro?' err':'')+'" id="red-msg" role="status" style="margin-top:8px">'+esc(R.msg||'')+'</p>'+
  '<div class="reg-a"><button class="btn primary big" type="button" id="red-enviar"'+(R.busy?' disabled':'')+'>'+(R.busy==='enviar'?'Corrigindo...':'Enviar para correção')+'</button><button class="btn ghost" type="button" id="red-desc"'+(R.busy?' disabled':'')+'>Descartar rascunho</button></div>'+
  '<p class="src">'+AVISO_PROV+'</p></section>'}
/* Contrato dos eventos: a proposta vai achatada (linhas_min e linhas_max no mesmo nível). */
function redPropostaEvento(p){
 var f=p.formato||{};
 return {titulo:p.titulo||'',tema:p.tema||'',comando:p.comando||'',textos_apoio:(p.textos_apoio||[]).map(function(t){return {titulo:t.titulo,texto:t.texto}}),informacoes_apoio:p.informacoes_apoio||[],linhas_min:f.linhas_min||null,linhas_max:f.linhas_max||null};
}
function redGerar(){
 var R=redUI();if(R.busy)return;
 if(!navigator.onLine){R.msg='Sem rede. Gerar a proposta exige internet.';R.erro=true;render(true);return}
 R.busy='gerar';R.msg='Montando a proposta. Pode levar até um minuto.';R.erro=false;render(true);
 var al=redTopicoAuto(),t=al&&CONT.topico(al.tid),d=t&&CONT.disciplina(t.disciplina_id),w=null;
 var corpo={acao:'proposta',evitar:S.redacoes.slice(0,10).map(function(x){return x.titulo}).filter(Boolean)};
 var pr=Promise.resolve();
 if(t)pr=janelaTrechos(t.id,S.gerD).then(function(x){if(x.lista.length){w=x;corpo.disciplina=d?d.nome:'';corpo.topico=t.nome;corpo.trechos=x.lista}});
 pr.then(function(){return iaChamar(corpo,'/api/discursiva')}).then(function(j){
  R.busy='';
  if(!j||!j.ok||!j.proposta||!Array.isArray(j.proposta.criterios)){R.msg=(j&&j.mensagem)||'Não deu certo.';R.erro=true;render(true);return}
  var id=uuid(),agora=new Date().toISOString(),usouTopico=!!(t&&w);
  S.red={id:id,proposta:j.proposta,texto:'',iniciado_em:agora,disciplina:usouTopico&&d?d.nome:null,topico:usouTopico?t.nome:null,topico_id:usouTopico?t.id:null,modelo:j.modelo||null,reserva:!!j.reserva};
  if(usouTopico)S.gerD[t.id]=w.prox;
  R.msg='';R.erro=false;R.ver='';R.tela='';R.cron={acum:0,ini:0};R.ap={};
  emit('redacao_proposta',{id:id,proposta:redPropostaEvento(j.proposta),topico_id:usouTopico?t.id:null,modelo:j.modelo||null,reserva:!!j.reserva,em:agora});
  toast('Proposta pronta');render(false);
 }).catch(function(e){R.busy='';R.msg=(e&&e.message)||'Não foi possível gerar agora.';R.erro=true;render(true)});
}
function redEnviar(){
 var R=redUI(),r=S.red;if(!r||R.busy)return;
 if(!String(r.texto||'').trim()){R.msg='Escreva o texto antes de enviar.';R.erro=true;render(true);return}
 if(!navigator.onLine){R.msg='Sem rede. A correção precisa de internet. Seu texto continua salvo neste aparelho.';R.erro=true;render(true);return}
 R.busy='enviar';R.msg='Corrigindo o texto. Pode levar até um minuto.';R.erro=false;render(true);
 iaChamar({acao:'avaliar',proposta:r.proposta,texto:r.texto},'/api/discursiva').then(function(j){
  R.busy='';
  if(!j||!j.ok||!j.avaliacao){R.msg=(j&&j.mensagem)||'Não foi possível corrigir agora. O texto continua salvo.';R.erro=true;render(true);return}
  var agora=new Date().toISOString();
  var it={id:r.id||uuid(),em:agora,modo:'redacao',titulo:r.proposta.titulo||'Sem título',topico:r.topico,topico_id:r.topico_id,proposta:r.proposta,texto:r.texto,avaliacao:j.avaliacao,modelo:j.modelo||null,reserva:!!j.reserva,motivo_reserva:j.motivo_reserva||null,melhorias:[]};
  S.redacoes.unshift(it);if(S.redacoes.length>30)S.redacoes.length=30;
  S.red=null;R.msg='';R.erro=false;R.ver=it.id;R.tela='';
  emit('redacao_avaliada',{id:it.id,texto:it.texto,avaliacao:j.avaliacao,modelo:it.modelo,reserva:it.reserva,motivo_reserva:it.motivo_reserva,linhas:(j.avaliacao.contagem&&j.avaliacao.contagem.linhas_estimadas)||null,em:agora});
  toast('Correção pronta');render(false);
 }).catch(function(){R.busy='';R.msg='Não foi possível corrigir agora. O texto continua salvo.';R.erro=true;render(true)});
}
/* "Ver como esta redação pode melhorar": a IA ajusta o texto do próprio aluno. A versão fica guardada em it.melhorias. */
function redMelhorar(it,refazer){
 var R=redUI();if(R.busy)return;
 if(!refazer&&it.melhorias&&it.melhorias.length){R.tela='melhoria';R.msg='';render(false);return}
 if(!navigator.onLine){R.msg='Sem rede. Esta ação precisa de internet.';R.erro=true;render(true);return}
 R.busy='melhorar';R.msg='Ajustando o seu texto, sem trocar a sua base. Pode levar até um minuto.';R.erro=false;render(true);
 iaChamar({acao:'melhorar',proposta:it.proposta,texto:it.texto,avaliacao:it.avaliacao},'/api/discursiva').then(function(j){
  R.busy='';
  if(!j||!j.ok||!j.melhoria){R.msg=(j&&j.mensagem)||'Não foi possível gerar a versão melhorada agora.';R.erro=true;render(true);return}
  var m=j.melhoria,agora=new Date().toISOString();
  var mel={id:uuid(),redacao_id:it.id,em:agora,texto_melhorado:m.texto_melhorado||'',alteracoes:m.alteracoes||[],citacoes_novas:m.citacoes_novas||[],parecer:m.parecer,parecer_texto:m.parecer_texto||'',orientacoes:m.orientacoes||[],estatisticas:m.estatisticas||null,modelo:j.modelo||null,reserva:!!j.reserva};
  it.melhorias=it.melhorias||[];it.melhorias.unshift(mel);if(it.melhorias.length>5)it.melhorias.length=5;
  emit('redacao_melhorada',{id:mel.id,redacao_id:it.id,texto_melhorado:mel.texto_melhorado,alteracoes:mel.alteracoes,parecer:mel.parecer,parecer_texto:mel.parecer_texto,modelo:mel.modelo,reserva:mel.reserva,em:agora});
  R.tela='melhoria';R.vv='melhorada';R.msg='';R.erro=false;render(false);
 }).catch(function(){R.busy='';R.msg='Não foi possível gerar a versão melhorada agora.';R.erro=true;render(true)});
}
function redCritNome(it,id){var cs=(it.avaliacao&&it.avaliacao.criterios)||[];for(var i=0;i<cs.length;i++){if(cs[i].id===id)return cs[i].nome}return id||''}
function redHtmlDestaque(texto,trechos,cl){
 return REDPLANO.destacar(semTrav(texto),(trechos||[]).map(semTrav)).map(function(p){return '<p>'+p.map(function(x){return x.m?'<mark class="'+cl+'">'+esc(x.t)+'</mark>':esc(x.t)}).join('')+'</p>'}).join('');
}
function redMelhoria(it){
 var R=redUI(),mel=(it.melhorias||[])[0];
 var voltar='<div class="reg-a"><button class="btn ghost" type="button" id="red-voltar-corr">Voltar à correção</button></div>';
 if(!mel)return '<section class="card"><p class="muted">Nenhuma versão guardada.</p></section>'+voltar;
 var msg='<p class="src ia-msg'+(R.erro?' err':'')+'" id="red-msg" role="status">'+esc(R.msg||'')+'</p>';
 var cab='<section class="card"><div class="card-h"><div><p class="eyebrow">Como esta redação pode melhorar · '+dataBr(mel.em)+'</p><h2 class="h2">'+esc(it.titulo)+'</h2></div><span class="chip '+(mel.parecer==='viavel'?'ok':'warn')+'">'+(mel.parecer==='viavel'?'Dá para ajustar':'Texto fraco')+'</span></div><p>'+esc(semTrav(mel.parecer_texto))+'</p>';
 if(mel.parecer!=='viavel'){
  return cab+((mel.orientacoes||[]).length?'<h3 class="h2" style="margin:12px 0 6px">Por onde começar</h3><ul class="clean">'+mel.orientacoes.map(function(x){return '<li>'+esc(semTrav(x))+'</li>'}).join('')+'</ul>':'')+'<p class="src">Nenhum texto foi reescrito: com esta base, ajustar frases viraria escrever outro texto. Refaça o texto seguindo as orientações e envie de novo.</p></section>'+voltar;
 }
 var alts=mel.alteracoes||[],est=mel.estatisticas;
 var vv=R.vv||'melhorada';
 var tabs='<div class="tabs" role="group" aria-label="Versão do texto">'+[['melhorada','Melhorada'],['original','Original'],['lado','Lado a lado']].map(function(x){return '<button type="button" class="sw sm" data-red-vv="'+x[0]+'" aria-pressed="'+(vv===x[0])+'">'+x[1]+'</button>'}).join('')+'</div>';
 var htmlMel='<div class="red-ver red-ver-mel" id="red-v-mel"><p class="eyebrow">Versão melhorada</p>'+redHtmlDestaque(mel.texto_melhorado,alts.map(function(a){return a.depois}),'red-dep')+'</div>';
 var htmlOri='<div class="red-ver" id="red-v-ori"><p class="eyebrow">Seu texto original</p>'+redHtmlDestaque(it.texto,alts.map(function(a){return a.antes}),'red-ant')+'</div>';
 var texto=vv==='lado'?'<div class="red-lado">'+htmlOri+htmlMel+'</div>':(vv==='original'?htmlOri:htmlMel);
 var cits=(mel.citacoes_novas||[]).length?'<section class="card"><h2 class="h2" style="margin-bottom:8px">Citações e referências novas</h2><p class="src">Estas referências não estavam no seu texto. A IA pode errar autor, número ou palavras: confira a fonte antes de usar.</p>'+mel.citacoes_novas.map(function(c){return '<blockquote class="cit">“'+esc(semTrav(c.trecho))+'”<br><small>'+esc(semTrav(c.autor_fonte))+' <span class="chip warn">conferir a fonte</span></small></blockquote>'}).join('')+'</section>':'';
 var lista=alts.length?'<section class="card"><h2 class="h2" style="margin-bottom:8px">O que mudou ('+alts.length+')</h2><div class="red-alts">'+alts.map(function(a,i){return '<article class="red-alt"><span class="chip violet">'+esc(redCritNome(it,a.criterio))+'</span><p class="red-ant-t"><small>Antes</small>'+esc(semTrav(a.antes))+'</p><p class="red-dep-t"><small>Depois</small>'+esc(semTrav(a.depois))+'</p><p class="src">'+esc(semTrav(a.motivo))+'</p></article>'}).join('')+'</div></section>':'';
 return cab+'<p class="src">É um ajuste do seu próprio texto, não um texto novo'+(est?': '+est.percentual_mantido+'% das frases foram mantidas':'')+'. As trocas estão destacadas. Confira cada uma antes de adotar.</p></section>'+
  '<section class="card">'+tabs+'<div style="margin-top:12px">'+texto+'</div></section>'+cits+lista+
  '<p class="src">Feito por '+esc(mel.modelo||'modelo não informado')+(mel.reserva?' (modelo de reserva)':'')+'. '+AVISO_PROV+'</p>'+msg+
  '<div class="reg-a"><button class="btn ghost" type="button" id="red-voltar-corr">Voltar à correção</button><button class="btn ghost" type="button" id="red-refazer"'+(R.busy?' disabled':'')+'>'+(R.busy==='melhorar'?'Gerando...':'Gerar outra versão')+'</button></div>';
}
function redCorrecao(it){
 var a=it.avaliacao||{},cs=a.criterios||[],max=a.nota_maxima||10,ct=a.contagem||{},cp=a.copia_textos_apoio||{},R=redUI();
 var cor=function(x,m){var q=m?x/m:0;return q>=.7?'var(--ok)':(q>=.4?'var(--warn)':'var(--c-rose)')};
 var crit=cs.map(function(c,i){
  var m=c.maximo!==undefined?c.maximo:c.max;
  return '<article class="card crit d'+(i%6)+'"><div class="card-h"><h3 class="h2" style="color:var(--dc)">'+esc(c.nome||'Critério')+'</h3><span class="num"><b>'+fmtNota(c.nota)+'</b> / '+fmtNota(m)+'</span></div><div class="bar" role="img" aria-label="'+esc(c.nome||'')+': '+fmtNota(c.nota)+' de '+fmtNota(m)+'"><i style="width:'+Math.max(0,Math.min(100,m?c.nota/m*100:0))+'%;background:'+cor(c.nota,m)+'"></i></div>'+
  (c.nivel_descricao?'<p class="src" style="margin-top:4px">Nível '+fmtNota(c.nota)+': '+esc(c.nivel_descricao)+'</p>':'')+
  (c.justificativa?'<p>'+esc(c.justificativa)+'</p>':'')+
  (c.trechos&&c.trechos.length?'<div class="cits"><p class="src">Trechos do seu texto que sustentam esta nota</p>'+c.trechos.map(function(x){return '<blockquote class="cit">“'+esc(x)+'”</blockquote>'}).join('')+'</div>':'')+
  (c.trechos_descartados?'<p class="src">'+c.trechos_descartados+(c.trechos_descartados===1?' citação foi descartada':' citações foram descartadas')+' por não aparecer no seu texto.</p>':'')+
  (c.como_melhorar?'<div class="red-como"><p class="eyebrow">'+(c.nota>=m?'Para manter':'Para chegar a '+fmtNota(m))+'</p><p>'+esc(c.como_melhorar)+'</p></div>':'')+'</article>'}).join('');
 var pen=(a.penalidades||[]).length?'<section class="card"><h2 class="h2" style="margin-bottom:8px">Penalidades e nota zero</h2><div class="list">'+a.penalidades.map(function(p){return '<div class="row"><div><b>'+esc(p.motivo||'')+'</b></div><span class="chip '+(p.zera?'rose':(p.origem==='codigo'?'teal':'mute'))+'">'+(p.zera?'zera a nota':'desconta '+fmtNota(p.pontos)+' pt')+' · '+(p.origem==='codigo'?'verificação por código':'avaliação da IA')+'</span></div>'}).join('')+'</div></section>':'';
 var zero=a.zerada?'<div class="banner">Nota zero pelas regras do edital. Sem essa regra, o conteúdo e a escrita valeriam <b>'+fmtNota(a.nota_sem_zero)+'</b> de '+fmtNota(max)+'. Use essa nota como guia do que corrigir.</div>':'';
 var copia=cp.detectada?'<div class="banner">Trechos copiados dos textos de apoio foram detectados no seu texto. Reescreva com as suas palavras.'+((cp.trechos||[]).length?'<ul class="clean" style="margin-top:6px;font-weight:400">'+cp.trechos.map(function(x){return '<li>“'+esc(x)+'”</li>'}).join('')+'</ul>':'')+'</div>':'';
 var lista=function(t,l,cl){return (l&&l.length)?'<section class="card"><h2 class="h2" style="margin-bottom:8px;color:'+cl+'">'+t+'</h2><ul class="clean">'+l.map(function(x){return '<li>'+esc(x)+'</li>'}).join('')+'</ul></section>':''};
 var errs=(a.erros_linguagem||[]).length?'<section class="card"><div class="card-h"><h2 class="h2">Erros de escrita ('+a.erros_linguagem.length+')</h2></div><div class="red-erros">'+a.erros_linguagem.map(function(e){return '<div class="red-erro"><span class="chip violet">'+esc(TIPOS_ERRO[e.tipo]||'Outro')+'</span><p><del>'+esc(semTrav(e.trecho))+'</del> <span aria-hidden="true">→</span> <b>'+esc(semTrav(e.sugestao))+'</b></p></div>'}).join('')+'</div></section>':'<section class="card"><h2 class="h2" style="margin-bottom:8px">Erros de escrita</h2><p class="muted">Nenhum desvio apontado pelo corretor.</p></section>';
 var cits=(a.citacoes_repertorio||[]).length?'<section class="card"><h2 class="h2" style="margin-bottom:8px">Citações e repertório</h2><p class="src">Citação ou dado que o corretor não consegue confirmar vem marcado como duvidoso. Confira a fonte.</p>'+a.citacoes_repertorio.map(function(c){var av=AV_CIT[c.avaliacao]||AV_CIT.duvidosa;return '<div class="red-cit"><blockquote class="cit">“'+esc(semTrav(c.trecho))+'”</blockquote><p><span class="chip '+av[1]+'">'+av[0]+'</span> '+esc(semTrav(c.comentario))+'</p></div>'}).join('')+'</section>':'';
 var cont='<section class="card"><h2 class="h2" style="margin-bottom:8px">Contagem</h2><div class="red-cont"><span><b>'+(ct.palavras!==undefined?ct.palavras:'-')+'</b> palavras</span><span><b>'+(ct.caracteres!==undefined?ct.caracteres:'-')+'</b> caracteres</span><span class="chip '+(ct.abaixo_do_minimo?'warn':(ct.acima_do_maximo?'bad':'ok'))+'">≈ '+(ct.linhas_estimadas!==undefined?ct.linhas_estimadas:'-')+' linhas'+(ct.abaixo_do_minimo?', abaixo do mínimo':'')+(ct.acima_do_maximo?', acima do máximo':'')+'</span></div></section>';
 var tem=(it.melhorias||[]).length;
 var btnMel=it.modo==='tecnica'?'':'<button class="btn primary" type="button" id="red-melhorar"'+(R.busy?' disabled':'')+'>'+(R.busy==='melhorar'?'Ajustando o seu texto...':(tem?'Ver a versão melhorada':'Ver como esta redação pode melhorar'))+'</button>';
 return '<section class="card red-nota-card"><div class="card-h"><div><p class="eyebrow">'+(it.modo==='tecnica'?'Discursiva técnica (antiga)':'Redação')+(it.topico?' · '+esc(it.topico):'')+' · '+dataBr(it.em)+'</p><h2 class="h2">'+esc(it.titulo)+'</h2></div><span class="chip warn">Modelo provisório</span></div>'+
  '<div class="red-nota"><span class="kpi-n" id="red-nota-n">'+fmtNota(a.nota_total)+'</span><span class="kpi-l">de '+fmtNota(max)+' pontos</span></div>'+
  '<p class="src">'+esc(a.aviso||AVISO_PROV)+'</p><p class="src">Corrigido por '+esc(it.modelo||'modelo não informado')+(it.reserva?' (modelo de reserva, porque o principal falhou'+(it.motivo_reserva?': '+esc(it.motivo_reserva):'')+')':'')+'.</p>'+
  (btnMel?'<div class="reg-a" style="margin-top:10px">'+btnMel+'</div><p class="src ia-msg'+(R.erro?' err':'')+'" id="red-msg" role="status" style="margin-top:8px">'+esc(R.msg||'')+'</p>':'')+'</section>'+
  zero+copia+crit+pen+errs+cits+lista('Como enriquecer o texto',a.como_enriquecer,'var(--c-blue)')+lista('Pontos fortes',a.pontos_fortes,'var(--ok)')+lista('Para melhorar',a.melhorias,'var(--warn)')+cont+
  '<section class="card"><h2 class="h2" style="margin-bottom:8px">Seu texto</h2><div class="red-ver">'+redParas(it.texto)+'</div></section>'+
  '<div class="reg-a"><button class="btn primary" type="button" id="red-nova">Nova redação</button><button class="btn" type="button" data-red-hist>Ver histórico</button></div>'}
function redHist(){
 var l=S.redacoes;
 var it=l.map(function(r){var a=r.avaliacao||{};return '<button type="button" class="node red-h" data-red-abrir="'+r.id+'"><i></i><div><b>'+esc(r.titulo)+'</b><span>'+dataBr(r.em)+(r.modo==='tecnica'?' · discursiva técnica (antiga)':'')+(r.topico?' · '+esc(r.topico):'')+' · nota '+fmtNota(a.nota_total)+' de '+fmtNota(a.nota_maxima||10)+((r.melhorias||[]).length?' · com versão melhorada':'')+'</span></div></button>'}).join('');
 return '<section class="card"><div class="card-h"><h2 class="h2">Histórico</h2><span class="chip">'+l.length+(l.length===1?' correção':' correções')+'</span></div>'+(it?'<div class="nodes" style="grid-template-columns:1fr">'+it+'</div>':'<p class="muted">Nenhuma correção ainda. Gere uma proposta, escreva e envie para correção.</p>')+'<div class="reg-a"><button class="btn primary" type="button" id="red-nova">Nova redação</button></div></section>'}
function redacao(){
 var R=redUI(),it=R.ver?S.redacoes.filter(function(x){return x.id===R.ver})[0]:null,corpo;
 if(it&&R.tela==='melhoria')corpo=redMelhoria(it);
 else if(it)corpo=redCorrecao(it);
 else if(R.tela==='hist')corpo=redHist();
 else if(S.red&&S.red.proposta)corpo=redEscrever();
 else corpo=redEscolha();
 return '<div class="page"><header class="page-head"><div><p class="eyebrow">Prática</p><h1 class="h1">Redação</h1></div><div class="reg-a" style="margin:0"><button class="btn" type="button" data-red-hist>Histórico ('+S.redacoes.length+')</button></div></header>'+corpo+'</div>'}
function rxCalc(){
 var l=S.resp.filter(function(x){return x.o==='calculo'}),n=l.length;
 if(!n)return '<section class="card"><div class="card-h"><h2 class="h2">Questões de cálculo</h2><span class="chip">conferidas por código</span></div><p class="muted">Ainda sem respostas em questões de cálculo. Elas aparecem nas missões dos tópicos com conta, como raciocínio lógico, estatística, contabilidade e redes.</p></section>';
 var ac=l.filter(function(x){return x.ok}).length,por={};
 l.forEach(function(x){var p=por[x.f]||(por[x.f]={n:0,ok:0});p.n++;if(x.ok)p.ok++});
 var fams=Object.keys(por).sort(function(a,b){return por[b].n-por[a].n}).slice(0,8);
 var linhas=fams.map(function(f){var p=por[f],nm=(window.CALC&&CALC.FAM[f]&&CALC.FAM[f].nome)||f;return '<div class="row"><div><b>'+esc(nm)+'</b><div class="muted" style="font-size:13px">'+p.n+(p.n===1?' resposta':' respostas')+'</div></div><span class="num">'+(p.n<3?'-':Math.round(p.ok/p.n*100)+'%')+'</span></div>'}).join('');
 return '<section class="card"><div class="card-h"><h2 class="h2">Questões de cálculo</h2><span class="chip">conferidas por código</span></div><div class="grid kpis" style="grid-template-columns:repeat(auto-fit,minmax(150px,1fr))"><div class="card kpi"><span class="kpi-n">'+(n<5?'-':Math.round(ac/n*100)+'%')+'</span><span class="kpi-l">Acerto em cálculo</span><span class="kpi-d">'+n+(n===1?' resposta':' respostas')+(n<5?', ainda poucos dados':'')+'</span></div></div><div class="list" style="margin-top:10px">'+linhas+'</div><p class="src">Por tipo de questão. Com menos de 3 respostas o painel mostra um traço.</p></section>'}
function rxRed(){
 var l=S.redacoes.filter(function(r){return r.modo!=='tecnica'&&r.avaliacao&&typeof r.avaliacao.nota_total==='number'&&r.avaliacao.nota_maxima===10}),n=l.length;
 var media=n?l.reduce(function(a,r){return a+r.avaliacao.nota_total},0)/n:null;
 var fraco='';
 if(n>=3){
  var soma={},cnt={},nomes={};
  l.forEach(function(r){(r.avaliacao.criterios||[]).forEach(function(c){soma[c.id]=(soma[c.id]||0)+c.nota;cnt[c.id]=(cnt[c.id]||0)+1;nomes[c.id]=c.nome})});
  var ids=Object.keys(soma).sort(function(a,b){return soma[a]/cnt[a]-soma[b]/cnt[b]});
  if(ids.length)fraco='<p class="src" style="margin-top:10px">Critério mais fraco na média: <b>'+esc(nomes[ids[0]])+'</b> ('+fmtNota(soma[ids[0]]/cnt[ids[0]])+' de 2).</p>';
 }
 var ult=n?l[0].avaliacao.nota_total:null;
 return '<section class="card"><div class="card-h"><h2 class="h2">Redação</h2><span class="chip warn">Modelo provisório</span></div><div class="grid kpis" style="grid-template-columns:repeat(auto-fit,minmax(150px,1fr))"><div class="card kpi"><span class="kpi-n">'+(n<3?'-':fmtNota(media))+'</span><span class="kpi-l">Média, de 0 a 10</span><span class="kpi-d">'+(n?n+(n===1?' correção':' correções')+(n<3?', ainda não sei a média':''):'sem correções ainda')+'</span></div><div class="card kpi"><span class="kpi-n">'+(ult===null?'-':fmtNota(ult))+'</span><span class="kpi-l">Última nota</span><span class="kpi-d">'+esc(redPlanoTxt())+'</span></div></div>'+fraco+'<div class="reg-a" style="margin-top:12px"><a class="btn" href="#redacao">Abrir a redação</a></div></section>'}
function barras(itens,total){return itens.map(function(x){return '<div class="phase"><span>'+esc(x[0])+'</span><div class="bar"><i style="width:'+(total?Math.round(x[1]/total*100):0)+'%;background:'+x[2]+'"></i></div><span class="num muted">'+x[1]+'</span></div>'}).join('')}
function rxGeral(){
 var ds=CONT.discs(),todos=[];ds.forEach(function(d){todos=todos.concat(d.t)});
 var rt=resumoDom(todos),nr=S.resp.length,na=S.resp.filter(function(x){return x.ok}).length;
 var cs=SRS.todos().length,cv=SRS.vencidos().length,mes=hoje().slice(0,7),nd=S.dias.filter(function(x){return x.slice(0,7)===mes}).length;
 var pouco=nr<5;
 var kp='<section class="grid kpis" style="grid-template-columns:repeat(auto-fit,minmax(150px,1fr))">'+
  '<div class="card kpi"><span class="kpi-n">'+(rt.visto?rt.dom+'<small style="font-size:.45em;color:var(--muted)">/'+rt.n+'</small>':'-')+'</span><span class="kpi-l">Tópicos dominados</span><span class="kpi-d">'+(rt.visto?rt.rev+' revisados, '+rt.est+' estudados':'sem registro ainda')+'</span></div>'+
  '<div class="card kpi"><span class="kpi-n">'+(pouco?'-':Math.round(na/nr*100)+'%')+'</span><span class="kpi-l">Acerto nas respostas</span><span class="kpi-d">'+(nr?nr+(nr===1?' resposta':' respostas')+(pouco?', ainda poucos dados':''):'sem respostas ainda')+'</span></div>'+
  '<div class="card kpi"><span class="kpi-n">'+(cs?(cs-cv)+'<small style="font-size:.45em;color:var(--muted)">/'+cs+'</small>':'-')+'</span><span class="kpi-l">Cartões em dia</span><span class="kpi-d">'+(cs?(cv?cv+' vencidos':'nenhum vencido'):'sem cartões ainda')+'</span></div>'+
  '<div class="card kpi"><span class="kpi-n">'+(nd||'-')+'</span><span class="kpi-l">Dias estudados no mês</span><span class="kpi-d">'+(S.descansos.filter(function(x){return x.slice(0,7)===mes}).length||'nenhum')+' de descanso</span></div></section>';
 var disc='<section class="card"><div class="card-h"><h2 class="h2">Domínio por disciplina</h2><span class="chip">estudado, revisado, dominado</span></div><div class="list">'+ds.map(function(d,i){var r=resumoDom(d.t);return '<div class="row d'+(i%6)+'"><div><b style="color:var(--dc)">'+esc(d.n)+'</b><div class="muted" style="font-size:13px">'+(r.visto?r.dom+' dominados, '+r.rev+' revisados, '+r.est+' estudados, '+r.sem+' sem registro':'Sem registro. Não sei dizer nada ainda.')+'</div></div><div class="stack" style="grid-column:1/-1" role="img" aria-label="'+esc(d.n)+': '+r.dom+' dominados de '+r.n+'"><i class="d" style="width:'+(r.n?r.dom/r.n*100:0)+'%"></i><i class="r" style="width:'+(r.n?r.rev/r.n*100:0)+'%"></i><i class="e" style="width:'+(r.n?r.est/r.n*100:0)+'%"></i></div></div>'}).join('')+'</div><p class="src">Verde: dominado. Violeta: revisado. Azul: estudado.</p></section>';
 var cl=S.erros.filter(function(e){return e.caixa}),pad;
 if(cl.length<3)pad='<p>Ainda não sei o seu padrão de erros. Classifique pelo menos 3 erros no Caderno de erros, e o painel mostra por que você erra.</p>';
 else{
  var porCx=CAIXAS.map(function(c,i){return [c[1],cl.filter(function(e){return e.caixa===c[0]}).length,['var(--c-rose)','var(--warn)','var(--c-violet)'][i]]});
  var tq=cl.filter(function(e){return e.truque});
  pad='<div style="display:flex;flex-direction:column;gap:12px">'+barras(porCx,cl.length)+'</div>'+(tq.length?'<p class="src" style="margin-top:14px">Truques da banca que pegaram você</p><div style="display:flex;flex-direction:column;gap:12px;margin-top:6px">'+barras(TRUQUES.map(function(t){return [t[1],tq.filter(function(e){return e.truque===t[0]}).length,'var(--c-teal)']}),tq.length)+'</div>':'')}
 return kp+disc+rxQuestoes()+'<section class="card"><div class="card-h"><h2 class="h2">Padrão dos erros</h2><span class="chip rose">'+cl.length+' classificados</span></div>'+pad+'</section>'+rxCalc()+rxRed()}
/* Questões do banco: acerto por tópico e por pegadinha. Com menos de 3 respostas o painel mostra um traço. */
function rxQuestoes(){
 var l=S.resp.filter(function(x){return x.tipo==='q'}),n=l.length,tot=window.QB?QB.total():0;
 var vis=window.QB?QB.todas().filter(function(q){return q.vista>0}).length:0,venc=window.QB?QB.sync.vencidas({n:100000}).length:0;
 if(!n)return '<section class="card" id="rx-q"><div class="card-h"><h2 class="h2">Questões</h2><span class="chip">'+tot+(tot===1?' no banco':' no banco')+'</span></div><p class="muted">Ainda sem respostas em questões. O acerto por tópico e por pegadinha da banca aparece aqui depois das primeiras missões.</p></section>';
 var pt={},pq={};
 l.forEach(function(x){var a=pt[x.topico]||(pt[x.topico]={n:0,ok:0});a.n++;if(x.ok)a.ok++;if(x.tq){var b=pq[x.tq]||(pq[x.tq]={n:0,ok:0});b.n++;if(x.ok)b.ok++}});
 var pct=function(p){return p.n<3?'-':Math.round(p.ok/p.n*100)+'%'};
 var tops=Object.keys(pt).sort(function(a,b){return pt[b].n-pt[a].n}).slice(0,8).map(function(tid){var t=CONT.topico(tid);return '<div class="row"><div><b>'+esc(t?t.nome:'Tópico removido')+'</b><div class="muted" style="font-size:13px">'+pt[tid].n+(pt[tid].n===1?' resposta':' respostas')+'</div></div><span class="num">'+pct(pt[tid])+'</span></div>'}).join('');
 var tqs=TRUQUES.filter(function(t){return pq[t[0]]}).map(function(t){var p=pq[t[0]];return '<div class="row" data-tq-rx="'+t[0]+'"><div><b>'+esc(t[1])+'</b><div class="muted" style="font-size:13px">'+p.n+(p.n===1?' resposta':' respostas')+'</div></div><span class="num">'+pct(p)+'</span></div>'}).join('');
 var ac=l.filter(function(x){return x.ok}).length;
 return '<section class="card" id="rx-q"><div class="card-h"><h2 class="h2">Questões</h2><span class="chip">'+tot+' no banco, '+vis+' já vistas</span></div><div class="grid kpis" style="grid-template-columns:repeat(auto-fit,minmax(150px,1fr))"><div class="card kpi"><span class="kpi-n">'+(n<5?'-':Math.round(ac/n*100)+'%')+'</span><span class="kpi-l">Acerto nas questões</span><span class="kpi-d">'+n+(n===1?' resposta':' respostas')+(n<5?', ainda poucos dados':'')+'</span></div><div class="card kpi"><span class="kpi-n">'+venc+'</span><span class="kpi-l">Questões para rever</span><span class="kpi-d">'+(venc?'vencidas pelo agendamento':'nenhuma vencida')+'</span></div></div>'+
  '<p class="src" style="margin-top:12px">Acerto por tópico</p><div class="list">'+tops+'</div>'+(tqs?'<p class="src" style="margin-top:12px">Acerto por pegadinha da banca</p><div class="list" id="rx-tq">'+tqs+'</div>':'')+'<p class="src">Com menos de 3 respostas o painel mostra um traço.</p></section>'}
function rxErros(){
 var f=S.fx||'abertos',FIL=[['abertos','Abertos'],['sem','Sem classificar']].concat(CAIXAS).concat([['resolvidos','Resolvidos']]);
 var lista=S.erros.slice().reverse().filter(function(e){
  if(f==='resolvidos')return e.resolvido;
  if(e.resolvido)return false;
  if(f==='abertos')return true;
  if(f==='sem')return !e.caixa;
  return e.caixa===f});
 var fb='<div class="tabs">'+FIL.map(function(x){return '<button type="button" class="sw sm" data-fx="'+x[0]+'" aria-pressed="'+(f===x[0])+'">'+x[1]+'</button>'}).join('')+'</div>';
 var it=lista.map(function(e){
  return '<article class="card erro"><div class="card-h"><p class="eyebrow">'+(e.tipo==='vf'?'V ou F':(e.tipo==='sim'?'Simulado':'Questão'))+' · '+dataBr(e.t)+'</p>'+(e.caixa?'<span class="chip rose">'+rotuloDe(CAIXAS,e.caixa)+(e.truque?' · '+rotuloDe(TRUQUES,e.truque):'')+'</span>':'<span class="chip mute">Sem classificar</span>')+'</div>'+
  '<div class="stmt">'+esc(e.enunciado)+'</div>'+
  '<div class="trio"><div><span class="lbl">O que eu pensei</span><p>'+esc(e.pensou)+'</p></div><div><span class="lbl">O certo</span><p>'+esc(e.certo)+'</p></div><div><span class="lbl">Fonte</span><p>'+esc(e.fonte)+'</p></div></div>'+
  classificador(e.id)+'<div class="reg-a" style="margin-top:12px"><button type="button" class="btn" data-res="'+e.id+'">'+(e.resolvido?'Reabrir':'Marcar como resolvido')+'</button></div></article>'}).join('');
 return fb+(it||'<section class="card"><p class="muted">'+(S.erros.length?'Nenhum erro neste filtro.':'Nenhum erro registrado ainda. Os erros das questões entram aqui, com o que você pensou, o certo e a fonte.')+'</p></section>')}
function raioX(){
 var tabs=[['geral','Visão geral'],['erros','Caderno de erros']],cur=S.rx||'geral',ab=S.erros.filter(function(e){return !e.resolvido}).length;
 return '<div class="page"><header class="page-head"><div><p class="eyebrow">Diagnóstico</p><h1 class="h1">Raio-X</h1></div><a class="btn" href="#redacao">Redação</a></header><p class="muted">Só aparece o que foi registrado. Onde faltam dados, o painel mostra um traço e diz que não sabe.</p><div class="tabs">'+tabs.map(function(t){return '<button type="button" class="sw" data-rx="'+t[0]+'" aria-pressed="'+(cur===t[0])+'">'+t[1]+(t[0]==='erros'&&ab?' ('+ab+')':'')+'</button>'}).join('')+'</div>'+(cur==='erros'?rxErros():rxGeral())+'</div>'}

function edital(){
 prioVinc();
 var regs=CONT.discs().map(function(x,ri){
  var rs=CONT.resumoDisc(x.id),nc=SRS.todos().filter(function(c){return c.disciplina===x.n}).length,ag=0;
  x.t.forEach(function(t){CONT.arquivosDe(t[3]).forEach(function(a){if(!a.lido&&!a.sem_texto&&a.status!=='extraindo')ag++})});
  var nodes=x.t.map(function(t){var ds_=domTop(t[3]),st=['off','est','rev','on'][ds_],fl=CONT.arquivosDe(t[3]),nf=fl.length,na=fl.filter(function(a){return !a.lido&&!a.sem_texto&&a.status!=='extraindo'}).length,nl=fl.filter(function(a){return a.lido}).length,sel=S.topSel===t[3];
   return '<button type="button" class="node '+st+(sel?' sel':'')+'" data-top="'+t[3]+'" aria-pressed="'+sel+'"><i></i><div><b>'+esc(t[0])+'</b><span>'+rotuloTop(t[3],ds_)+(nf?' · '+nf+(nf===1?' arquivo':' arquivos')+(na?', '+na+' aguardando leitura':(nl?', lido':'')):'')+'</span>'+seloPrio(t[3])+'</div></button>'}).join('');
  return '<section class="card region d'+(ri%6)+'"><div class="reg-h">'+ring(pctDisc(x),68,7,x.n)+'<div class="grow"><h2 class="h2">'+esc(x.n)+'</h2><span class="muted" style="font-size:13px">'+(x.q>0?x.q+' na prova · ':'')+x.t.length+(x.t.length===1?' tópico':' tópicos')+(ag?' · '+ag+(ag===1?' arquivo aguardando leitura':' arquivos aguardando leitura'):'')+'</span></div></div><div class="nodes">'+nodes+(x.t.length?'':'<p class="muted" style="grid-column:1/-1">Nenhum tópico ainda.</p>')+'</div><div class="reg-a"><button class="btn" type="button" data-novo-top="'+x.id+'">'+ic('plus')+'Novo tópico</button><button class="btn ghost" type="button" data-ren-disc="'+x.id+'">Renomear</button><button class="btn ghost" type="button" data-rem-disc="'+x.id+'">Remover disciplina</button></div><p class="src">Conteúdo enviado: '+rs.arquivos+(rs.arquivos===1?' arquivo':' arquivos')+', '+rs.trechos+(rs.trechos===1?' trecho de texto':' trechos de texto')+', '+nc+(nc===1?' cartão':' cartões')+'. Nenhuma pergunta aparece em dois modos.</p></section>'}).join('');
 return '<div class="page"><header class="page-head"><div><p class="eyebrow">Território</p><h1 class="h1">Mapa do edital</h1></div><button class="btn primary" type="button" id="add">'+ic('plus')+'Nova disciplina</button></header><p class="muted">Cada ponto acende pelo que você registra. Azul: estudado, com todas as partes do tópico lidas nas missões. Violeta: revisado, com um cartão lembrado depois de aprendido. Verde: dominado, com questão acertada depois de revisar. Apagado: sem registro. Para trazer material, use Importar zip ou pasta: as pastas viram disciplinas e tópicos. Toque em um tópico para ver o que há nele.</p>'+
 importCard()+leituraCard()+prioResumo()+(regs||'<section class="card"><p class="muted">Nenhuma disciplina ainda. Importe um zip ou uma pasta acima, ou toque em Nova disciplina.</p></section>')+painelTopico()+mapaCard()+aulaCard()+'</div>'}

var UI={importando:false,impRes:null,mbusy:false,mprom:null,entrar:false,mmsg:'',mst:null,modal:null,erro:'',msg:{},msgG:'',envio:[],edCard:null,clfAberto:{},optAberto:{}};
function importCard(){
 var oc=UI.importando,r=UI.impRes,det='';
 if(r&&(r.ignorados.length||r.falhas.length)){
  det='<details class="opc" style="margin-top:8px"><summary>Ver ignorados e falhas ('+(r.ignorados.length+r.falhas.length)+')</summary><ul class="clean" style="margin-top:6px">'+r.ignorados.map(function(x){return '<li>'+esc(x.caminho)+': '+esc(x.motivo)+'</li>'}).join('')+r.falhas.map(function(x){return '<li>'+esc(x.caminho)+': falhou, '+esc(x.motivo)+'</li>'}).join('')+'</ul></details>';
 }
 return '<section class="card" id="envio"><div class="card-h"><div><p class="eyebrow">Material de estudo</p><h2 class="h2">Importar zip ou pasta</h2></div></div>'+
  '<p>Monte uma pasta por disciplina e, dentro dela, uma pasta por tópico, com os arquivos dentro. Compacte tudo em um zip e importe aqui. O sistema cria as disciplinas e os tópicos e extrai o texto neste aparelho. A IA só lê quando você tocar em Ler com a IA.</p>'+
  '<label class="drop" data-imp-drop style="display:block;cursor:pointer;margin-top:10px">'+ic('upload')+'<p style="margin-top:6px"><b>Importar zip ou arquivos</b></p><p style="font-size:13px">Zip, PDF, TXT ou MD, até 50 MB por arquivo. Arquivo solto na raiz fica em Sem tópico. No computador, também dá para arrastar uma pasta para cá.</p><input type="file" id="imp-arquivos" multiple accept=".zip,.pdf,.txt,.md,application/zip,application/x-zip-compressed,application/pdf,text/plain,text/markdown" class="sr"'+(oc?' disabled':'')+'></label>'+
  '<div class="reg-a" style="margin-top:8px"><label class="btn ghost" style="cursor:pointer">'+ic('plus')+'Escolher uma pasta<input type="file" id="imp-pasta" webkitdirectory multiple class="sr"'+(oc?' disabled':'')+'></label></div>'+
  '<p class="src" id="imp-msg-g" role="status" style="margin-top:8px">'+esc(UI.msgG||'')+'</p>'+det+
  '<p class="src" id="auto-st" role="status">'+esc(AUTO.texto())+'</p></section>'}
function leituraCard(){return window.LEIT?(LEIT.tocar(),LEIT.cardHtml(ic)):''}
function msgImp(t){UI.msgG=t;var e=$('#imp-msg-g');if(e)e.textContent=t}
/* Importação por zip, pasta ou arquivos soltos (importar.js). Nada de IA aqui: os arquivos ficam aguardando leitura. */
function importarOrigem(origem){
 if(UI.importando||!origem||!origem.length)return Promise.resolve();
 UI.importando=true;UI.impRes=null;msgImp('Preparando a importação...');render(true);
 return IMP.importar(origem,function(p){msgImp('Arquivo '+p.n+' de '+(p.total||'?')+(p.disciplina?' · '+p.disciplina:'')+': '+p.arquivo+(p.msg?' ('+p.msg+')':''))}).then(function(r){UI.impRes=r;UI.msgG=r.texto},function(e){UI.msgG='Não foi possível importar: '+((e&&e.message)||'falha')}).then(function(){
  UI.importando=false;render(true);if(window.LEIT)LEIT.atualizar();AUTO.tick(800);
 });
}
function seletorMover(a){
 var ops=CONT.discs().map(function(d){return '<optgroup label="'+esc(d.n)+'">'+d.t.map(function(t){return '<option value="'+t[3]+'"'+(t[3]===a.topico_id?' selected':'')+'>'+esc(t[0])+'</option>'}).join('')+'</optgroup>'}).join('');
 return '<select class="input mover" data-mover="'+a.id+'" aria-label="Mudar '+esc(a.nome)+' de tópico"><option value="">Mudar de tópico</option>'+ops+'</select>'}
function painelTopico(){
 var t=S.topSel&&CONT.topico(S.topSel);
 if(!t)return '<section class="card" id="painel"><h2 class="h2" style="margin-bottom:6px">Arquivos do tópico</h2><p class="muted">Escolha um tópico acima para enviar PDF, TXT ou MD e ver o que já foi enviado.</p></section>';
 var d=CONT.disciplina(t.disciplina_id),fs=CONT.arquivosDe(t.id);
 var rows=fs.map(function(a){
  var st=a.status==='extraindo'?[a.baixando?'Trazendo do outro aparelho':'Extraindo o texto','']:(a.sem_texto?['Sem texto','warn']:(a.lido?['Lido pela IA','ok']:['Aguardando leitura','warn']));
  var det=(a.tipo.toUpperCase())+' · '+tamanho(a.tamanho)+(a.paginas?' · '+a.paginas+(a.paginas===1?' página':' páginas'):'')+' · '+a.total_trechos+(a.total_trechos===1?' trecho':' trechos')+' · '+(a.enviado?'guardado no servidor':'envio pendente');
  return '<div class="row arq"><div class="grow"><b>'+esc(a.nome)+'</b><div class="muted" style="font-size:13px">'+det+'</div>'+(a.sem_texto?'<div class="muted" style="font-size:13px">Nenhum texto foi encontrado. Provavelmente é um PDF escaneado, e ainda não há leitura de imagem.</div>':'')+'</div><span class="chip '+st[1]+'">'+st[0]+'</span><button class="btn ghost" type="button" data-ver-arq="'+a.id+'">Ver texto</button>'+seletorMover(a)+'<button class="btn ghost" type="button" data-rem-arq="'+a.id+'" aria-label="Remover '+esc(a.nome)+'">Remover</button></div>'}).join('');
 return '<section class="card" id="painel"><div class="card-h"><div><p class="eyebrow">'+esc(d?d.nome:'')+'</p><h2 class="h2">'+esc(t.nome)+'</h2></div><div class="reg-a" style="margin:0"><button class="btn ghost" type="button" data-ren-top="'+t.id+'">Renomear</button><button class="btn ghost" type="button" data-rem-top="'+t.id+'">Remover tópico</button></div></div>'+
 '<label class="drop" style="display:block;cursor:pointer">'+ic('upload')+'<p style="margin-top:6px"><b>PDF, TXT ou MD</b>, vários de uma vez</p><p style="font-size:13px">O texto é extraído neste aparelho, guardado e enviado quando houver rede. Até 50 MB por arquivo. Aqui o arquivo fica neste tópico.</p><input type="file" id="files" data-topico="'+t.id+'" multiple accept=".pdf,.txt,.md,application/pdf,text/plain,text/markdown" class="sr"></label>'+
 '<p class="src" id="imp-msg" role="status" style="margin-top:8px">'+esc(UI.msg[t.id]||'')+'</p>'+
 (rows?'<div class="list" style="margin-top:8px">'+rows+'</div>':'<p class="muted" style="margin-top:8px">Nenhum arquivo enviado neste tópico.</p>')+
 (UI.ver&&UI.ver.topico===t.id?'<div class="texto-ver" id="texto-ver"><div class="card-h"><h3 class="h2">'+esc(UI.ver.nome)+'</h3><button class="btn ghost" type="button" id="fechar-ver">Fechar</button></div>'+UI.ver.html+'</div>':'')+'<p class="src">Cartões deste tópico: '+SRS.todos().filter(function(c){return c.topico_id===t.id}).length+', gerados e incluídos no estudo sozinhos a partir dos seus arquivos. Para tirar ou editar um cartão, use as opções no verso dele durante a revisão.</p></section>'}
function tamanho(b){return b>=1048576?(b/1048576).toFixed(1).replace('.',',')+' MB':Math.max(1,Math.round(b/1024))+' KB'}
function dialogo(){
 var m=UI.modal;if(!m)return '';
 var err=UI.erro?'<p class="err" role="alert">'+esc(UI.erro)+'</p>':'';
 var corpo='',tit='',ok='Salvar';
 if(m.t==='disc'){tit='Nova disciplina';corpo='<div class="field"><label for="d-nome">Nome</label><input id="d-nome" name="nome" class="input" maxlength="200" required autocomplete="off"></div><div class="field"><label for="d-q">Questões na prova (opcional)</label><input id="d-q" name="q" class="input" type="number" min="1" max="1000" inputmode="numeric"></div>'}
 else if(m.t==='top'){var d=CONT.disciplina(m.id);tit='Novo tópico em '+(d?d.nome:'');corpo='<div class="field"><label for="t-nome">Nome do tópico</label><input id="t-nome" name="nome" class="input" maxlength="200" required autocomplete="off"></div>'}
 else if(m.t==='ren-disc'||m.t==='ren-top'){tit=m.t==='ren-disc'?'Renomear a disciplina':'Renomear o tópico';corpo='<div class="field"><label for="r-nome">Nome</label><input id="r-nome" name="nome" class="input" maxlength="200" required autocomplete="off" value="'+esc(m.nome).replace(/"/g,'&quot;')+'"></div>'}
 else{tit=m.titulo;corpo='<p>'+esc(m.texto)+'</p>';ok=m.ok||'Remover'}
 return '<dialog id="dlg" class="dlg" aria-labelledby="dlg-t"><form method="dialog" id="dlg-f"><h2 class="h2" id="dlg-t">'+esc(tit)+'</h2>'+corpo+err+'<div class="dlg-a"><button class="btn" type="button" id="dlg-c">Cancelar</button><button class="btn primary" type="submit">'+ok+'</button></div></form></dialog>'}

function fimOps(){
 var r=(S.dia&&S.dia.res)||{q:0,qok:0,cards:0,rel:0};
 var d=new Date(),sel=d.getDate()+' '+['JAN','FEV','MAR','ABR','MAI','JUN','JUL','AGO','SET','OUT','NOV','DEZ'][d.getMonth()]+' '+d.getFullYear();
 var kp=[];
 if(temPasso('q'))kp.push([r.qok+'/'+r.q,'Questões certas']);
 if(temPasso('cards'))kp.push([r.cards,'Cartões revistos']);
 if(r.rel)kp.push([r.rel,r.rel===1?'Releitura':'Releituras']);
 kp.push([S.erros.filter(function(e){return e.t.slice(0,10)===hoje()}).length,'Erros para o caderno']);
 return '<div style="display:flex;flex-direction:column;align-items:center;gap:16px;padding-top:12px;text-align:center"><div class="stamp"><span>Missão cumprida</span><small>'+sel+'</small></div><p class="muted">Os erros de hoje entram no Caderno de erros, dentro do Raio-X.</p></div><div class="summary">'+kp.map(function(x){return '<div class="card kpi"><span class="kpi-n">'+x[0]+'</span><span class="kpi-l">'+x[1]+'</span></div>'}).join('')+'</div><div style="text-align:center"><a class="btn" href="#raiox">Abrir o Raio-X</a></div>'}

/* ---------- Render e eventos ---------- */
var scrollKeep=false,avaliando=false;
function render(keep){
 var r=route(),app=$('#app'),y=window.scrollY;
 var views={inicio:briefing,disciplinas:edital,mapa:mapaTopico,plano:plano,raiox:raioX,redacao:redacao,historico:function(){return window.HIST?HIST.pagina():''},ajustes:ajustes,sessao:sessao,aula:aulaRever};
 if(r==='mapas')r='disciplinas';
 if(!views[r])r='inicio';
 if(r==='sessao'&&!passos().length)r='inicio';
 if(r==='sessao'){S.started=true}
 app.innerHTML=shell(views[r](),r==='sessao'||r==='aula')+dialogo();
 var dl=$('#dlg');if(dl&&!dl.open){try{dl.showModal();var f=$('input',dl);if(f)f.focus()}catch(e){}}
 window.scrollTo(0,keep?y:0);save();
 if(window.VIA&&VIA.ligar){try{VIA.ligar($('#app'))}catch(e){}}   // ponto de extensão (dúvida sobre a questão), tolerante à ausência
}
window.addEventListener('hashchange',function(){render(false)});
window.addEventListener('resize',function(){});

function recAtivo(){if(route()!=='sessao')return false;var p=stepAtual();return p?!!p.rec:!!S.recall}
function zerarMissao(manter){S.redDia=null;S.dia=null;if(S.done&&!manter&&(!S.miss||S.miss.concluida))S.miss=null;S.recall=!!(S.miss&&S.miss.rodada>0);S.step=0;S.au=null;S.q={i:0,fila:null,pick:[],err:{},rev:{}};S.cd={i:0,flip:false,rated:0,fila:null};S.done=false;S.started=false;S.why='';S.plan='';S.chk={};S.opened={};S.area=-1}
function nextStep(){
 var ps0=stepAtual();
 emit('etapa_concluida',{etapa:S.step,passo:passoK(),bloco:ps0?ps0.b:null});
 if(ps0){acumular(ps0);if(ps0.ref)registrarRelitura(ps0.ref)}
 S.step++;
 prepararPasso();   // cartões vazios são pulados; qualquer passo pode ser o último, então a conclusão vem depois
 if(S.step>=passos().length)concluirMissao();
 render(false)}
function concluirMissao(){
 S.done=true;
 var u=S.dia&&S.dia.dia===hoje()?S.dia:null,m=S.miss;
 if(u&&!u.blocos.some(function(b){return b.tipo==='novo'}))m=null;   // dia só de revisão (ou parte nova adiada): a parte preparada continua esperando
 if(m&&!m.concluida){
  m.concluida=true;
  if(!m.local){   // missão só de cálculo (sem IA): a parte do texto continua pendente para o próximo dia
   var c=S.cob[m.tid]||(S.cob[m.tid]={j:0,fim:false,rodada:m.rodada||0});
   c.j=m.j+1;c.ult=new Date().toISOString();c.rodada=m.rodada||0;
   if(c.j>=m.n){c.fim=true;domReg(m.tid,'e')}
   var mpAnt=(S.mapas[m.tid]||{})[m.j];
   (S.mapas[m.tid]=S.mapas[m.tid]||{})[m.j]={mapa:m.mapa,em:c.ult,dn:m.dn,tn:m.tn,j:m.j,n:m.n,rodada:m.rodada||0,aula:(m.aula&&!(m.rodada>0)&&S.au)?m.aula:((mpAnt&&mpAnt.aula)||null)};
   var tr=S.rel[m.tid]=S.rel[m.tid]||{},pv=tr[m.j];tr[m.j]={ult:hoje(),n:pv?pv.n+1:0};   // a parte estudada volta em releitura nas datas fixas (agenda.js)
  }
  // as questões já usadas ficam no banco (QB), com o estado de cada uma: não há mais lista de perguntas vistas na missão
 }
 if(S.dias.indexOf(hoje())<0)S.dias.push(hoje());
 S.agenda.semNovo=(u&&u.novoAdiado)?(S.agenda.semNovo||0)+1:0;
 emit('missao_concluida',{xp:S.xp,topico_id:m?m.tid:null,parte:m?m.j+1:null,de:m?m.n:null});
 emit('dia_concluido',{dia:hoje(),minutos:u?u.minutos:0,blocos:u?u.blocos.map(function(b){return {tipo:b.tipo,n:b.n,min:b.min,topico_id:b.tid||null,parte:b.j===undefined?null:b.j+1}}):[],resumo:(u&&u.res)||null});
 if(window.AUTO)AUTO.tick(1500)}
document.addEventListener('click',function(ev){
 var sm=ev.target.closest('summary[data-opc]');
 if(sm){var det=sm.parentNode,ch=sm.dataset.opc;setTimeout(function(){if(ch.indexOf('clf:')===0)UI.clfAberto[ch.slice(4)]=det.open;else UI.optAberto[ch]=det.open},0);return}
 var t=ev.target.closest('button,[data-rv]');if(!t)return;
 if(t.id==='start'){
  if(S.done){S.started=true;S.step=passos().length;go('sessao');return}
  // Há parte nova a preparar (a missão ainda não está pronta e há como prepará-la agora)? Então prepara e entra sozinho; senão começa já pelo que o dia tem.
  var u0=diaHoje();
  var al0=(!S.started&&!missPronta()&&S.descansos.indexOf(hoje())<0)?alvo():null;
  var prep=!!al0&&(!preMissao()||!!(window.CALC&&CALC.temFamilia(al0.tid,al0.nome)))&&!(UI.mfalha&&Date.now()<UI.mfalha.ate);   // sem IA, tópico de cálculo ainda monta a missão local (semIA)
  var efet=u0.blocos.filter(function(b){return b.tipo!=='novo'||missPronta()}).length;   // a parte nova só conta depois de preparada
  if(efet&&!prep){iniciarDia();go('sessao');return}
  prepararMissao();return}
 if(t.id==='disc-hoje'){var Rd=redUI(),fh=redFeitaHoje();Rd.tela='';Rd.msg='';Rd.erro=false;Rd.ver=(!S.red&&fh)?fh.id:'';go('redacao');if(!S.red&&!fh&&navigator.onLine&&iaPronta())redGerar();return}
 if(t.dataset.auO!==undefined){aulaResponder(+t.dataset.auO);return}
 if(t.dataset.au==='voltar'){aulaVoltar();return}
 if(t.dataset.auRever!==undefined){if(S.topSel)aulaAbrirRevisao(S.topSel,+t.dataset.auRever);return}
 if(t.id==='au-next'){aulaAvancar();return}
 if(t.id==='au-sair'){UI.aulaVer=null;go('disciplinas');return}
 if(t.dataset.mapa!==undefined){S.mapaVer=t.dataset.mapa;go('mapa');return}
 if(t.id==='net'||t.id==='sync-now'){SYNC.enviar();if(window.SINC)SINC.sincronizar({forcar:true});toast(navigator.onLine?'Sincronizando':'Sem rede, fica na fila');return}
 if(t.id==='reauth'){try{localStorage.removeItem('aprovacao-sefaz-acesso');localStorage.removeItem('aprovacao-sefaz-token')}catch(e){}location.reload();return}
 if(t.id==='col'){var cur=S.collapsed===null?(window.innerWidth<1100):S.collapsed;S.collapsed=!cur;render(true);return}
 if(t.id==='exit'){go('inicio');return}
 if(t.dataset.ck!==undefined){S.chk=S.chk||{};S.chk[t.dataset.ck]=!S.chk[t.dataset.ck];render(true);return}
 if(t.dataset.rv){if(recAtivo()){S.opened[t.dataset.rv]=true;render(true)}return}
 if(t.dataset.ar!==undefined){S.area=+t.dataset.ar;if(recAtivo()){S.opened.d=true}render(true);return}
 if(t.dataset.d){S.openD=S.openD===t.dataset.d?'':t.dataset.d;render(true);return}
 if(t.dataset.o!==undefined){
  var qi=S.q.i,Q=qAtual();if(!Q||S.q.pick[qi]!==undefined)return;
  var qk=+t.dataset.o,qok=qk===Q.correta,porque=S.why.trim();
  S.q.pick[qi]=qk;S.why='';VOZ.limpar('why');
  registrarResp('q',qi,qok,Q);
  if(!qok){S.q.err=S.q.err||{};S.q.err[qi]=registrarErro('q',qi,'Marquei '+'ABCDE'[qk]+') '+Q.alternativas[qk]+'.'+(porque?' Meu motivo: '+porque:''),'Alternativa '+'ABCDE'[Q.correta]+') '+Q.alternativas[Q.correta]+'. '+((Q.porques&&Q.porques[Q.correta])||''),fonteCurta(Q.fonte),Q.enunciado,Q.topico_id)}
  if(qok)addXp(15);
  QB.responder(Q.id,qk,{posicao:qi,revisao_missao:!!(S.q.rev&&S.q.rev[Q.id])}).catch(function(){toast('Não foi possível guardar a resposta')});
  render(true);return}
 if(t.id==='flip'){S.cd.flip=!S.cd.flip;render(true);return}
 if(t.dataset.r){var cc=cardAtual();if(!cc||avaliando)return;avaliando=true;if(window.VIA)VIA.aoAvaliar(cc.id,+t.dataset.r);
  SRS.avaliar(cc,+t.dataset.r).then(function(r){avaliando=false;emit('cartao_avaliado',r.evento);if(r.evento.revisao&&r.evento.revisao.estado_antes===2&&r.evento.nota>=3){if(cc.topico_id)domReg(cc.topico_id,'r')};S.cd.rated++;S.cd.flip=false;addXp(5);if(S.cd.i<filaCartoes().length-1){S.cd.i++;render(false)}else{nextStep()}}).catch(function(){avaliando=false;toast('Não foi possível salvar o cartão')});return}
 if(t.dataset.cx){var a=t.dataset.cx.split(':'),er=erroPorId(a[0]);if(er){er.caixa=er.caixa===a[1]?null:a[1];if(er.caixa!=='banca')er.truque=null;emit('erro_classificado',{id:er.id,caixa:er.caixa,truque:er.truque});render(true)}return}
 if(t.dataset.tq){var b=t.dataset.tq.split(':'),e2=erroPorId(b[0]);if(e2){e2.truque=e2.truque===b[1]?null:b[1];emit('erro_classificado',{id:e2.id,caixa:e2.caixa,truque:e2.truque});render(true)}return}
 if(t.dataset.res){var e3=erroPorId(t.dataset.res);if(e3){e3.resolvido=!e3.resolvido;emit('erro_classificado',{id:e3.id,caixa:e3.caixa,truque:e3.truque,resolvido:e3.resolvido});render(true)}return}
 if(t.id==='red-melhorar'){var Im=redUI().ver&&S.redacoes.filter(function(x){return x.id===redUI().ver})[0];if(Im)redMelhorar(Im);return}
 if(t.id==='red-refazer'){var Ir=S.redacoes.filter(function(x){return x.id===redUI().ver})[0];if(Ir)redMelhorar(Ir,true);return}
 if(t.id==='red-voltar-corr'){var Rv=redUI();Rv.tela='';Rv.msg='';Rv.erro=false;render(false);return}
 if(t.dataset.redVv){redUI().vv=t.dataset.redVv;render(true);return}
 if(t.id==='red-gerar'){redGerar();return}
 if(t.id==='red-enviar'){redEnviar();return}
 if(t.id==='red-desc'){UI.modal={t:'conf',titulo:'Descartar rascunho',texto:'Descartar a proposta e o texto escrito? Isso não pode ser desfeito.',ok:'Descartar',toast:'Rascunho descartado',fn:function(){S.red=null;redUI().msg=''}};UI.erro='';render(true);return}
 if(t.dataset.redAp){var Ra=redUI();Ra.ap[t.dataset.redAp]=t.getAttribute('aria-expanded')!=='true';render(true);return}
 if(t.id==='red-cron'){var cr=redUI().cron;if(cr.ini){cr.acum+=Date.now()-cr.ini;cr.ini=0}else{cr.ini=Date.now()}render(true);return}
 if(t.id==='red-cron0'){redUI().cron={acum:0,ini:0};render(true);return}
 if(t.dataset.redHist!==undefined){var Rh=redUI();Rh.tela='hist';Rh.ver='';render(false);return}
 if(t.dataset.redAbrir){var Rb=redUI();Rb.ver=t.dataset.redAbrir;Rb.tela='';render(false);return}
 if(t.id==='red-nova'){var Rn=redUI();Rn.ver='';Rn.tela='';Rn.msg='';Rn.erro=false;render(false);return}
 if(t.id==='leit-ligar'){LEIT.ligar();return}
 if(t.id==='leit-pausar'){LEIT.pausar();return}
 if(t.dataset.renDisc){var dr=CONT.disciplina(t.dataset.renDisc);UI.modal={t:'ren-disc',id:t.dataset.renDisc,nome:dr?dr.nome:''};UI.erro='';render(true);return}
 if(t.dataset.renTop){var tr=CONT.topico(t.dataset.renTop);UI.modal={t:'ren-top',id:t.dataset.renTop,nome:tr?tr.nome:''};UI.erro='';render(true);return}
 if(t.id==='ced-editar'){var ce=cardAtual();if(ce){UI.edCard={id:ce.id,frente:ce.frente,verso:ce.verso};render(true)}return}
 if(t.id==='ced-cancelar'){UI.edCard=null;render(true);return}
 if(t.id==='ced-salvar'){var ed=UI.edCard;if(!ed)return;var fe=ed.frente.trim(),ve=ed.verso.trim();if(!fe||!ve){toast('Frente e verso não podem ficar vazios');return}
  SRS.editar(ed.id,fe,ve).then(function(){emit('cartao_editado',{id:ed.id});UI.edCard=null;toast('Cartão atualizado');render(true)});return}
 if(t.id==='ced-remover'){var cr=cardAtual();if(!cr)return;var rid=cr.id,rf=normT(cr.frente);
  SRS.remover([rid]).then(function(){S.cartRem.push(rf);if(S.cartRem.length>AUTO.CONFIG.REMOVIDOS_MAX)S.cartRem=S.cartRem.slice(-AUTO.CONFIG.REMOVIDOS_MAX);emit('cartao_removido',{id:rid});
   S.cd.fila=S.cd.fila.filter(function(x){return x!==rid});S.cd.flip=false;UI.edCard=null;toast('Cartão removido');
   if(S.cd.i<S.cd.fila.length)render(false);else nextStep()});return}
 if(t.dataset.rx){S.rx=t.dataset.rx;render(true);return}
 if(t.dataset.fx){S.fx=t.dataset.fx;render(true);return}
 if(t.id==='desfazer-descanso'){var di=S.descansos.indexOf(hoje());if(di>=0){S.descansos.splice(di,1);S.redDia=null;if(!S.started)S.dia=null;emit('dia_descanso',{dia:hoje(),desfeito:true})}toast('Descanso desfeito. O dia volta a ter a missão.');render(true);return}
 if(t.id==='descanso'){if(S.descansos.indexOf(hoje())<0){S.descansos.push(hoje());if(!S.started)S.redDia=null;emit('dia_descanso',{dia:hoje()})}toast('Descanso registrado. Nada foi zerado.');render(true);return}
 if(t.id==='next'){
  var s=S.step,k=passoK();
  if(s>=passos().length){S.done=true;go('inicio');return}
  if(k==='aula'){aulaAvancar();return}
  if(k==='q'){if(S.q.i<nQ()-1){S.q.i++;render(false)}else{nextStep()}return}
  nextStep();return
 }
 if(t.dataset.mic){VOZ.alternar(t.dataset.mic);return}
 if(t.id==='reset'){zerarMissao(true);toast('Missão de hoje reiniciada');render(true);return}
 if(t.id==='add'){UI.modal={t:'disc'};UI.erro='';render(true);return}
 if(t.dataset.novoTop){UI.modal={t:'top',id:t.dataset.novoTop};UI.erro='';render(true);return}
 if(t.dataset.top){S.topSel=S.topSel===t.dataset.top?null:t.dataset.top;UI.ver=null;render(true);var pn=$('#painel');if(S.topSel&&pn)pn.scrollIntoView({behavior:'smooth',block:'start'});return}
 if(t.dataset.remDisc){var dd=CONT.disciplina(t.dataset.remDisc);UI.modal={t:'conf',titulo:'Remover disciplina',texto:'Remover "'+(dd?dd.nome:'')+'" com todos os tópicos e arquivos? O texto guardado neste aparelho será apagado.',fn:function(){return CONT.removerDisciplina(dd.id)}};UI.erro='';render(true);return}
 if(t.dataset.remTop){var tt=CONT.topico(t.dataset.remTop);UI.modal={t:'conf',titulo:'Remover tópico',texto:'Remover "'+(tt?tt.nome:'')+'" com todos os arquivos? O texto guardado neste aparelho será apagado.',fn:function(){S.topSel=null;return CONT.removerTopico(tt.id)}};UI.erro='';render(true);return}
 if(t.dataset.remArq){var aa=A_(t.dataset.remArq);UI.modal={t:'conf',titulo:'Remover arquivo',texto:'Remover "'+(aa?aa.nome:'')+'"? O texto guardado neste aparelho será apagado.',fn:function(){UI.ver=null;return CONT.removerArquivo(aa.id)}};UI.erro='';render(true);return}
 if(t.dataset.verArq){verTexto(t.dataset.verArq);return}
 if(t.id==='fechar-ver'){UI.ver=null;render(true);return}
if(t.id==='ia-testar'){iaAgir('testar');return}
 if(t.id==='ia-salvar'){iaAgir('salvar');return}
 if(t.id==='ia-atualizar'){iaAgir('atualizar');return}
 if(t.id==='ia-remover'){UI.modal={t:'conf',titulo:'Remover token',texto:'Remover o token da OpenAI do servidor? As funções de IA param até você cadastrar outro.',fn:function(){UI.modal=null;iaAgir('remover')}};UI.erro='';render(true);return}
 if(t.id==='dlg-c'){UI.modal=null;UI.erro='';render(true);return}
});
document.addEventListener('dragover',function(ev){if(ev.target.closest&&ev.target.closest('[data-imp-drop]'))ev.preventDefault()});
document.addEventListener('drop',function(ev){
 var z=ev.target.closest&&ev.target.closest('[data-imp-drop]');if(!z)return;
 ev.preventDefault();
 var dt=ev.dataTransfer,zips=Array.prototype.filter.call(dt.files||[],function(f){return /\.zip$/i.test(f.name)});
 IMP.coletarDrop(dt).then(function(itens){importarOrigem(zips.concat(itens.filter(function(x){return !/^[^\/]+\.zip$/i.test(x.caminho)})))});
});
document.addEventListener('input',function(ev){
 var t=ev.target;
 if(t.id==='essay'){var w=t.value.trim()?t.value.trim().split(/\s+/).length:0;$('#wc').textContent=w+' palavras'}
 if(t.id==='red-texto'&&S.red){S.red.texto=t.value;save();var rc=$('#red-cont');if(rc)rc.innerHTML=redContHtml()}
 if(t.id==='tok')IA.tok=t.value;
 if(t.dataset.cef!==undefined&&UI.edCard)UI.edCard.frente=t.value;
 if(t.dataset.cev!==undefined&&UI.edCard)UI.edCard.verso=t.value;
 if(t.id==='why')S.why=t.value;if(t.id==='plan')S.plan=t.value;
});
document.addEventListener('change',function(ev){
 var t=ev.target;
if(t.id==='mod-p')IA.p=t.value;
 if(t.id==='mod-f')IA.f=t.value;
 if(t.id==='hrs'){S.hrs=Math.max(10,+t.value||120);render(true)}
 if(t.id==='day'){S.day=Math.max(.5,+t.value||1.5);render(true)}
 if(t.id==='imp-arquivos'||t.id==='imp-pasta'){var fg=Array.prototype.slice.call(t.files);t.value='';if(fg.length)importarOrigem(fg);return}
 if(t.dataset.mover!==undefined){if(t.value)CONT.moverArquivo(t.dataset.mover,t.value,'manual').then(function(){toast('Arquivo movido');render(true);AUTO.tick(500)});return}
 if(t.id==='files'){var fl=Array.prototype.slice.call(t.files),tid=t.dataset.topico;t.value='';if(fl.length)importarVarios(tid,fl)}
});
document.addEventListener('submit',function(ev){
 if(ev.target.id!=='dlg-f')return;
 ev.preventDefault();
 var m=UI.modal,f=ev.target,pe=$('.err',f);
 function erro(msg){UI.erro=msg;if(pe){pe.textContent=msg}else{var p=document.createElement('p');p.className='err';p.setAttribute('role','alert');p.textContent=msg;f.insertBefore(p,$('.dlg-a',f))}}
 function pronto(t){UI.modal=null;UI.erro='';render(true);if(t)toast(t)}
 if(!m)return;
 var ac=m.t==='disc'?CONT.addDisciplina(f.elements.nome.value,f.elements.q.value).then(function(){return 'Disciplina criada'})
  :m.t==='top'?CONT.addTopico(m.id,f.elements.nome.value).then(function(t){S.topSel=t.id;return 'Tópico criado'})
  :m.t==='ren-disc'?CONT.renomearDisciplina(m.id,f.elements.nome.value).then(function(){return 'Disciplina renomeada'})
  :m.t==='ren-top'?CONT.renomearTopico(m.id,f.elements.nome.value).then(function(){return 'Tópico renomeado'})
  :Promise.resolve(m.fn()).then(function(){return m.toast||'Removido'});
 ac.then(pronto,function(e){erro(e.message||'Não foi possível salvar.')});
});
document.addEventListener('close',function(ev){if(ev.target.id==='dlg'&&UI.modal){UI.modal=null;UI.erro=''}},true);
function preencherArmazenamento(){
 var el=function(i){return document.getElementById(i)};
 if(!el('st-pers'))return;
 var o=SYNC.estado,i=redeInfo();
 el('st-rede').textContent=i.t;
 el('st-fila').textContent=(o.fila?o.fila+' evento(s) aguardando envio.':'Nada pendente.')+(CONT.pendentesEnvio()?' '+CONT.pendentesEnvio()+' arquivo(s) para enviar.':'')+(o.ultimo?' Último envio às '+o.ultimo.toLocaleTimeString('pt-BR',{hour:'2-digit',minute:'2-digit'})+'.':'');
 var p=DB.estado.persistente;
 el('st-pers').textContent=p===true?'Garantido. O navegador não apaga seus dados sozinho.':(p===false?'Não concedido pelo navegador. Instalar o app na tela inicial aumenta a chance de ser concedido.':'Este navegador não informa.');
 DB.uso().then(function(u){var e=el('st-uso');if(e)e.textContent=u?(u.usado/1048576).toFixed(1).replace('.',',')+' MB de '+(u.cota/1048576/1024).toFixed(1).replace('.',',')+' GB disponíveis':'Este navegador não informa.'});
 if(el('st-sinc')&&window.SINC)el('st-sinc').textContent=SINC.resumoTexto();
 DB.dispositivo().then(function(d){var e=el('st-disp');if(e)e.textContent='Identificador '+d.slice(0,8)+', usado para evitar envios duplicados.'});
}
SYNC.onMudou(atualizarRede);
window.addEventListener('hashchange',function(){if(route()==='ajustes')preencherArmazenamento();if(route()==='ajustes'||route()==='disciplinas'||route()==='redacao'||route()==='inicio')iaCarregar()});
var antigo=null;try{antigo=JSON.parse(localStorage.getItem(KEY)||'null')}catch(e){}
DB.pronto.then(function(){return window.LIMP?LIMP.barreira():null}).then(function(){return DB.get('estado')}).then(function(sv){
 var migrado=false;
 if(!sv&&antigo){sv=antigo;migrado=true}
 if(sv)for(var k in sv)S[k]=sv[k];
 delete S.off;
 var mudou=false;
 if(sv&&sv.xpv!==2){S.xp=Math.max(0,(+sv.xp||0)-840);S.xpv=2;mudou=true}
 ['dom','resp','erros','dias','descansos','pend','ger','redacoes','gerD','cob','mapas','vistos','rel','agenda'].forEach(function(c){if(!S[c]||typeof S[c]!=='object'){S[c]=(c==='dom'||c==='ger'||c==='gerD'||c==='cob'||c==='mapas'||c==='vistos'||c==='rel'||c==='agenda')?{}:[];mudou=true}});
 if(S.dia===undefined)S.dia=null;if(S.agenda.semNovo===undefined)S.agenda.semNovo=0;
 if(S.miss===undefined)S.miss=null;
 if(!S.q||typeof S.q!=='object'||!Array.isArray(S.q.pick)){S.q={i:0,fila:null,pick:[],err:{},rev:{}};mudou=true}
 if(!S.q.err)S.q.err={};if(!S.q.rev)S.q.rev={};
 if(S.ler===undefined)S.ler=null;
 if(sv&&sv.limpo!==1){S.limpo=1;S.dom={};S.resp=[];S.erros=[];S.xp=0;S.xpv=2;S.dias=[];S.miss=null;mudou=true}
 if(S.red===undefined)S.red=null;
 if(S.diaMissao!==hoje()){zerarMissao();S.diaMissao=hoje();mudou=true}
 // Regra nova de partes e mapas (pontos.js): a missão preparada com a regra antiga e ainda não concluída é refeita do zero.
 if(S.pv!==PONTOS.CONFIG.VERSAO){
  var velha=function(m){return !!(m&&!m.concluida&&!m.local&&!(m.mapa&&m.mapa.v===PONTOS.CONFIG.VERSAO))};
  if(velha(S.miss)){S.miss=null;zerarMissao()}
  if(velha(S.prox))S.prox=null;
  S.pv=PONTOS.CONFIG.VERSAO;mudou=true;
 }
 lastSaved=mudou?'':JSON.stringify(snapshot());
 if(migrado||mudou){lastSaved='';save();try{localStorage.removeItem(KEY)}catch(e){}}
 return SYNC.iniciar();
}).then(function(){return SRS.iniciar([])}).then(function(){if(window.QB){QB.ligar({emitir:emit});return QB.iniciar()}}).then(function(){return CONT.iniciar()}).catch(function(){}).then(function(){return window.PRIO?PRIO.carregar():null}).catch(function(){}).then(function(){render(false);if(route()==='ajustes')preencherArmazenamento();if(route()==='ajustes'||route()==='disciplinas'||route()==='redacao'||route()==='inicio')iaCarregar();
 AUTO.iniciar({S:S,IA:IA,UI:UI,iaChamar:iaChamar,iaPronta:iaPronta,tokenApp:tokenApp,garantirIA:garantirIA,janelasDe:janelasDe,topicosComTexto:topicosComTexto,uuid:uuid,emit:emit,render:render,rerender:rerenderSeguro,route:route,hoje:hoje,save:save,normT:normT,passoK:passoK,ordemPlano:ordemPlano,
  prepararMissao:prepararMissao,missPronta:missPronta,prontaDe:prontaDe,planejar:planejar,preencherMissao:preencherMissao,virarDia:virarDia});
 // Sincronização entre aparelhos (sincronia.js): traz do servidor o que este aparelho não tem. Automática, sem botão obrigatório.
 if(window.SINC){
  SINC.onMudou(function(){AUTO.avisar();preencherArmazenamento()});
  SINC.iniciar({S:S,save:save,rerender:rerenderSeguro,hoje:hoje,tick:AUTO.tick,normT:normT});
 }
});
})();
