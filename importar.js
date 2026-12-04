/* Importação de zip e pastas. A hierarquia de pastas vira o catálogo:
   1º nível = disciplina, 2º nível = tópico, níveis mais fundos pertencem ao mesmo tópico (o caminho vira prefixo do nome do arquivo).
   Arquivo solto dentro da pasta da disciplina vai para o tópico "Geral"; arquivo solto na raiz vai para o grupo "Sem tópico".
   O zip é aberto entrada por entrada (diretório central + fatias do arquivo), sem carregar o zip inteiro na memória (fflate só descompacta).
   Nada aqui chama IA: os arquivos ficam aguardando leitura (lido:false) até o botão "Ler com a IA".
   A parte pura (analisar) também roda no Node, para teste. */
(function(raiz){
'use strict';
var TIPOS={pdf:1,txt:1,md:1};
var TAM_MAX=50*1024*1024;
var SISTEMA=/^(__macosx|\.ds_store|thumbs\.db|desktop\.ini|\.git|\.svn)$/i;

function nfc(s){try{return String(s).normalize('NFC')}catch(e){return String(s)}}
function semAcento(s){return String(s||'').normalize('NFD').replace(/[̀-ͯ]/g,'').toLowerCase().replace(/\s+/g,' ').trim()}
function extDe(nome){var m=/\.([a-z0-9]+)$/i.exec(nome||'');return m?m[1].toLowerCase():''}

/* Prefixo de ordenação: "01 - ", "1_", "2) ", "3.1 ". Vira número de ordem e some do nome exibido. */
var PREFIXO=/^\s*(\d{1,3}(?:\.\d{1,3})*)\s*(?:[-_.–—)]+\s*|\s+)(?=\S)/;
function separarPrefixo(nome){
 var m=PREFIXO.exec(nome);
 if(!m)return {nome:nome.trim(),n:null};
 var partes=m[1].split('.').map(Number);
 return {nome:nome.slice(m[0].length).trim(),n:partes[0]*1000+(partes[1]||0)};
}

/* Caminhos que não são material: sistema, ocultos, arquivos temporários do Office. Somem sem aviso. */
function ehSistema(segs){
 for(var i=0;i<segs.length;i++){var s=segs[i];if(SISTEMA.test(s)||s.charAt(0)==='.'||s.indexOf('~$')===0)return true}
 return false;
}

/* itens: [{caminho, tamanho}]. Devolve o plano da hierarquia, sem tocar em nada. */
function analisar(itens){
 var lista=[],ignorados=[];
 (itens||[]).forEach(function(it,i){
  var c=nfc(String(it.caminho||'')).replace(/\\/g,'/').replace(/^(\.\/)+/,'').replace(/^\/+/,'');
  if(!c||/\/$/.test(c))return;                       // pasta
  var segs=c.split('/').filter(function(x){return x!==''&&x!=='.'});
  if(!segs.length||ehSistema(segs))return;
  lista.push({i:i,segs:segs,caminho:segs.join('/'),tamanho:it.tamanho||0,item:it});
 });
 // Invólucro: uma única pasta na raiz que só contém pastas (nenhum arquivo direto nela).
 var envelope=null;
 if(lista.length){
  var r0=lista[0].segs[0];
  if(lista.every(function(x){return x.segs.length>=3&&x.segs[0]===r0})){envelope=r0;lista.forEach(function(x){x.segs=x.segs.slice(1)})}
 }
 var D={},ordemD=[],soltos=[];
 lista.forEach(function(x){
  var nomeArq=x.segs[x.segs.length-1],tipo=extDe(nomeArq);
  var caminho=x.segs.join('/');
  if(!TIPOS[tipo]){ignorados.push({caminho:caminho,motivo:tipo==='zip'?'zip dentro de zip não é aberto':(tipo?'formato não aceito (.'+tipo+')':'sem extensão, formato não aceito')});return}
  if(x.tamanho>TAM_MAX){ignorados.push({caminho:caminho,motivo:'maior que 50 MB'});return}
  if(x.tamanho===0){ignorados.push({caminho:caminho,motivo:'arquivo vazio'});return}
  var d=x.segs.length;
  if(d===1){soltos.push({caminho:caminho,nome:nomeArq,tamanho:x.tamanho,item:x.item});return}
  var sd=separarPrefixo(x.segs[0]);
  if(!sd.nome)sd={nome:x.segs[0],n:null};
  var kd=semAcento(sd.nome),disc=D[kd];
  if(!disc){disc=D[kd]={nome:sd.nome,n:sd.n,ordemChegada:ordemD.length,T:{},ordemT:[]};ordemD.push(kd)}
  else if(disc.n===null&&sd.n!==null)disc.n=sd.n;
  var topNome,topN=null,exibido;
  if(d===2){topNome='Geral';exibido=nomeArq}
  else{
   var st=separarPrefixo(x.segs[1]);if(!st.nome)st={nome:x.segs[1],n:null};
   topNome=st.nome;topN=st.n;
   exibido=x.segs.slice(2).join('/');
  }
  var kt=semAcento(topNome),top=disc.T[kt];
  if(!top){top=disc.T[kt]={nome:topNome,n:topN,ordemChegada:disc.ordemT.length,arquivos:[]};disc.ordemT.push(kt)}
  else if(top.n===null&&topN!==null)top.n=topN;
  top.arquivos.push({caminho:caminho,nome:exibido,tamanho:x.tamanho,item:x.item});
 });
 function cmp(a,b){
  var na=a.n===null?Infinity:a.n,nb=b.n===null?Infinity:b.n;
  if(na!==nb)return na<nb?-1:1;
  return String(a.nome).localeCompare(String(b.nome),'pt-BR',{numeric:true})||a.ordemChegada-b.ordemChegada;
 }
 var discs=ordemD.map(function(k){var d=D[k];return {nome:d.nome,n:d.n,ordemChegada:d.ordemChegada,topicos:d.ordemT.map(function(kt){var t=d.T[kt];t.arquivos.sort(function(a,b){return String(a.nome).localeCompare(String(b.nome),'pt-BR',{numeric:true})});return t}).sort(cmp)}}).sort(cmp);
 var total=soltos.length+discs.reduce(function(s,d){return s+d.topicos.reduce(function(a,t){return a+t.arquivos.length},0)},0);
 return {disciplinas:discs,soltos:soltos,ignorados:ignorados,envelope:envelope,total:total};
}

/* Texto do resumo final. */
function resumoTexto(r){
 var p=[];
 var n=r.arquivos;
 p.push(plural(r.disciplinas,'disciplina','disciplinas')+', '+plural(r.topicos,'tópico','tópicos')+', '+plural(n,'arquivo','arquivos'));
 var fim=p.join('')+(r.soltos?' ('+plural(r.soltos,'solto na raiz, em Sem tópico','soltos na raiz, em Sem tópico')+')':'');
 if(!n&&!r.duplicados&&!r.falhas.length&&!r.ignorados.length)fim='Nenhum arquivo para importar.';
 if(r.duplicados)fim+='. '+plural(r.duplicados,'já estava no aparelho','já estavam no aparelho');
 if(r.ignorados.length)fim+='; '+plural(r.ignorados.length,'ignorado','ignorados')+': '+limita(r.ignorados.map(function(x){return x.caminho+' ('+x.motivo+')'}));
 if(r.falhas.length)fim+='. Falhou: '+limita(r.falhas.map(function(x){return x.caminho+' ('+x.motivo+')'}));
 return fim+(/[.)]$/.test(fim)?'':'.');
}
function plural(n,u,p){return n+' '+(n===1?u:p)}
function limita(l){return l.slice(0,5).join(', ')+(l.length>5?' e mais '+(l.length-5):'')}

