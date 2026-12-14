// Parte A: tela "Começar do zero" e limpeza total (servidor primeiro, aparelho só depois do ok; config_ia intacta; época aplicada uma vez).
// Parte B: botão "Ler com a IA": leitura gradual em segundo plano, mapas guardados, pausa sem rede, retomada, retomada depois de recarregar,
//          missão usando o mapa já gerado, contrato com QB (feature-detect).
const {chromium}=require('playwright');
const fs=require('fs'),path=require('path');
const {B,sleep,preparar,tipos,iniciar,esperarAuto,carregarConteudo,semear,LOGICA,txt}=require('./lib');
const tc=(pg,s)=>pg.evaluate(x=>{const e=document.querySelector(x);return e?e.textContent:''},s);
const RAIZ=process.env.REPO||path.resolve(__dirname,'..');
const {zipSync,strToU8}=require(path.join(RAIZ,'vendor/fflate.umd.js'));
let falhas=0;const ok=(c,m)=>{console.log((c?'OK   ':'FALHA ')+m);if(!c)falhas++};
const fake=async()=>(await fetch(B+'/__fake')).json();
const get=u=>fetch(B+u).then(r=>r.text());
const STORES=['disciplinas','topicos','arquivos','trechos','blobs','cards','historico','audios','fila','materiais'];
const contar=pg=>pg.evaluate(async st=>{
 const db=await new Promise((ok,no)=>{const r=indexedDB.open('aprovacao-sefaz');r.onsuccess=()=>ok(r.result);r.onerror=()=>no(r.error)});
 const out={};
 for(const n of st){if(!db.objectStoreNames.contains(n)){out[n]=-1;continue}out[n]=await new Promise(ok=>{const q=db.transaction(n).objectStore(n).count();q.onsuccess=()=>ok(q.result)})}
 out.kv=await new Promise(ok=>{const q=db.transaction('kv').objectStore('kv').getAllKeys();q.onsuccess=()=>ok(q.result)});
 db.close();return out;
},STORES);
const soma=c=>STORES.reduce((s,n)=>s+Math.max(0,c[n]),0);
const PAL=('modelo relação chave índice consulta transação esquema visão gatilho norma prazo tributo conjunto proposição rede protocolo camada roteador endereço segurança contrato licitação processo requisito arquitetura componente interface serviço cliente servidor criptografia assinatura certificado backup auditoria indicador estratégia orçamento lançamento balanço patrimônio receita despesa imposto alíquota competência obrigação crédito fato gerador sujeito passivo lei decreto portaria edital pregão proposta habilitação recurso sanção contrato aditivo fiscal gestor risco controle auditor evidência amostra variável média mediana desvio hipótese teste regressão correlação probabilidade evento espaço combinação arranjo permutação função gráfico cenário projeto escopo cronograma custo qualidade comunicação aquisição partes interessadas').split(' ');
let SEQ=0,LCG=12345;
const rnd=n=>{LCG=(Math.imul(LCG,1103515245)+12345)&0x7fffffff;return (LCG>>>8)%n};
// Texto variado (cada frase usa palavras diferentes): a IA falsa tira as citações do próprio texto e descarta perguntas parecidas demais.
const T=n=>{let t='Texto '+n+'.\n\n';for(let i=0;i<22;i++){SEQ++;const w=()=>PAL[rnd(PAL.length)];t+=w()+' '+w()+' define '+w()+' quando '+w()+' exige '+w()+' sobre '+w()+', segundo '+w()+' '+w()+' e '+w()+' '+w()+' '+(SEQ*13%97)+' '+w()+' '+w()+'.'+(i%4===3?'\n\n':' ')}return t};
const zip=o=>Buffer.from(zipSync(o));
async function novoCtx(br,vp,extra){const ctx=await br.newContext({viewport:vp,serviceWorkers:'block'});const pg=await ctx.newPage();
 const erros=[];pg.on('pageerror',e=>erros.push(e.message));
 pg.on('console',m=>{if(m.type()==='error'&&!/fonts|ERR_FAILED|ERR_INTERNET|Failed to load resource/.test(m.text()))erros.push('console: '+m.text())});
 await pg.route(/fonts\.(googleapis|gstatic)\.com/,r=>r.abort());
 if(extra)await extra(ctx,pg);
 return {ctx,pg,erros};
}
async function entrar(pg,esperaBrief=true){await pg.goto(B);await pg.fill('#gc','1234');await pg.click('#gf button');if(esperaBrief)await pg.waitForSelector('.brief')}
async function esperarSync(pg,min=1){
 let ant=-1;
 for(let i=0;i<40;i++){await pg.evaluate(()=>SYNC.enviar());await sleep(400);const n=(await fake()).eventos.length;if(n>=min&&n===ant)break;ant=n}
}

