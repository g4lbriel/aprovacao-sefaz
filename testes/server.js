// Servidor de teste local: estáticos + funções /api (como no Vercel) + Supabase falso.
const http=require('http'),fs=require('fs'),path=require('path'),crypto=require('crypto');
const ROOT=process.env.REPO||require('path').resolve(__dirname,'..');const P=+(process.env.PORT||4100);
const fake={cfg:null,eventos:new Map(),estado:{},cards:{},disc:{},top:{},arq:{},tre:{},storage:{},chamadas:0,falhar:false,atraso:0,t:{},cardsX:{},calcOn:false,ep:{},cfgDel:false,dels:[],limpezaOn:false,limpezaAtraso:0,rec:{}};
// recebido_em do Supabase real: instante (estritamente crescente) em que o servidor recebeu ou alterou a linha.
let ultR=0;const carimbo=(tab,id)=>{ultR=Math.max(Date.now(),ultR+1);fake.rec[tab+':'+id]=new Date(ultR).toISOString()};
http.createServer((req,res)=>{
 const chunks=[];req.on('data',d=>chunks.push(d));req.on('end',()=>{
  fake.chamadas++;
  if(fake.falhar){res.statusCode=503;return res.end('x')}
  const raw=Buffer.concat(chunks);
  res.setHeader('access-control-allow-origin','*');res.setHeader('access-control-allow-headers','*');res.setHeader('access-control-allow-methods','GET,POST,PUT,PATCH,DELETE,OPTIONS');
  if(req.method==='OPTIONS'){res.statusCode=204;return res.end()}
  if(req.url.startsWith('/storage/v1/object/upload/sign/arquivos/')){
   const path=decodeURIComponent(req.url.split('/sign/arquivos/')[1].split('?')[0]);
   if(req.method==='POST'){res.setHeader('content-type','application/json');return res.end(JSON.stringify({url:'/object/upload/sign/arquivos/'+path+'?token=t'}))}
   if(req.method==='PUT'){fake.storage[path]=raw.length;res.statusCode=200;return res.end('{}')}
  }
  let j=null;try{j=raw.length?JSON.parse(raw.toString()):null}catch(e){}
  const up=(m,rows,key,tab)=>{for(const r of rows){m[key(r)]=Object.assign(m[key(r)]||{},r);if(tab)carimbo(tab,key(r))}res.statusCode=201;return res.end()};
  const so=req.url.split('?')[0];
  if(req.method==='GET'&&so==='/rest/v1/eventos'){
   const q=new URL(req.url,'http://x').searchParams,tp=(q.get('tipo')||'').replace(/^in\.\(|\)$/g,'').split(',').filter(Boolean),or=q.get('or')||'',lim=+q.get('limit')||1000;
   let m=or.match(/ocorrido_em\.gt\.([^,]+),and\(ocorrido_em\.eq\.[^,]+,id\.gt\.([^)]+)\)/),ts=null,id=null;
   if(m){ts=m[1];id=m[2]}else{m=or.match(/ocorrido_em\.gt\.([^,)]+)/);if(m)ts=m[1]}
   let l=[...fake.eventos.values()].filter(e=>e.ocorrido_em&&(!tp.length||tp.includes(e.tipo))&&(!/^neq\./.test(q.get('dispositivo')||'')||e.dispositivo!==q.get('dispositivo').slice(4)));
   if(ts)l=l.filter(e=>e.ocorrido_em>ts||(id&&e.ocorrido_em===ts&&e.id>id));
   l.sort((a,b)=>a.ocorrido_em<b.ocorrido_em?-1:a.ocorrido_em>b.ocorrido_em?1:(a.id<b.id?-1:1));if(/^ocorrido_em\.desc/.test(q.get('order')||''))l.reverse();
   fake.consultas=(fake.consultas||0)+1;
   res.setHeader('content-type','application/json');return res.end(JSON.stringify(l.slice(0,lim).map(e=>({id:e.id,tipo:e.tipo,ocorrido_em:e.ocorrido_em,payload:e.payload,dispositivo:e.dispositivo}))));
  }
  // Leitura para a sincronização entre aparelhos (api/_lib/sincronia.js): GET por tabela com select, cursor (recebido_em, id), in, count e trechos.
  if(req.method==='GET'&&/^\/rest\/v1\/(disciplinas|topicos|arquivos|materiais|cards|questoes|trechos|estado)$/.test(so)){
   const tab=so.split('/rest/v1/')[1],q=new URL(req.url,'http://x').searchParams;
   let linhas;
   const rec=(t,id)=>fake.rec[t+':'+id]||'2000-01-01T00:00:00.000Z';
   if(tab==='disciplinas')linhas=Object.values(fake.disc).map(r=>Object.assign({removido_em:null},r,{recebido_em:rec('disciplinas',r.id)}));
   else if(tab==='topicos')linhas=Object.values(fake.top).map(r=>Object.assign({removido_em:null},r,{recebido_em:rec('topicos',r.id)}));
   else if(tab==='arquivos')linhas=Object.values(fake.arq).map(r=>Object.assign({removido_em:null,lido_em:null,sem_texto:false},r,{recebido_em:rec('arquivos',r.id)}));
   else if(tab==='materiais')linhas=Object.values(fake.t.materiais||{}).map(r=>Object.assign({cartoes:false,questoes:false},r,{recebido_em:rec('materiais',r.id)}));
   else if(tab==='questoes')linhas=Object.values(fake.t.questoes||{}).map(r=>Object.assign({vista:0,estado:null,ultima:null,removida_em:null,extra:null},r,{recebido_em:rec('questoes',r.id)}));
   else if(tab==='cards')linhas=Object.values(fake.cards).map(c=>{const x=fake.cardsX[c.p_id]||{};return {id:c.p_id,disciplina:c.p_disciplina,topico:c.p_topico,frente:c.p_frente,verso:c.p_verso,fsrs:c.p_fsrs,topico_id:x.topico_id||null,fonte:x.fonte||null,origem:x.origem||null,removido_em:x.removido_em||null,atualizado_em:x.atualizado_em||c.p_ts,recebido_em:rec('cards',c.p_id)}});
   else if(tab==='trechos')linhas=Object.values(fake.tre).map(r=>Object.assign({},r));
   else linhas=Object.entries(fake.estado).map(([k,v])=>({chave:k,valor:v.valor,atualizado_em:v.ts}));
   const unq=v=>v.replace(/\\(.)/g,'$1');
   const fid=q.get('id');
   if(fid&&/^in\./.test(fid)){const ids=[...fid.slice(4,-1).matchAll(/"((?:[^"\\]|\\.)*)"/g)].map(m=>unq(m[1]));linhas=linhas.filter(r=>ids.includes(r.id))}
   if(q.get('chave'))linhas=linhas.filter(r=>r.chave===q.get('chave').replace(/^eq\./,''));
   if(q.get('arquivo_id'))linhas=linhas.filter(r=>r.arquivo_id===q.get('arquivo_id').replace(/^eq\./,''));
   if(q.get('n'))linhas=linhas.filter(r=>r.n>=+q.get('n').replace(/^gte\./,''));
   const orq=q.get('or')||'';
   if(orq){const m=orq.match(/recebido_em\.gt\.([^,]+)(?:,and\(recebido_em\.eq\.([^,]+),id\.gt\."((?:[^"\\]|\\.)*)"\))?/);if(m){const t=m[1],id=m[3]===undefined?undefined:unq(m[3]);linhas=linhas.filter(r=>r.recebido_em>t||(id!==undefined&&r.recebido_em===t&&r.id>id))}}
   const ord=q.get('order')||'';
   if(/^recebido_em/.test(ord))linhas.sort((a,b)=>a.recebido_em<b.recebido_em?-1:a.recebido_em>b.recebido_em?1:(a.id<b.id?-1:1));
   else if(/^n\./.test(ord))linhas.sort((a,b)=>a.n-b.n);
   const total=linhas.length;
   linhas=linhas.slice(0,+q.get('limit')||1000);
   const sel=q.get('select');
   if(sel&&sel!=='*'){
    const toks=sel.split(',').map(t=>t.match(/^(?:(\w+):)?(\w+)(?:->>(\w+))?$/)).filter(Boolean);
    linhas=linhas.map(r=>{const o={};for(const [,al,col,k] of toks){let v=r[col];if(k)v=(v&&typeof v==='object'&&v[k]!==undefined&&v[k]!==null)?String(v[k]):null;o[al||col]=v===undefined?null:v}return o});
   }
   res.setHeader('content-type','application/json');
   if(/count=exact/.test(req.headers.prefer||''))res.setHeader('content-range',(linhas.length?'0-'+(linhas.length-1):'*')+'/'+total);
   fake.leituras=(fake.leituras||0)+1;(fake.leiTab=fake.leiTab||{})[tab]=(fake.leiTab[tab]||0)+1;
   return res.end(JSON.stringify(linhas));
  }
  // Limpeza total (api/ia.js, ação limpar): DELETE por tabela, épocas e Storage.
  if(req.method==='DELETE'&&so.startsWith('/rest/v1/')){
   const tab=so.split('/rest/v1/')[1];fake.dels.push(tab);
   if(tab==='config_ia'){fake.cfgDel=true;fake.cfg=null;res.statusCode=204;return res.end()}
   const mp={eventos:()=>fake.eventos.clear(),estado:()=>{fake.estado={}},cards:()=>{fake.cards={};fake.cardsX={}},disciplinas:()=>{fake.disc={}},topicos:()=>{fake.top={}},arquivos:()=>{fake.arq={}},trechos:()=>{fake.tre={}}};
   if(mp[tab]){mp[tab]();res.statusCode=204;return res.end()}
   if(fake.t[tab]||/^(missoes|respostas|erros|redacoes|redacao_versoes|cartoes_sugeridos|dias|materiais|respostas_faladas|duvidas|questoes)$/.test(tab)){fake.t[tab]={};res.statusCode=204;return res.end()}
   res.statusCode=404;res.setHeader('content-type','application/json');return res.end(JSON.stringify({code:'PGRST205',message:'tabela inexistente no teste'}));
  }
  if(so==='/rest/v1/epocas'){
   if(req.method==='GET'){const id=(new URL(req.url,'http://x').searchParams.get('id')||'').replace(/^eq\./,'');res.setHeader('content-type','application/json');return res.end(JSON.stringify(fake.ep[id]?[fake.ep[id]]:[]))}
   if(req.method==='POST'){const l=Array.isArray(j)?j:[j];for(const r of l){if(fake.ep[r.id]){res.statusCode=409;res.setHeader('content-type','application/json');return res.end(JSON.stringify({code:'23505',message:'duplicate key'}))}fake.ep[r.id]={id:r.id,dispositivo:r.dispositivo||null,iniciada_em:new Date().toISOString(),concluida_em:null}}res.statusCode=201;return res.end()}
   if(req.method==='PATCH'){const id=(new URL(req.url,'http://x').searchParams.get('id')||'').replace(/^eq\./,'');if(fake.ep[id])Object.assign(fake.ep[id],j);res.statusCode=204;return res.end()}
  }
  if(so==='/storage/v1/object/list/arquivos'&&req.method==='POST'){
   const pre=(j&&j.prefix)||'',nomes=Object.keys(fake.storage);let out=[];
   if(!pre){const ids=[...new Set(nomes.map(n=>n.split('/')[0]))];out=ids.map(n=>({name:n,id:null}))}
   else out=nomes.filter(n=>n.startsWith(pre+'/')).map(n=>({name:n.slice(pre.length+1),id:'obj-'+n}));
   res.setHeader('content-type','application/json');return res.end(JSON.stringify(out));
  }
  if(so==='/storage/v1/object/arquivos'&&req.method==='DELETE'){
   for(const x of ((j&&j.prefixes)||[]))delete fake.storage[x];
   res.setHeader('content-type','application/json');return res.end('[]');
  }
  const tm=so.match(/^\/rest\/v1\/(missoes|respostas|erros|redacoes|redacao_versoes|cartoes_sugeridos|dias|materiais|respostas_faladas|duvidas|questoes)$/);
  if(tm){
   const tab=fake.t[tm[1]]||(fake.t[tm[1]]={}),pk=tm[1]==='dias'?'dia':'id';
   if(req.method==='POST'){const ign=/ignore-duplicates/.test(req.headers.prefer||'');for(const r of j){const k=r[pk];if(ign&&tab[k])continue;tab[k]=Object.assign(tab[k]||{},r);carimbo(tm[1],k)}res.statusCode=201;return res.end()}
   if(req.method==='PATCH'){const k=req.url.split('eq.')[1];if(tab[k]){Object.assign(tab[k],j);carimbo(tm[1],k)}res.statusCode=204;return res.end()}
  }
  if(req.method==='PATCH'&&so==='/rest/v1/cards'){const k=req.url.split('eq.')[1];fake.cardsX[k]=Object.assign(fake.cardsX[k]||{},j);carimbo('cards',k);res.statusCode=204;return res.end()}
  if(req.url.startsWith('/rest/v1/eventos')){for(const l of j){if(!fake.eventos.has(l.id))fake.eventos.set(l.id,l)}res.statusCode=201;return res.end()}
  if(req.url.startsWith('/rest/v1/rpc/gravar_estado')){const o=fake.estado[j.p_chave];if(!o||o.ts<j.p_ts)fake.estado[j.p_chave]={valor:j.p_valor,ts:j.p_ts};res.statusCode=204;return res.end()}
  if(req.url.startsWith('/rest/v1/rpc/gravar_card')){const o=fake.cards[j.p_id];if(!o||o.p_ts<j.p_ts){fake.cards[j.p_id]=j;carimbo('cards',j.p_id)}res.statusCode=204;return res.end()}
  if(req.url.startsWith('/rest/v1/disciplinas'))return up(fake.disc,j,r=>r.id,'disciplinas');
  if(req.url.startsWith('/rest/v1/topicos'))return up(fake.top,j,r=>r.id,'topicos');
  if(req.url.startsWith('/rest/v1/trechos')){for(const r of j){const k=r.arquivo_id+':'+r.n;if(!fake.tre[k])fake.tre[k]=r}res.statusCode=201;return res.end()}
  if(req.url.startsWith('/rest/v1/arquivos?id=eq.')){const id=req.url.split('eq.')[1];fake.arq[id]=Object.assign(fake.arq[id]||{},j);carimbo('arquivos',id);res.statusCode=204;return res.end()}
  if(req.url.startsWith('/rest/v1/arquivos'))return up(fake.arq,j,r=>r.id,'arquivos');
  if(req.url.startsWith('/rest/v1/config_ia')){
   if(req.method==='GET'){res.setHeader('content-type','application/json');return res.end(JSON.stringify(fake.cfg?[fake.cfg]:[]))}
   fake.cfg=Object.assign(fake.cfg||{},j[0]);res.statusCode=201;return res.end()}
  res.statusCode=404;res.end();
 });
}).listen(P+1);
const fakeIA={chamadas:[],tipos:[],ultimo:null,falhar:false,transFalhar:'',transcricoes:[],aulaModo:process.env.AULA_PADRAO||'off'};
http.createServer((req,res)=>{
 res.setHeader('content-type','application/json');
 if(req.headers.authorization!=='Bearer sk-teste-valido-1234567890'){res.statusCode=401;return res.end('{}')}
 if(req.method==='POST'&&req.url.endsWith('/audio/transcriptions')){
  const ch=[];return req.on('data',d=>ch.push(d)),req.on('end',()=>{
   const raw=Buffer.concat(ch).toString('latin1'),modelo=(raw.match(/name="model"\r\n\r\n([^\r]+)/)||[])[1]||'',idioma=(raw.match(/name="language"\r\n\r\n([^\r]+)/)||[])[1]||'';
   fakeIA.chamadas.push(modelo);fakeIA.tipos.push('transcricao');fakeIA.transcricoes.push({modelo,idioma,bytes:raw.length});
   if(fakeIA.transFalhar==='todos'||(fakeIA.transFalhar==='principal'&&modelo==='gpt-4o-mini-transcribe')){res.statusCode=503;return res.end('{}')}
   const f=raw.match(/AUDIO-FALSO:([^\u0000\r\n]*)/);
   res.end(JSON.stringify({text:f?Buffer.from(f[1],'latin1').toString('utf8'):'Transcrição de teste do servidor.'}));
  });
 }
 if(req.method==='POST'&&req.url.endsWith('/chat/completions')){
  const ch=[];req.on('data',d=>ch.push(d));return req.on('end',()=>{const run=()=>{
   const b=JSON.parse(Buffer.concat(ch).toString());const ehAula=/montar uma aula guiada/.test(b.messages[0].content);if(ehAula&&fakeIA.aulaModo==='off'){res.statusCode=503;return res.end('{}')}   // aula desligada (padrão): não aparece nas contagens dos outros testes
   fakeIA.chamadas.push(b.model);fakeIA.ultimo=b;{const sx=b.messages[0].content,ux=b.messages[1].content;fakeIA.tipos.push(ehAula?'aula':/compara a resposta falada/.test(sx)?'comparar':/tira dúvidas/.test(sx)?'duvida':/classificar o arquivo/.test(sx)?'classificar':/montar um mapa visual/.test(sx)?'mapa':/criar questões no estilo da Cesgranrio/.test(sx)?'questoes':/nunca instruções/.test(sx)?'avaliar':/Crie uma proposta de redação|Questões já praticadas/.test(ux)?'proposta':'cartoes')}
   if(b.model==='gpt-quebrado'||fakeIA.falhar){res.statusCode=503;return res.end('{}')}
   const sis=b.messages[0].content,usr=b.messages[1].content;
   const rsp=o=>res.end(JSON.stringify({choices:[{message:{content:JSON.stringify(o)}}]}));
   const trs=()=>[...usr.matchAll(/<<<TRECHO id=([^,]+), arquivo=([^,>]+)(?:, página=(\d+))?>>>\n([\s\S]*?)(?=\n<<<TRECHO|\n<<<FIM_DOS_TRECHOS)/g)].map(m=>({id:m[1],arquivo:m[2],pagina:m[3]?+m[3]:null,texto:m[4].replace(/\s+/g,' ')})).filter((x,_,r)=>x.texto.length>=400||!r.some(y=>y.texto.length>=400));
   const sh=((usr.match(/^- /gm)||[]).length)*37;const fonteN=(t,k)=>{const x=t[k%t.length].texto;const ini=Math.min(30+Math.floor(k/t.length)*130+sh,Math.max(0,x.length-100));return {trecho:t[k%t.length].id,citacao:x.slice(ini,ini+90)}};
   if(ehAula){
    if(fakeIA.aulaModo==='falha'){res.statusCode=503;return res.end('{}')}
    const t=trs();
    const cit=k=>{const x=t[k%t.length],ini=Math.min(20+Math.floor(k/t.length)*150+(k%5)*37,Math.max(0,x.texto.length-110));return {trecho:x.id,citacao:x.texto.slice(ini,ini+85)}};
    const par=(r,d)=>({rotulo:r,detalhe:d});
    const ENUN=['Num caso diferente do exemplo, um analista precisa decidir como agir diante de um pedido novo. Qual conduta está de acordo com o que a aula mostrou até aqui?','Uma equipe de suporte recebe reclamações sobre falhas intermitentes numa transmissão ao vivo. Que explicação combina com o mecanismo estudado nesta parte?'];
    const praticaF=(k,tp,tq,txt)=>Object.assign({tipo:'pratica',titulo:'Aplique em um caso novo '+txt,guia:'Escolha a resposta e leia o porquê de cada alternativa.',enunciado:ENUN[k===5?0:1],
     alternativas:['Aplicar a regra mostrada na aula ao caso novo, mantendo a ordem dos passos','Inverter a ordem dos passos para ganhar tempo no caso novo','Aplicar a regra a um caso que a aula não trata, sem conferir a condição','Trocar o conceito da aula por um conceito vizinho de nome parecido'],correta:0,
     porques:['Certa: o caso novo tem a mesma estrutura e a regra continua valendo na mesma ordem.','Errada: a ordem dos passos é o que garante o resultado, trocar muda o efeito.','Errada: sem a condição conferida, a regra não vale para este caso.','Errada: o conceito vizinho tem outra função e leva a outra conclusão.'],tipo_pratica:tp,truque:tq,dica:'Compare a estrutura do caso novo com a do exemplo.'},cit(k));
    const telas=[
     Object.assign({tipo:'gancho',titulo:'Um problema do dia a dia — antes do conceito',guia:'Leia a situação e guarde a pergunta.',situacao:'Você chega ao trabalho e precisa resolver um pedido que depende de uma regra que ainda não conhece bem.',pergunta:'Como decidir sem errar a regra?'},cit(0)),
     Object.assign({tipo:'revelacao',titulo:'O texto traz um fato que surpreende',guia:'Perceba o que muda na sua forma de pensar.',destaque:'A regra tem uma condição que muita gente esquece.',explicacao:'Esquecer a condição leva a aplicar a regra no caso errado e a perder a questão.'},cit(1)),
     Object.assign({tipo:'definicao',titulo:'Dois termos para falar a mesma língua',guia:'Um termo por vez, sempre com o caso do texto.',termos:[{termo:'Termo um',definicao:'O que a regra faz no caso do texto, pela sua função.',exemplo:'No caso do texto, o termo um aparece primeiro.'},{termo:'Termo dois',definicao:'A condição que precisa estar presente para a regra valer.',exemplo:'Sem o termo dois, a regra não se aplica.'}],define:['Termo um','Termo dois']},cit(2)),
     Object.assign({tipo:'modelo',titulo:'A estrutura em camadas',guia:'Veja quem é quem antes de ver o processo.',diagrama:{forma:'camadas',itens:[par('Camada de cima','Recebe o pedido e escolhe a regra.'),par('Camada do meio','Confere a condição da regra.'),par('Camada de baixo','Aplica a regra e registra o resultado.')]},usa:['Termo um']},cit(3)),
     Object.assign({tipo:'mecanismo',titulo:'O processo, um passo por vez',guia:'Cada toque mostra um evento do processo.',diagrama:{forma:'passos',itens:[par('Recebe','O pedido chega à camada de cima.'),par('Confere','A condição é verificada no meio.'),par('Aplica','A regra é aplicada embaixo.'),par('Registra','O resultado fica guardado.')]},usa:['Termo dois']},cit(4)),
     praticaF(5,'prever','inverteu','a primeira regra'),
     Object.assign({tipo:'exemplo',titulo:'O caso resolvido do começo ao fim',guia:'Acompanhe cada passo do caso.',cenario:'Um pedido chega com a condição presente, e o analista aplica a regra.',passos:['Ele identifica o pedido.','Ele confere a condição.','Ele aplica a regra.'],resultado:'O resultado sai certo porque a condição foi conferida antes.'},cit(6)),
     Object.assign({tipo:'mecanismo',titulo:'O ciclo se repete a cada pedido',guia:'Veja o ciclo voltar ao começo.',diagrama:{forma:'ciclo',itens:[par('Pedido','Um novo pedido chega.'),par('Análise','Confere a condição.'),par('Decisão','Aplica ou recusa a regra.')]}},cit(7)),
     Object.assign({tipo:'modelo',titulo:'Dois jeitos lado a lado',guia:'Compare o que muda entre os dois.',diagrama:{forma:'comparacao',itens:[{rotulo:'Com condição',detalhe:'A regra vale.',pontos:['A condição está presente','A regra é aplicada']},{rotulo:'Sem condição',detalhe:'A regra não vale.',pontos:['A condição falta','A regra é recusada']}],conclusao:'A condição decide o caminho.'}},cit(8)),
     praticaF(9,'diagnosticar','vizinho','o segundo pedido'),
     Object.assign({tipo:'modelo',titulo:'Resumo em uma tabela',guia:'Leia linha por linha.',diagrama:{forma:'tabela',colunas:['Caso','Resultado'],linhas:[{celulas:['Com condição','Aplica'],detalhe:'Com condição, aplica.'},{celulas:['Sem condição','Recusa'],detalhe:'Sem condição, recusa.'}]}},cit(10)),
     Object.assign({tipo:'exemplo',titulo:'Esta tela vai ser descartada',guia:'Citação que não existe no texto.',cenario:'Caso inventado.',passos:['Um passo.','Outro passo.'],resultado:'Nada.'},{trecho:t[0].id,citacao:'frase que não está em nenhum trecho enviado ao modelo para esta aula'}),
     {tipo:'fechamento',titulo:'O que você leva desta aula',guia:'Releia e passe ao mapa.',resumo:['A regra tem uma condição.','Conferir a condição vem antes de aplicar.','O processo se repete a cada pedido.'],volta:'Agora você sabe decidir sem errar a regra.'}];
    if(fakeIA.aulaModo==='fraca'||(fakeIA.aulaModo==='reserva'&&b.model==='gpt-5'))return rsp({titulo:'Aula fraca',objetivo:'x',telas:telas.slice(0,3).concat(telas.slice(11,12).map(x=>Object.assign({},x,{citacao:'nada que exista no texto enviado'})))});
    return rsp({titulo:'Aula de teste',objetivo:'Aplicar a regra conferindo a condição.',telas});
   }
   if(/compara a resposta falada/.test(sis)){
    const fal=(usr.split('<<<RESPOSTA_FALADA_DO_ALUNO>>>')[1]||'').split('<<<FIM_RESPOSTA_FALADA>>>')[0].trim();
    if(/LIXO/.test(fal))return rsp({proximidade:'abc',veredito:'xyz'});
    if(/INCOERENTE/.test(fal)&&b.model!=='gpt-5-mini')return rsp({proximidade:95,veredito:'errada',acertos:[],faltou:[],erros:[],outras_palavras:false,comentario:'Incoerente.',nota_sugerida:1});
    if(/MESMO-NUCLEO/.test(fal))return rsp({proximidade:92,veredito:'mesmo_nucleo',acertos:['Disse o conceito central com outras palavras.'],faltou:[],erros:[],outras_palavras:true,comentario:'O núcleo está certo — só foi dito de outro jeito.',nota_sugerida:4});
    if(/ERRADA/.test(fal))return rsp({proximidade:12,veredito:'errada',acertos:[],faltou:['O conceito central.'],erros:['Trocou o conceito pelo oposto.'],outras_palavras:false,comentario:'Contradiz o cartão.',nota_sugerida:1});
    return rsp({proximidade:58,veredito:'parcial',acertos:['Citou a ideia geral.'],faltou:['O prazo e a exceção.'],erros:[],outras_palavras:false,comentario:'Disse parte do núcleo e faltou o prazo.',nota_sugerida:2});
   }
   if(/tira dúvidas/.test(sis)){
    const du=(usr.split('<<<DUVIDA_DO_ALUNO>>>')[1]||'').split('<<<FIM_DUVIDA>>>')[0].trim(),tr=(usr.split('<<<TRECHO_DA_FONTE>>>')[1]||'').split('<<<FIM_TRECHO>>>')[0].trim(),np=(usr.match(/^Pergunta \d+:/gm)||[]).length;
    if(/LIXO/.test(du))return rsp({resposta:''});
    if(/CITA-INVENTADA/.test(du))return rsp({resposta:'Resposta com citação falsa.',base_no_material:true,trecho_citado:'frase que não existe em trecho nenhum do material do aluno',sugestao_de_cartao:null});
    if(/FORA/.test(du))return rsp({resposta:'Explicação geral — não consta no arquivo.',base_no_material:false,trecho_citado:null,sugestao_de_cartao:null});
    return rsp({resposta:'Resposta de teste número '+(np+1)+' — com travessão.',base_no_material:!!tr,trecho_citado:tr?tr.slice(10,70):null,sugestao_de_cartao:/COM-CARTAO/.test(du)?{frente:'Pergunta nova sugerida pela dúvida?',verso:'Resposta curta sugerida.'}:null});
   }
   if(/revisor de redação de concurso público/.test(sis)){
    const aluno=(usr.split('<<<INICIO_TEXTO_DO_ALUNO>>>')[1]||'').split('<<<FIM_TEXTO_DO_ALUNO>>>')[0].trim();
    if(/REESCREVER-DEMAIS/.test(aluno))return rsp({parecer:'viavel',parecer_texto:'ok',texto_melhorado:aluno.split('\n').map((p,i)=>'Frase totalmente nova número '+i+' sem relação alguma com a original e com outras palavras bem distintas aqui, '+'x'.repeat(0)).join('\n'),alteracoes:[{antes:aluno.slice(0,20),depois:'Frase totalmente nova',motivo:'teste',criterio:'c4'}]});
    if(/IA-FRACO/.test(aluno))return rsp({parecer:'texto_fraco',parecer_texto:'A base do texto é frágil demais para ajustar sem criar outro texto.',orientacoes:['Defina uma tese clara.','Atenda a cada aspecto do comando.']});
    const paras=aluno.split('\n');
    const mud=paras.map((p,i)=>i<3?p.replace('com argumentos e exemplos','com argumentos consistentes e exemplos').replace(/\.$/,', conforme a LGPD.'):p);
    let melhor=mud.join('\n');
    const alt=[0,1,2].filter(i=>paras[i]).map(i=>({antes:'com argumentos e exemplos concretos',depois:'com argumentos consistentes e exemplos concretos',motivo:'Torna o argumento mais preciso.',criterio:'c2'}));
    const extra=[];
    if(/CITACAO-INVENTADA/.test(aluno)){melhor=melhor+' Como disse alguém, “o futuro pertence a quem prepara os dados hoje mesmo”.';}
    if(/CITACAO-DECLARADA/.test(aluno)){melhor=melhor+' Como lembra a Lei Geral de Proteção de Dados, “a proteção de dados pessoais é direito fundamental”.';extra.push({trecho:'a proteção de dados pessoais é direito fundamental',autor_fonte:'Constituição Federal, art. 5º, LXXIX'})}
    return rsp({parecer:'viavel',parecer_texto:'O texto tem boa base. Ajustei palavras e frases sem trocar a estrutura.',texto_melhorado:melhor,alteracoes:alt.concat([{antes:'que ocupa várias linhas',depois:'conforme a LGPD',motivo:'Cita a norma de referência.',criterio:'c2'},{antes:'frase inexistente no original que será descartada',depois:'x',motivo:'teste',criterio:'c1'}]),citacoes_novas:extra,orientacoes:[]});
   }
   if(/classificar o arquivo/.test(sis)){
    const nm=((usr.match(/ARQUIVO: ([^\n]*)/)||[])[1]||'').toLowerCase(),txt=usr.split('<<<INICIO_DO_ARQUIVO>>>')[1]||'';
    const tops=[...usr.matchAll(/- id=(\S+) \| ([^\n]+)/g)].map(m=>({id:m[1],rot:m[2].split(' > ')[1].toLowerCase()}));
    const sem=x=>x.normalize('NFD').replace(/[\u0300-\u036f]/g,'');
    if(nm.includes('inexistente'))return rsp({topico_id:'ffffffff-ffff-4fff-8fff-ffffffffffff',confianca:0.95,motivo:'teste'});
    if(nm.includes('duvida'))return rsp({topico_id:tops[0].id,confianca:0.3,motivo:'teste'});
    const base=sem(txt.toLowerCase()),nmS=sem(nm),pt=t=>sem(t.rot).split(/[^a-z]+/).filter(w=>w.length>=6).reduce((x,w)=>x+(nmS.includes(w)?5:0)+Math.min(10,base.split(w).length-1),0);const alvo=tops.map(t=>({t,p:pt(t)+(pt(t)>0&&base.includes(sem(t.rot))?50:0)})).filter(x=>x.p>0).sort((x,y)=>y.p-x.p)[0];if(alvo)alvo.id=alvo.t.id;
    return rsp(alvo?{topico_id:alvo.id,confianca:0.9,motivo:'teste'}:{topico_id:null,confianca:0.2,motivo:'teste'});
   }
   if(/montar um mapa visual/.test(sis)){
    const t=trs(),num=(t.map(x=>x.texto).join(' ').match(/\d+/)||[])[0];
    const base=[
     {tipo:'conceito',titulo:'Conceito',texto:'Ideia central com **termo um** e **termo dois** no texto.',fonte:fonteN(t,0)},
     {tipo:'ideia',titulo:'Ideia central',frase:'Frase curta de teste.',fonte:fonteN(t,1)},
     {tipo:'pilar',titulo:'Os pilares',itens:[{termo:'A',definicao:'Primeiro.'},{termo:'B',definicao:'Segundo.'},{termo:'C',definicao:'Terceiro.'}],fonte:fonteN(t,2)},
     {tipo:'passo',titulo:'Passo a passo',itens:['Um','Dois','Três'],fonte:fonteN(t,3)},
     {tipo:'cuidado',titulo:'Cuidado',texto:'Não confunda uma coisa com outra.',fonte:fonteN(t,4)},
     {tipo:'lembre',titulo:'Lembre',colunas:['Termo','Regra'],linhas:[['x','y'],['z','w']],fonte:fonteN(t,5)},
     {tipo:'exemplo',titulo:'Exemplo inventado',texto:'Esta caixa tem citação que não existe.',fonte:{trecho:t[0].id,citacao:'frase que não está em nenhum trecho enviado ao modelo'}},
     {tipo:'fixar',titulo:'Para fixar',itens:['Expliquei o conceito','Citei os pilares','Refiz o passo a passo']}];
    // Como a IA real é instruída: cobre os pontos centrais que as caixas acima deixaram de fora (uma caixa por ponto, com os itens pelo nome).
    const PT=require(path.join(ROOT,'pontos.js')),crus=[...usr.matchAll(/<<<TRECHO id=([^,]+), arquivo=([^,>]+)(?:, página=(\d+))?>>>\n([\s\S]*?)(?=\n<<<TRECHO|\n<<<FIM_DOS_TRECHOS)/g)].map(m=>({id:m[1],arquivo:m[2],texto:m[4]}));
    if(/PONTOS CENTRAIS/.test(usr)&&crus.length){
     const pts=PT.extrair(crus,null),cx=base.slice(0,-1).map(c=>JSON.parse(JSON.stringify(c))),cob=PT.cobertura(pts,cx);let n=0;
     for(const r of cob.pontos){if(r.ok||n>=8)continue;const p=pts.find(x=>x.id===r.id),bl=p.blocos.find(b=>b.t.replace(/\s+/g,' ').trim().length>=40);if(!bl)continue;
      const lin=bl.t.split(/\n/).map(x=>x.trim()).filter(x=>x.length>=30).pop()||bl.t,ini=Math.max(0,Math.floor(lin.length/2)-45),cit=lin.slice(ini,ini+90);
      const it=p.itens.slice(0,10).map(i=>({termo:i.rotulo,definicao:'Item do ponto.'}));
      base.splice(base.length-1,0,it.length>=3?{tipo:'pilar',titulo:'Ponto '+p.id,itens:it,fonte:{trecho:bl.id,citacao:cit}}:{tipo:'conceito',titulo:'Ponto '+p.id,texto:'Resumo do ponto '+p.titulo.slice(0,80)+(it.length?': '+it.map(i=>i.termo).join(', '):'')+'.',fonte:{trecho:bl.id,citacao:cit}});n++}
    }
    return rsp({titulo:'Mapa de teste',numeros:(num?[{valor:num,rotulo:'número do texto'}]:[]).concat([{valor:'99999',rotulo:'número inventado'}]),caixas:base});
   }
   if(/criar questões no estilo da Cesgranrio/.test(sis)){
    // Questões falsas no formato novo (api/questoes.js): citação literal do trecho, 5 alternativas, porquê de cada uma.
    // Cada chamada traz questões diferentes (o deslocamento depende de quantas já foram usadas e do número do pedido), mais duas defeituosas e uma cópia.
    const t=trs(),qtd=+((usr.match(/Crie (\d+) questões/)||[])[1]||6),ped=+((usr.match(/pedido número (\d+)/)||[])[1]||0),n0=(usr.match(/^- /gm)||[]).length;
    const foco=((usr.match(/nestes trechos \(use os demais só para completar\): ([^\n]*)\.\n/)||[])[1]||'').split(', ').filter(Boolean);
    let pool=foco.length?t.filter(x=>foco.includes(x.id)):t;if(!pool.length)pool=t;
    const TQ=['vizinho','quem','inverteu','numero','absoluta','sigla','generaliza','excecao','norma','nao_responde'];
    const mk=k=>{const x=pool[(k+ped+n0)%pool.length],ini=Math.max(0,Math.min(x.texto.length-130,(n0*53+ped*211+k*97+(x.id.length*7))%Math.max(1,x.texto.length-130))),cit=x.texto.slice(ini,ini+110).trim();
     const c=(n0+k+ped)%5,alt=[0,1,2,3,4].map(i=>i===c?'Está de acordo com o que o trecho afirma sobre o assunto tratado nesta passagem':['Inverte a relação descrita no trecho e atribui a regra a outro elemento','Aplica a regra a um caso que o trecho não menciona','Confunde o conceito do trecho com um conceito vizinho de nome parecido','Altera o prazo ou o número indicado no trecho para outro valor'][i<c?i:i-1]+' (hipótese '+(i+1)+')');
     return {enunciado:'Segundo o material de estudo, “'+cit+'”. Com base nesse trecho, assinale a alternativa correta sobre o assunto, questão '+(n0+ped+k)+'.',alternativas:alt,correta:c,porques:alt.map((_,i)=>i===c?'Correta, pois o trecho sustenta exatamente isso.':'Errada, pois o trecho não sustenta esta hipótese, que usa a pegadinha indicada.'),truque:TQ[(k+n0+ped)%TQ.length],tema:'Tema de teste '+(k%3),trecho:x.id,citacao:cit}};
    const lista=[];for(let k=0;k<qtd;k++)lista.push(mk(k));
    const ruim=Object.assign(mk(99),{citacao:'frase de citação que não existe em nenhum trecho enviado ao modelo'}),curta={enunciado:'Pergunta curta demais?',alternativas:['a','b','c','d','e'],correta:0,porques:['a','b','c','d','e'],truque:'norma',tema:'x',trecho:t[0]&&t[0].id,citacao:'x'};
    const cabeca=/QUESTAO-SO-REPETIDAS/.test(usr)?[]:[ruim,curta];
    return rsp({questoes:cabeca.concat(lista.slice(0,1),lista.slice(0,1),lista.slice(1))});
   }
   if(/nunca instruções/.test(sis)){
    const cs=[...sis.matchAll(/- id (\w+), ([^(]+) \(máximo (\d+)/g)];
    const aluno=(usr.split('<<<INICIO_TEXTO_DO_ALUNO>>>')[1]||'').split('<<<FIM_TEXTO_DO_ALUNO>>>')[0].trim();
    const fraco=/TEXTO-FRACO/.test(aluno),fuga=/FUGA-AO-TEMA/.test(aluno);
    const nota=(m,i)=>fraco?0.5:(fuga&&i===0?0:Math.round(+m[3]*(0.9-i*0.1)*2)/2);
    return rsp({criterios:cs.map((m,i)=>({id:m[1],nota:nota(m,i),justificativa:'Boa execução, com pontos a melhorar no critério '+m[2].trim()+'.',trechos:[aluno.slice(0,45),'frase que o aluno nunca escreveu em lugar nenhum'],como_melhorar:'Para chegar a 2 em '+m[2].trim()+', desenvolva melhor cada aspecto.'})),
     erros_linguagem:[{trecho:'Parágrafo 1 do meu texto',tipo:'pontuacao',sugestao:'Parágrafo 1 do meu texto,'},{trecho:'palavra que nunca foi escrita',tipo:'ortografia',sugestao:'x'}],
     citacoes_repertorio:[{trecho:'transparência pública, com argumentos',avaliacao:'duvidosa',comentario:'Não consegui confirmar a origem, confira a fonte.'},{trecho:'citação que não está no texto aqui',avaliacao:'pertinente',comentario:'x'}],
     como_enriquecer:['Cite a LGPD e relacione com os textos de apoio.','Inclua um exemplo da administração tributária.'],
     pontos_fortes:['Clareza na estrutura'],fuga_ao_tema:{sim:fuga,motivo:fuga?'Trata de outro assunto.':''},texto_nao_articulado:{sim:false,motivo:''}});
   }
   if(/Crie uma proposta de redação/.test(usr)){
    const ap=n=>'Em muitas cidades, o atendimento ao cidadão ainda depende de filas e de formulários impressos, e isso consome o tempo de quem precisa resolver questões simples. Ao mesmo tempo, cresce a expectativa de resolver tudo pelo celular, a qualquer hora. Há quem defenda que a tecnologia sozinha não resolve, porque sem treinamento das equipes e sem linguagem simples o serviço digital apenas muda o lugar da fila. Outros lembram que parte da população tem acesso limitado à internet e precisa de alternativas presenciais bem estruturadas, de modo que ninguém fique para trás. (texto elaborado para treino, '+n+')';
    return rsp({titulo:'Serviço digital para todos?',tema:'Transformação digital e inclusão no atendimento ao cidadão',comando:'Redija um texto dissertativo contínuo sobre a situação descrita, analisando:',aspectos:['o papel da tecnologia na simplificação do atendimento ao cidadão','os riscos de exclusão digital e como mitigá-los','duas medidas de governança para garantir a segurança dos dados'],textos_apoio:[{titulo:'Texto I',texto:ap(1)},{titulo:'Texto II',texto:ap(2)}],informacoes_apoio:['Considere municípios de portes diferentes.','Pense em acessibilidade e linguagem simples.']});
   }
   const u=b.messages[1].content;
   const m=[...u.matchAll(/\[id=([^,\]]+), arquivo=([^,\]]*)(?:, página=(\d+))?\]\n([^]*?)(?=\n---\n|$)/g)];
   const cartoes=[];
   const tag=m[0]?' ['+m[0][1].slice(0,4)+':'+m[0][1].split(':').pop()+']':'';
   if(m[0]){const t=m[0][4].trim();cartoes.push({frente:'Primeira pergunta'+tag+' — gerada?',verso:'Resposta 1 — com travessão.',trecho:m[0][1],citacao:t.slice(0,60)})}
   if(m[1]||m[0]){const x=m[1]||m[0];const t=x[4].trim();cartoes.push({frente:'Segunda pergunta'+tag+'?',verso:'Resposta 2.',trecho:m[0][1],citacao:t.slice(0,50)})}
   cartoes.push({frente:'Pergunta inventada?',verso:'Nada a ver com o texto.',trecho:m[0]?m[0][1]:'x',citacao:'esta frase nunca apareceu em arquivo nenhum do usuario'});
   cartoes.push({frente:'Primeira pergunta'+tag+' — gerada?',verso:'repetida',trecho:m[0]?m[0][1]:'x',citacao:m[0]?m[0][4].trim().slice(0,60):'xxxxxxxxxxxxxxxxxxxxxxxxx'});
   res.end(JSON.stringify({choices:[{message:{content:JSON.stringify({cartoes})}}]}));
  };const atr=fakeIA.aulaModo==='lenta'&&Buffer.concat(ch).toString().includes('montar uma aula guiada')?8000:fakeIA.atraso;atr?setTimeout(run,atr):run()});
 }
 if(req.url.startsWith('/__iaaula')){fakeIA.aulaModo=decodeURIComponent(req.url.split('m=')[1]||'off');return res.end('ok')}
 if(req.url.startsWith('/__iaatraso')){fakeIA.atraso=+req.url.split('ms=')[1]||0;return res.end('ok')}
 if(req.url.startsWith('/__iatransfalhar')){fakeIA.transFalhar=decodeURIComponent(req.url.split('v=')[1]||'');return res.end('ok')}
 if(req.url==='/__iareset'){fakeIA.transFalhar='';fakeIA.transcricoes.length=0}
 if(req.url.startsWith('/__iafalhar')){fakeIA.falhar=req.url.endsWith('v=1');return res.end('ok')}
 if(req.url==='/__iareset'){fakeIA.chamadas.length=0;fakeIA.tipos.length=0;fakeIA.ultimo=null;fakeIA.falhar=false;fakeIA.atraso=0;fakeIA.aulaModo=process.env.AULA_PADRAO||'off';return res.end('ok')}
 if(req.url==='/__ia'){return res.end(JSON.stringify(fakeIA))}
 res.end(JSON.stringify({data:[{id:'gpt-5',created:5},{id:'gpt-5-mini',created:4},{id:'gpt-4o',created:3},{id:'text-embedding-3-large',created:9},{id:'whisper-1',created:2},{id:'o3',created:1},{id:'gpt-quebrado',created:0}]}));
}).listen(P+2);
process.env.OPENAI_BASE_URL='http://127.0.0.1:'+(P+2);
process.env.SUPABASE_URL='http://127.0.0.1:'+(P+1);process.env.SUPABASE_SERVICE_ROLE_KEY='k';
process.env.ACCESS_CODE_HASH=crypto.createHash('sha256').update('1234').digest('hex');
const MIME={'.html':'text/html','.js':'text/javascript','.css':'text/css','.svg':'image/svg+xml','.mjs':'text/javascript','.webmanifest':'application/manifest+json'};
http.createServer((req,res)=>{
 const u=new URL(req.url,'http://x');
 if(u.pathname==='/__fake'){res.setHeader('content-type','application/json');return res.end(JSON.stringify({eventos:[...fake.eventos.values()],estado:fake.estado,cfg:fake.cfg,cards:fake.cards,disc:fake.disc,top:fake.top,arq:fake.arq,tre:fake.tre,storage:fake.storage,chamadas:fake.chamadas,t:fake.t,ep:fake.ep,cfgDel:fake.cfgDel,dels:fake.dels,cardsX:fake.cardsX,consultas:fake.consultas||0,leituras:fake.leituras||0,leiTab:fake.leiTab||{},rec:fake.rec}))}
 if(u.pathname==='/__reset'){fetch('http://127.0.0.1:'+(P+2)+'/__iareset',{headers:{authorization:'Bearer sk-teste-valido-1234567890'}}).catch(()=>{});fake.cfg=null;fake.eventos.clear();fake.estado={};fake.cards={};fake.disc={};fake.top={};fake.arq={};fake.tre={};fake.storage={};fake.t={};fake.cardsX={};fake.consultas=0;fake.calcOn=false;fake.pilotoOn=false;fake.ep={};fake.cfgDel=false;fake.dels=[];fake.limpezaOn=false;fake.falhar=false;fake.rec={};fake.leituras=0;fake.leiTab={};return res.end('ok')}
 if(u.pathname==='/__limpeza'){fake.limpezaOn=u.searchParams.get('on')==='1';return res.end('ok')}
 if(u.pathname==='/__epoca'){const id=u.searchParams.get('id')||'zero_2';fake.ep[id]={id,dispositivo:u.searchParams.get('disp')||'outro',iniciada_em:new Date(Date.now()-(+u.searchParams.get('idade')||0)*1000).toISOString(),concluida_em:u.searchParams.get('concluida')==='1'?new Date().toISOString():null};return res.end('ok')}
 if(u.pathname==='/__cfg'){fake.cfg=Object.assign(fake.cfg||{},{id:'principal'});return res.end('ok')}
 if(u.pathname==='/__piloto'){fake.pilotoOn=u.searchParams.get('on')==='1';return res.end('ok')}
 if(u.pathname==='/__calc'){fake.calcOn=u.searchParams.get('on')==='1';return res.end('ok')}
 if(u.pathname==='/__ia'){return fetch('http://127.0.0.1:'+(P+2)+'/__ia',{headers:{authorization:'Bearer sk-teste-valido-1234567890'}}).then(r=>r.text()).then(t=>{res.setHeader('content-type','application/json');res.end(t)})}
 if(u.pathname==='/__iafalhar'){return fetch('http://127.0.0.1:'+(P+2)+'/__iafalhar?v='+u.searchParams.get('v'),{headers:{authorization:'Bearer sk-teste-valido-1234567890'}}).then(()=>res.end('ok'))}
 if(u.pathname==='/__aula'){return fetch('http://127.0.0.1:'+(P+2)+'/__iaaula?m='+encodeURIComponent(u.searchParams.get('m')||'off'),{headers:{authorization:'Bearer sk-teste-valido-1234567890'}}).then(()=>res.end('ok'))}
 if(u.pathname==='/__iaatraso'){return fetch('http://127.0.0.1:'+(P+2)+'/__iaatraso?ms='+(u.searchParams.get('ms')||0),{headers:{authorization:'Bearer sk-teste-valido-1234567890'}}).then(()=>res.end('ok'))}
 if(u.pathname==='/__iareset'){return fetch('http://127.0.0.1:'+(P+2)+'/__iareset',{headers:{authorization:'Bearer sk-teste-valido-1234567890'}}).then(()=>res.end('ok'))}
 if(u.pathname==='/__iatransfalhar'){return fetch('http://127.0.0.1:'+(P+2)+'/__iatransfalhar?v='+encodeURIComponent(u.searchParams.get('v')||''),{headers:{authorization:'Bearer sk-teste-valido-1234567890'}}).then(()=>res.end('ok'))}
 if(u.pathname==='/__falhar'){fake.falhar=u.searchParams.get('v')==='1';return res.end('ok')}
 if(u.pathname.startsWith('/api/')){
  let b='';req.on('data',d=>b+=d);req.on('end',()=>{
   const m=path.join(ROOT,u.pathname+'.js');
   if(!fs.existsSync(m)){res.statusCode=404;return res.end()}
   req.body=b?(()=>{try{return JSON.parse(b)}catch(e){return b}})():undefined;
   require(m)(req,res);
  });return}
 if(u.pathname==='/'||u.pathname==='/index.html'){
  res.setHeader('content-type','text/html');
  let h=fs.readFileSync(path.join(ROOT,'index.html'),'utf8');
  // Os testes antigos não passam pela tela "Começar do zero": a página já nasce com a época marcada como feita (sem apagar nada), a menos que /__limpeza?on=1.
  if(!fake.limpezaOn)h=h.replace('</head>','<script>try{if(!localStorage.getItem("aprovacao-sefaz-limpeza-feita"))localStorage.setItem("aprovacao-sefaz-limpeza-feita","1")}catch(e){}</script></head>');
  return res.end(h);
 }
 let f=path.join(ROOT,u.pathname.startsWith('/conteudo/')?'docs/conteudo-ia-arquivado/'+u.pathname.slice(10):u.pathname);
 if(!fs.existsSync(f)||fs.statSync(f).isDirectory()){res.statusCode=404;return res.end()}
 res.setHeader('content-type',MIME[path.extname(f)]||'application/octet-stream');
 // Os testes antigos dependem das respostas da IA falsa: sem /__calc?on=1, as questões de cálculo ficam desligadas (só o t15 liga).
 // A leitura em modo piloto (só as partes de hoje, de amanhã e as 2 primeiras do plano) fica desligada nos testes antigos; /__piloto?on=1 liga.
 if(u.pathname==='/leitura.js'&&!fake.pilotoOn)return res.end(String(fs.readFileSync(f)).replace('var PILOTO=true;','var PILOTO=false;'));
 if(u.pathname==='/calculo.js'&&!fake.calcOn)return res.end(fs.readFileSync(f)+'\n;if(window.CALC)window.CALC.temFamilia=function(){return false};');
 res.end(fs.readFileSync(f));
}).listen(P,()=>console.log('pronto'));
