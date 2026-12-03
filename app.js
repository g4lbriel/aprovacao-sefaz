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
 chart:'<path d="M5 20V11M12 20V4M19 20v-6"/>'
};
function ic(n){return '<svg class="ic" viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">'+IC[n]+'</svg>'}

/* ---------- Conteúdo de demonstração (tópico: Gestão de projetos, PMBOK 5ª edição) ---------- */
var VF=[
 {t:'O PMBOK 5ª edição organiza o gerenciamento em 5 grupos de processos e 10 áreas de conhecimento.',a:true,c:'A afirmação é verdadeira. Os 47 processos nascem do cruzamento entre os 5 grupos e as 10 áreas.'},
 {t:'O Termo de Abertura do Projeto é elaborado no grupo de processos de Planejamento.',a:false,c:'Verdadeira seria: o Termo de Abertura é elaborado no grupo de Iniciação (processo Desenvolver o termo de abertura, área de Integração).'},
 {t:'Gerenciamento das Partes Interessadas passou a ser uma área de conhecimento na 5ª edição.',a:true,c:'A afirmação é verdadeira. Ela foi a décima área, acrescentada na 5ª edição.'},
 {t:'O caminho crítico é a sequência de atividades de menor duração do cronograma.',a:false,c:'Verdadeira seria: o caminho crítico é a sequência de maior duração e define o menor prazo possível para o projeto. Em geral, suas atividades têm folga zero.'},
 {t:'O grupo Monitoramento e Controle só começa depois que a Execução termina.',a:false,c:'Verdadeira seria: Monitoramento e Controle acontece ao longo de todo o projeto, em paralelo com os outros grupos.'}
];
var TOP_DEMO='a6e6b33f-9439-4b5f-b49b-4635b2190919';
var CARDS=[
 {id:'7302c460-689e-45c9-8e8b-de4713c9c76f',frente:'O que diferencia um projeto de uma operação?',verso:'Projeto é temporário e entrega um resultado único. Operação é contínua e repetitiva.'},
 {id:'f61dafed-a1aa-4781-9424-2ba714a9597e',frente:'O que é uma linha de base (baseline)?',verso:'A versão aprovada de escopo, cronograma ou custo, usada como referência para medir o desempenho.'},
 {id:'c98530ec-69e3-4c60-9d6a-01a6249c68d5',frente:'O que é um marco (milestone) no cronograma?',verso:'Um ponto ou evento significativo do projeto, com duração zero.'},
 {id:'0e476da3-d0a0-4ef4-8703-65ebdb7506d1',frente:'Qual a diferença entre programa e portfólio?',verso:'Programa reúne projetos relacionados, gerenciados de forma coordenada. Portfólio reúne projetos e programas alinhados à estratégia da organização.'},
 {id:'5f008f75-dfb9-4233-bd8a-253721b4ed3b',frente:'Qual o papel do escritório de projetos (PMO)?',verso:'Padronizar processos e apoiar a governança dos projetos da organização.'}
].map(function(c){c.disciplina='Informática';c.topico='Gestão de projetos';c.topico_id=TOP_DEMO;return c});

var SIM=[
 {t:'Uma equipe de projeto tem 6 pessoas, contando o gerente. Quantos canais de comunicação possíveis existem entre elas?',o:['12','15','18','30','36'],r:1,calc:'Canais = n(n-1)/2. Com n = 6: 6 x 5 / 2 = 15.',why:['Não corresponde à fórmula.','Correto: 6 x 5 / 2 = 15.','Não corresponde à fórmula.','É 6 x 5 sem dividir por 2, o que conta cada canal duas vezes.','É 6 ao quadrado, que também conta canais repetidos e a pessoa consigo mesma.']},
 {t:'Ao contratar um seguro contra danos a um equipamento crítico do projeto, a equipe adotou, diante da ameaça, a estratégia de',o:['evitar.','transferir.','mitigar.','aceitar.','explorar.'],r:1,why:['Evitar eliminaria a causa da ameaça, por exemplo mudando o plano.','Correto: o seguro passa o impacto financeiro a um terceiro.','Mitigar reduz a probabilidade ou o impacto, mas o risco continua com o projeto.','Aceitar não age sobre a ameaça.','Explorar é resposta a oportunidades, não a ameaças.']},
 {t:'Na estrutura analítica do projeto (EAP), o nível mais baixo, que pode ser estimado, programado e controlado, é denominado',o:['fase.','pacote de trabalho.','marco.','entrega principal.','linha de base.'],r:1,why:['A fase fica em níveis mais altos da decomposição.','Correto: o pacote de trabalho é o nível mais baixo da EAP.','Marco é um evento do cronograma, não um nível da EAP.','A entrega principal está acima, e é decomposta até os pacotes.','Linha de base é a versão aprovada de um plano, não um nível.']}
];
var TEMA='Explique a relação entre os grupos de processos e as áreas de conhecimento do PMBOK e cite dois documentos produzidos no planejamento.';
var AREAS=[['Integração','Coordena todas as demais. Inclui o termo de abertura e o plano de gerenciamento.'],['Escopo','Define e controla o que está no projeto. Inclui a EAP.'],['Tempo','Cronograma: atividades, durações e caminho crítico.'],['Custos','Estimativas, orçamento e controle de custos.'],['Qualidade','Planejar, garantir e controlar a qualidade.'],['Recursos Humanos','Montar e desenvolver a equipe.'],['Comunicações','Quem recebe qual informação, quando e como.'],['Riscos','Identificar, analisar e responder a riscos.'],['Aquisições','Contratar bens e serviços externos.'],['Partes Interessadas','Identificar e engajar quem afeta ou é afetado. Nova na 5ª edição.']];

var STEPS_ALL={mapa:{k:'mapa',t:'Mapa do assunto',m:6},vf:{k:'vf',t:'Pré-teste V ou F',m:5},cards:{k:'cards',t:'Cartões',m:5},sim:{k:'sim',t:'Simulado mini',m:6},disc:{k:'disc',t:'Discursiva',m:12}};
/* Os modos só encurtam a mesma sequência. Quem decide a ordem das etapas continua sendo o sistema. */
var MODOS={integral:{n:'Integral',d:'Sequência completa',k:['mapa','vf','cards','sim','disc']},reduzida:{n:'Reduzida',d:'Sem a discursiva',k:['mapa','vf','cards','sim']},manutencao:{n:'Manutenção',d:'Só revisão, sem conteúdo novo',k:['cards','sim']},descanso:{n:'Descanso',d:'Nada hoje, nada zera',k:[]}};
function modo(){return MODOS[S.modo]?S.modo:'integral'}
function passos(){return MODOS[modo()].k.map(function(k){return STEPS_ALL[k]})}
function passoK(){var p=passos()[S.step];return p?p.k:null}
function temPasso(k){return MODOS[modo()].k.indexOf(k)>=0}
function minutos(){return passos().reduce(function(a,x){return a+x.m},0)}
/* Truques usuais da banca. Servem para etiquetar os seus erros e, na geração por IA, para montar afirmações falsas realistas. */
var TRUQUES=[['quem','Trocou quem faz'],['numero','Trocou prazo ou número'],['absoluta','Palavra absoluta'],['inverteu','Inverteu requisito ou termo'],['norma','Contrariou a norma ou o padrão']];
var CAIXAS=[['nao_sabia','Não sabia'],['li_errado','Li errado'],['banca','A banca enganou']];
function rotuloDe(l,k){for(var i=0;i<l.length;i++){if(l[i][0]===k)return l[i][1]}return ''}

/* ---------- Estado ---------- */
var KEY='aprovacao-proto-'+(document.body.dataset.tema||'x');
var S={step:0,vf:{i:0,res:[]},cd:{i:0,flip:false,rated:0,fila:null},sim:{i:0,pick:[],calc:false},xp:0,xpv:2,done:false,collapsed:null,recall:false,opened:{},area:-1,hrs:120,day:1.5,openD:'inf',started:false,why:'',plan:'',modo:'integral',diaMissao:'',dom:{},resp:[],erros:[],dias:[],descansos:[],pend:[],ger:{},red:null,redacoes:[],gerD:{}};
var lastSaved='',saveT=null;
function snapshot(){return JSON.parse(JSON.stringify(S))}
function flushSave(){
 saveT=null;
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
  render(true);
 });
}
function emit(tipo,payload){SYNC.registrar(tipo,payload)}
function route(){return (location.hash||'#inicio').slice(1)||'inicio'}
function go(h){if(location.hash==='#'+h){render(true)}else{location.hash=h}}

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
function registrarResp(tipo,i,ok){S.resp.push({t:new Date().toISOString(),tipo:tipo,i:i,ok:!!ok,topico:TOP_DEMO});if(S.resp.length>2000)S.resp=S.resp.slice(-2000);if(ok)domReg(TOP_DEMO,'q')}
function registrarErro(tipo,i,pensou,certo,fonte,enunciado){var e={id:uuid(),t:new Date().toISOString(),tipo:tipo,topico:TOP_DEMO,enunciado:enunciado,pensou:pensou,certo:certo,fonte:fonte,caixa:null,truque:null,resolvido:false};S.erros.push(e);emit('erro_registrado',e);return e.id}
function erroPorId(id){for(var i=0;i<S.erros.length;i++){if(S.erros[i].id===id)return S.erros[i]}return null}
function addXp(n){S.xp+=n;toast('+'+n+' XP')}
function nivel(){return Math.floor(S.xp/250)+1}

var NAV=[['inicio','Missão','play'],['disciplinas','Edital','layers'],['mapas','Mapas','study'],['plano','Plano','cal'],['raiox','Raio-X','chart'],['ajustes','Ajustes','sliders']];
function shell(inner,focus){
 var r=route(),col=S.collapsed===null?(window.innerWidth<1100):S.collapsed;
 var cur=function(id){return (r===id||(id==='inicio'&&r==='sessao'))?' aria-current="page"':''};
 var nav=NAV.map(function(n){return '<a href="#'+n[0]+'"'+cur(n[0])+'>'+ic(n[2])+'<span class="lb">'+n[1]+'</span></a>'}).join('');
 var tab=NAV.map(function(n){return '<a href="#'+n[0]+'"'+cur(n[0])+'>'+ic(n[2])+'<span>'+n[1]+'</span></a>'}).join('');
 return '<div class="shell'+(col?' collapsed':'')+(focus?' focus':'')+'">'+
 '<aside class="side"><div class="brand"><span class="brand-mark">A</span><span class="brand-t">Aprovação Sefaz<small>Agente de Tributos, TI</small></span></div><nav class="nav" aria-label="Principal">'+nav+'</nav>'+
 '<div class="side-foot"><button class="net'+redeInfo().cl+'" id="net" type="button" title="'+esc(redeInfo().t)+'" aria-label="'+esc(redeInfo().t)+'"><i></i><span class="net-t">'+redeInfo().t+'</span></button><button class="collapse" id="col" type="button" aria-label="Recolher ou expandir o menu">'+ic(col?'right':'left')+'<span class="lb">Recolher menu</span></button></div></aside>'+
 '<main class="main" id="main"><div id="bn" data-h="'+esc(bannerRede())+'">'+bannerRede()+'</div>'+inner+'</main><nav class="tabbar" aria-label="Principal">'+tab+'</nav></div>'}

/* ---------- Páginas ---------- */
function estudo(){
 var items=passos().map(function(s,i){var st=S.done||i<S.step?'ok':(i===S.step&&S.started?'':'mute');return '<div class="row"><div><b>'+(i+1)+'. '+s.t+'</b><div class="muted" style="font-size:13px">'+s.m+' min</div></div><span class="chip '+(st==='ok'?'ok':(st===''?'':'mute'))+'">'+(st==='ok'?'Feito':(st===''?'Em andamento':'Pendente'))+'</span></div>'}).join('');
 return '<div class="page"><header class="page-head"><div><p class="eyebrow">Hoje</p><h1 class="h1">Estudo do dia</h1></div></header><section class="card"><h2 class="h2" style="margin-bottom:6px">Gestão de projetos, PMBOK 5ª edição</h2><p class="muted">Você não escolhe a próxima etapa. Ao começar, o sistema leva de um passo ao seguinte e registra cada um.</p><div class="list" style="margin-top:12px">'+items+'</div><div style="margin-top:16px"><button class="btn primary big" id="start" type="button">'+ic('play')+(S.started&&!S.done?'Continuar de onde parou':'Começar')+'</button></div></section></div>'}

function plano(){
 var dias=Math.ceil(S.hrs/S.day),fim=new Date(Date.now()+dias*864e5).toLocaleDateString('pt-BR',{day:'numeric',month:'long',year:'numeric'});
 var ph=[['Cobertura',.5],['Consolidação',.3],['Reta final',.2]].map(function(p){return '<div class="phase"><span>'+p[0]+'</span><div class="bar"><i style="width:'+p[1]*100+'%"></i></div><span class="num muted">'+Math.round(S.hrs*p[1])+' h</span></div>'}).join('');
 var hj=new Date(),dw=(hj.getDay()+6)%7;
 var wk=['S','T','Q','Q','S','S','D'].map(function(l,i){var d=new Date(hj.getFullYear(),hj.getMonth(),hj.getDate()-dw+i),iso=d.getFullYear()+'-'+p2(d.getMonth()+1)+'-'+p2(d.getDate());return '<div>'+l+'<b class="'+(S.dias.indexOf(iso)>=0?'d':(S.descansos.indexOf(iso)>=0?'r':''))+(iso===hoje()?' t':'')+'">'+d.getDate()+'</b></div>'}).join('');
 return '<div class="page"><header class="page-head"><div><p class="eyebrow">Projeto</p><h1 class="h1">Plano de estudo</h1></div><span class="chip warn">Simulação</span></header>'+
 '<section class="card"><div class="card-h"><h2 class="h2">Sefaz-BA, Agente de Tributos, Tecnologia</h2><span class="chip">Banca: Cesgranrio</span></div><div class="form"><div class="field"><label for="hrs">Tempo total, em horas</label><input id="hrs" class="input" type="number" min="10" max="1000" value="'+S.hrs+'"></div><div class="field"><label for="day">Tempo por dia, em horas</label><input id="day" class="input" type="number" min="0.5" max="10" step="0.5" value="'+S.day+'"></div></div>'+
 '<p style="margin-top:14px"><b>'+dias+' dias</b> de estudo. Se começar hoje, termina em <b>'+fim+'</b>.</p><p class="src" style="margin-top:4px">Valores definitivos de prazo e tempo diário ficam para depois do edital.</p></section>'+
 '<section class="grid cols-2"><div class="card"><h2 class="h2" style="margin-bottom:12px">Fases</h2><div style="display:flex;flex-direction:column;gap:12px">'+ph+'</div></div><div class="card"><h2 class="h2" style="margin-bottom:12px">Esta semana</h2><div class="days">'+wk+'</div><p class="src" style="margin-top:12px">Laranja: dia estudado. Azul: descanso registrado. Dia sem estudo não zera nada.</p></div></section></div>'}