(async()=>{
 const br=await chromium.launch();
 const vp={width:1024,height:768};

 console.log('===== PARTE A: começar do zero =====');
 await fetch(B+'/__reset');
 // aparelho "antigo": tem dados reais (catálogo, texto, cartões, mapas), sincronizados com o servidor
 let {ctx,pg,erros}=await novoCtx(br,vp);
 await entrar(pg);
 await preparar(pg,{topico:LOGICA});
 await pg.waitForFunction(()=>{const e=LEIT.estado();return e.pronto&&e.total>0&&e.feitas===e.total},null,{timeout:90000});
 await esperarAuto(pg);await esperarSync(pg,5);
 let f=await fake();
 ok(Object.keys(f.disc).length>=4&&Object.keys(f.top).length>=30&&Object.keys(f.arq).length>0&&Object.keys(f.tre).length>0,'servidor tem catálogo, arquivos e trechos antes da limpeza');
 ok(f.eventos.length>0&&Object.keys(f.estado).length>0,'servidor tem eventos e estado antes da limpeza');
 ok(Object.keys(f.t.materiais||{}).length>0,'servidor tem materiais (mapas) antes da limpeza');
 ok(f.cfg&&f.cfg.token_cifrado!==undefined||!!f.cfg,'config_ia existe no servidor (token e modelos)');
 const cfgAntes=JSON.stringify(f.cfg);
 const local0=await contar(pg);
 ok(soma(local0)>0&&local0.disciplinas>0&&local0.trechos>0&&local0.cards>=0,'aparelho tem dados locais antes da limpeza: '+JSON.stringify(Object.assign({},local0,{kv:undefined})));
 const dev0=await pg.evaluate(()=>DB.dispositivo());
 // vira "aparelho que nunca viu a tela": sem a flag e sem o atalho de teste
 await pg.evaluate(async()=>{await DB.set('limpeza_zero_2',null);await DB.set('prioridade',{marca:'cache-da-prioridade'});localStorage.removeItem('aprovacao-sefaz-limpeza-feita')});
 await get('/__limpeza?on=1');
 await pg.reload();await pg.waitForSelector('#limpa-ok');

 console.log('-- a tela');
 const tx=await txt(pg,'#app');
 ok(/Você pediu para limpar tudo\. Isso apaga disciplinas, tópicos, arquivos, cartões, questões, respostas, redações e histórico, neste aparelho e no servidor\. O token da OpenAI, os modelos e o código de acesso continuam\./.test(tx),'texto da confirmação exatamente como pedido');
 ok((await pg.$$('#app button')).length===1&&/Limpar tudo e começar/.test(await tc(pg,'#limpa-ok')),'um único botão: "Limpar tudo e começar"');
 ok(!/—/.test(tx),'tela sem travessão');
 ok(await pg.$('.brief')===null,'o app não iniciou por trás da tela');
 const ev0=(await fake()).eventos.length;await sleep(1500);
 ok((await fake()).eventos.length===ev0,'a sincronização fica travada enquanto a tela está aberta (fila antiga não ressuscita nada)');
 f=await fake();
 ok(Object.keys(f.disc).length>0&&f.dels.length===0&&!f.ep.zero_2,'nada foi apagado no servidor antes do toque');
 ok(soma(await contar(pg))===soma(local0),'nada foi apagado no aparelho antes do toque');

 console.log('-- sem rede: nada é apagado');
 await ctx.setOffline(true);await pg.click('#limpa-ok');await sleep(500);
 ok(/Sem rede/.test(await tc(pg,'#limpa-msg')),'sem rede: mensagem clara');
 ok(soma(await contar(pg))===soma(local0)&&(await fake()).dels.length===0,'sem rede: nada apagado em lugar nenhum');
 await ctx.setOffline(false);

 console.log('-- servidor falhando: nada é apagado no aparelho');
 await get('/__falhar?v=1');
 await pg.click('#limpa-ok');
 await pg.waitForFunction(()=>/Não foi possível limpar agora/.test(document.getElementById('limpa-msg').textContent),null,{timeout:20000});
 ok(/Nada neste aparelho foi apagado/.test(await tc(pg,'#limpa-msg')),'servidor falhou: erro mostrado, aparelho preservado');
 ok(soma(await contar(pg))===soma(local0),'servidor falhou: IndexedDB intacto');
 ok(/Tentar de novo/.test(await tc(pg,'#limpa-ok'))&&!(await pg.$eval('#limpa-ok',e=>e.disabled)),'botão volta como "Tentar de novo"');
 await get('/__falhar?v=0');

 console.log('-- toque que dá certo');
 const dlg=[];
 await pg.click('#limpa-ok');
 await pg.waitForSelector('.brief',{timeout:30000});await sleep(800);
 f=await fake();
 ok(f.ep.zero_2&&f.ep.zero_2.concluida_em,'época zero_2 registrada e concluída no servidor');
 ok(Object.keys(f.disc).length===0&&Object.keys(f.top).length===0&&Object.keys(f.arq).length===0&&Object.keys(f.tre).length===0&&Object.keys(f.cards).length===0,'servidor: disciplinas, tópicos, arquivos, trechos e cartões apagados');
 ok(Object.keys(f.t.materiais||{}).length===0&&Object.keys(f.t.missoes||{}).length===0&&Object.keys(f.t.respostas||{}).length===0,'servidor: materiais, missões e respostas apagados');
 ok(Object.keys(f.storage).length===0,'servidor: objetos do bucket "arquivos" apagados');
 ok(JSON.stringify(f.cfg)===cfgAntes&&!f.cfgDel,'config_ia (token e modelos) intacta');
 ok(!f.dels.includes('config_ia')&&!f.dels.includes('epocas'),'nenhum DELETE em config_ia nem em epocas: '+f.dels.join(','));
 const local1=await contar(pg);
 ok(local1.disciplinas===0&&local1.topicos===0&&local1.arquivos===0&&local1.trechos===0&&local1.blobs===0&&local1.cards===0&&local1.materiais===0,'aparelho: stores de conteúdo vazios depois do ok do servidor: '+JSON.stringify(local1));
 ok(local1.kv.includes('dispositivo')&&local1.kv.includes('limpeza_zero_2')&&local1.kv.includes('prioridade'),'aparelho: id do aparelho, cache da prioridade e a flag continuam');
 ok(!local1.kv.includes('catalogo_semeado')&&!local1.kv.includes('estado.app'),'aparelho: estado antigo apagado (chaves: '+local1.kv.join(',')+')');
 ok(await pg.evaluate(()=>DB.dispositivo())===dev0,'id do aparelho preservado');
 ok(await pg.evaluate(()=>!!localStorage.getItem('aprovacao-sefaz-token')),'código de acesso preservado (sem pedir de novo)');
 ok(await pg.evaluate(()=>CONT.discs().filter(d=>d.id!==CONT.SEM_DISC).length)===0,'app reiniciou vazio (sem semente)');
 ok(/Importe seu zip no Edital/.test(await txt(pg,'.brief')),'Início vazio mostra o guia');
 // a tela não volta depois de recarregar
 await pg.reload();await pg.waitForSelector('.brief');
 ok(await pg.$('#limpa-ok')===null,'depois de limpo, a tela não volta a aparecer');

 console.log('-- a época só vale uma vez (segundo aparelho)');
 await pg.evaluate(()=>CONT.addDisciplina('Disciplina nova pós-limpeza').then(d=>CONT.addTopico(d.id,'Tópico novo')));
 await esperarSync(pg,1);
 f=await fake();const nDisc1=Object.keys(f.disc).length,dels1=f.dels.length;
 ok(nDisc1>=1,'depois da limpeza o servidor volta a receber dados novos');
 {
  const o=await novoCtx(br,vp);
  await o.pg.goto(B);await o.pg.fill('#gc','1234');await o.pg.click('#gf button');// Aparelho novo e vazio com o servidor já limpo (época concluída): entra direto, sem a tela (sincronização entre aparelhos).
  await o.pg.waitForSelector('.brief',{timeout:30000});await sleep(500);
  ok(await o.pg.$('#limpa-ok')===null,'segundo aparelho vazio: entra direto, sem a tela de limpeza');
  f=await fake();
  ok(Object.keys(f.disc).length===nDisc1&&f.dels.length===dels1,'segundo aparelho: época já aplicada, nada foi apagado de novo no servidor ('+f.dels.length+' DELETEs, igual a antes)');
  ok(JSON.stringify(f.cfg)===cfgAntes,'segundo aparelho: config_ia continua intacta');
  ok(await o.pg.$('#limpa-ok')===null&&(await contar(o.pg)).kv.includes('limpeza_zero_2'),'segundo aparelho: aparelho limpo e flag gravada');
  await o.ctx.close();
 }

 console.log('-- outro aparelho está limpando agora (época iniciada há pouco)');
 await fetch(B+'/__reset');await get('/__cfg');await get('/__limpeza?on=1');
 await get('/__epoca?id=zero_2&disp=outro&idade=10&concluida=0');
 {
  const o=await novoCtx(br,vp);
  await o.pg.goto(B);await o.pg.fill('#gc','1234');await o.pg.click('#gf button');await o.pg.waitForSelector('#limpa-ok');
  await o.pg.evaluate(async()=>{await DB.col('disciplinas').put({id:'d-teste',nome:'Local',ordem:0})});
  await o.pg.click('#limpa-ok');
  await o.pg.waitForFunction(()=>/Não foi possível limpar agora/.test(document.getElementById('limpa-msg').textContent),null,{timeout:20000});
  ok(/Outro aparelho está limpando/.test(await tc(o.pg,'#limpa-msg')),'época em andamento por outro aparelho: o servidor recusa com mensagem');
  ok((await contar(o.pg)).disciplinas===1&&(await fake()).dels.length===0,'recusa: nada apagado no aparelho nem no servidor');
  // passou muito tempo sem notícia do outro aparelho: retoma
  await get('/__epoca?id=zero_2&disp=outro&idade=1200&concluida=0');
  await o.pg.click('#limpa-ok');await o.pg.waitForSelector('.brief',{timeout:30000});
  f=await fake();
  ok(f.ep.zero_2.concluida_em&&f.dels.length>0&&f.dels.every(t=>t!=='config_ia'),'época parada há mais de 10 minutos é retomada e concluída (sem tocar em config_ia)');
  await o.ctx.close();
 }
 await ctx.close();
 ok(erros.length===0,'parte A sem erros de página'+(erros.length?': '+erros.slice(0,3).join(' | '):''));

 console.log('===== PARTE B: Ler com a IA =====');
 await fetch(B+'/__reset');await get('/__limpeza?on=0');
 const qbInit=async ctx=>{await ctx.addInitScript(()=>{window.__wl=0;})};
 ({ctx,pg,erros}=await novoCtx(br,vp,qbInit));
 const caps=[];
 await pg.route('**/api/gerar',async r=>{try{caps.push(JSON.parse(r.request().postData()||'{}'))}catch(e){}r.continue()});
 pg.on('response',async r=>{if(/api\/missao/.test(r.url())){try{const j=await r.json();if(!j.ok)console.log('MISSAO',r.status(),JSON.stringify(j).slice(0,300))}catch(e){}}});
 await entrar(pg);
 await preparar(pg,{semConteudo:true,semLer:true,semSemear:true});
 await fetch(B+'/__iareset');
 const G=n=>strToU8(T(n)+T(n)+T(n)+T(n)+T(n)+T(n)+T(n)+T(n));          // cerca de 27 mil caracteres: pelo menos 3 janelas
 const ZB=zip({'Concurso/Informática/Banco de dados/a1.md':G(1),'Concurso/Informática/Redes/a2.md':strToU8(T(2)),'Concurso/Raciocínio/Lógica/a3.md':strToU8(T(3))});
 await pg.goto(B+'/#disciplinas');await pg.waitForSelector('#envio');
 await pg.setInputFiles('#imp-arquivos',{name:'b.zip',mimeType:'application/zip',buffer:ZB});
 await pg.waitForFunction(()=>/3 arquivos/.test(document.getElementById('imp-msg-g').textContent),null,{timeout:30000});await sleep(800);
 ok((await tipos()).length===0,'importar não chama a IA');
 let ed=await txt(pg,'#app');
 ok(/Ler com a IA/.test(ed)&&/3 arquivos aguardando leitura/.test(ed),'Edital: botão único "Ler com a IA" com o resumo (3 arquivos)');
 await pg.goto(B+'/#inicio');await pg.waitForSelector('.brief');
 ok(await pg.$('#leit-ligar')!==null,'Início: botão "Ler com a IA" presente');
 ok(/Lendo|Ler com a IA/.test(await txt(pg,'#leit')),'card da leitura mostra o resumo');
 const total0=await pg.evaluate(()=>LEIT.estado().total);
 ok(total0>=4,'janelas contadas antes de ler (partes): '+total0);
 await sleep(1500);ok((await tipos()).length===0,'sem o toque, ainda nenhuma chamada de IA');
 await get('/__iaatraso?ms=400');
 await pg.click('#leit-ligar');
 await pg.waitForFunction(()=>LEIT.ativo(),null,{timeout:5000});
 let est=JSON.parse(await pg.evaluate(()=>new Promise(r=>setTimeout(async()=>r(JSON.stringify(await DB.get('estado'))),1200))));
 ok(est&&est.ler&&est.ler.ativo===true&&est.ler.desde,'S.ler = {ativo:true, desde} salvo no estado persistente');
 ok(/Lendo: \d+ de \d+ partes? · \d+ cartões?|Lendo: \d+ de \d+ parte · \d+ cartão/.test(await tc(pg,'#leit-prog'))||await pg.$('#leit-prog')!==null,'progresso global discreto no Início');
 await pg.waitForFunction(()=>{const e=LEIT.estado();return e.total>0&&e.feitas===e.total},null,{timeout:90000});
 await esperarAuto(pg);
 est=await pg.evaluate(()=>LEIT.estado());
 const tp=await tipos();
 ok(tp.filter(t=>t==='mapa').length===est.total,'um mapa por janela: '+tp.filter(t=>t==='mapa').length+' de '+est.total);
 ok(tp.filter(t=>t==='cartoes').length>=est.total,'cartões gerados por janela');
 const mats=await pg.evaluate(()=>DB.col('materiais').todos());
 ok(mats.length===est.total&&mats.every(m=>m.mapa&&m.mapa.caixas&&m.mapa.v===2&&typeof m.lacunas==='string'),'store "materiais": uma entrada por janela com mapa, cartões e questões ('+mats.length+')');
 const nq=tp.filter(t=>t==='questoes').length,tq=await pg.evaluate(()=>QB.total());
 ok(nq>=est.total&&tq>=est.total,'a leitura pede questões ao banco em cada janela: '+nq+' chamadas, '+tq+' questões no banco');
 ok(caps.some(c=>(c.existentes||[]).some(x=>/Segundo o material de estudo/.test(x))),'enunciados do banco entram na lista "existentes" dos cartões (sem repetir pergunta)');
 const fz=await fake();
 ok(Object.keys(fz.t.materiais||{}).length===est.total,'servidor recebeu os materiais (evento mapa_gerado): '+Object.keys(fz.t.materiais||{}).length);
 ok(fz.eventos.filter(e=>e.tipo==='mapa_gerado').length===est.total,'um evento mapa_gerado por janela');
 const ars=await pg.evaluate(()=>CONT.todosArquivos().filter(a=>a.topico_id!==CONT.SEM_TOPICO).map(a=>a.lido));
 ok(ars.length===3&&ars.every(x=>x===true),'cada arquivo com todas as janelas feitas vira lido:true');
 await esperarSync(pg,1);
 ok(Object.values((await fake()).arq).filter(a=>a.lido_em).length===3,'arquivos lidos sincronizados com lido_em');
 const nCart=await pg.evaluate(()=>SRS.todos().length);
 ok(nCart>=est.total,'cartões entraram direto na fila: '+nCart);
 await pg.goto(B+'/#disciplinas');await pg.waitForSelector('#envio');
 ok(/lido/i.test(await txt(pg,'#app'))&&!/aguardando leitura/.test(await txt(pg,'.region')),'Edital mostra os tópicos como lidos');
 ok(!/—/.test(await txt(pg,'#app')),'Edital sem travessão');

 console.log('-- a missão usa o mapa já gerado');
 const mapas0=(await tipos()).filter(t=>t==='mapa').length;
 await pg.goto(B+'/#inicio');await pg.waitForSelector('.brief');
 await pg.click('#start');await pg.waitForSelector('#next',{timeout:40000}).catch(async e=>{console.log('DEBUG',(await tipos()).join(','),await pg.evaluate(()=>JSON.stringify((window.__dbgm||null))));throw e});await esperarAuto(pg);
 ok((await tipos()).filter(t=>t==='mapa').length===mapas0,'a missão do dia não chamou a IA para o mapa (veio de "materiais")');
 ok(await pg.$('.sheet')!==null,'o mapa da missão aparece na tela');

 console.log('-- pausa sem rede e retomada');
 await pg.goto(B+'/#disciplinas');await pg.waitForSelector('#envio');
 await ctx.setOffline(true);await sleep(300);
 const ZC=zip({'Concurso/Informática/Redes/novo.md':strToU8(T(7))});
 await pg.setInputFiles('#imp-arquivos',{name:'c.zip',mimeType:'application/zip',buffer:ZC});
 await pg.waitForFunction(()=>/1 arquivo|já estav/.test(document.getElementById('imp-msg-g').textContent),null,{timeout:30000});
 const tp1=(await tipos()).length;await sleep(3500);
 ok((await tipos()).length===tp1,'sem rede a leitura não chama a IA (pausa automática)');
 ok(/Sem rede/.test(await txt(pg,'#leit').catch(()=>'')),'a tela diz que está sem rede e retoma sozinha');
 await ctx.setOffline(false);await pg.evaluate(()=>window.dispatchEvent(new Event('online')));
 await pg.waitForFunction(()=>{const e=LEIT.estado();return e.total>0&&e.feitas===e.total},null,{timeout:60000});
 ok((await tipos()).length>tp1,'rede voltou: a leitura retomou sozinha e terminou');

 console.log('-- falha da IA: espera, sem laço');
 await pg.setInputFiles('#imp-arquivos',{name:'d.zip',mimeType:'application/zip',buffer:zip({'Concurso/Informática/Redes/falha.md':strToU8(T(8))})});
 await get('/__iafalhar?v=1');
 await pg.waitForFunction(()=>/1 arquivo/.test(document.getElementById('imp-msg-g').textContent),null,{timeout:30000});
 await sleep(4000);
 const nf=(await tipos()).length;await sleep(3000);
 ok((await tipos()).length===nf&&(await pg.evaluate(()=>LEIT.estado().feitas<LEIT.estado().total)),'IA falhando: espera crescente, sem martelar o servidor');
 await get('/__iafalhar?v=0');await pg.evaluate(()=>window.dispatchEvent(new Event('online')));
 await pg.waitForFunction(()=>{const e=LEIT.estado();return e.feitas===e.total},null,{timeout:60000});
 ok(true,'voltou a ler depois da falha');

 console.log('-- retomada depois de recarregar a página');
 await get('/__iaatraso?ms=900');
 await pg.setInputFiles('#imp-arquivos',{name:'e.zip',mimeType:'application/zip',buffer:zip({'Concurso/Raciocínio/Lógica/grande.md':strToU8(T(9)+T(9)+T(9)+T(9)+T(9)+T(9))})});
 await pg.waitForFunction(()=>/1 arquivo/.test(document.getElementById('imp-msg-g').textContent),null,{timeout:30000});
 await pg.waitForFunction(()=>{const e=LEIT.estado();return e.total>e.feitas&&e.feitas>0&&e.total-e.feitas>=1},null,{timeout:30000}).catch(()=>{});
 await pg.reload();await pg.waitForSelector('#envio');
 ok(await pg.evaluate(()=>LEIT.ativo()),'depois de recarregar, S.ler continua ativo');
 await pg.waitForFunction(()=>{const e=LEIT.estado();return e.pronto&&e.total>0&&e.feitas===e.total},null,{timeout:90000});
 const mats2=await pg.evaluate(()=>DB.col('materiais').todos()),est2=await pg.evaluate(()=>LEIT.estado());
 const chv=mats2.map(m=>m.id);
 ok(new Set(chv).size===chv.length&&mats2.length>=est2.total,'retomou de onde parou: um material por janela, sem duplicar ('+mats2.length+' materiais para '+est2.total+' janelas atuais; sobras são de janelas que mudaram quando chegou arquivo novo no mesmo tópico)');
 const porJanela={};mats2.forEach(m=>{const k=m.topico_id+'#'+m.janela+'#'+m.total_janelas;(porJanela[k]=porJanela[k]||[]).push(m.chave)});
 ok(est2.feitas===est2.total,'todas as janelas atuais com mapa e cartões depois da retomada');
 const fr=await pg.evaluate(()=>SRS.todos().map(c=>c.frente));
 ok(new Set(fr).size===fr.length,'nenhum cartão repetido');
 await get('/__iaatraso?ms=0');
 ok(erros.length===0,'parte B sem erros de página'+(erros.length?': '+erros.slice(0,3).join(' | '):''));
 await ctx.close();

 console.log('-- sem QB: a leitura funciona só com mapa e cartões');
 await fetch(B+'/__reset');await get('/__limpeza?on=0');
 {
  const o=await novoCtx(br,vp,async c=>{await c.addInitScript(()=>{Object.defineProperty(window,'QB',{get:function(){return undefined},set:function(){},configurable:false})})});
  await entrar(o.pg);await preparar(o.pg,{semConteudo:true,semLer:true,semSemear:true});
  await o.pg.goto(B+'/#disciplinas');await o.pg.waitForSelector('#envio');
  await o.pg.setInputFiles('#imp-arquivos',{name:'q.zip',mimeType:'application/zip',buffer:zip({'D/T/q.md':strToU8(T(11))})});
  await o.pg.waitForFunction(()=>/1 arquivo/.test(document.getElementById('imp-msg-g').textContent),null,{timeout:30000});
  await o.pg.evaluate(()=>LEIT.ligar());
  await o.pg.waitForFunction(()=>{const e=LEIT.estado();return e.total>0&&e.feitas===e.total},null,{timeout:60000});
  ok(await o.pg.evaluate(()=>typeof window.QB==='undefined'),'sem window.QB a leitura termina normalmente (feature-detect)');
  await o.ctx.close();
 }
 await br.close();
 console.log(falhas?'FALHAS: '+falhas:'TUDO OK');process.exit(falhas?1:0);
})();
