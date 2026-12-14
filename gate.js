(function(){
 var K='aprovacao-sefaz-acesso',T='aprovacao-sefaz-token';
 function ok(){try{return localStorage.getItem(K)==='1'&&!!localStorage.getItem(T)}catch(e){return false}}
 function boot(){['vendor/ts-fsrs.umd.js','vendor/fflate.umd.js','db.js','voz.js','sync.js','voz-ia.js','srs.js','conteudo.js','importar.js','prioridade.js','redacao-plano.js','pontos.js','agenda.js','aula.js','calculo.js','questoes.js','leitura.js','auto.js','limpeza.js','sincronia.js','historico.js','app.js'].reduce(function(p,src){return p.then(function(){return new Promise(function(ok,no){var s=document.createElement('script');s.src=src;s.onload=ok;s.onerror=no;document.body.appendChild(s)})})},Promise.resolve()).catch(function(){app.textContent='Falha ao carregar o app. Recarregue a página.'})}
 if('serviceWorker' in navigator){window.addEventListener('load',function(){navigator.serviceWorker.register('sw.js').catch(function(){})})}
 var app=document.getElementById('app');
 if(ok()){boot();return}
 app.innerHTML='<div class="gate"><form id="gf" autocomplete="off"><h1>Acesso restrito</h1><p>Digite o código para entrar.</p><input id="gc" type="password" autocapitalize="none" autocorrect="off" spellcheck="false" aria-label="Código de acesso" required><div class="err" id="ge" role="alert"></div><button type="submit">Entrar</button></form></div>';
 document.getElementById('gf').addEventListener('submit',function(ev){
  ev.preventDefault();
  var e=document.getElementById('ge'),code=document.getElementById('gc').value;
  e.textContent='';
  fetch('/api/unlock',{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify({code:code})})
   .then(function(r){return r.json().then(function(j){return [r.status,j]})})
   .then(function(a){
    if(a[0]===200&&a[1].ok){try{localStorage.setItem(K,'1');if(a[1].token)localStorage.setItem(T,a[1].token)}catch(x){} app.innerHTML='';boot()}
    else{e.textContent='Código incorreto.'}
   })
   .catch(function(){e.textContent='Sem conexão. O primeiro acesso precisa de internet.'});
 });
})();