function ajustes(){
 return '<div class="page"><header class="page-head"><div><p class="eyebrow">Conta</p><h1 class="h1">Ajustes</h1></div></header>'+
 iaCard()+
 '<section class="card"><div class="card-h"><h2 class="h2">Armazenamento e sincronização</h2><span class="chip" id="st-rede">...</span></div><div class="list"><div class="row"><div><b>Armazenamento persistente</b><div class="muted" style="font-size:13px" id="st-pers">Verificando...</div></div></div><div class="row"><div><b>Espaço usado neste aparelho</b><div class="muted" style="font-size:13px" id="st-uso">Verificando...</div></div></div><div class="row"><div><b>Fila de envio</b><div class="muted" style="font-size:13px" id="st-fila">...</div></div><button class="btn" type="button" id="sync-now">Sincronizar agora</button></div><div class="row"><div><b>Aparelho</b><div class="muted" style="font-size:13px" id="st-disp">...</div></div></div></div></section>'+
 '<section class="card"><div class="card-h"><h2 class="h2">Voz e offline</h2></div><div class="list"><div class="row"><div><b>Microfone nos campos de texto</b><div class="muted" style="font-size:13px">Exceto na redação. O áudio é transcrito e você corrige antes de enviar.</div></div><span class="chip ok">Ligado</span></div><div class="row"><div><b>Refazer a missão de hoje</b><div class="muted" style="font-size:13px">Volta a missão de hoje ao começo. Domínio, erros e cartões não mudam.</div></div><button class="btn" type="button" id="reset">Refazer</button></div></div></section></div>'}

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
 iaChamar({acao:'estado'}).then(function(j){
  if(!j.ok){IA.carregou=false;return}
  iaAplicar(j);
  if(IA.est.configurado)return iaChamar({acao:'modelos'}).then(function(m){if(m.ok)iaAplicar(m);else{IA.msg=m.mensagem||'';IA.erro=true}});
 }).then(function(){if(route()==='ajustes'||route()==='disciplinas'||route()==='redacao')render(true)});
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
  else if(acao==='salvar')IA.msg='Modelos salvos.';
  else if(acao==='atualizar')IA.msg='Lista atualizada.';
  else if(acao==='remover'){IA.est={configurado:false};IA.modelos=null;IA.p='';IA.f='';IA.msg='Token removido do servidor.'}
  render(true);
 });
}

/* ---------- Sessão de estudo em passos ---------- */
function mapa(){
 var rc=S.recall?' recall':'';
 function rv(id,html){return '<div class="rv'+(S.opened[id]?' open':'')+'" data-rv="'+id+'">'+html+'</div>'}
 function P(span,kind,label,body,id){return PN(span,kind,label,body,id)}
 var gb=[['Iniciação',1,5],['Planejamento',3,8],['Execução',5,11],['Monitoramento e Controle',2,11],['Encerramento',7,11]];
 var g='<div class="gantt">'+gb.map(function(x){return '<div class="gb'+(x[0].indexOf('Monit')===0?' mc':'')+'" style="grid-column:'+x[1]+'/'+x[2]+'">'+x[0]+'</div>'}).join('')+'</div><p class="pn-n">Monitoramento e Controle corre ao longo de quase todo o projeto, em paralelo aos outros grupos.</p>';
 var tri='<svg class="tri" viewBox="0 0 340 250" role="img" aria-label="Triângulo das restrições: escopo, prazo e custo, com qualidade no centro"><polygon class="tf tl" points="170,22 40,222 300,222"/><circle class="td" cx="170" cy="22" r="6"/><circle class="td" cx="40" cy="222" r="6"/><circle class="td" cx="300" cy="222" r="6"/><text x="170" y="12" text-anchor="middle">Escopo</text><text x="40" y="242" text-anchor="middle">Prazo</text><text x="300" y="242" text-anchor="middle">Custo</text><text x="170" y="170" text-anchor="middle" style="font-weight:700">Qualidade</text></svg>';
 var ar=AREAS.map(function(x,i){return '<button type="button" class="area" data-ar="'+i+'" aria-pressed="'+(S.area===i)+'">'+(i+1)+'. '+x[0]+(i===9?'<small>Nova na 5ª edição</small>':'')+'</button>'}).join('');
 var ck=['Citei os 5 grupos de memória','Nomeei as 10 áreas','Expliquei o caminho crítico com minhas palavras','Resolvi um cálculo de canais'];
 var ckh=ck.map(function(c,i){return '<button type="button" class="ck'+(S.chk&&S.chk[i]?' on':'')+'" data-ck="'+i+'" aria-pressed="'+!!(S.chk&&S.chk[i])+'"><i>'+ic('check')+'</i><span>'+c+'</span></button>'}).join('');
 var cover='<div class="cover"><div><p class="eyebrow" style="color:var(--accent)">Mapa 013 · Informática</p><h2 class="h1" style="font-size:clamp(28px,4.4vw,40px)">Gestão de projetos</h2><p class="muted">PMBOK 5ª edição · folha de revisão visual</p></div><div class="cstats"><div><b>5</b>grupos</div><div><b>10</b>áreas</div><div><b>47</b>processos</div></div></div>';
 return '<div class="mapbar"><span class="chip warn">Conteúdo de exemplo</span><button type="button" class="sw" id="rc" aria-pressed="'+S.recall+'">Modo recordação</button></div>'+cover+
 '<div class="sheet'+rc+'">'+
 P(4,'conceito','Conceito-chave','<p>Projeto é um esforço <mark class="hl">temporário</mark> para criar um produto, serviço ou resultado <mark class="hl">único</mark>. Gerenciar um projeto é aplicar <mark class="hl">5 grupos de processos</mark> sobre <mark class="hl">10 áreas de conhecimento</mark>.</p><svg class="tfig" viewBox="0 0 320 84" role="img" aria-label="Projeto tem começo e fim definidos. Operação é contínua."><text x="0" y="18">Projeto</text><circle class="td" cx="78" cy="14" r="4"/><path class="tl2" d="M78 14H200"/><path class="tl2" d="M200 6V22"/><text class="sm" x="78" y="38">começo e fim definidos</text><text x="0" y="62">Operação</text><circle class="td" cx="78" cy="58" r="4"/><path class="tl2" d="M78 58H300" stroke-dasharray="2 5"/><path class="tl2" d="M294 52l8 6-8 6"/><text class="sm" x="78" y="80">contínua, sem fim definido</text></svg>','a')+
 P(2,'ideia','Ideia central','<p class="big-i">Equilibrar escopo, prazo e custo sem perder a qualidade.</p>','b')+
 P(2,'pilar','1 · Restrições',tri+'<p class="pn-n">Mudar uma restrição pressiona as outras. Riscos e recursos também entram.</p>','c')+
 P(2,'pilar','2 · Grupos de processos',g,'d')+
 P(2,'pilar','3 · Áreas de conhecimento','<div class="areas">'+ar+'</div><div class="detail" style="margin-top:8px">'+(S.area<0?'Toque em uma área para ver o que ela gerencia.':esc(AREAS[S.area][1]))+'</div>','e')+
 P(3,'como','Como cai na questão','<ul class="clean"><li>A banca troca o grupo de processos de um documento.</li><li>Inverte termos opostos, como maior e menor, antes e depois.</li><li>Pergunta qual área trata de um assunto (riscos, custos, partes interessadas).</li></ul>','f')+
 P(3,'exemplo','Exemplo curto','<p>Uma equipe de <b>10 pessoas</b> tem quantos canais de comunicação?</p><p class="calc" style="margin-top:8px">n(n-1)/2 = 10 x 9 / 2 = <b>45</b></p>','g')+
 P(2,'cuidado','Cuidado comum','<p>Não confunda <b>risco</b> (evento incerto, futuro) com <b>problema</b> (já aconteceu). Também não confunda <b>marco</b> (duração zero) com atividade.</p>','h')+
 P(2,'passo','Passo mental','<ol class="clean"><li>Quando acontece? Descubra o grupo.</li><li>O que gerencia? Descubra a área.</li><li>Lembre o documento típico.</li><li>Procure a troca na frase.</li></ol>','i')+
 P(2,'lembre','Lembre rápido','<ul class="clean mono"><li>Canais = n(n-1)/2</li><li>Caminho crítico = maior duração</li><li>5 x 10 = 47 processos</li><li>Ameaça: evitar, transferir, mitigar, aceitar</li></ul>','j')+
 '<section class="pn k-fixar" style="--sp:6"><header class="pn-h"><i></i>Para fixar</header><div class="pn-b ckl">'+ckh+'</div></section>'+
 '</div><p class="src">Conteúdo de demonstração escrito para este protótipo e ainda não conferido com os seus arquivos. No site real, cada caixa aponta para o trecho do arquivo e as ilustrações são geradas para o assunto.</p>'}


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
function mapbar(){return '<div class="mapbar"><span class="chip warn">Conteúdo de exemplo</span><button type="button" class="sw" id="rc" aria-pressed="'+S.recall+'">Modo recordação</button></div>'}
function fixar(prefix,items){return '<section class="pn k-fixar" style="--sp:6"><header class="pn-h">'+pic('shield')+'Para fixar</header><div class="pn-b ckl">'+items.map(function(c,i){var k=prefix+i,on=S.chk&&S.chk[k];return '<button type="button" class="ck'+(on?' on':'')+'" data-ck="'+k+'" aria-pressed="'+!!on+'"><i>'+ic('check')+'</i><span>'+c+'</span></button>'}).join('')+'</div></section>'}
var SRC='<p class="src">Conteúdo de demonstração escrito para este protótipo e ainda não conferido com os seus arquivos. No site real, cada caixa aponta para o trecho do arquivo.</p>';

function bitsRow(lab,oct,bin){return '<div class="bit-row"><span class="bit-l">'+lab+'</span>'+oct.map(function(o){return '<span class="oct">'+o+'</span>'}).join('')+'<span class="bitcells">'+bin.split('').map(function(d,i){return '<i class="'+(i<2?'n':'h')+'">'+d+'</i>'}).join('')+'</span></div>'}
function mapSub(){
 var bits='<div class="figscroll"><div class="bits">'+bitsRow('Máscara',['255','255','255'],'11000000')+bitsRow('Endereço',['192','168','10'],'01001101')+bitsRow('Rede (AND)',['192','168','10'],'01000000')+'<div class="bit-leg"><span><i class="n"></i>bits de rede (26 ao todo)</span><span><i class="h"></i>6 bits de host</span></div></div></div><p class="pn-n">Onde a máscara tem 1, o resultado copia o endereço. Onde tem 0, o resultado zera.</p>';
 var range='<svg class="range" viewBox="0 0 340 100" role="img" aria-label="Faixa do último octeto de 0 a 255, com o bloco de 64 a 127 em destaque e o endereço 77 marcado"><rect class="rb" x="10" y="42" width="320" height="18" rx="3"/><rect class="rh" x="90" y="42" width="80" height="18"/><path class="rd" d="M10 38v26M90 38v26M170 38v26M250 38v26M330 38v26"/><line class="rm" x1="106" y1="30" x2="106" y2="68"/><text x="106" y="22" text-anchor="middle">.77 (o endereço)</text><text x="130" y="55" text-anchor="middle" class="in">62 hosts úteis</text><text x="86" y="84" text-anchor="end">rede .64</text><text x="174" y="84" text-anchor="start">broadcast .127</text><text x="10" y="96" class="sm">.0</text><text x="330" y="96" text-anchor="end" class="sm">.255</text></svg><p class="pn-n">Blocos de 64: 0 a 63, 64 a 127, 128 a 191 e 192 a 255. O .77 cai no segundo.</p>';
 return mapbar()+coverH('Mapa 031 · Informática · Redes','Endereçamento IP e sub-redes','Mapa de cálculo: números primeiro, texto depois',[['/26','prefixo'],['64','bloco'],['62','hosts úteis']])+
 '<div class="sheet'+(S.recall?' recall':'')+'">'+
 PN(4,'conceito','Conceito-chave','<p>Um endereço IPv4 tem <mark class="hl">32 bits</mark>. A <mark class="hl">máscara</mark> diz quantos bits identificam a <mark class="hl">rede</mark> e quantos identificam o <mark class="hl">host</mark>. No prefixo /26, são 26 bits de rede e 6 bits de host.</p>','s1')+
 PN(2,'ideia','Ideia central','<p class="big-i">Rede = endereço AND máscara.</p>','s2')+
 PN(6,'pilar','Os bits do exemplo 192.168.10.77/26',bits,'s3','calc')+
 PN(3,'pilar','Onde o endereço cai',range,'s4','target')+
 PN(3,'exemplo','Exemplo curto','<p>O endereço <b>192.168.10.77/26</b> tem máscara 255.255.255.192.</p><p class="calc" style="margin-top:8px">Bloco = 256 - 192 = <b>64</b><br>77 fica entre 64 e 127<br>Rede <b>.64</b> · broadcast <b>.127</b><br>Hosts de <b>.65</b> a <b>.126</b></p>','s5')+
 PN(2,'cuidado','Cuidado comum','<p>O endereço de rede e o de broadcast <b>não são usados por hosts</b>. Por isso, hosts úteis = 2<sup>h</sup> - 2, e não 2<sup>h</sup>.</p>','s6')+
 PN(2,'passo','Passo mental','<ol class="clean"><li>Ache o octeto em que a máscara muda.</li><li>Bloco = 256 menos o valor da máscara.</li><li>Rede = maior múltiplo do bloco que não passa do endereço.</li><li>Broadcast = próxima rede menos 1.</li></ol>','s7')+
 PN(2,'lembre','Lembre rápido','<table class="mt"><tr><th>Prefixo</th><th>Máscara</th><th>Hosts</th></tr><tr><td>/24</td><td>.0</td><td>254</td></tr><tr><td>/25</td><td>.128</td><td>126</td></tr><tr><td>/26</td><td>.192</td><td>62</td></tr><tr><td>/27</td><td>.224</td><td>30</td></tr></table>','s8')+
 fixar('sub',['Calculei a rede de um endereço sem consultar','Expliquei por que subtrair 2 dos hosts','Escrevi a máscara de /25, /26 e /27 de memória'])+
 '</div>'+SRC}