/* ---------- Zip: leitura do diretório central e de uma entrada por vez ---------- */
// CP850 (parte alta), para zips antigos do Windows sem a marca de UTF-8 nos nomes.
var CP850='ÇüéâäàåçêëèïîìÄÅÉæÆôöòûùÿÖÜø£Ø×ƒáíóúñÑªº¿®¬½¼¡«»░▒▓│┤ÁÂÀ©╣║╗╝¢¥┐└┴┬├─┼ãÃ╚╔╩╦╠═╬¤ðÐÊËÈıÍÎÏ┘┌█▄¦Ì▀ÓßÔÒõÕµþÞÚÛÙýÝ¯´­±‗¾¶§÷¸°¨·¹³²■ ';
function nomeDoZip(bytes,utf8){
 if(utf8)return nfc(new TextDecoder('utf-8').decode(bytes));
 try{return nfc(new TextDecoder('utf-8',{fatal:true}).decode(bytes))}catch(e){}
 var s='';for(var i=0;i<bytes.length;i++){var b=bytes[i];s+=b<128?String.fromCharCode(b):CP850.charAt(b-128)}
 return nfc(s);
}
function u16(b,o){return b[o]|(b[o+1]<<8)}
function u32(b,o){return (b[o]|(b[o+1]<<8)|(b[o+2]<<16)|(b[o+3]<<24))>>>0}
function ler(blob,a,b){return blob.slice(a,b).arrayBuffer().then(function(x){return new Uint8Array(x)})}

