(function(){
 var K='aprovacao-sefaz-acesso';
 function ok(){try{return localStorage.getItem(K)==='1'}catch(e){return false}}
 function boot(){var s=document.createElement('script');s.src='app.js';document.body.appendChild(s);}
 if('serviceWorker' in navigator){window.addEventListener('load',function(){navigator.serviceWorker.register('sw.js').catch(function(){})})}
 if(navigator.storage&&navigator.storage.persist){navigator.storage.persist().catch(function(){})}
 if(ok()){boot();return}
 var app=document.getElementById('app');
 app.innerHTML='<div class="gate"><form id="gf" autocomplete="off"><h1>Acesso restrito</h1><p>Digite o código para entrar.</p><input id="gc" type="password" autocapitalize="none" autocorrect="off" spellcheck="false" aria-label="Código de acesso" required><div class="err" id="ge" role="alert"></div><button type="submit">Entrar</button></form></div>';
 document.getElementById('gf').addEventListener('submit',function(ev){
  ev.preventDefault();
  var e=document.getElementById('ge'),code=document.getElementById('gc').value;
  e.textContent='';
  fetch('/api/unlock',{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify({code:code})})
   .then(function(r){return r.json().then(function(j){return [r.status,j]})})
   .then(function(a){
    if(a[0]===200&&a[1].ok){try{localStorage.setItem(K,'1')}catch(x){} app.innerHTML='';boot()}
    else{e.textContent='Código incorreto.'}
   })
   .catch(function(){e.textContent='Sem conexão. O primeiro acesso precisa de internet.'});
 });
})();