function bpmn(){
 return '<div class="figscroll"><svg class="bp" viewBox="0 0 640 280" role="img" aria-label="Processo de pedido com duas raias, Cliente e Atendimento, um gateway exclusivo e dois finais"><defs><marker id="ah" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0 0L10 5L0 10z" style="fill:var(--ink)"/></marker></defs>'+
 '<rect class="lane" x="10" y="20" width="620" height="90"/><rect class="lane" x="10" y="130" width="620" height="140"/><rect class="strip" x="10" y="20" width="26" height="90"/><rect class="strip" x="10" y="130" width="26" height="140"/>'+
 '<text transform="translate(28 65) rotate(-90)" text-anchor="middle">Cliente</text><text transform="translate(28 200) rotate(-90)" text-anchor="middle">Atendimento</text>'+
 '<circle class="ev" cx="80" cy="65" r="14"/><path class="ln" d="M94 65H110" marker-end="url(#ah)"/><rect class="tk" x="110" y="41" width="110" height="48" rx="8"/><text x="165" y="70" text-anchor="middle">Enviar pedido</text>'+
 '<circle class="msgc" cx="165" cy="89" r="4"/><path class="msg" d="M165 93V150" marker-end="url(#ah)"/><text class="sm" x="174" y="125">mensagem</text>'+
 '<rect class="tk" x="110" y="150" width="110" height="48" rx="8"/><text x="165" y="179" text-anchor="middle">Analisar pedido</text><path class="ln" d="M220 174H246" marker-end="url(#ah)"/>'+
 '<polygon class="gw" points="270,150 294,174 270,198 246,174"/><path class="ln" d="M262 166L278 182M278 166L262 182"/>'+
 '<path class="ln" d="M294 174H340" marker-end="url(#ah)"/><text class="sm" x="317" y="166" text-anchor="middle">sim</text><rect class="tk" x="340" y="150" width="110" height="48" rx="8"/><text x="395" y="179" text-anchor="middle">Emitir nota</text><path class="ln" d="M450 174H506" marker-end="url(#ah)"/><circle class="evend" cx="520" cy="174" r="14"/>'+
 '<path class="ln" d="M270 198V236H340" marker-end="url(#ah)"/><text class="sm" x="278" y="222">não</text><rect class="tk" x="340" y="212" width="110" height="48" rx="8"/><text x="395" y="241" text-anchor="middle">Notificar cliente</text><path class="ln" d="M450 236H506" marker-end="url(#ah)"/><circle class="evend" cx="520" cy="236" r="14"/>'+
 '</svg></div><p class="pn-n">Role para o lado no celular. Leia da esquerda para a direita, seguindo as setas.</p>'}
function sym(svg,t,d){return '<div class="sym"><svg viewBox="0 0 44 32" aria-hidden="true">'+svg+'</svg><span><b>'+t+'</b>'+d+'</span></div>'}
function mapBpmn(){
 var legend='<div class="syms">'+
 sym('<circle class="ev" cx="22" cy="16" r="10"/>','Evento de início','Círculo de linha fina. Começa o processo.')+
 sym('<circle class="evend" cx="22" cy="16" r="10"/>','Evento de fim','Círculo de linha grossa. Encerra um caminho.')+
 sym('<rect class="tk" x="6" y="5" width="32" height="22" rx="5"/>','Tarefa','Retângulo arredondado. Trabalho a executar.')+
 sym('<polygon class="gw" points="22,3 38,16 22,29 6,16"/><path class="ln" d="M17 11L27 21M27 11L17 21"/>','Gateway exclusivo (X)','Losango. Segue um único caminho.')+
 sym('<polygon class="gw" points="22,3 38,16 22,29 6,16"/><path class="ln" d="M22 9V23M15 16H29"/>','Gateway paralelo (+)','Losango. Segue todos os caminhos ao mesmo tempo.')+'</div>';
 var flows='<div class="syms">'+
 sym('<path class="ln" d="M4 16H36" marker-end="url(#ah)"/>','Fluxo de sequência','Linha contínua com seta. Ordem das atividades.')+
 sym('<circle class="msgc" cx="6" cy="16" r="3"/><path class="msg" d="M9 16H38"/>','Fluxo de mensagem','Linha tracejada. Comunicação entre participantes diferentes.')+'</div>';
 return mapbar()+coverH('Mapa 044 · Informática · Processos','Processos de negócio e BPMN','Mapa de fluxo: o desenho vem antes do texto',[['3','tipos de evento'],['3','gateways comuns'],['2','tipos de fluxo']])+
 '<div class="sheet'+(S.recall?' recall':'')+'">'+
 PN(4,'conceito','Conceito-chave','<p>BPMN é uma <mark class="hl">notação gráfica padrão</mark> para desenhar processos de negócio. O desenho mostra <mark class="hl">quem faz</mark>, <mark class="hl">o que faz</mark> e <mark class="hl">em que ordem</mark>, para que áreas técnicas e de negócio leiam o mesmo diagrama.</p>','b1')+
 PN(2,'ideia','Ideia central','<p class="big-i">Cada símbolo tem forma própria. Leia pela forma.</p>','b2')+
 PN(6,'pilar','Exemplo: processo de pedido',bpmn(),'b3','flow')+
 PN(3,'pilar','Símbolos principais',legend,'b4','layers')+
 PN(3,'pilar','Os dois tipos de fluxo',flows+'<p class="pn-n">Se a linha atravessa de uma raia para outra, e é tracejada, é mensagem.</p>','b5','flow')+
 PN(2,'cuidado','Cuidado comum','<p>Gateway <b>não é atividade</b>. Ele decide ou sincroniza o caminho, mas não executa trabalho.</p>','b6')+
 PN(2,'como','Como cai na questão','<ul class="clean"><li>Mostra um símbolo e pergunta o que representa.</li><li>Troca gateway exclusivo por paralelo.</li><li>Confunde fluxo de sequência com fluxo de mensagem.</li></ul>','b7')+
 PN(2,'passo','Passo mental','<ol class="clean"><li>Ache o evento de início.</li><li>Siga as setas contínuas.</li><li>Em cada losango, veja se é X ou +.</li><li>Termine no evento de fim.</li></ol>','b8')+
 fixar('bp',['Desenhei de memória um processo com um gateway X','Diferenciei fluxo de sequência e de mensagem','Nomeei os três tipos de evento'])+
 '</div>'+SRC}

function mapasPage(){
 var tabs=[['gp','Conceito'],['sub','Cálculo'],['bp','Fluxo']],cur=S.mv||'gp';
 var body={gp:mapa,sub:mapSub,bp:mapBpmn}[cur]();
 return '<div class="page"><header class="page-head"><div><p class="eyebrow">Biblioteca</p><h1 class="h1">Mapas por tipo de conteúdo</h1></div></header><p class="muted">Cada tipo de conteúdo ganha uma composição própria. Conceito pede definições e comparações. Cálculo pede o passo a passo com números. Fluxo pede o desenho do processo.</p><div class="tabs">'+tabs.map(function(t){return '<button type="button" class="sw" data-mv="'+t[0]+'" aria-pressed="'+(cur===t[0])+'">'+t[1]+'</button>'}).join('')+'</div>'+body+'</div>'}

function micBox(id,ph,val){return '<div class="mic-row"><textarea id="'+id+'" class="input" aria-label="'+esc(ph)+'" placeholder="'+esc(ph)+'">'+esc(val||'')+'</textarea><div><button type="button" class="mic" data-mic="'+id+'" aria-label="Gravar áudio">'+ic('mic')+'</button><div class="mst" id="mst-'+id+'">Voz</div></div></div>'}
function classificador(id){
 var e=id&&erroPorId(id);if(!e)return '';
 var cx=CAIXAS.map(function(c){return '<button type="button" class="sw sm" data-cx="'+id+':'+c[0]+'" aria-pressed="'+(e.caixa===c[0])+'">'+c[1]+'</button>'}).join('');
 var tr=e.caixa==='banca'?'<p class="src" style="margin-top:10px">Qual foi o truque?</p><div class="tabs">'+TRUQUES.map(function(t){return '<button type="button" class="sw sm" data-tq="'+id+':'+t[0]+'" aria-pressed="'+(e.truque===t[0])+'">'+t[1]+'</button>'}).join('')+'</div>':'';
 return '<div class="clf"><p class="eyebrow">Por que errou? (opcional)</p><div class="tabs">'+cx+'</div>'+tr+'</div>'}
function vfStep(){
 var i=S.vf.i,q=VF[i],r=S.vf.res[i];
 var fb=r===undefined?'':'<div class="fb '+(r?'ok':'bad')+'"><b>'+(r?'Você acertou':'Você errou')+'</b><p>'+esc(q.c)+'</p></div>';
 return '<p class="eyebrow">Afirmação '+(i+1)+' de '+VF.length+'</p><div class="stmt">'+esc(q.t)+'</div>'+
 (r===undefined?'<div class="vf-row"><button class="btn" data-v="1" type="button">Verdadeiro</button><button class="btn" data-v="0" type="button">Falso</button></div>':fb+(r===false?classificador(S.vf.err&&S.vf.err[i]):''))+
 '<div class="field" style="margin-top:6px"><label>Explique por quê (opcional)</label>'+micBox('why','Fale ou escreva em uma frase',S.why)+'</div><p class="src">Simulação: no site real o áudio é transcrito e o texto aparece para você corrigir antes de enviar.</p>'}
function filaCartoes(){
 if(!S.cd.fila)S.cd.fila=SRS.vencidos().map(function(c){return c.id});
 return S.cd.fila;
}
function cardAtual(){var f=filaCartoes();return S.cd.i<f.length?SRS.get(f[S.cd.i]):null}
function cardStep(){
 var f=filaCartoes(),c=cardAtual();
 if(!c)return '<p class="eyebrow">Cartões</p><div class="stmt">Nenhum cartão vencido hoje.</div><p class="muted">Quando houver revisões marcadas para hoje, elas aparecem aqui.</p>';
 var i=S.cd.i,novo=c.fsrs.reps===0;
 var op=S.cd.flip?SRS.previa(c):[];
 var btns=op.map(function(o){return '<button class="btn'+(o.nota===3?' primary':'')+'" data-r="'+o.nota+'" type="button">'+o.rotulo+'<small>'+SRS.rotuloDias(o.dias)+'</small></button>'}).join('');
 return '<p class="eyebrow">Cartão '+(i+1)+' de '+f.length+' · '+(novo?'novo':'revisão')+'</p><button type="button" class="flip" id="flip" aria-label="Virar o cartão">'+(S.cd.flip?'<div><span class="lbl">Resposta</span><div class="a">'+esc(c.verso)+'</div></div>':'<div><span class="lbl">Pergunta</span><div class="q">'+esc(c.frente)+'</div><p class="muted" style="margin-top:14px;font-size:14px">Tente responder em voz alta e toque para conferir</p></div>')+'</button>'+
 (S.cd.flip?(c.fonte?'<p class="src">Fonte: '+esc(c.fonte.arquivo||'arquivo')+(c.fonte.pagina?', página '+c.fonte.pagina:'')+'. “'+esc(c.fonte.citacao||'')+'”</p>':'')+'<div class="rate rate4">'+btns+'</div><p class="src">O intervalo vem da repetição espaçada (FSRS): quanto mais fácil, mais tarde o cartão volta.</p>':'')}
function simStep(){
 var i=S.sim.i,q=SIM[i],p=S.sim.pick[i],d=p!==undefined;
 var opts=q.o.map(function(o,k){var cl=d?(k===q.r?' right':(k===p?' wrong':'')):'';return '<button type="button" class="opt'+cl+'" data-o="'+k+'"'+(d?' disabled':'')+'><b>'+'ABCDE'[k]+'</b><span>'+esc(o)+(d?'<small>'+esc(q.why[k])+'</small>':'')+'</span></button>'}).join('');
 return '<p class="eyebrow">Questão '+(i+1)+' de '+SIM.length+'</p><div class="stmt" style="font-size:clamp(18px,2.8vw,22px)">'+esc(q.t)+'</div><div style="display:flex;flex-direction:column;gap:8px">'+opts+'</div>'+
 (q.calc?'<button type="button" class="btn ghost" id="calc" style="align-self:flex-start">'+(S.sim.calc?'Ocultar o cálculo':'Ver o cálculo')+'</button>'+(S.sim.calc?'<div class="calc">'+esc(q.calc)+'</div>':''):'')+
 (d&&p!==q.r?classificador(S.sim.err&&S.sim.err[i]):'')+(d?'<p class="src">Nenhuma questão repete as perguntas dos passos anteriores. O erro vai para o Caderno de erros.</p>':'')}
