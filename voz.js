/* Voz nos campos de texto (menos a redação).
   Online com suporte: ditado do navegador (Web Speech API), com texto parcial ao vivo.
   Sem rede, sem ditado ou com erro de rede: grava o áudio (MediaRecorder), guarda no IndexedDB
   (store "audios") e transcreve no servidor (/api/transcrever) quando houver rede.
   O áudio nunca vai para o Supabase e é apagado do aparelho depois de transcrito. */
(function(){
'use strict';
var CFG={idioma:'pt-BR',segMs:150000,maxMs:480000,sliceMs:5000,tentativas:3,retryMs:30000};
var ST={sess:null,perm:null,msg:{},orig:{},lista:[],proc:false,hook:{},agendado:false,timer:null,retry:null,pronto:false,aplicando:{},aviso:'',opt:{},extra:{}};
var SVG='<svg class="ic" viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><rect x="9" y="3" width="6" height="11" rx="3"/><path d="M5 11a7 7 0 0 0 14 0M12 18v3"/></svg>';
var TXT={
 guardado:'Áudio guardado, transcrição quando a rede voltar',
 negada:'Permissão do microfone negada. Libere o microfone nas configurações do site e tente de novo.',
 semMic:'Não encontrei um microfone neste aparelho.',
 semSuporte:'Este navegador não permite usar o microfone. Digite o texto.',
 semFala:'Não ouvi nada. Toque no microfone e fale perto do aparelho.',
 inserido:'Texto inserido. Corrija se precisar.'
};
function esc(s){return String(s==null?'':s).replace(/[&<>"]/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]})}
function el(id){return document.getElementById(id)}
function SRC(){return window.SpeechRecognition||window.webkitSpeechRecognition||null}
function temGravacao(){return !!(navigator.mediaDevices&&navigator.mediaDevices.getUserMedia&&window.MediaRecorder)}
function suporte(){return {ditado:!!SRC(),gravacao:temGravacao()}}
function token(){try{return localStorage.getItem('aprovacao-sefaz-token')||''}catch(e){return ''}}
function col(){return DB.col('audios')}
function ctx(id){try{return ST.hook.ctx?String(ST.hook.ctx(id)):'global'}catch(e){return 'global'}}
function msg(id,t){ST.msg[id]=t;agendar()}
function mmss(ms){var s=Math.max(0,Math.floor(ms/1000));return Math.floor(s/60)+':'+('0'+(s%60)).slice(-2)}

/* ---------- Texto: pontuação falada, maiúscula e escrita no campo ---------- */
function pontuar(t){
 return String(t||'')
  .replace(/\s*\bponto de interrogação\b/gi,'?').replace(/\s*\bponto de exclamação\b/gi,'!')
  .replace(/\s*\bponto e vírgula\b/gi,';').replace(/\s*\bponto final\b/gi,'.').replace(/\s*\bvírgula\b/gi,',')
  .replace(/([.!?])\s+([a-zà-ú])/g,function(m,p,c){return p+' '+c.toUpperCase()})
  .replace(/([.!?,;])(?=[^\s.!?,;])/g,'$1 ').replace(/\s+/g,' ').trim();
}
function cap(t){return t?t.charAt(0).toUpperCase()+t.slice(1):t}
function junta(base,falado){
 var b=String(base||'').replace(/\s+$/,''),f=pontuar(falado);
 if(!f)return b;
 if(!b)return cap(f);
 return b+' '+(/[.!?]$/.test(b)?cap(f):f);
}
function escrever(id,texto,origem){
 var ta=el(id);if(!ta)return false;
 ta.value=texto;
 try{ta.dispatchEvent(new Event('input',{bubbles:true}))}catch(e){}
 if(origem&&ST.orig[id]!=='audio_transcrito')ST.orig[id]=origem;
 if(origem==='audio_transcrito')ST.orig[id]=origem;
 return true;
}
function origem(id){var ta=el(id);return ta&&ta.value.trim()&&ST.orig[id]?ST.orig[id]:null}
function limpar(id){
 if(ST.sess&&ST.sess.id===id)parar();
 delete ST.orig[id];delete ST.msg[id];agendar();
}

/* ---------- Sessão de ditado (Web Speech API) ---------- */
function ditado(id){
 var ta=el(id);if(!ta)return;
 var s={id:id,modo:'ditado',t0:Date.now(),base:ta.value,tinha:false,fim:false,parando:false,r:null,semFala:false};
 ST.sess=s;ST.msg[id]='';
 function nova(){
  var C=SRC(),r=new C();s.r=r;s.achou=false;s.semFala=false;
  r.lang=CFG.idioma;r.continuous=true;r.interimResults=true;r.maxAlternatives=1;
  r.onresult=function(ev){
   var t='';
   for(var i=0;i<ev.results.length;i++){var x=ev.results[i];t+=(x[0]&&x[0].transcript||'')+(x.isFinal?' ':'')}
   t=t.trim();if(!t)return;
   s.achou=true;s.tinha=true;ST.perm='granted';
   escrever(id,junta(s.base,t),'web_speech');
  };
  r.onerror=function(ev){
   var c=ev&&ev.error;
   if(c==='aborted')return;
   if(c==='no-speech'){s.semFala=true;s.parando=true;return}
   if(c==='not-allowed'||c==='service-not-allowed'){ST.perm='denied';msg(id,TXT.negada);encerrar(s);return}
   if(c==='audio-capture'){msg(id,TXT.semMic);encerrar(s);return}
   if(c==='network'){
    encerrar(s);
    if(temGravacao()){msg(id,'Sem conexão com o ditado. Gravando o áudio para transcrever depois.');gravar(id)}
    else msg(id,'Sem conexão com o serviço de ditado. Tente de novo quando a rede voltar.');
    return;
   }
   msg(id,'O ditado falhou ('+c+'). Tente de novo.');encerrar(s);
  };
  r.onend=function(){
   if(s.fim)return;
   if(s.parando){encerrar(s,true);return}
   // o navegador encerra sozinho depois de um silêncio: continua se ainda houve fala
   if(s.achou&&ST.sess===s){
    var ta2=el(id);s.base=ta2?ta2.value:s.base;
    try{nova();s.r.start();return}catch(e){}
   }
   encerrar(s,true);
  };
  return r;
 }
 try{nova().start()}catch(e){ST.sess=null;msg(id,'Não consegui iniciar o ditado. Tente de novo.');return}
 agendar();iniciarRelogio();
}
function encerrar(s,normal){
 if(s.fim)return;s.fim=true;
 try{s.r&&s.r.abort&&s.r.abort()}catch(e){}
 if(ST.sess===s)ST.sess=null;
 if(normal){
  if(s.tinha)ST.msg[s.id]=TXT.inserido;
  else if(s.semFala||!s.tinha)ST.msg[s.id]=TXT.semFala;
 }
 pararRelogio();agendar();
}

/* ---------- Gravação de áudio (offline, sem ditado ou erro de rede) ---------- */
function escolherMime(){
 var l=['audio/webm;codecs=opus','audio/webm','audio/mp4','audio/ogg;codecs=opus'];
 try{if(window.MediaRecorder&&MediaRecorder.isTypeSupported){for(var i=0;i<l.length;i++)if(MediaRecorder.isTypeSupported(l[i]))return l[i]}}catch(e){}
 return '';
}
function gravar(id){
 if(!temGravacao()){msg(id,TXT.semSuporte);return}
 var s={id:id,modo:'gravacao',t0:Date.now(),pedindo:true,fim:false,parando:false,seq:0,grupo:DB.uuid(),ctx:ctx(id),stream:null,rec:null,chunks:[],regId:null,cadeia:Promise.resolve(),segT:null,maxT:null,segIni:0,salvos:0,extra:ST.extra[id]||null};
 ST.sess=s;ST.msg[id]='';agendar();iniciarRelogio();
 navigator.mediaDevices.getUserMedia({audio:true}).then(function(stream){
  if(s.fim||s.parando){stream.getTracks().forEach(function(t){t.stop()});if(!s.fim)encerrarGrav(s);return}
  s.stream=stream;s.pedindo=false;ST.perm='granted';s.t0=Date.now();
  s.maxT=setTimeout(function(){s.limite=true;parar()},CFG.maxMs);
  segmento(s);agendar();
 }).catch(function(e){
  var n=e&&e.name;
  ST.sess=null;pararRelogio();s.fim=true;
  if(n==='NotAllowedError'||n==='SecurityError'||n==='PermissionDeniedError'){ST.perm='denied';msg(id,TXT.negada)}
  else if(n==='NotFoundError'||n==='OverconstrainedError'){msg(id,TXT.semMic)}
  else msg(id,'Não consegui abrir o microfone. Tente de novo.');
 });
}
function segmento(s){
 var mime=escolherMime(),rec;
 try{rec=mime?new MediaRecorder(s.stream,{mimeType:mime,audioBitsPerSecond:32000}):new MediaRecorder(s.stream)}
 catch(e){try{rec=new MediaRecorder(s.stream)}catch(e2){msg(s.id,'Não consegui gravar neste navegador.');encerrarGrav(s);return}}
 var seg={id:DB.uuid(),seq:s.seq++,chunks:[],t0:Date.now(),mime:rec.mimeType||mime||'audio/webm',rec:rec};
 s.seg=seg;s.rec=rec;
 function reg(estado){
  var blob=new Blob(seg.chunks,{type:seg.mime});
  return {id:seg.id,grupo:s.grupo,seq:seg.seq,campo:s.id,ctx:s.ctx,duracao:Math.round((Date.now()-seg.t0)/100)/10,em:new Date(seg.t0).toISOString(),estado:estado,mime:seg.mime,blob:blob,tentativas:0,via:s.extra||undefined};
 }
 function salvar(estado){s.cadeia=s.cadeia.then(function(){return col().put(reg(estado))}).catch(function(){});return s.cadeia}
 rec.ondataavailable=function(ev){if(ev.data&&ev.data.size){seg.chunks.push(ev.data);if(rec.state!=='inactive')salvar('gravando')}};
 rec.onstop=function(){
  clearTimeout(s.segT);
  var tam=seg.chunks.reduce(function(a,c){return a+c.size},0),curto=(Date.now()-seg.t0)<400;
  var fim=s.parando||s.fim;
  var p=(tam&&!curto)?salvar('pendente').then(function(){s.salvos++}):s.cadeia.then(function(){return col().del(seg.id)});
  p.then(function(){
   if(!fim&&s.stream){segmento(s);return}
   encerrarGrav(s);
  });
 };
 rec.onerror=function(){msg(s.id,'A gravação falhou. Tente de novo.');s.parando=true;try{rec.stop()}catch(e){encerrarGrav(s)}};
 try{rec.start(CFG.sliceMs)}catch(e){msg(s.id,'Não consegui gravar neste navegador.');encerrarGrav(s);return}
 s.segT=setTimeout(function(){try{if(rec.state!=='inactive')rec.stop()}catch(e){}},CFG.segMs);
}
function encerrarGrav(s){
 if(s.fim&&!s.stream)return;
 s.fim=true;clearTimeout(s.segT);clearTimeout(s.maxT);
 try{s.stream&&s.stream.getTracks().forEach(function(t){t.stop()})}catch(e){}
 s.stream=null;
 if(ST.sess===s)ST.sess=null;
 pararRelogio();
 if(!s.salvos){ST.msg[s.id]=TXT.semFala.replace('Não ouvi nada','Não captei áudio')}
 else if(s.limite)ST.msg[s.id]='Limite de '+Math.round(CFG.maxMs/60000)+' minutos. O áudio foi guardado.';
 recarregar().then(function(){agendar();processar()});
}

/* ---------- Controle ---------- */
function parar(){
 var s=ST.sess;if(!s)return;
 s.parando=true;
 if(s.modo==='ditado'){
  try{s.r.stop()}catch(e){encerrar(s,true);return}
  setTimeout(function(){if(!s.fim)encerrar(s,true)},3000);
 }else if(s.pedindo){/* o getUserMedia ainda responde; o then() encerra */}
 else{try{if(s.rec&&s.rec.state!=='inactive')s.rec.stop();else encerrarGrav(s)}catch(e){encerrarGrav(s)}}
 agendar();
}
function alternar(id){
 if(ST.sess&&ST.sess.id===id&&!ST.sess.parando){parar();return}
 if(ST.sess)parar();
 if(!el(id))return;
 ST.msg[id]='';
 var usaDitado=!!SRC()&&navigator.onLine!==false&&!CFG.soGravar;
 if(usaDitado)ditado(id);
 else if(temGravacao())gravar(id);
 else msg(id,TXT.semSuporte);
 agendar();
}
function iniciarRelogio(){if(!ST.timer)ST.timer=setInterval(agendar,500)}
function pararRelogio(){if(ST.timer&&!ST.sess){clearInterval(ST.timer);ST.timer=null}}

/* ---------- Fila de áudios guardados ---------- */
function meta(r){return {id:r.id,grupo:r.grupo,seq:r.seq,campo:r.campo,ctx:r.ctx,duracao:r.duracao,em:r.em,estado:r.estado,tentativas:r.tentativas||0,erro:r.erro||'',texto:r.texto||'',tamanho:r.blob?r.blob.size:0,recuperado:!!r.recuperado,via:r.via?(r.via.tipo||'via'):''}}
function recarregar(){
 return col().todos().then(function(l){
  ST.lista=l.map(meta).sort(function(a,b){return a.em<b.em?-1:a.em>b.em?1:a.seq-b.seq});
 }).catch(function(){ST.lista=[]});
}
function put(r){return col().put(r)}
function lerBase64(blob){
 return new Promise(function(ok,no){
  var f=new FileReader();
  f.onload=function(){var s=String(f.result||'');ok(s.slice(s.indexOf(',')+1))};
  f.onerror=function(){no(f.error)};
  f.readAsDataURL(blob);
 });
}
// Escreve o texto transcrito no campo se ele existe e está no mesmo contexto; senão guarda para o usuário aplicar.
function aplicar(r,texto){
 if(r.via&&window.VIA&&VIA.recebeu){return Promise.resolve(VIA.recebeu(r,texto)).then(function(){return col().del(r.id)},function(){r.estado='falhou';r.erro='Não consegui guardar a transcrição.';return put(r)})}
 var ta=el(r.campo);
 if(ta&&ctx(r.campo)===r.ctx){
  var base=ta.value.trim();
  escrever(r.campo,base?base+' '+texto:cap(texto),'audio_transcrito');
  ST.msg[r.campo]=TXT.inserido;
  return col().del(r.id);
 }
 r.estado='transcrito';r.texto=texto;r.blob=null;
 return put(r);
}
function aplicarGuardados(){
 ST.lista.forEach(function(m){
  if(m.estado!=='transcrito'||!m.texto||ST.aplicando[m.id])return;
  var ta=el(m.campo);
  if(!ta||ctx(m.campo)!==m.ctx)return;
  ST.aplicando[m.id]=true;
  col().get(m.id).then(function(r){if(r)return aplicar(r,r.texto)}).then(recarregar).then(function(){delete ST.aplicando[m.id];agendar()});
 });
}
function pendentes(){return ST.lista.filter(function(a){return a.estado==='pendente'||a.estado==='transcrevendo'})}
function agendarRetry(ms){
 if(ST.retry)return;
 ST.retry=setTimeout(function(){ST.retry=null;processar()},ms||CFG.retryMs);
}
function processar(){
 if(ST.proc)return Promise.resolve();
 if(navigator.onLine===false||!token())return Promise.resolve();
 ST.proc=true;
 return recarregar().then(function(){
  var ids=ST.lista.filter(function(a){return a.estado==='pendente'}).map(function(a){return a.id});
  var parou=false;
  return ids.reduce(function(p,id){
   return p.then(function(){if(parou)return;return um(id).then(function(r){if(r==='parar')parou=true})});
  },Promise.resolve()).then(function(){return recarregar()}).then(function(){
   if(parou&&ST.lista.some(function(a){return a.estado==='pendente'}))agendarRetry();
  });
 }).catch(function(){}).then(function(){ST.proc=false;agendar()});
}
// Transcreve um áudio. Devolve 'parar' quando vale esperar (rede caiu, token, servidor com problema).
function um(id){
 return col().get(id).then(function(r){
  if(!r||!r.blob||r.estado!=='pendente')return null;
  r.estado='transcrevendo';
  return put(r).then(recarregar).then(function(){agendar();return lerBase64(r.blob)}).then(function(b64){
   return fetch('/api/transcrever',{method:'POST',headers:{'content-type':'application/json','x-token':token()},body:JSON.stringify({audio:b64,mime:r.mime,duracao:r.duracao})});
  }).then(function(resp){
   return resp.json().catch(function(){return {ok:false,erro:'resposta_invalida',mensagem:'Resposta inválida do servidor.'}}).then(function(j){return {status:resp.status,j:j||{}}});
  },function(){
   // sem rede: volta para pendente e espera
   r.estado='pendente';return put(r).then(function(){return 'rede'});
  }).then(function(x){
   if(x==='rede')return 'parar';
   var j=x.j;
   if(x.status===401){r.estado='pendente';ST.aviso='O código de acesso expirou neste aparelho. Entre de novo.';return put(r).then(function(){return 'parar'})}
   if(j.ok){
    var t=String(j.texto||'').trim();
    if(!t){ST.msg[r.campo]='Não consegui entender o áudio.';return col().del(r.id).then(function(){return null})}
    ST.aviso='';
    return aplicar(r,t).then(function(){return null});
   }
   if(j.erro==='sem_token'){r.estado='pendente';ST.aviso=j.mensagem||'';return put(r).then(function(){return 'parar'})}
   ST.aviso='';
   r.tentativas=(r.tentativas||0)+1;r.erro=j.mensagem||'Falha na transcrição.';
   var def=(x.status===413||x.status===400);
   r.estado=(def||r.tentativas>=CFG.tentativas)?'falhou':'pendente';
   return put(r).then(function(){return r.estado==='pendente'?'parar':null});
  });
 });
}

/* ---------- Interface ---------- */
function statusTexto(id){
 var s=ST.sess;
 if(s&&s.id===id){
  if(s.pedindo)return 'Aguardando a permissão do microfone...';
  var t=mmss(Date.now()-s.t0);
  return s.parando?'Finalizando...':(s.modo==='ditado'?'Ouvindo ':'Gravando ')+t+'. Toque para parar.';
 }
 var c=ctx(id),mine=ST.lista.filter(function(a){return a.campo===id&&a.ctx===c});
 if(mine.some(function(a){return a.estado==='transcrevendo'}))return 'Transcrevendo...';
 var op=ST.opt[id]||{};
 if(mine.some(function(a){return a.estado==='pendente'||a.estado==='gravando'}))return navigator.onLine===false||!token()?(op.guardado||TXT.guardado):(op.instantes||'Áudio guardado, transcrição em instantes.');
 if(mine.some(function(a){return a.estado==='falhou'}))return 'Não consegui transcrever o áudio. Ele segue guardado, veja em Ajustes.';
 if(ST.msg[id])return ST.msg[id];
 return op.ocioso!==undefined?op.ocioso:'Voz';
}
function caixa(id,ph,val){
 var aviso=SRC()?'':'<p class="src mic-aviso" id="mav-'+id+'">Este navegador não tem ditado. O áudio é gravado e transcrito no servidor.</p>';
 return '<div class="mic-row"><textarea id="'+id+'" class="input" aria-label="'+esc(ph)+'" placeholder="'+esc(ph)+'">'+esc(val||'')+'</textarea><div><button type="button" class="mic" data-mic="'+id+'" aria-label="Gravar áudio" aria-pressed="false">'+SVG+'</button></div></div><div class="mst" id="mst-'+id+'" role="status" aria-live="polite">'+esc(statusTexto(id))+'</div>'+aviso;
}
function permTexto(){
 if(ST.perm==='granted')return ['Concedida','ok'];
 if(ST.perm==='denied')return ['Negada. Libere o microfone nas configurações do site no Chrome.','bad'];
 if(ST.perm==='prompt')return ['Será pedida no primeiro uso.',''];
 return ['O navegador não informa. Será pedida no primeiro uso.',''];
}
function corpoHtml(){
 var sp=suporte(),pm=permTexto(),pen=ST.lista.filter(function(a){return a.estado==='pendente'||a.estado==='gravando'}),tr=ST.lista.filter(function(a){return a.estado==='transcrevendo'}),fa=ST.lista.filter(function(a){return a.estado==='falhou'}),gu=ST.lista.filter(function(a){return a.estado==='transcrito'});
 var chip=function(ok,t,f){return '<span class="chip '+(ok?'ok':'warn')+'">'+(ok?t:f)+'</span>'};
 var h='<div class="row"><div><b>Ditado do navegador</b><div class="muted" style="font-size:13px" id="vz-ditado">'+(sp.ditado?'Disponível (reconhecimento de fala do Chrome, precisa de rede).':'Indisponível neste navegador. O microfone grava o áudio e o servidor transcreve.')+'</div></div>'+chip(sp.ditado,'Disponível','Indisponível')+'</div>';
 h+='<div class="row"><div><b>Gravação de áudio</b><div class="muted" style="font-size:13px" id="vz-grav">'+(sp.gravacao?'Disponível. Serve para falar sem rede: o áudio fica guardado e é transcrito depois.':'Indisponível neste navegador.')+'</div></div>'+chip(sp.gravacao,'Disponível','Indisponível')+'</div>';
 h+='<div class="row"><div><b>Permissão do microfone</b><div class="muted" style="font-size:13px" id="vz-perm">'+esc(pm[0])+'</div></div></div>';
 var n=pen.length+tr.length,linhas=[];
 if(pen.length)linhas.push(pen.length+' aguardando transcrição');
 if(tr.length)linhas.push(tr.length+' transcrevendo');
 if(fa.length)linhas.push(fa.length+' com falha');
 var obs=ST.aviso?' '+esc(ST.aviso):(pen.length&&navigator.onLine===false?' Sem rede agora: a transcrição começa quando ela voltar.':'');
 h+='<div class="row"><div><b>Áudios guardados</b><div class="muted" style="font-size:13px" id="vz-pend" data-n="'+n+'">'+(linhas.length?esc(linhas.join(', '))+'.':'Nenhum áudio pendente.')+obs+'</div></div>'+(pen.length?'<button class="btn" type="button" data-vz="agora" id="vz-agora">Transcrever agora</button>':'')+'</div>';
 if(window.VIA&&VIA.linhaAjustes)h+=VIA.linhaAjustes(ST.lista);
 fa.forEach(function(a){h+='<div class="row"><div><b>Falha na transcrição</b><div class="muted" style="font-size:13px">'+esc(a.erro||'Não foi possível transcrever.')+' Áudio de '+Math.round(a.duracao)+' s.</div></div><div class="reg-a"><button class="btn" type="button" data-vz="tentar:'+a.id+'">Tentar de novo</button><button class="btn ghost" type="button" data-vz="descartar:'+a.id+'">Descartar</button></div></div>'});
 gu.forEach(function(a){h+='<div class="row vz-texto"><div><b>Texto transcrito sem campo</b><div class="muted" style="font-size:13px">O campo onde você falou já não está na tela. Copie o texto se quiser usar.</div><p style="margin-top:6px">'+esc(a.texto)+'</p></div><div class="reg-a"><button class="btn" type="button" data-vz="copiar:'+a.id+'">Copiar</button><button class="btn ghost" type="button" data-vz="descartar:'+a.id+'">Descartar</button></div></div>'});
 return h;
}
// Cartão de Ajustes. `extra` traz linhas que o app quer manter no mesmo cartão.
function cartao(extra){
 return '<section class="card" id="vz-card"><div class="card-h"><h2 class="h2">Voz e offline</h2></div><div class="list" id="vz-corpo">'+corpoHtml()+'</div><div class="list">'+(extra||'')+'</div></section>';
}
function paint(){
 ST.agendado=false;
 var bs=document.querySelectorAll('[data-mic]');
 for(var i=0;i<bs.length;i++){
  var b=bs[i],id=b.dataset.mic,ativo=!!(ST.sess&&ST.sess.id===id);
  if(b.classList.contains('rec')!==ativo)b.classList.toggle('rec',ativo);
  var pr=ativo?'true':'false';if(b.getAttribute('aria-pressed')!==pr)b.setAttribute('aria-pressed',pr);
  var lb=ativo?'Parar a gravação':((ST.opt[id]&&ST.opt[id].rot)||'Gravar áudio');if(b.getAttribute('aria-label')!==lb)b.setAttribute('aria-label',lb);
  var st=el('mst-'+id),tx=statusTexto(id);
  if(st){if(st.textContent!==tx)st.textContent=tx;var lv=ativo?'off':'polite';if(st.getAttribute('aria-live')!==lv)st.setAttribute('aria-live',lv)}
 }
 var c=el('vz-corpo');
 if(c){var h=corpoHtml();if(c._h!==h){c.innerHTML=h;c._h=h}}
 if(ST.pronto)aplicarGuardados();
}
function agendar(){if(ST.agendado)return;ST.agendado=true;setTimeout(paint,0)}

document.addEventListener('click',function(ev){
 var b=ev.target.closest&&ev.target.closest('[data-vz]');if(!b)return;
 var a=b.dataset.vz.split(':'),acao=a[0],id=a[1];
 if(acao==='agora'){ST.aviso='';processar();return}
 col().get(id).then(function(r){
  if(acao==='descartar')return col().del(id);
  if(acao==='tentar'&&r){r.estado='pendente';r.tentativas=0;r.erro='';return put(r)}
  if(acao==='copiar'&&r){try{navigator.clipboard.writeText(r.texto).then(function(){ST.aviso='Texto copiado.';agendar()},function(){})}catch(e){}}
 }).then(recarregar).then(function(){agendar();if(acao==='tentar')processar()});
});

function ligar(h){ST.hook=h||{}}
function iniciar(){
 try{if(navigator.permissions&&navigator.permissions.query){navigator.permissions.query({name:'microphone'}).then(function(p){ST.perm=p.state;p.onchange=function(){ST.perm=p.state;agendar()};agendar()},function(){})}}catch(e){}
 return DB.pronto.then(function(){return col().todos()}).then(function(l){
  // áudio que ficou "gravando" ou "transcrevendo" por causa de um recarregamento volta para a fila
  var ps=[];
  l.forEach(function(r){
   if(r.estado==='gravando'||r.estado==='transcrevendo'){
    if(!r.blob||!r.blob.size){ps.push(col().del(r.id));return}
    r.recuperado=r.estado==='gravando';r.estado='pendente';ps.push(put(r));
   }
  });
  return Promise.all(ps);
 }).then(recarregar).then(function(){ST.pronto=true;agendar();processar()}).catch(function(){ST.pronto=true});
}
window.addEventListener('online',function(){agendar();processar()});
window.addEventListener('offline',agendar);
document.addEventListener('visibilitychange',function(){
 if(document.hidden){if(ST.sess)parar()}else{processar()}
});
window.addEventListener('hashchange',function(){if(ST.sess)parar();agendar()});
window.addEventListener('pagehide',function(){if(ST.sess)parar()});
try{new MutationObserver(agendar).observe(document.body,{childList:true,subtree:true})}catch(e){}
setInterval(function(){if(pendentes().length)processar()},60000);

function opcoes(id,o){ST.opt[id]=o||{}}
function extra(id,o){if(o)ST.extra[id]=o;else delete ST.extra[id]}
window.VOZ={opcoes:opcoes,extra:extra,atualizar:agendar,config:CFG,suporte:suporte,alternar:alternar,parar:parar,limpar:limpar,origem:origem,caixa:caixa,cartao:cartao,ligar:ligar,
 processar:processar,estado:function(){return {sessao:ST.sess?{id:ST.sess.id,modo:ST.sess.modo}:null,perm:ST.perm,lista:ST.lista.slice()}},
 pronto:iniciar()};
})();