function abrirZip(file,fflate){
 var tam=file.size;
 if(tam<22)return Promise.reject(new Error('Arquivo zip vazio ou corrompido.'));
 var n=Math.min(tam,65557);
 return ler(file,tam-n,tam).then(function(tail){
  var i=-1;
  for(var k=tail.length-22;k>=0;k--){if(tail[k]===0x50&&tail[k+1]===0x4b&&tail[k+2]===5&&tail[k+3]===6){i=k;break}}
  if(i<0)throw new Error('Não parece um zip válido (diretório central não encontrado).');
  var total=u16(tail,i+10),cdTam=u32(tail,i+12),cdOff=u32(tail,i+16);
  if(total===0xffff||cdTam===0xffffffff||cdOff===0xffffffff)throw new Error('Zip grande demais (formato zip64). Divida em zips menores.');
  if(cdOff+cdTam>tam)throw new Error('Zip corrompido (diretório central fora do arquivo).');
  return ler(file,cdOff,cdOff+cdTam).then(function(cd){
   var itens=[],o=0;
   while(o+46<=cd.length&&u32(cd,o)===0x02014b50){
    var flags=u16(cd,o+8),metodo=u16(cd,o+10),csize=u32(cd,o+20),usize=u32(cd,o+24),nl=u16(cd,o+28),el=u16(cd,o+30),cl=u16(cd,o+32),loc=u32(cd,o+42);
    var nome=nomeDoZip(cd.subarray(o+46,o+46+nl),!!(flags&0x800));
    o+=46+nl+el+cl;
    if(/\/$/.test(nome))continue;
    itens.push({caminho:nome,tamanho:usize,cifrado:!!(flags&1),metodo:metodo,csize:csize,loc:loc});
   }
   itens.forEach(function(it){it.abrir=function(){return abrirEntrada(file,it,fflate)}});
   return itens;
  });
 });
}
function abrirEntrada(file,it,fflate){
 if(it.cifrado)return Promise.reject(new Error('protegido por senha'));
 if(it.metodo!==0&&it.metodo!==8)return Promise.reject(new Error('compressão não suportada no zip'));
 return ler(file,it.loc,it.loc+30).then(function(h){
  if(u32(h,0)!==0x04034b50)throw new Error('entrada corrompida no zip');
  var ini=it.loc+30+u16(h,26)+u16(h,28);
  return ler(file,ini,ini+it.csize);
 }).then(function(dados){
  var out=it.metodo===0?dados:fflate.inflateSync(dados);
  if(out.length!==it.tamanho)throw new Error('entrada corrompida no zip');
  return new Blob([out]);
 });
}

/* ---------- Pastas ---------- */
function itensDeLista(files){
 var out=[];
 Array.prototype.forEach.call(files,function(f){
  out.push({caminho:f.webkitRelativePath||f.name,tamanho:f.size,abrir:function(){return Promise.resolve(f)}});
 });
 return out;
}
// Arrastar pasta no desktop: precisa ler as entradas ainda dentro do evento de soltar.
function coletarDrop(dt){
 var raizes=[];
 if(dt.items){for(var i=0;i<dt.items.length;i++){var e=dt.items[i].webkitGetAsEntry&&dt.items[i].webkitGetAsEntry();if(e)raizes.push(e)}}
 if(!raizes.length)return Promise.resolve(itensDeLista(dt.files||[]));
 var out=[];
 function lerLote(reader){return new Promise(function(ok,no){reader.readEntries(ok,no)})}
 function visitar(e,pre){
  if(e.isFile)return new Promise(function(ok,no){e.file(function(f){out.push({caminho:pre+e.name,tamanho:f.size,abrir:function(){return Promise.resolve(f)}});ok()},no)});
  var r=e.createReader(),todos=[];
  function mais(){return lerLote(r).then(function(l){if(!l.length)return;todos=todos.concat(Array.prototype.slice.call(l));return mais()})}
  return mais().then(function(){return todos.reduce(function(p,c){return p.then(function(){return visitar(c,pre+e.name+'/')})},Promise.resolve())});
 }
 return raizes.reduce(function(p,e){return p.then(function(){return visitar(e,'')})},Promise.resolve()).then(function(){return out});
}