function discStep(){
 return '<p class="eyebrow">Discursiva técnica, exemplo</p><div class="stmt" style="font-size:clamp(18px,2.8vw,22px)">'+esc(TEMA)+'</div><div class="field"><label>Plano de ideias, de memória</label>'+micBox('plan','3 a 5 tópicos que a resposta deve cobrir',S.plan)+'</div><div class="field"><label for="essay">Texto</label><textarea id="essay" class="input" style="min-height:220px" placeholder="Escreva aqui. Sem microfone nesta caixa, como na prova."></textarea><span class="mst" id="wc">0 palavras</span></div><p class="src">Você pode pular a escrita hoje. O plano de ideias já conta como treino de recuperação.</p><div class="reg-a"><a class="btn" href="#redacao">Praticar com proposta completa</a></div>'}
function fimStep(){
 var ok=S.vf.res.filter(Boolean).length,sk=SIM.filter(function(q,i){return S.sim.pick[i]===q.r}).length;
 return '<div style="text-align:center;display:flex;flex-direction:column;align-items:center;gap:14px;padding-top:10px"><div class="mnum" style="width:64px;height:64px">'+ic('check')+'</div><h2 class="h1">Estudo de hoje concluído</h2><p class="muted">As afirmações e questões erradas entram na fila de revisão.</p></div><div class="summary"><div class="card kpi"><span class="kpi-n">'+ok+'/'+VF.length+'</span><span class="kpi-l">V ou F certas</span></div><div class="card kpi"><span class="kpi-n">'+S.cd.rated+'</span><span class="kpi-l">Cartões revistos</span></div><div class="card kpi"><span class="kpi-n">'+sk+'/'+SIM.length+'</span><span class="kpi-l">Simulado</span></div><div class="card kpi"><span class="kpi-n">+'+Math.max(20,ok*10+sk*15+S.cd.rated*5)+'</span><span class="kpi-l">XP do dia</span></div></div><p class="muted">Próxima revisão deste assunto: amanhã.</p>'}

function sessao(){
 var s=S.step,fim=s>=passos().length;
 var seg='<div class="seg">'+passos().map(function(_,i){return '<i class="'+(i<s?'d':(i===s?'c':''))+'"></i>'}).join('')+'</div>';
 var body=fim?fimOps():({mapa:mapa,vf:vfStep,cards:cardStep,sim:simStep,disc:discStep})[passoK()]();
 var k=passoK(),ult=s===passos().length-1,lab='Continuar',dis=false,hint='';
 var pr=passos()[s+1],PARA={vf:'o pré-teste',cards:'os cartões',sim:'o simulado',disc:'a discursiva'};
 var fimLab=ult?'Concluir a missão':'Continuar para '+(pr?PARA[pr.k]:'');
 if(fim){lab='Voltar ao início'}
 else if(k==='mapa'){lab=fimLab}
 else if(k==='vf'){var r=S.vf.res[S.vf.i];dis=r===undefined;lab=dis?'Responda para continuar':(S.vf.i<VF.length-1?'Próxima afirmação':fimLab);hint='Afirmação '+(S.vf.i+1)+' de '+VF.length}
 else if(k==='cards'){var fl=filaCartoes();if(!fl.length){dis=false;lab=fimLab;hint='Sem cartões hoje'}else{dis=true;lab=S.cd.flip?'Avalie o cartão':'Toque no cartão';hint='Cartão '+(S.cd.i+1)+' de '+fl.length}}
 else if(k==='sim'){var p=S.sim.pick[S.sim.i];dis=p===undefined;lab=dis?'Escolha uma alternativa':(S.sim.i<SIM.length-1?'Próxima questão':fimLab);hint='Questão '+(S.sim.i+1)+' de '+SIM.length}
 else if(k==='disc'){lab='Concluir a missão';hint='Última fase'}
 var top='<header class="study-top"><div class="study-top-in"><div class="study-row"><button class="x" id="exit" type="button" aria-label="Sair, progresso salvo">'+ic('x')+'</button>'+seg+'</div><div class="study-t"><span>'+(fim?'Resumo':'Fase '+(s+1)+' de '+passos().length+': '+passos()[s].t)+'</span><span>Ponto de controle salvo</span></div></div></header>';
 var foot='<footer class="study-foot"><div class="study-foot-in"><span class="muted" style="font-size:13px">'+hint+'</span><button class="btn primary big" id="next" type="button"'+(dis?' disabled':'')+'>'+lab+'</button></div></footer>';
 return '<div class="study">'+top+'<div class="study-body"'+(s===0?' style="max-width:1120px"':'')+'>'+body+'</div>'+foot+'</div>'}


var RANKS=[['Aspirante',0],['Analista',500],['Agente',1500],['Agente pleno',3000]];
function patente(){var i=0;for(var k=0;k<RANKS.length;k++){if(S.xp>=RANKS[k][1])i=k}var nx=RANKS[i+1];return {n:RANKS[i][0],next:nx?nx[0]:null,pct:nx?Math.round((S.xp-RANKS[i][1])/(nx[1]-RANKS[i][1])*100):100,falta:nx?nx[1]-S.xp:0}}
function briefing(){
 var rv=SRS.revisoesVencidas(),dt=new Date().toLocaleDateString('pt-BR',{weekday:'long',day:'numeric',month:'long'}),pt=patente();
 var P=passos(),md=modo(),desc=md==='descanso',inprog=S.started&&!S.done,trava=S.started&&!S.done&&S.step>0||S.done;
 var modos='<div class="modos" role="group" aria-label="Modo do dia">'+Object.keys(MODOS).map(function(k){return '<button type="button" class="sw" data-modo="'+k+'" aria-pressed="'+(md===k)+'"'+(trava?' disabled':'')+'>'+MODOS[k].n+'</button>'}).join('')+'</div><p class="src modo-d">'+MODOS[md].d+'. O modo só encurta a sequência, a ordem das etapas continua a mesma.'+(trava?' O modo fica travado depois que a missão começa.':'')+'</p>';
 var fases=P.map(function(x,i){var st=(S.done||i<S.step)?'ok':((inprog&&i===S.step)||(!S.started&&i===0)?'now':'next');return '<li class="fase '+st+'"><i>'+(st==='ok'?ic('check'):(i+1))+'</i><span><b>'+x.t+'</b><small>'+x.m+' min</small></span><em>'+(st==='ok'?'Concluída':(st==='now'?(inprog?'Você parou aqui':'Primeira fase'):'Bloqueada'))+'</em></li>'}).join('');
 var btn=S.done?'Rever o resumo':(inprog&&S.step>0?'Continuar: fase '+(S.step+1)+' de '+P.length:'Iniciar missão');
 var ds=CONT.discs(),todos=[];ds.forEach(function(d){todos=todos.concat(d.t)});
 var rt=resumoDom(todos),conq=rt.visto?Math.round(rt.dom/rt.n*100):null;
 var rings=ds.map(function(x,i){var pc=pctDisc(x);return '<div class="rg d'+(i%6)+'">'+ring(pc,84,8,x.n)+'<span>'+esc(x.n)+'<small>'+x.q+'</small></span></div>'}).join('');
 var mes=hoje().slice(0,7),nd=S.dias.filter(function(x){return x.slice(0,7)===mes}).length;
 var lim=Date.now()-7*864e5,rw=S.resp.filter(function(x){return Date.parse(x.t)>=lim}),ac=rw.length?Math.round(rw.filter(function(x){return x.ok}).length/rw.length*100):null;
 var miolo=desc?'<div class="fases"><p>'+(S.descansos.indexOf(hoje())>=0?'Descanso registrado para hoje. Nada foi zerado e as revisões continuam esperando.':'Hoje fica sem missão. Registre o descanso para o dia constar como descansado, sem cobrança.')+'</p></div><button class="btn primary big brief-b" id="descanso" type="button"'+(S.descansos.indexOf(hoje())>=0?' disabled':'')+'>'+ic('check')+(S.descansos.indexOf(hoje())>=0?'Descanso registrado':'Registrar descanso de hoje')+'</button>':'<ol class="fases">'+fases+'</ol><button class="btn primary big brief-b" id="start" type="button">'+ic(S.done?'check':'play')+btn+'</button>';
 return '<div class="page">'+
 '<header class="page-head"><div><p class="eyebrow">'+dt+' · fase de cobertura</p><h1 class="h1">Missão de hoje</h1></div><span class="chip rank">'+pt.n+' · '+S.xp+' XP</span></header>'+
 '<section class="card brief"><div class="brief-l"><p class="eyebrow" style="color:var(--accent)">Informática</p><h2 class="brief-t">Gestão de projetos</h2><p class="brief-o"><b>Objetivo:</b> fixar os 5 grupos de processos, as 10 áreas e os documentos que mais caem no PMBOK.</p><div class="brief-m"><span>'+ic('hour')+(desc?'0 min':minutos()+' min')+'</span><span>'+P.length+(P.length===1?' fase':' fases')+'</span><span class="chip warn">Conteúdo de exemplo</span></div>'+modos+'</div>'+miolo+'</section>'+
 '<section class="grid cols-2"><div class="card"><div class="card-h"><h2 class="h2">Patente</h2></div><p><b>'+pt.n+'</b>'+(pt.next?' · faltam <b class="num">'+pt.falta+' XP</b> para '+pt.next:'')+'</p><div class="bar" style="margin-top:10px"><i style="width:'+pt.pct+'%"></i></div><p class="src" style="margin-top:10px">XP vem das suas respostas. A patente nunca desce.</p></div>'+
 '<div class="card"><div class="card-h"><h2 class="h2">Edital dominado</h2></div><div style="display:flex;gap:18px;align-items:center">'+ring(conq,112,11,'Edital dominado')+'<p style="font-size:14px">'+(rt.visto?'<b>'+rt.dom+'</b> de '+rt.n+' tópicos dominados. Revisados: <b>'+rt.rev+'</b>. Só estudados: <b>'+rt.est+'</b>.':'Nenhum tópico com registro ainda. O painel mostra um traço até você concluir uma missão.')+'</p></div></div></section>'+
 '<section class="grid kpis" style="grid-template-columns:repeat(auto-fit,minmax(150px,1fr))"><div class="card kpi"><span class="kpi-n">'+(nd||'-')+'</span><span class="kpi-l">Dias estudados no mês</span><span class="kpi-d">sem corrente que zera</span></div><div class="card kpi"><span class="kpi-n">'+(ac===null?'-':ac+'%')+'</span><span class="kpi-l">Acerto na semana</span><span class="kpi-d">'+(rw.length?rw.length+(rw.length===1?' resposta':' respostas'):'sem respostas ainda')+'</span></div><div class="card kpi"><span class="kpi-n">'+rv.length+'</span><span class="kpi-l">Revisões vencidas</span><span class="kpi-d"'+(rv.length?' style="color:var(--warn)"':'')+'>'+(rv.length?'cerca de '+Math.max(1,Math.round(rv.length*0.6))+' min':'nenhuma para hoje')+'</span></div></section>'+
 '<section class="card red-entrada"><div class="card-h"><div><p class="eyebrow">Prática</p><h2 class="h2">Redação e discursiva</h2></div>'+(S.red&&S.red.proposta?'<span class="chip warn">Rascunho em andamento</span>':'')+'</div><p>Proposta com textos de apoio, escrita sem microfone e correção com nota por critério, no formato da banca. Modelo provisório até chegarem os gabaritos.</p><div class="reg-a" style="margin-top:12px"><a class="btn primary" href="#redacao">'+(S.red&&S.red.proposta?'Continuar o rascunho':'Abrir a prática')+'</a></div></section>'+
 '<section class="card"><div class="card-h"><h2 class="h2">Por disciplina</h2><span class="chip">Anel: tópicos dominados</span></div><div class="rings">'+rings+'</div></section></div>'}

/* Conteúdo de estudo preparado (pasta conteudo/ do site): carrega os arquivos direto nos tópicos, sem baixar e enviar um a um. */
var PREP=null;
function prepCarregar(){
 if(PREP!==null||!navigator.onLine)return;
 PREP=[];
 fetch('/conteudo/manifest.json',{cache:'no-cache'}).then(function(r){if(!r.ok)throw new Error('sem manifesto');return r.json()}).then(function(j){PREP=Array.isArray(j.arquivos)?j.arquivos:[];if(route()==='disciplinas')render(true)}).catch(function(){PREP=null});
}
function pendentesPrep(tid){var fs=CONT.arquivosDe(tid);return (PREP||[]).filter(function(x){return x.topico_id===tid&&!fs.some(function(a){return a.nome===x.arquivo})})}
function todosPendentesPrep(){var l=[];CONT.discs().forEach(function(d){d.t.forEach(function(t){pendentesPrep(t[3]).forEach(function(x){l.push(x)})})});return l}
function prepMsgAtual(){var e=$('#prep-msg');if(e)e.textContent=UI.prepMsg||''}
function cargaPreparada(lista){
 if(UI.prepBusy||!lista.length)return;
 if(!navigator.onLine){UI.prepMsg='Sem rede. Carregar o conteúdo preparado precisa de internet.';render(true);return}
 UI.prepBusy=true;UI.prepMsg='Baixando e lendo o conteúdo...';render(true);
 var feitos=0,falhas=[];
 function um(i){
  if(i>=lista.length)return;
  var x=lista[i];UI.prepMsg='Arquivo '+(i+1)+' de '+lista.length+': '+x.arquivo;prepMsgAtual();
  return fetch('/conteudo/'+encodeURIComponent(x.arquivo)).then(function(r){if(!r.ok)throw new Error('arquivo não encontrado');return r.text()})
   .then(function(txt){return CONT.importar(new File([txt],x.arquivo,{type:'text/markdown'}),x.topico_id,function(){})})
   .then(function(){feitos++},function(e){falhas.push(x.arquivo+': '+(e&&e.message||'falhou'))})
   .then(function(){return um(i+1)});
 }
 Promise.resolve(um(0)).then(function(){UI.prepBusy=false;UI.prepMsg=feitos+(feitos===1?' arquivo carregado':' arquivos carregados')+(falhas.length?'. Falhas: '+falhas.join('; '):'.');render(true)});
}
function prepGlobal(){
 var l=todosPendentesPrep();
 if(!l.length&&!UI.prepMsg)return '';
 var car=l.reduce(function(a,x){return a+(x.caracteres||0)},0);
 return '<section class="card" id="prep"><div class="card-h"><div><p class="eyebrow">Conteúdo preparado</p><h2 class="h2">Textos de estudo prontos</h2></div>'+(l.length?'<button class="btn primary" type="button" id="prep-todos"'+(UI.prepBusy?' disabled':'')+'>'+(UI.prepBusy?'Carregando...':'Carregar tudo ('+l.length+')')+'</button>':'<span class="chip ok">Tudo carregado</span>')+'</div>'+
  (l.length?'<p>Há <b>'+l.length+'</b> arquivos prontos, de cerca de '+Math.round(car/1000)+' mil caracteres, cobrindo os tópicos do edital provisório. Cada tópico recebe os seus.</p>':'')+
  '<p class="src" id="prep-msg" role="status">'+esc(UI.prepMsg||'')+'</p><p class="src">Texto de estudo elaborado para preparação, a conferir com a bibliografia. Não é o edital, e trechos marcados com [conferir na fonte] precisam de verificação antes de virar gabarito.</p></section>';
}
function prepCard(t){
 var l=pendentesPrep(t.id);if(!l.length)return '';
 return '<section class="card" id="prep-top"><div class="card-h"><div><p class="eyebrow">Conteúdo preparado</p><h2 class="h2">'+l.length+(l.length===1?' arquivo pronto':' arquivos prontos')+' para este tópico</h2></div><button class="btn primary" type="button" id="prep-topico" data-topico="'+t.id+'"'+(UI.prepBusy?' disabled':'')+'>'+(UI.prepBusy?'Carregando...':'Carregar')+'</button></div><p class="src">'+l.map(function(x){return esc(x.arquivo)}).join(', ')+'</p></section>';
}
function normT(x){return String(x||'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().replace(/[^a-z0-9]+/g,' ').trim()}
function pendPorId(id){for(var i=0;i<S.pend.length;i++){if(S.pend[i].id===id)return S.pend[i]}return null}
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
function gerarCartoes(tid){
 var t=CONT.topico(tid),d=t&&CONT.disciplina(t.disciplina_id);if(!t||!d||UI.gbusy)return;
 if(!navigator.onLine){UI.gmsg[tid]='Sem rede. Gerar cartões precisa de internet.';render(true);return}
 UI.gbusy=tid;UI.gmsg[tid]='Lendo o texto e pedindo os cartões. Pode levar até um minuto.';render(true);
 var w;
 janelaTrechos(tid).then(function(r){
  w=r;if(!w.lista.length)return {ok:false,mensagem:'Este tópico não tem texto para ler.'};
  var exist=SRS.todos().map(function(c){return c.frente}).concat(S.pend.map(function(p){return p.frente})).slice(-300);
  return iaChamar({acao:'cartoes',disciplina:d.nome,topico:t.nome,trechos:w.lista,existentes:exist,quantidade:8},'/api/gerar');
 }).then(function(j){
  UI.gbusy='';
  if(!j.ok){UI.gmsg[tid]=j.mensagem||'Não deu certo.';render(true);return}
  var agora=new Date().toISOString();
  j.cartoes.forEach(function(c){S.pend.push({id:uuid(),topico_id:tid,frente:c.frente,verso:c.verso,citacao:c.citacao,arquivo:c.arquivo,pagina:c.pagina,gerado_em:agora})});
  S.ger[tid]=w.prox;
  UI.gmsg[tid]=(j.cartoes.length?j.cartoes.length+(j.cartoes.length===1?' sugestão':' sugestões'):'Nenhuma sugestão nova com citação confirmada')+(j.descartados?', '+j.descartados+(j.descartados===1?' descartada':' descartadas')+' por citação não confirmada no texto ou pergunta repetida':'')+'. Modelo usado: '+j.modelo+(j.reserva?' (reserva, porque o principal falhou: '+(j.motivo_reserva||'sem detalhe')+')':'')+'. Leu '+w.usados+' de '+w.total+' trechos; a próxima geração continua dali.';
  render(true);
 }).catch(function(){UI.gbusy='';UI.gmsg[tid]='Não foi possível gerar agora.';render(true)});
}
function aprovarCartao(id){
 var p=pendPorId(id);if(!p)return Promise.resolve(false);
 var t=CONT.topico(p.topico_id),d=t&&CONT.disciplina(t.disciplina_id),f=p.frente.trim(),v=p.verso.trim();
 if(!f||!v){toast('Frente e verso não podem ficar vazios');return Promise.resolve(false)}
 var nf=normT(f);
 if(SRS.todos().some(function(c){return normT(c.frente)===nf})){toast('Já existe um cartão com essa pergunta');return Promise.resolve(false)}
 return SRS.adicionar({id:p.id,disciplina:d?d.nome:'Sem disciplina',topico:t?t.nome:null,topico_id:p.topico_id,frente:f,verso:v,fonte:{arquivo:p.arquivo,pagina:p.pagina,citacao:p.citacao}}).then(function(){
  S.pend=S.pend.filter(function(x){return x.id!==id});emit('cartao_criado',{id:p.id,topico_id:p.topico_id,origem:'ia'});return true});
}
function gerCard(t){
 var pend=S.pend.filter(function(p){return p.topico_id===t.id}),pronto=iaPronta(),busy=UI.gbusy===t.id;
 var tem=CONT.arquivosDe(t.id).some(function(a){return !a.sem_texto&&a.total_trechos>0&&a.status!=='extraindo'});
 var dica=!navigator.onLine?'Sem rede. Gerar cartões precisa de internet.':(!pronto?'Cadastre o token e escolha os dois modelos em Ajustes.':(!tem?'Envie um arquivo com texto neste tópico.':''));
 var msg=UI.gmsg[t.id]||dica;
 var lista=pend.map(function(p){
  return '<article class="card pend" data-pid="'+p.id+'"><div class="card-h"><p class="eyebrow">Sugestão da IA</p><span class="chip teal">'+esc(p.arquivo||'arquivo')+(p.pagina?', página '+p.pagina:'')+'</span></div>'+
  '<div class="field"><label for="pf-'+p.id+'">Frente</label><textarea id="pf-'+p.id+'" class="input" data-pf="'+p.id+'" rows="2">'+esc(p.frente)+'</textarea></div>'+
  '<div class="field"><label for="pv-'+p.id+'">Verso</label><textarea id="pv-'+p.id+'" class="input" data-pv="'+p.id+'" rows="3">'+esc(p.verso)+'</textarea></div>'+
  '<p class="src cit">Trecho do arquivo que sustenta o verso: “'+esc(p.citacao)+'”</p>'+
  '<div class="reg-a"><button class="btn primary" type="button" data-ap="'+p.id+'">Aprovar</button><button class="btn ghost" type="button" data-ds="'+p.id+'">Descartar</button></div></article>'}).join('');
 return '<section class="card" id="gerar"><div class="card-h"><div><p class="eyebrow">Inteligência artificial</p><h2 class="h2">Cartões a partir dos seus arquivos</h2></div><button class="btn primary" type="button" id="ger-cartoes" data-topico="'+t.id+'"'+((!pronto||!tem||busy||!navigator.onLine)?' disabled':'')+'>'+(busy?'Gerando...':'Gerar cartões')+'</button></div>'+
  '<p class="src" id="ger-msg" role="status">'+esc(msg)+'</p><p class="src">A IA só vê trechos dos seus arquivos e cada cartão traz a citação do texto. Cartão cuja citação não aparece no arquivo é descartado. Nada entra no estudo sem a sua aprovação.</p>'+
  (pend.length?'<div class="reg-a" style="margin-top:10px"><button class="btn" type="button" id="ap-todos" data-topico="'+t.id+'">Aprovar todas ('+pend.length+')</button></div><div class="pends">'+lista+'</div>':'')+'</section>'}
/* ---------- Prática de redação e discursiva (modelo provisório, a calibrar com os gabaritos da banca) ---------- */
var REDMOD={redacao:['Redação','Texto dissertativo-argumentativo, com textos de apoio'],tecnica:['Discursiva técnica','Questão técnica de um tópico, a partir dos seus arquivos']};
var CPL=90;
var AVISO_PROV='Modelo provisório, a calibrar com os gabaritos da banca.';
function redUI(){return UI.red||(UI.red={modo:'redacao',did:'',tid:'',busy:'',msg:'',erro:false,ver:'',tela:'',ap:{},cron:{acum:0,ini:0}})}
function fmtNota(n){return String(Math.round(+n*10)/10).replace('.',',')}
function mmss(ms){var t=Math.floor(ms/1000),m=Math.floor(t/60);return p2(m)+':'+p2(t%60)}
function redContar(t){
 var txt=String(t||''),pal=txt.trim()?txt.trim().split(/\s+/).length:0,lin=0;
 txt.split(/\n/).forEach(function(p){var l=p.trim().length;if(l)lin+=Math.ceil(l/CPL)});
 return {pal:pal,car:txt.length,lin:lin};
}
function redContHtml(){
 var c=redContar(S.red&&S.red.texto),f=(S.red&&S.red.proposta&&S.red.proposta.formato)||{},mn=f.linhas_min,mx=f.linhas_max;
 var abaixo=mn&&c.lin<mn,acima=mx&&c.lin>mx,cl=!c.lin?' mute':(abaixo?' warn':(acima?' bad':' ok'));
 return '<span><b>'+c.pal+'</b> palavras</span><span><b>'+c.car+'</b> caracteres</span><span class="chip'+cl+'">≈ '+c.lin+(c.lin===1?' linha':' linhas')+(mn&&mx?' (de '+mn+' a '+mx+')':'')+(c.lin&&abaixo?', abaixo do mínimo':'')+(acima?', acima do máximo':'')+'</span>'}
function redParas(t){return String(t||'').split(/\n+/).filter(function(x){return x.trim()}).map(function(x){return '<p>'+esc(x)+'</p>'}).join('')}
function redTopicos(){
 return CONT.discs().map(function(d){return {id:d.id,nome:d.n,t:d.t.filter(function(t){return CONT.arquivosDe(t[3]).some(function(a){return !a.sem_texto&&a.total_trechos>0&&a.status!=='extraindo'})}).map(function(t){return {id:t[3],nome:t[0]}})}}).filter(function(d){return d.t.length})}
function redTick(){
 var e=$('#red-tempo');if(!e)return;
 var c=redUI().cron,ms=c.acum+(c.ini?Date.now()-c.ini:0),f=S.red&&S.red.proposta&&S.red.proposta.formato;
 e.textContent=mmss(ms);if(f&&f.tempo_sugerido_min)e.classList.toggle('over',ms>f.tempo_sugerido_min*60000)}
setInterval(redTick,1000);
function redEscolha(){
 var R=redUI(),md=R.modo,tec=md==='tecnica',list=tec?redTopicos():[];
 var dsel=list.filter(function(d){return d.id===R.did})[0]||list[0],tsel=dsel&&(dsel.t.filter(function(t){return t.id===R.tid})[0]||dsel.t[0]);
 R.did=dsel?dsel.id:'';R.tid=tsel?tsel.id:'';
 var off=!navigator.onLine,naoPronta=!!(IA.est&&!iaPronta());
 var dica=off?'Sem rede. Gerar a proposta exige internet. Escrever funciona sem rede, mas a proposta vem do servidor.':(naoPronta?'Cadastre o token e escolha os dois modelos em Ajustes.':(tec&&!list.length?'Envie um arquivo com texto em algum tópico do Edital para treinar a discursiva técnica.':''));
 var msg=R.msg||dica;
 var modos='<div class="tabs" role="group" aria-label="Tipo de prática">'+Object.keys(REDMOD).map(function(k){return '<button type="button" class="sw" data-redmodo="'+k+'" aria-pressed="'+(md===k)+'">'+REDMOD[k][0]+'</button>'}).join('')+'</div><p class="src" style="margin-top:8px">'+REDMOD[md][1]+'.</p>';
 var sel=tec&&list.length?'<div class="form" style="margin-top:14px"><div class="field"><label for="red-disc">Disciplina</label><select id="red-disc" class="input">'+list.map(function(d){return '<option value="'+d.id+'"'+(d.id===R.did?' selected':'')+'>'+esc(d.nome)+'</option>'}).join('')+'</select></div><div class="field"><label for="red-top">Tópico</label><select id="red-top" class="input">'+dsel.t.map(function(t){return '<option value="'+t.id+'"'+(t.id===R.tid?' selected':'')+'>'+esc(t.nome)+'</option>'}).join('')+'</select></div></div>':'';
 var dis=R.busy||off||naoPronta||(tec&&!R.tid);
 return '<section class="card"><div class="card-h"><h2 class="h2">Nova proposta</h2><span class="chip warn">Modelo provisório</span></div>'+modos+sel+
  '<div class="reg-a"><button class="btn primary big" type="button" id="red-gerar"'+(dis?' disabled':'')+'>'+(R.busy==='gerar'?'Montando a proposta...':'Gerar proposta')+'</button></div>'+
  '<p class="src ia-msg'+(R.erro?' err':'')+'" id="red-msg" role="status" style="margin-top:8px">'+esc(msg)+'</p>'+
  '<p class="src">'+AVISO_PROV+' A proposta é elaborada para treino, os textos de apoio são originais e não citam fontes reais. A prova da banca pode ter outro formato.</p></section>'}
function redEscrever(){
 var R=redUI(),r=S.red,pr=r.proposta,f=pr.formato||{},off=!navigator.onLine,c=R.cron;
 var apoio=(pr.textos_apoio||[]).map(function(t,i){
  var aberto=R.ap[t.id]===undefined?i===0:R.ap[t.id];
  return '<div class="red-apoio'+(aberto?' open':'')+'"><button type="button" class="red-apoio-t" data-red-ap="'+esc(t.id)+'" aria-expanded="'+aberto+'"><span>'+esc(t.titulo||('Texto '+(i+1)))+'</span><span class="chip mute">'+esc(t.natureza||'elaborado para treino')+'</span></button>'+(aberto?'<div class="red-apoio-b">'+redParas(t.texto)+'</div>':'')+'</div>'}).join('');
 var infos=(pr.informacoes_apoio||[]).length?'<section class="card"><h2 class="h2" style="margin-bottom:8px">Informações de apoio</h2><ul class="clean">'+pr.informacoes_apoio.map(function(x){return '<li>'+esc(x)+'</li>'}).join('')+'</ul></section>':'';
 var tempo=f.tempo_sugerido_min?'<span class="chip">Tempo sugerido: '+f.tempo_sugerido_min+' min</span>':'';
 var ms=c.acum+(c.ini?Date.now()-c.ini:0);
 var cron='<div class="red-cron"><span class="num red-tempo'+(f.tempo_sugerido_min&&ms>f.tempo_sugerido_min*60000?' over':'')+'" id="red-tempo" aria-label="Cronômetro">'+mmss(ms)+'</span><button type="button" class="btn" id="red-cron">'+(c.ini?'Pausar':(c.acum?'Continuar':'Iniciar cronômetro'))+'</button>'+(c.acum||c.ini?'<button type="button" class="btn ghost" id="red-cron0">Zerar</button>':'')+'</div><p class="src">O cronômetro é só uma referência. Nada trava quando o tempo acaba.</p>';
 return '<section class="card red-prop"><div class="card-h"><div><p class="eyebrow">'+esc(REDMOD[r.modo]?REDMOD[r.modo][0]:'Proposta')+(r.topico?' · '+esc(r.topico):'')+'</p><h2 class="h2">'+esc(pr.titulo||'Proposta')+'</h2></div><span class="chip warn">Modelo provisório</span></div><div class="stmt">'+esc(pr.tema||'')+'</div><div class="red-cmd">'+redParas(pr.comando)+'</div></section>'+
  (apoio?'<section class="card"><h2 class="h2" style="margin-bottom:8px">Textos de apoio</h2><div class="red-apoios">'+apoio+'</div></section>':'')+infos+
  '<section class="card"><div class="card-h"><h2 class="h2">Sua resposta</h2>'+tempo+'</div>'+
  '<p class="src">'+esc((f.genero?f.genero.charAt(0).toUpperCase()+f.genero.slice(1)+'. ':'')+(f.linhas_min&&f.linhas_max?'Entre '+f.linhas_min+' e '+f.linhas_max+' linhas. ':'')+'Sem microfone nesta caixa, como na prova.')+'</p>'+cron+
  '<div class="field" style="margin-top:12px"><label for="red-texto">Texto</label><textarea id="red-texto" class="input red-area" spellcheck="true" autocomplete="off" autocapitalize="sentences" placeholder="Escreva aqui. O rascunho é salvo neste aparelho a cada letra.">'+esc(r.texto||'')+'</textarea></div>'+
  '<div class="red-cont" id="red-cont" aria-live="polite">'+redContHtml()+'</div>'+
  (off?'<p class="banner" style="margin-top:10px">Sem rede. Você pode continuar escrevendo, o texto fica salvo. A correção precisa de internet.</p>':'')+
  '<p class="src ia-msg'+(R.erro?' err':'')+'" id="red-msg" role="status" style="margin-top:8px">'+esc(R.msg||'')+'</p>'+
  '<div class="reg-a"><button class="btn primary big" type="button" id="red-enviar"'+(R.busy?' disabled':'')+'>'+(R.busy==='enviar'?'Corrigindo...':'Enviar para correção')+'</button><button class="btn ghost" type="button" id="red-desc"'+(R.busy?' disabled':'')+'>Descartar rascunho</button></div>'+
  '<p class="src">'+AVISO_PROV+'</p></section>'}
function redGerar(){
 var R=redUI();if(R.busy)return;
 if(!navigator.onLine){R.msg='Sem rede. Gerar a proposta exige internet.';R.erro=true;render(true);return}
 if(R.modo==='tecnica'&&!R.tid){R.msg='Escolha um tópico que tenha arquivo com texto.';R.erro=true;render(true);return}
 R.busy='gerar';R.msg='Montando a proposta. Pode levar até um minuto.';R.erro=false;render(true);
 var t=R.modo==='tecnica'?CONT.topico(R.tid):null,d=t&&CONT.disciplina(t.disciplina_id),w=null;
 var corpo={acao:'proposta',modo:R.modo,evitar:S.redacoes.slice(0,10).map(function(x){return x.titulo}).filter(Boolean)};
 var pr=Promise.resolve();
 if(t)pr=janelaTrechos(t.id,S.gerD).then(function(x){w=x;if(!x.lista.length)throw new Error('Este tópico não tem texto para ler.');corpo.disciplina=d?d.nome:'';corpo.topico=t.nome;corpo.trechos=x.lista});
 pr.then(function(){return iaChamar(corpo,'/api/discursiva')}).then(function(j){
  R.busy='';
  if(!j||!j.ok||!j.proposta||!Array.isArray(j.proposta.criterios)){R.msg=(j&&j.mensagem)||'Não deu certo.';R.erro=true;render(true);return}
  S.red={modo:R.modo,proposta:j.proposta,texto:'',iniciado_em:new Date().toISOString(),disciplina:d?d.nome:null,topico:t?t.nome:null,topico_id:t?t.id:null,modelo:j.modelo||null,reserva:!!j.reserva};
  if(t&&w)S.gerD[t.id]=w.prox;
  R.msg='';R.erro=false;R.ver='';R.tela='';R.cron={acum:0,ini:0};R.ap={};
  emit('redacao_proposta',{modo:R.modo,topico_id:t?t.id:null,titulo:j.proposta.titulo||'',modelo:j.modelo||null,reserva:!!j.reserva});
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
  var it={id:uuid(),em:new Date().toISOString(),modo:r.modo,titulo:r.proposta.titulo||'Sem título',topico:r.topico,topico_id:r.topico_id,proposta:r.proposta,texto:r.texto,avaliacao:j.avaliacao,modelo:j.modelo||null,reserva:!!j.reserva,motivo_reserva:j.motivo_reserva||null};
  S.redacoes.unshift(it);if(S.redacoes.length>30)S.redacoes.length=30;
  S.red=null;R.msg='';R.erro=false;R.ver=it.id;R.tela='';
  emit('redacao_avaliada',{id:it.id,modo:it.modo,topico_id:it.topico_id,nota_total:j.avaliacao.nota_total,nota_maxima:j.avaliacao.nota_maxima,modelo:it.modelo,reserva:it.reserva});
  toast('Correção pronta');render(false);
 }).catch(function(){R.busy='';R.msg='Não foi possível corrigir agora. O texto continua salvo.';R.erro=true;render(true)});
}
function redCorrecao(it){
 var a=it.avaliacao||{},cs=a.criterios||[],max=a.nota_maxima||100,ct=a.contagem||{},cp=a.copia_textos_apoio||{};
 var cor=function(x,m){var q=m?x/m:0;return q>=.7?'var(--ok)':(q>=.4?'var(--warn)':'var(--c-rose)')};
 var crit=cs.map(function(c,i){
  return '<article class="card crit d'+(i%6)+'"><div class="card-h"><h3 class="h2" style="color:var(--dc)">'+esc(c.nome||'Critério')+'</h3><span class="num"><b>'+fmtNota(c.nota)+'</b> / '+fmtNota(c.max)+'</span></div><div class="bar" role="img" aria-label="'+esc(c.nome||'')+': '+fmtNota(c.nota)+' de '+fmtNota(c.max)+'"><i style="width:'+Math.max(0,Math.min(100,c.max?c.nota/c.max*100:0))+'%;background:'+cor(c.nota,c.max)+'"></i></div><p class="src" style="margin-top:4px">Peso '+fmtNota(c.peso)+'</p>'+
  (c.justificativa?'<p>'+esc(c.justificativa)+'</p>':'')+
  (c.trechos&&c.trechos.length?'<div class="cits"><p class="src">Trechos do seu texto que sustentam esta nota</p>'+c.trechos.map(function(x){return '<blockquote class="cit">“'+esc(x)+'”</blockquote>'}).join('')+'</div>':'')+
  (c.trechos_descartados?'<p class="src">'+c.trechos_descartados+(c.trechos_descartados===1?' citação foi descartada':' citações foram descartadas')+' por não aparecer no seu texto.</p>':'')+'</article>'}).join('');
 var pen=(a.penalidades||[]).length?'<section class="card"><h2 class="h2" style="margin-bottom:8px">Penalidades</h2><div class="list">'+a.penalidades.map(function(p){return '<div class="row"><div><b>'+esc(p.motivo||'')+'</b></div><span class="chip '+(p.origem==='codigo'?'teal':'mute')+'">'+(p.origem==='codigo'?'verificação por código':'avaliação da IA')+' · desconta '+fmtNota(p.pontos)+' pt</span></div>'}).join('')+'</div></section>':'';
 var copia=cp.detectada?'<div class="banner">Trechos copiados dos textos de apoio foram detectados no seu texto. Reescreva com as suas palavras.'+((cp.trechos||[]).length?'<ul class="clean" style="margin-top:6px;font-weight:400">'+cp.trechos.map(function(x){return '<li>“'+esc(x)+'”</li>'}).join('')+'</ul>':'')+'</div>':'';
 var lista=function(t,l,cl){return (l&&l.length)?'<section class="card"><h2 class="h2" style="margin-bottom:8px;color:'+cl+'">'+t+'</h2><ul class="clean">'+l.map(function(x){return '<li>'+esc(x)+'</li>'}).join('')+'</ul></section>':''};
 var esp=(it.modo==='tecnica'&&it.proposta&&it.proposta.pontos_esperados&&it.proposta.pontos_esperados.length)?'<section class="card"><h2 class="h2" style="margin-bottom:8px">O que a resposta devia cobrir</h2><ul class="clean">'+it.proposta.pontos_esperados.map(function(x){return '<li>'+esc(x)+'</li>'}).join('')+'</ul></section>':'';
 var cont='<section class="card"><h2 class="h2" style="margin-bottom:8px">Contagem</h2><div class="red-cont"><span><b>'+(ct.palavras!==undefined?ct.palavras:'-')+'</b> palavras</span><span><b>'+(ct.caracteres!==undefined?ct.caracteres:'-')+'</b> caracteres</span><span class="chip '+(ct.abaixo_do_minimo?'warn':(ct.acima_do_maximo?'bad':'ok'))+'">≈ '+(ct.linhas_estimadas!==undefined?ct.linhas_estimadas:'-')+' linhas'+(ct.abaixo_do_minimo?', abaixo do mínimo':'')+(ct.acima_do_maximo?', acima do máximo':'')+'</span></div></section>';
 return '<section class="card red-nota-card"><div class="card-h"><div><p class="eyebrow">'+esc(REDMOD[it.modo]?REDMOD[it.modo][0]:'Correção')+(it.topico?' · '+esc(it.topico):'')+' · '+dataBr(it.em)+'</p><h2 class="h2">'+esc(it.titulo)+'</h2></div><span class="chip warn">Modelo provisório</span></div>'+
  '<div class="red-nota"><span class="kpi-n" id="red-nota-n">'+fmtNota(a.nota_total)+'</span><span class="kpi-l">de '+fmtNota(max)+' pontos</span></div>'+
  '<p class="src">'+esc(a.aviso||AVISO_PROV)+'</p><p class="src">Corrigido por '+esc(it.modelo||'modelo não informado')+(it.reserva?' (modelo de reserva, porque o principal falhou'+(it.motivo_reserva?': '+esc(it.motivo_reserva):'')+')':'')+'.</p></section>'+
  copia+crit+pen+lista('Pontos fortes',a.pontos_fortes,'var(--ok)')+lista('Para melhorar',a.melhorias,'var(--warn)')+esp+cont+
  '<section class="card"><h2 class="h2" style="margin-bottom:8px">Seu texto</h2><div class="red-ver">'+redParas(it.texto)+'</div></section>'+
  '<div class="reg-a"><button class="btn primary" type="button" id="red-nova">Nova proposta</button><button class="btn" type="button" data-red-hist>Ver histórico</button></div>'}
function redHist(){
 var l=S.redacoes;
 var it=l.map(function(r){var a=r.avaliacao||{};return '<button type="button" class="node red-h" data-red-abrir="'+r.id+'"><i></i><div><b>'+esc(r.titulo)+'</b><span>'+dataBr(r.em)+' · '+esc(REDMOD[r.modo]?REDMOD[r.modo][0]:r.modo)+(r.topico?' · '+esc(r.topico):'')+' · nota '+fmtNota(a.nota_total)+' de '+fmtNota(a.nota_maxima||100)+'</span></div></button>'}).join('');
 return '<section class="card"><div class="card-h"><h2 class="h2">Histórico</h2><span class="chip">'+l.length+(l.length===1?' correção':' correções')+'</span></div>'+(it?'<div class="nodes" style="grid-template-columns:1fr">'+it+'</div>':'<p class="muted">Nenhuma correção ainda. Gere uma proposta, escreva e envie para correção.</p>')+'<div class="reg-a"><button class="btn primary" type="button" id="red-nova">Nova proposta</button></div></section>'}
function redacao(){
 var R=redUI(),it=R.ver?S.redacoes.filter(function(x){return x.id===R.ver})[0]:null,corpo;
 if(it)corpo=redCorrecao(it);
 else if(R.tela==='hist')corpo=redHist();
 else if(S.red&&S.red.proposta)corpo=redEscrever();
 else corpo=redEscolha();
 return '<div class="page"><header class="page-head"><div><p class="eyebrow">Prática</p><h1 class="h1">Redação e discursiva</h1></div><div class="reg-a" style="margin:0"><button class="btn" type="button" data-red-hist>Histórico ('+S.redacoes.length+')</button></div></header>'+corpo+'</div>'}
function rxRed(){
 var linha=['redacao','tecnica'].map(function(m,i){
  var l=S.redacoes.filter(function(r){return r.modo===m&&r.avaliacao&&typeof r.avaliacao.nota_total==='number'}),n=l.length;
  var media=n?l.reduce(function(a,r){return a+r.avaliacao.nota_total},0)/n:null;
  return '<div class="card kpi"><span class="kpi-n">'+(n<3?'-':fmtNota(media))+'</span><span class="kpi-l">'+REDMOD[m][0]+', média</span><span class="kpi-d">'+(n?n+(n===1?' correção':' correções')+(n<3?', ainda não sei a média':''):'sem correções ainda')+'</span></div>'}).join('');
 return '<section class="card"><div class="card-h"><h2 class="h2">Redação e discursiva</h2><span class="chip warn">Modelo provisório</span></div><div class="grid kpis" style="grid-template-columns:repeat(auto-fit,minmax(150px,1fr))">'+linha+'</div><div class="reg-a" style="margin-top:12px"><a class="btn" href="#redacao">Abrir a prática</a></div></section>'}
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
 return kp+disc+'<section class="card"><div class="card-h"><h2 class="h2">Padrão dos erros</h2><span class="chip rose">'+cl.length+' classificados</span></div>'+pad+'</section>'+rxRed()}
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
  return '<article class="card erro"><div class="card-h"><p class="eyebrow">'+(e.tipo==='vf'?'V ou F':'Simulado')+' · '+dataBr(e.t)+'</p>'+(e.caixa?'<span class="chip rose">'+rotuloDe(CAIXAS,e.caixa)+(e.truque?' · '+rotuloDe(TRUQUES,e.truque):'')+'</span>':'<span class="chip mute">Sem classificar</span>')+'</div>'+
  '<div class="stmt">'+esc(e.enunciado)+'</div>'+
  '<div class="trio"><div><span class="lbl">O que eu pensei</span><p>'+esc(e.pensou)+'</p></div><div><span class="lbl">O certo</span><p>'+esc(e.certo)+'</p></div><div><span class="lbl">Fonte</span><p>'+esc(e.fonte)+'</p></div></div>'+
  classificador(e.id)+'<div class="reg-a" style="margin-top:12px"><button type="button" class="btn" data-res="'+e.id+'">'+(e.resolvido?'Reabrir':'Marcar como resolvido')+'</button></div></article>'}).join('');
 return fb+(it||'<section class="card"><p class="muted">'+(S.erros.length?'Nenhum erro neste filtro.':'Nenhum erro registrado ainda. Os erros do V ou F e do simulado entram aqui, com o que você pensou, o certo e a fonte.')+'</p></section>')}