/* ---------- Importação ---------- */
// fontes: lista de itens {caminho,tamanho,abrir} de uma só origem (um zip, uma pasta, ou arquivos soltos).
function importarFonte(fonte,cb,acc){
 var CONT=raiz.CONT,plano=analisar(fonte);
 acc.ignorados=acc.ignorados.concat(plano.ignorados);
 var fila=[];
 plano.disciplinas.forEach(function(d){d.topicos.forEach(function(t){t.arquivos.forEach(function(a){fila.push({d:d,t:t,a:a})})})});
 plano.soltos.forEach(function(a){fila.push({d:null,t:null,a:a})});
 acc.total+=fila.length;
 var cacheD={},cacheT={},stArq=null;
 function um(i){
  if(i>=fila.length)return Promise.resolve();
  var f=fila[i],a=f.a;
  function relata(msg){if(cb)cb({n:acc.feitos+1,total:acc.total,arquivo:a.caminho,disciplina:f.d?f.d.nome:'Sem tópico',msg:msg||''})}
  relata();
  return Promise.resolve().then(function(){
   if(!f.d){return (stArq?Promise.resolve(stArq):CONT.semTopico().then(function(t){stArq=t;return t})).then(function(t){return {tid:t.id,classif:'pendente'}})}
   var kd=semAcento(f.d.nome);
   var pd=cacheD[kd]?Promise.resolve(cacheD[kd]):CONT.garantirDisciplina(f.d.nome).then(function(r){cacheD[kd]=r.d;if(r.novo)acc.novasDisc++;return r.d});
   return pd.then(function(d){
    var kt=d.id+'|'+semAcento(f.t.nome);
    var pt=cacheT[kt]?Promise.resolve(cacheT[kt]):CONT.garantirTopico(d.id,f.t.nome).then(function(r){cacheT[kt]=r.t;if(r.novo)acc.novosTop++;return r.t});
    return pt.then(function(t){return {tid:t.id,disc:d.id}});
   });
  }).then(function(dest){
   return a.item.abrir().then(function(blob){
    return CONT.importar(blob,dest.tid,function(t){relata(t)},{nome:a.nome,classif:dest.classif});
   }).then(function(reg){
    acc.feitos++;acc.arquivos++;
    var k=f.d?semAcento(f.d.nome):'';
    if(f.d){acc.discsImp[k]=1;acc.topsImp[dest.tid]=1}else acc.soltos++;
    return reg;
   });
  }).catch(function(e){
   acc.feitos++;
   if(e&&e.codigo==='duplicado')acc.duplicados++;
   else acc.falhas.push({caminho:a.caminho,motivo:(e&&e.message||'falha').replace(a.nome+': ','').replace(a.caminho+': ','').replace(/\.$/,'')});
  }).then(function(){return um(i+1)});
 }
 return um(0);
}

/* Entrada principal. files: FileList/array vindo do seletor (zips, arquivos soltos, ou pasta com webkitRelativePath)
   ou itens já prontos (arrastar). Processa uma origem por vez; cada zip tem a sua própria regra de invólucro. */
function importar(origem,cb){
 var CONT=raiz.CONT,fflate=raiz.fflate;
 var acc={feitos:0,total:0,arquivos:0,duplicados:0,soltos:0,novasDisc:0,novosTop:0,ignorados:[],falhas:[],discsImp:{},topsImp:{}};
 var fontes=[],pasta=[],soltosL=[];
 var arr=Array.isArray(origem)?origem:Array.prototype.slice.call(origem||[]);
 arr.forEach(function(x){
  if(x&&typeof x.abrir==='function'){pasta.push(x);return}               // item pronto (arrastar)
  var rel=x.webkitRelativePath;
  if(rel){pasta.push({caminho:rel,tamanho:x.size,abrir:function(){return Promise.resolve(x)}});return}
  if(/\.zip$/i.test(x.name)||x.type==='application/zip'||x.type==='application/x-zip-compressed')fontes.push({zip:x});
  else soltosL.push({caminho:x.name,tamanho:x.size,abrir:function(){return Promise.resolve(x)}});
 });
 if(pasta.length)fontes.push({itens:pasta});
 if(soltosL.length)fontes.push({itens:soltosL});
 function fim(){
  var r={disciplinas:Object.keys(acc.discsImp).length,topicos:Object.keys(acc.topsImp).length,arquivos:acc.arquivos,soltos:acc.soltos,duplicados:acc.duplicados,ignorados:acc.ignorados,falhas:acc.falhas,novasDisc:acc.novasDisc,novosTop:acc.novosTop};
  r.texto=resumoTexto(r);return r;
 }
 return fontes.reduce(function(p,fo){
  return p.then(function(){
   if(!fo.zip)return importarFonte(fo.itens,cb,acc);
   if(cb)cb({n:acc.feitos+1,total:acc.total,arquivo:fo.zip.name,disciplina:'',msg:'Abrindo o zip'});
   return abrirZip(fo.zip,fflate).then(function(itens){return importarFonte(itens,cb,acc)},function(e){acc.falhas.push({caminho:fo.zip.name,motivo:e&&e.message||'zip inválido'})});
  });
 },Promise.resolve()).then(fim);
}

var API={analisar:analisar,separarPrefixo:separarPrefixo,resumoTexto:resumoTexto,abrirZip:abrirZip,itensDeLista:itensDeLista,coletarDrop:coletarDrop,importar:importar,semAcento:semAcento};
if(typeof module!=='undefined'&&module.exports)module.exports=API;
else raiz.IMP=API;
})(typeof window!=='undefined'?window:globalThis);