function raioX(){
 var tabs=[['geral','Visão geral'],['erros','Caderno de erros']],cur=S.rx||'geral',ab=S.erros.filter(function(e){return !e.resolvido}).length;
 return '<div class="page"><header class="page-head"><div><p class="eyebrow">Diagnóstico</p><h1 class="h1">Raio-X</h1></div><a class="btn" href="#redacao">Redação e discursiva</a></header><p class="muted">Só aparece o que foi registrado. Onde faltam dados, o painel mostra um traço e diz que não sabe.</p><div class="tabs">'+tabs.map(function(t){return '<button type="button" class="sw" data-rx="'+t[0]+'" aria-pressed="'+(cur===t[0])+'">'+t[1]+(t[0]==='erros'&&ab?' ('+ab+')':'')+'</button>'}).join('')+'</div>'+(cur==='erros'?rxErros():rxGeral())+'</div>'}

function edital(){
 var regs=CONT.discs().map(function(x,ri){
  var rs=CONT.resumoDisc(x.id),nc=SRS.todos().filter(function(c){return c.disciplina===x.n}).length;
  var nodes=x.t.map(function(t){var ds_=domTop(t[3]),st=['off','est','rev','on'][ds_],nf=CONT.arquivosDe(t[3]).length,sel=S.topSel===t[3];
   return '<button type="button" class="node '+st+(sel?' sel':'')+'" data-top="'+t[3]+'" aria-pressed="'+sel+'"><i></i><div><b>'+esc(t[0])+'</b><span>'+['Sem registro','Estudado','Revisado','Dominado'][ds_]+(nf?' · '+nf+(nf===1?' arquivo':' arquivos'):'')+'</span></div></button>'}).join('');
  return '<section class="card region d'+(ri%6)+'"><div class="reg-h">'+ring(pctDisc(x),68,7,x.n)+'<div class="grow"><h2 class="h2">'+esc(x.n)+'</h2><span class="muted" style="font-size:13px">'+x.q+' na prova · '+x.t.length+(x.t.length===1?' tópico':' tópicos')+'</span></div></div><div class="nodes">'+nodes+(x.t.length?'':'<p class="muted" style="grid-column:1/-1">Nenhum tópico ainda.</p>')+'</div><div class="reg-a"><button class="btn" type="button" data-novo-top="'+x.id+'">'+ic('plus')+'Novo tópico</button><button class="btn ghost" type="button" data-rem-disc="'+x.id+'">Remover disciplina</button></div><p class="src">Conteúdo enviado: '+rs.arquivos+(rs.arquivos===1?' arquivo':' arquivos')+', '+rs.trechos+(rs.trechos===1?' trecho de texto':' trechos de texto')+', '+nc+(nc===1?' cartão':' cartões')+'. Nenhuma pergunta aparece em dois modos.</p></section>'}).join('');
 return '<div class="page"><header class="page-head"><div><p class="eyebrow">Território</p><h1 class="h1">Mapa do edital</h1></div><button class="btn primary" type="button" id="add">'+ic('plus')+'Nova disciplina</button></header><p class="muted">Cada ponto acende pelo que você registra. Azul: estudado. Violeta: revisado, com um cartão lembrado depois de aprendido. Verde: dominado, com questão acertada depois de revisar. Apagado: sem registro. Toque em um tópico para enviar e ver os arquivos.</p>'+
 prepGlobal()+(regs||'<section class="card"><p class="muted">Nenhuma disciplina cadastrada. Toque em Nova disciplina.</p></section>')+painelTopico()+'</div>'}

var UI={modal:null,erro:'',msg:{},gmsg:{},gbusy:'',prepMsg:'',prepBusy:false};
function painelTopico(){
 var t=S.topSel&&CONT.topico(S.topSel);
 if(!t)return '<section class="card" id="painel"><h2 class="h2" style="margin-bottom:6px">Arquivos do tópico</h2><p class="muted">Escolha um tópico acima para enviar PDF, TXT ou MD e ver o que já foi enviado.</p></section>';
 var d=CONT.disciplina(t.disciplina_id),fs=CONT.arquivosDe(t.id);
 var rows=fs.map(function(a){
  var st=a.status==='extraindo'?['Lendo','']:(a.sem_texto?['Sem texto','warn']:(a.enviado?['Guardado','ok']:['Envio pendente','']));
  var det=(a.tipo.toUpperCase())+' · '+tamanho(a.tamanho)+(a.paginas?' · '+a.paginas+(a.paginas===1?' página':' páginas'):'')+' · '+a.total_trechos+(a.total_trechos===1?' trecho':' trechos');
  return '<div class="row arq"><div class="grow"><b>'+esc(a.nome)+'</b><div class="muted" style="font-size:13px">'+det+'</div>'+(a.sem_texto?'<div class="muted" style="font-size:13px">Nenhum texto foi encontrado. Provavelmente é um PDF escaneado, e ainda não há leitura de imagem.</div>':'')+'</div><span class="chip '+st[1]+'">'+st[0]+'</span><button class="btn ghost" type="button" data-ver-arq="'+a.id+'">Ver texto</button><button class="btn ghost" type="button" data-rem-arq="'+a.id+'" aria-label="Remover '+esc(a.nome)+'">Remover</button></div>'}).join('');
 return '<section class="card" id="painel"><div class="card-h"><div><p class="eyebrow">'+esc(d?d.nome:'')+'</p><h2 class="h2">'+esc(t.nome)+'</h2></div><button class="btn ghost" type="button" data-rem-top="'+t.id+'">Remover tópico</button></div>'+
 '<label class="drop" style="display:block;cursor:pointer">'+ic('upload')+'<p style="margin-top:6px"><b>PDF, TXT ou MD</b>, vários de uma vez</p><p style="font-size:13px">O texto é extraído neste aparelho, guardado e enviado quando houver rede. Até 50 MB por arquivo.</p><input type="file" id="files" data-topico="'+t.id+'" multiple accept=".pdf,.txt,.md,application/pdf,text/plain,text/markdown" class="sr"></label>'+
 '<p class="src" id="imp-msg" role="status" style="margin-top:8px">'+esc(UI.msg[t.id]||'')+'</p>'+
 (rows?'<div class="list" style="margin-top:8px">'+rows+'</div>':'<p class="muted" style="margin-top:8px">Nenhum arquivo enviado neste tópico.</p>')+
 (UI.ver&&UI.ver.topico===t.id?'<div class="texto-ver" id="texto-ver"><div class="card-h"><h3 class="h2">'+esc(UI.ver.nome)+'</h3><button class="btn ghost" type="button" id="fechar-ver">Fechar</button></div>'+UI.ver.html+'</div>':'')+'</section>'+prepCard(t)+gerCard(t)}
function tamanho(b){return b>=1048576?(b/1048576).toFixed(1).replace('.',',')+' MB':Math.max(1,Math.round(b/1024))+' KB'}
function dialogo(){
 var m=UI.modal;if(!m)return '';
 var err=UI.erro?'<p class="err" role="alert">'+esc(UI.erro)+'</p>':'';
 var corpo='',tit='',ok='Salvar';
 if(m.t==='disc'){tit='Nova disciplina';corpo='<div class="field"><label for="d-nome">Nome</label><input id="d-nome" name="nome" class="input" maxlength="200" required autocomplete="off"></div><div class="field"><label for="d-q">Questões na prova (opcional)</label><input id="d-q" name="q" class="input" type="number" min="1" max="1000" inputmode="numeric"></div>'}
 else if(m.t==='top'){var d=CONT.disciplina(m.id);tit='Novo tópico em '+(d?d.nome:'');corpo='<div class="field"><label for="t-nome">Nome do tópico</label><input id="t-nome" name="nome" class="input" maxlength="200" required autocomplete="off"></div>'}
 else{tit=m.titulo;corpo='<p>'+esc(m.texto)+'</p>';ok=m.ok||'Remover'}
 return '<dialog id="dlg" class="dlg" aria-labelledby="dlg-t"><form method="dialog" id="dlg-f"><h2 class="h2" id="dlg-t">'+esc(tit)+'</h2>'+corpo+err+'<div class="dlg-a"><button class="btn" type="button" id="dlg-c">Cancelar</button><button class="btn primary" type="submit">'+ok+'</button></div></form></dialog>'}

function fimOps(){
 var ok=S.vf.res.filter(Boolean).length,sk=SIM.filter(function(q,i){return S.sim.pick[i]===q.r}).length;
 var d=new Date(),sel=d.getDate()+' '+['JAN','FEV','MAR','ABR','MAI','JUN','JUL','AGO','SET','OUT','NOV','DEZ'][d.getMonth()]+' '+d.getFullYear();
 var kp=[];
 if(temPasso('vf'))kp.push([ok+'/'+VF.length,'V ou F certas']);
 if(temPasso('cards'))kp.push([S.cd.rated,'Cartões revistos']);
 if(temPasso('sim'))kp.push([sk+'/'+SIM.length,'Simulado']);
 kp.push([S.erros.filter(function(e){return e.t.slice(0,10)===hoje()}).length,'Erros para o caderno']);
 return '<div style="display:flex;flex-direction:column;align-items:center;gap:16px;padding-top:12px;text-align:center"><div class="stamp"><span>Missão cumprida</span><small>'+sel+' · MODO '+MODOS[modo()].n.toUpperCase()+'</small></div><p class="muted">Os erros de hoje entram no Caderno de erros, dentro do Raio-X.</p></div><div class="summary">'+kp.map(function(x){return '<div class="card kpi"><span class="kpi-n">'+x[0]+'</span><span class="kpi-l">'+x[1]+'</span></div>'}).join('')+'</div><div style="text-align:center"><a class="btn" href="#raiox">Abrir o Raio-X</a></div>'}

/* ---------- Render e eventos ---------- */
var scrollKeep=false,avaliando=false;
function render(keep){
 var r=route(),app=$('#app'),y=window.scrollY;
 var views={inicio:briefing,estudo:estudo,disciplinas:edital,mapas:mapasPage,plano:plano,raiox:raioX,redacao:redacao,ajustes:ajustes,sessao:sessao};
 if(!views[r])r='inicio';
 if(r==='sessao'&&!passos().length)r='inicio';
 if(r==='sessao'){S.started=true}
 app.innerHTML=shell(views[r](),r==='sessao')+dialogo();
 var dl=$('#dlg');if(dl&&!dl.open){try{dl.showModal();var f=$('input',dl);if(f)f.focus()}catch(e){}}
 window.scrollTo(0,keep?y:0);save();
}
window.addEventListener('hashchange',function(){render(false)});
window.addEventListener('resize',function(){});

function zerarMissao(){S.step=0;S.vf={i:0,res:[]};S.cd={i:0,flip:false,rated:0,fila:null};S.sim={i:0,pick:[],calc:false};S.done=false;S.started=false;S.why='';S.plan='';S.mv=S.mv||'gp'}
function nextStep(){
 emit('etapa_concluida',{etapa:S.step,passo:passoK()});
 var ult=S.step>=passos().length-1;
 S.step++;
 if(passoK()==='cards'){S.cd={i:0,flip:false,rated:0,fila:null}}
 S.vf.i=Math.min(S.vf.i,VF.length-1);
 if(ult)concluirMissao();
 render(false)}
function concluirMissao(){
 S.done=true;
 if(temPasso('mapa'))domReg(TOP_DEMO,'e');
 if(S.dias.indexOf(hoje())<0)S.dias.push(hoje());
 emit('missao_concluida',{xp:S.xp,modo:modo()})}
document.addEventListener('click',function(ev){
 var t=ev.target.closest('button,[data-rv]');if(!t)return;
 if(t.id==='start'){S.started=true;if(S.done){S.step=passos().length}go('sessao');return}
 if(t.id==='net'||t.id==='sync-now'){SYNC.enviar();toast(navigator.onLine?'Sincronizando':'Sem rede, fica na fila');return}
 if(t.id==='reauth'){try{localStorage.removeItem('aprovacao-sefaz-acesso');localStorage.removeItem('aprovacao-sefaz-token')}catch(e){}location.reload();return}
 if(t.id==='col'){var cur=S.collapsed===null?(window.innerWidth<1100):S.collapsed;S.collapsed=!cur;render(true);return}
 if(t.id==='exit'){go('inicio');return}
 if(t.id==='rc'){S.recall=!S.recall;if(!S.recall)S.opened={};render(true);return}
 if(t.dataset.mv){S.mv=t.dataset.mv;render(true);return}
 if(t.dataset.ck!==undefined){S.chk=S.chk||{};S.chk[t.dataset.ck]=!S.chk[t.dataset.ck];render(true);return}
 if(t.dataset.rv){if(S.recall){S.opened[t.dataset.rv]=true;render(true)}return}
 if(t.dataset.ar!==undefined){S.area=+t.dataset.ar;if(S.recall){S.opened.d=true}render(true);return}
 if(t.dataset.d){S.openD=S.openD===t.dataset.d?'':t.dataset.d;render(true);return}
 if(t.dataset.v!==undefined){var i=S.vf.i,ok=(t.dataset.v==='1')===VF[i].a,porque=S.why.trim();S.vf.res[i]=ok;S.why='';emit('vf_resposta',{i:i,ok:ok});registrarResp('vf',i,ok);
  if(!ok){S.vf.err=S.vf.err||{};S.vf.err[i]=registrarErro('vf',i,'Marquei '+(t.dataset.v==='1'?'Verdadeiro':'Falso')+'.'+(porque?' Meu motivo: '+porque:''),VF[i].c,'Mapa do assunto, conteúdo de exemplo',VF[i].t)}
  if(ok)addXp(10);render(true);return}
 if(t.id==='flip'){S.cd.flip=!S.cd.flip;render(true);return}
 if(t.dataset.r){var cc=cardAtual();if(!cc||avaliando)return;avaliando=true;
  SRS.avaliar(cc,+t.dataset.r).then(function(r){avaliando=false;emit('cartao_avaliado',r.evento);if(r.evento.revisao&&r.evento.revisao.estado_antes===2&&r.evento.nota>=3)domReg(cc.topico_id||TOP_DEMO,'r');S.cd.rated++;S.cd.flip=false;addXp(5);if(S.cd.i<filaCartoes().length-1){S.cd.i++;render(false)}else{nextStep()}}).catch(function(){avaliando=false;toast('Não foi possível salvar o cartão')});return}
 if(t.dataset.o!==undefined){var j=S.sim.i,k=+t.dataset.o,qs=SIM[j];S.sim.pick[j]=k;emit('sim_resposta',{i:j,k:k,ok:k===qs.r});registrarResp('sim',j,k===qs.r);
  if(k!==qs.r){S.sim.err=S.sim.err||{};S.sim.err[j]=registrarErro('sim',j,'Marquei '+'ABCDE'[k]+') '+qs.o[k],'Alternativa '+'ABCDE'[qs.r]+') '+qs.o[qs.r]+'. '+qs.why[qs.r],qs.calc||qs.why[k],qs.t)}
  if(k===qs.r)addXp(15);render(true);return}
 if(t.dataset.cx){var a=t.dataset.cx.split(':'),er=erroPorId(a[0]);if(er){er.caixa=er.caixa===a[1]?null:a[1];if(er.caixa!=='banca')er.truque=null;emit('erro_classificado',{id:er.id,caixa:er.caixa,truque:er.truque});render(true)}return}
 if(t.dataset.tq){var b=t.dataset.tq.split(':'),e2=erroPorId(b[0]);if(e2){e2.truque=e2.truque===b[1]?null:b[1];emit('erro_classificado',{id:e2.id,caixa:e2.caixa,truque:e2.truque});render(true)}return}
 if(t.dataset.res){var e3=erroPorId(t.dataset.res);if(e3){e3.resolvido=!e3.resolvido;emit('erro_classificado',{id:e3.id,caixa:e3.caixa,truque:e3.truque,resolvido:e3.resolvido});render(true)}return}
 if(t.dataset.redmodo){var Rm=redUI();Rm.modo=t.dataset.redmodo;Rm.msg='';Rm.erro=false;render(true);return}
 if(t.id==='red-gerar'){redGerar();return}
 if(t.id==='red-enviar'){redEnviar();return}
 if(t.id==='red-desc'){UI.modal={t:'conf',titulo:'Descartar rascunho',texto:'Descartar a proposta e o texto escrito? Isso não pode ser desfeito.',ok:'Descartar',toast:'Rascunho descartado',fn:function(){S.red=null;redUI().msg=''}};UI.erro='';render(true);return}
 if(t.dataset.redAp){var Ra=redUI();Ra.ap[t.dataset.redAp]=t.getAttribute('aria-expanded')!=='true';render(true);return}
 if(t.id==='red-cron'){var cr=redUI().cron;if(cr.ini){cr.acum+=Date.now()-cr.ini;cr.ini=0}else{cr.ini=Date.now()}render(true);return}
 if(t.id==='red-cron0'){redUI().cron={acum:0,ini:0};render(true);return}
 if(t.dataset.redHist!==undefined){var Rh=redUI();Rh.tela='hist';Rh.ver='';render(false);return}
 if(t.dataset.redAbrir){var Rb=redUI();Rb.ver=t.dataset.redAbrir;Rb.tela='';render(false);return}
 if(t.id==='red-nova'){var Rn=redUI();Rn.ver='';Rn.tela='';Rn.msg='';render(false);return}
 if(t.id==='prep-todos'){cargaPreparada(todosPendentesPrep());return}
 if(t.id==='prep-topico'){cargaPreparada(pendentesPrep(t.dataset.topico));return}
 if(t.id==='ger-cartoes'){gerarCartoes(t.dataset.topico);return}
 if(t.dataset.ap){aprovarCartao(t.dataset.ap).then(function(ok){if(ok){toast('Cartão aprovado');render(true)}});return}
 if(t.dataset.ds){S.pend=S.pend.filter(function(x){return x.id!==t.dataset.ds});render(true);return}
 if(t.id==='ap-todos'){var ids=S.pend.filter(function(x){return x.topico_id===t.dataset.topico}).map(function(x){return x.id}),n=0;ids.reduce(function(pr,id){return pr.then(function(){return aprovarCartao(id).then(function(ok){if(ok)n++})})},Promise.resolve()).then(function(){toast(n+(n===1?' cartão aprovado':' cartões aprovados'));render(true)});return}
 if(t.dataset.rx){S.rx=t.dataset.rx;render(true);return}
 if(t.dataset.fx){S.fx=t.dataset.fx;render(true);return}
 if(t.dataset.modo){if(S.started&&!S.done&&S.step>0)return;var di=S.descansos.indexOf(hoje());if(di>=0)S.descansos.splice(di,1);zerarMissao();S.modo=t.dataset.modo;render(true);return}
 if(t.id==='descanso'){if(S.descansos.indexOf(hoje())<0){S.descansos.push(hoje());emit('dia_descanso',{dia:hoje()})}toast('Descanso registrado. Nada foi zerado.');render(true);return}
 if(t.id==='calc'){S.sim.calc=!S.sim.calc;render(true);return}
 if(t.id==='next'){
  var s=S.step,k=passoK();
  if(s>=passos().length){S.done=true;go('inicio');return}
  if(k==='vf'){if(S.vf.i<VF.length-1){S.vf.i++;render(false)}else{nextStep()}return}
  if(k==='sim'){if(S.sim.i<SIM.length-1){S.sim.i++;S.sim.calc=false;render(false)}else{nextStep()}return}
  nextStep();return
 }
 if(t.dataset.mic){mic(t);return}
 if(t.id==='reset'){zerarMissao();S.modo='integral';toast('Missão de hoje reiniciada');render(true);return}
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
document.addEventListener('input',function(ev){
 var t=ev.target;
 if(t.id==='essay'){var w=t.value.trim()?t.value.trim().split(/\s+/).length:0;$('#wc').textContent=w+' palavras'}
 if(t.id==='red-texto'&&S.red){S.red.texto=t.value;save();var rc=$('#red-cont');if(rc)rc.innerHTML=redContHtml()}
 if(t.id==='tok')IA.tok=t.value;
 if(t.dataset.pf){var pa=pendPorId(t.dataset.pf);if(pa){pa.frente=t.value;save()}}
 if(t.dataset.pv){var pb=pendPorId(t.dataset.pv);if(pb){pb.verso=t.value;save()}}
 if(t.id==='why')S.why=t.value;if(t.id==='plan')S.plan=t.value;
});
document.addEventListener('change',function(ev){
 var t=ev.target;
if(t.id==='red-disc'){var Rd=redUI();Rd.did=t.value;Rd.tid='';render(true)}
 if(t.id==='red-top'){redUI().tid=t.value;render(true)}
if(t.id==='mod-p')IA.p=t.value;
 if(t.id==='mod-f')IA.f=t.value;
 if(t.id==='hrs'){S.hrs=Math.max(10,+t.value||120);render(true)}
 if(t.id==='day'){S.day=Math.max(.5,+t.value||1.5);render(true)}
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
  :Promise.resolve(m.fn()).then(function(){return m.toast||'Removido'});
 ac.then(pronto,function(e){erro(e.message||'Não foi possível salvar.')});
});
document.addEventListener('close',function(ev){if(ev.target.id==='dlg'&&UI.modal){UI.modal=null;UI.erro=''}},true);
var recT=null;
function mic(b){
 var id=b.dataset.mic,st=$('#mst-'+id),ta=$('#'+id);
 if(recT){clearInterval(recT);recT=null;b.classList.remove('rec');
  if(!navigator.onLine){st.textContent='Áudio guardado, transcrição na volta da rede.';return}
  st.textContent='Transcrevendo...';
  setTimeout(function(){ta.value=(ta.value?ta.value+' ':'')+'[transcrição de exemplo] O termo de abertura autoriza o projeto, por isso fica na iniciação.';if(id==='why')S.why=ta.value;else S.plan=ta.value;st.textContent='Texto inserido. Corrija se precisar.'},700);return}
 var s=0;b.classList.add('rec');st.textContent='Gravando 0:00';
 recT=setInterval(function(){s++;st.textContent='Gravando 0:0'+Math.min(s,9)},1000);
}
function preencherArmazenamento(){
 var el=function(i){return document.getElementById(i)};
 if(!el('st-pers'))return;
 var o=SYNC.estado,i=redeInfo();
 el('st-rede').textContent=i.t;
 el('st-fila').textContent=(o.fila?o.fila+' evento(s) aguardando envio.':'Nada pendente.')+(CONT.pendentesEnvio()?' '+CONT.pendentesEnvio()+' arquivo(s) para enviar.':'')+(o.ultimo?' Último envio às '+o.ultimo.toLocaleTimeString('pt-BR',{hour:'2-digit',minute:'2-digit'})+'.':'');
 var p=DB.estado.persistente;
 el('st-pers').textContent=p===true?'Garantido. O navegador não apaga seus dados sozinho.':(p===false?'Não concedido pelo navegador. Instalar o app na tela inicial aumenta a chance de ser concedido.':'Este navegador não informa.');
 DB.uso().then(function(u){var e=el('st-uso');if(e)e.textContent=u?(u.usado/1048576).toFixed(1).replace('.',',')+' MB de '+(u.cota/1048576/1024).toFixed(1).replace('.',',')+' GB disponíveis':'Este navegador não informa.'});
 DB.dispositivo().then(function(d){var e=el('st-disp');if(e)e.textContent='Identificador '+d.slice(0,8)+', usado para evitar envios duplicados.'});
}
SYNC.onMudou(atualizarRede);
window.addEventListener('hashchange',function(){if(route()==='disciplinas')prepCarregar();if(route()==='ajustes')preencherArmazenamento();if(route()==='ajustes'||route()==='disciplinas'||route()==='redacao')iaCarregar()});
var antigo=null;try{antigo=JSON.parse(localStorage.getItem(KEY)||'null')}catch(e){}
DB.pronto.then(function(){return DB.get('estado')}).then(function(sv){
 var migrado=false;
 if(!sv&&antigo){sv=antigo;migrado=true}
 if(sv)for(var k in sv)S[k]=sv[k];
 delete S.off;delete S.pend;
 var mudou=false;
 if(sv&&sv.xpv!==2){S.xp=Math.max(0,(+sv.xp||0)-840);S.xpv=2;mudou=true}
 ['dom','resp','erros','dias','descansos','pend','ger','redacoes','gerD'].forEach(function(c){if(!S[c]||typeof S[c]!=='object'){S[c]=(c==='dom'||c==='ger'||c==='gerD')?{}:[];mudou=true}});
 if(S.red===undefined)S.red=null;
 if(S.diaMissao!==hoje()){zerarMissao();S.modo='integral';S.diaMissao=hoje();mudou=true}
 lastSaved=mudou?'':JSON.stringify(snapshot());
 if(migrado||mudou){lastSaved='';save();try{localStorage.removeItem(KEY)}catch(e){}}
 return SYNC.iniciar();
}).then(function(){return SRS.iniciar(CARDS)}).then(function(){return CONT.iniciar()}).catch(function(){}).then(function(){render(false);if(route()==='disciplinas')prepCarregar();if(route()==='ajustes')preencherArmazenamento();if(route()==='ajustes'||route()==='disciplinas'||route()==='redacao')iaCarregar()});
})();
