// Redação de ponta a ponta: tela real + servidor real (api/discursiva.js) + OpenAI simulada.
// Proposta, rascunho, envio, nota em 5 critérios, regras de zero, "Ver como esta redação pode melhorar" (viável e texto fraco),
// contrato dos eventos, espaçamento por dia (pg.clock) e a fase de redação dentro da missão.
const {chromium}=require('playwright');
const {B,sleep,TOK,SIM_OK,VF_OK,preparar,iniciar,passarVf,passarCartoes,esperarAuto}=require('./lib');
let falhas=0;const ok=(c,m)=>{console.log((c?'OK   ':'FALHA ')+m);if(!c)falhas++};
const TOPICO='51d78806-61c6-44a1-9710-292568b53077';
const PAR=i=>'Parágrafo '+i+' do meu texto sobre transparência pública, com argumentos e exemplos concretos para sustentar a tese defendida, que ocupa várias linhas.';
const LONGO=Array.from({length:18},(_,i)=>PAR(i+1)).join('\n');   // 36 linhas (de 35 a 40)
const CURTO_LINHAS=Array.from({length:12},(_,i)=>PAR(i+1)).join('\n'); // 24 linhas, abaixo do mínimo
const ia=async()=>(await fetch(B+'/__ia')).json();
const fake=async()=>(await fetch(B+'/__fake')).json();
const UUID=/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/;

async function entrar(br,vp,relogio){
 const ctx=await br.newContext({viewport:vp});const pg=await ctx.newPage();
 const erros=[];pg.on('pageerror',e=>erros.push(e.message));
 pg.on('console',m=>{if(m.type()==='error'&&!/fonts|ERR_FAILED|ERR_INTERNET|503|Failed to load resource/.test(m.text()))erros.push('console: '+m.text())});
 await pg.route(/fonts\.(googleapis|gstatic)\.com/,r=>r.abort());
 if(relogio)await pg.clock.install({time:new Date(relogio)});
 await pg.goto(B);await pg.fill('#gc','1234');await pg.click('#gf button');await pg.waitForSelector('.brief');
 return {ctx,pg,erros};
}
const txt=(pg,s)=>pg.evaluate(x=>document.querySelector(x||'#app').innerText,s);
const est=async(pg)=>{await sleep(500);return pg.evaluate(()=>DB.get('estado'))};
async function enviarTexto(pg,texto){
 await pg.fill('#red-texto',texto);await pg.click('#red-enviar');
 await pg.waitForSelector('#red-nota-n',{timeout:30000});
}
async function novaProposta(pg){
 await pg.click('#red-nova');await pg.waitForSelector('#red-gerar');
 await pg.click('#red-gerar');await pg.waitForSelector('#red-texto',{timeout:30000});
}
async function textoDoTopico(pg){
 await pg.goto(B+'/#disciplinas');await pg.waitForSelector('[data-top="'+TOPICO+'"]');await pg.click('[data-top="'+TOPICO+'"]');await pg.waitForSelector('#files');
 await pg.setInputFiles('#files',['fx/utf8.txt']);
 await pg.waitForFunction(t=>CONT.arquivosDe(t).length===1&&CONT.arquivosDe(t).every(a=>a.status!=='extraindo'),TOPICO,{timeout:30000});
}
async function mexer(pg,patch){ // altera o estado salvo no aparelho (como se o tempo tivesse passado) e recarrega
 await sleep(600);
 await pg.evaluate(async p=>{const e=await DB.get('estado');Object.assign(e,{redDia:null},p);await DB.set('estado',e);await DB.set('estado_ts',new Date().toISOString())},patch);
 await pg.goto(B+'/#inicio');await pg.reload();await pg.waitForSelector('.brief');
}
const fases=pg=>pg.$$eval('.fase',e=>e.length);

(async()=>{
 const br=await chromium.launch();
 for(const [nome,vp] of [['tablet',{width:1024,height:768}],['celular',{width:390,height:844}]]){
  console.log('== '+nome+' (fluxo completo)');await fetch(B+'/__reset');
  const {ctx,pg,erros}=await entrar(br,vp);
  await preparar(pg,{semConteudo:true});
  await textoDoTopico(pg);
  // ---- entradas e escolha
  await pg.goto(B+'/#inicio');await pg.waitForSelector('.red-entrada');
  let c=await txt(pg,'.red-entrada');
  ok(/Redação/.test(c)&&/Hoje não há redação no plano/.test(c)&&/mais 4 dias de estudo/.test(c),'Início: sem dias de estudo, a redação ainda não está no plano e diz quando vem');
  ok(!/discursiva/i.test(await txt(pg,'#app')),'Início não fala mais em discursiva');
  await pg.goto(B+'/#raiox');await pg.waitForSelector('.kpi');
  ok(await pg.$('a[href="#redacao"]')!==null&&/ainda não sei|sem correções/.test(await txt(pg)),'Raio-X: atalho para a redação e média diz que não sabe');
  await pg.goto(B+'/#redacao');await pg.waitForSelector('#red-gerar');await sleep(400);
  c=await txt(pg);
  ok(!(await pg.$('[data-redmodo]'))&&!(await pg.$('#red-top'))&&!(await pg.$('#red-disc')),'sem escolha de modo, disciplina ou tópico');
  ok(/Treinar uma redação extra/.test(c)&&/Modelo provisório|provisório/i.test(c)&&!/técnica/i.test(c),'fora do plano: botão de redação extra, aviso de provisório, nada de técnica');
  ok(/parte do conteúdo dos seus arquivos \(Governança de TI\)/.test(c),'diz que o tema parte dos arquivos do tópico');
  // ---- proposta
  await esperarAuto(pg);   // o segundo plano (cartões, missão) não pode ser a última chamada à IA
  await pg.click('#red-gerar');await pg.waitForSelector('#red-texto',{timeout:30000});
  const u=(await ia()).ultimo.messages[1].content;
  ok(/TRECHOS \(base do tema\)/.test(u)&&/Governança de TI/.test(u),'o pedido ao servidor leva trechos do tópico dos arquivos');
  ok(/Serviço digital para todos/.test(await txt(pg,'.red-prop')),'proposta mostrada');
  ok((await pg.$$('.red-asp li')).length===3&&/analisando:/.test(await txt(pg,'.red-cmd')),'comando com a lista de aspectos a analisar');
  ok((await pg.$$('.red-apoio')).length===2&&(await pg.$$eval('.red-apoio .chip',e=>e.filter(x=>/elaborado para treino/.test(x.textContent)).length))===2,'dois textos de apoio, cada um "elaborado para treino"');
  ok((await pg.$$('.red-apoio.open')).length===1,'só o primeiro texto de apoio começa aberto');
  await pg.click('[data-red-ap="t2"]');ok((await pg.$$('.red-apoio.open')).length===2,'texto de apoio recolhível: segundo abre');
  c=await txt(pg);
  ok(/Informações de apoio/.test(c)&&/Entre 35 e 40 linhas/.test(c)&&/Tempo sugerido: 75 min/.test(c),'informações de apoio, formato e tempo vindos da configuração');
  ok(await pg.$('details.red-crit')!==null&&/5 critérios de 0 a 2,0/.test(c),'"Como será corrigida" mostra os 5 critérios antes de escrever');
  ok((await pg.$$('[data-mic]')).length===0&&(await pg.$$('.mic')).length===0,'nenhum microfone na redação');
  ok(!/[—–]/.test(c),'sem travessão na proposta');
  await sleep(2600);
  let fk=await fake();
  const evP=fk.eventos.find(x=>x.tipo==='redacao_proposta');
  const pp=evP&&evP.payload;
  ok(!!pp&&UUID.test(pp.id)&&pp.topico_id===TOPICO&&typeof pp.em==='string'&&pp.modelo==='gpt-5'&&pp.reserva===false,'evento redacao_proposta: id, topico_id, modelo, reserva, em');
  ok(!!pp&&pp.proposta.linhas_min===35&&pp.proposta.linhas_max===40&&pp.proposta.textos_apoio.length===2&&Object.keys(pp.proposta.textos_apoio[0]).sort().join()==='texto,titulo'&&Array.isArray(pp.proposta.informacoes_apoio)&&!!pp.proposta.titulo&&!!pp.proposta.tema&&!!pp.proposta.comando,'evento redacao_proposta: proposta com titulo, tema, comando, textos_apoio, informacoes_apoio, linhas_min e linhas_max');
  const idR1=pp&&pp.id;
  // ---- rascunho e contador
  await pg.fill('#red-texto','Texto curto de teste.');
  ok(/4 palavras/.test(await txt(pg,'#red-cont'))&&/abaixo do mínimo/.test(await txt(pg,'#red-cont')),'contador: poucas palavras e abaixo do mínimo');
  await pg.fill('#red-texto',LONGO);
  const cont=await txt(pg,'#red-cont');
  ok(/de 35 a 40/.test(cont)&&!/abaixo do mínimo|acima do máximo/.test(cont),'contador: 36 linhas dentro da faixa ('+cont.replace(/\n/g,' ')+')');
  await pg.fill('#red-texto',LONGO+'\n'+LONGO);
  ok(/acima do máximo/.test(await txt(pg,'#red-cont')),'contador: acima do máximo');
  await pg.fill('#red-texto',LONGO);
  await pg.click('#red-cron');await sleep(2300);ok((await txt(pg,'#red-tempo'))!=='00:00','cronômetro corre sem travar nada');await pg.click('#red-cron');
  const alturas=await pg.evaluate(()=>['#red-enviar','#red-desc','#red-cron','.red-apoio-t'].map(s=>document.querySelector(s).getBoundingClientRect().height));
  ok(alturas.every(h=>h>=44),'alvos de toque com 44px ou mais: '+alturas.map(Math.round).join(','));
  await pg.screenshot({path:'red-escrever-'+nome+'.png',fullPage:true});
  let e=await est(pg);ok(e.red&&e.red.texto===LONGO&&e.red.id===idR1,'rascunho salvo no estado, com o id da redação');
  await pg.reload();await pg.waitForSelector('#red-texto');
  ok((await pg.inputValue('#red-texto'))===LONGO,'rascunho e proposta sobrevivem ao recarregar');
  // ---- offline, texto curto
  await ctx.setOffline(true);await sleep(300);
  await pg.fill('#red-texto',LONGO+'\nMais uma linha escrita sem rede.');await pg.click('#red-enviar');
  await pg.waitForFunction(()=>/Sem rede/.test(document.getElementById('red-msg').textContent));
  e=await est(pg);ok(e.red&&e.red.texto.includes('sem rede'),'offline: o texto fica salvo e a correção avisa que exige internet');
  await ctx.setOffline(false);await sleep(300);
  await pg.fill('#red-texto','curto');await pg.click('#red-enviar');
  await pg.waitForFunction(()=>/curto demais/.test(document.getElementById('red-msg').textContent));
  ok((await pg.inputValue('#red-texto'))==='curto','texto curto: mensagem do servidor e o texto fica');
  // ---- modelo de reserva + regra de zero por linhas abaixo do mínimo
  await pg.goto(B+'/#ajustes');await pg.waitForSelector('#mod-p');await sleep(900);
  await pg.selectOption('#mod-p','gpt-quebrado');await pg.click('#ia-salvar');
  await pg.waitForFunction(()=>/Modelos salvos/.test(document.getElementById('ia-msg').textContent));
  await pg.goto(B+'/#redacao');await pg.waitForSelector('#red-texto');
  await enviarTexto(pg,CURTO_LINHAS);
  c=await txt(pg);
  ok((await txt(pg,'#red-nota-n'))==='0'&&/Nota zero pelas regras do edital/.test(c)&&/valeriam 7 de 10/.test(c),'menos linhas que o mínimo: nota zero, e mostra que o texto valeria 7');
  ok(/zera a nota/.test(c)&&/abaixo do mínimo de 35/.test(c),'penalidade que zera, com o motivo');
  ok(/modelo de reserva, porque o principal falhou/.test(c),'correção avisa que a reserva respondeu');
  await pg.goto(B+'/#ajustes');await pg.waitForSelector('#mod-p');await sleep(900);
  await pg.selectOption('#mod-p','gpt-5');await pg.click('#ia-salvar');
  await pg.waitForFunction(()=>/Modelos salvos/.test(document.getElementById('ia-msg').textContent));
  // ---- redação completa, correção em 5 critérios
  await pg.goto(B+'/#redacao');await pg.waitForSelector('#red-nova');await novaProposta(pg);
  await sleep(2600);
  fk=await fake();
  const idR2=(await est(pg)).red.id;
  await enviarTexto(pg,LONGO);
  c=await txt(pg);
  ok((await txt(pg,'#red-nota-n'))==='7'&&/de 10 pontos/.test(c),'nota de 0 a 10 somada por código: 7');
  ok((await pg.$$('.crit')).length===5,'cinco critérios');
  ok(/Adequação ao tema, ao comando/.test(c)&&/Domínio do conteúdo/.test(c)&&/Argumentação, fundamentação e repertório/.test(c)&&/Coerência, coesão e estrutura/.test(c)&&/Norma-padrão/.test(c),'nomes dos cinco critérios');
  ok((await pg.$$eval('.crit .num',e=>e.map(x=>x.innerText.replace(/\s+/g,' ')))).every(t=>/\/ 2$/.test(t)),'cada critério mostra a nota sobre 2');
  ok(/Para chegar a 2/.test(c)&&/Nível/.test(c),'cada critério diz o nível e o que fazer para chegar a 2,0');
  ok((await pg.$$('.cit')).length>=5&&/citação foi descartada|citações foram descartadas/.test(c),'trechos do aluno que sustentam as notas, descartando os que não existem');
  ok(/Erros de escrita \(1\)/.test(c)&&(await pg.$$eval('.red-erro del',e=>e.map(x=>x.innerText))).join()==='Parágrafo 1 do meu texto','erros de escrita: só o que existe no texto, com o trecho e a correção sugerida');
  ok(/Citações e repertório/.test(c)&&/Duvidosa, confira a fonte/.test(c),'citação duvidosa marcada para conferir a fonte');
  ok(/Como enriquecer o texto/.test(c)&&/Cite a LGPD/.test(c)&&/Pontos fortes/.test(c),'como enriquecer e pontos fortes');
  ok(/Corrigido por gpt-5\./.test(c)&&/provisório/i.test(c)&&!/[—–]/.test(c),'modelo informado, aviso de provisório e sem travessão');
  ok(/Ver como esta redação pode melhorar/.test(await txt(pg,'#red-melhorar')),'botão "Ver como esta redação pode melhorar" depois da nota');
  await pg.screenshot({path:'red-correcao-'+nome+'.png',fullPage:true});
  await sleep(2600);fk=await fake();
  const evA=fk.eventos.find(x=>x.tipo==='redacao_avaliada'&&x.payload.id===idR2);
  const pa=evA&&evA.payload,av=pa&&pa.avaliacao;
  ok(!!pa&&pa.texto===LONGO&&pa.modelo==='gpt-5'&&pa.reserva===false&&pa.linhas===36&&typeof pa.em==='string'&&'motivo_reserva' in pa,'evento redacao_avaliada: id da proposta, texto, modelo, reserva, motivo_reserva, linhas, em');
  ok(!!av&&av.nota_total===7&&av.nota_maxima===10&&av.criterios.length===5&&av.criterios.every(k=>['id','nome','nota','maximo','justificativa','trechos','como_melhorar'].every(f=>f in k)&&k.maximo===2),'evento redacao_avaliada: criterios com id, nome, nota, maximo, justificativa, trechos, como_melhorar');
  ok(!!av&&Array.isArray(av.erros_linguagem)&&av.erros_linguagem[0].trecho&&av.erros_linguagem[0].tipo&&av.erros_linguagem[0].sugestao&&Array.isArray(av.citacoes_repertorio)&&Array.isArray(av.como_enriquecer)&&Array.isArray(av.penalidades),'evento redacao_avaliada: erros_linguagem, citacoes_repertorio, como_enriquecer, penalidades');
  // ---- melhorar (texto viável)
  const antes=(await ia()).chamadas.length;
  await pg.click('#red-melhorar');await pg.waitForSelector('.red-alt',{timeout:30000});
  c=await txt(pg);
  ok(/Dá para ajustar/.test(c)&&/100% das frases foram mantidas|\d+% das frases foram mantidas/.test(c)&&/não um texto novo/.test(c),'melhoria viável: parecer, percentual de frases mantidas e aviso de que não é texto novo');
  ok((await pg.$$('.red-alt')).length===4,'lista só as 4 alterações verificáveis (a inventada foi descartada)');
  ok((await pg.$$('#red-v-mel mark.red-dep')).length>=3&&!(await pg.$('#red-v-ori')),'versão melhorada com as trocas destacadas');
  ok(/consistentes/.test(await txt(pg,'#red-v-mel'))&&!/[—–]/.test(c),'texto melhorado exibido, sem travessão');
  await pg.click('[data-red-vv=original]');
  ok((await pg.$$('#red-v-ori mark.red-ant')).length>=3&&!(await pg.$('#red-v-mel')),'alternar para o original: trechos trocados destacados');
  await pg.click('[data-red-vv=lado]');
  const xs=await pg.$$eval('#red-v-ori,#red-v-mel',e=>e.map(x=>Math.round(x.getBoundingClientRect().x)));
  ok(xs.length===2&&(nome==='tablet'?xs[0]!==xs[1]:xs[0]===xs[1]),'lado a lado: duas colunas no tablet, empilhado no celular ('+xs.join(',')+')');
  await pg.screenshot({path:'red-melhoria-'+nome+'.png',fullPage:true});
  ok(await pg.evaluate(()=>document.documentElement.scrollWidth<=window.innerWidth+1),'sem rolagem horizontal na versão melhorada');
  e=await est(pg);
  const r2=e.redacoes.find(x=>x.id===idR2);
  ok(r2&&r2.melhorias.length===1&&/consistentes/.test(r2.melhorias[0].texto_melhorado)&&r2.melhorias[0].alteracoes.length===4,'versão melhorada guardada junto da redação, com as alterações');
  await pg.click('#red-voltar-corr');await pg.waitForSelector('#red-nota-n');
  ok(/Ver a versão melhorada/.test(await txt(pg,'#red-melhorar')),'depois de guardada, o botão passa a "Ver a versão melhorada"');
  const meio=(await ia()).chamadas.length;
  await pg.click('#red-melhorar');await pg.waitForSelector('.red-alt');
  ok((await ia()).chamadas.length===meio&&meio>antes,'abrir de novo não gasta a IA: usa a versão guardada');
  await sleep(2600);fk=await fake();
  const evM=fk.eventos.find(x=>x.tipo==='redacao_melhorada');
  const pm=evM&&evM.payload;
  ok(!!pm&&UUID.test(pm.id)&&pm.id!==idR2&&pm.redacao_id===idR2&&pm.parecer==='viavel'&&/consistentes/.test(pm.texto_melhorado)&&pm.alteracoes.length===4&&['antes','depois','motivo','criterio'].every(f=>f in pm.alteracoes[0])&&pm.modelo==='gpt-5'&&pm.reserva===false&&typeof pm.parecer_texto==='string'&&typeof pm.em==='string','evento redacao_melhorada: id próprio, redacao_id, texto_melhorado, alteracoes, parecer, parecer_texto, modelo, reserva, em');
  // ---- melhorar (texto fraco): decidido por código, sem gastar a IA
  await pg.click('#red-voltar-corr');await pg.waitForSelector('#red-nova');
  await novaProposta(pg);
  const idR3=(await est(pg)).red.id;
  await enviarTexto(pg,LONGO+' TEXTO-FRACO');
  ok((await txt(pg,'#red-nota-n'))==='2,5','texto fraco recebe 2,5');
  const a0=(await ia()).chamadas.length;
  await pg.click('#red-melhorar');await pg.waitForSelector('#red-voltar-corr',{timeout:20000});
  c=await txt(pg);
  ok(/Texto fraco/.test(c)&&/abaixo do limite de 3/.test(c)&&/Por onde começar/.test(c)&&(await pg.$$('.red-alt')).length===0&&!(await pg.$('#red-v-mel')),'texto fraco: explica com clareza, dá orientações e não reescreve');
  ok((await ia()).chamadas.length===a0,'texto fraco decidido por código: nenhuma chamada à IA');
  await pg.screenshot({path:'red-fraco-'+nome+'.png',fullPage:true});
  await sleep(2600);fk=await fake();
  const evF=fk.eventos.find(x=>x.tipo==='redacao_melhorada'&&x.payload.redacao_id===idR3);
  ok(!!evF&&evF.payload.parecer==='texto_fraco'&&evF.payload.texto_melhorado===''&&evF.payload.alteracoes.length===0&&/limite/.test(evF.payload.parecer_texto),'evento redacao_melhorada com parecer texto_fraco e explicação');
  // ---- histórico e Raio-X
  await pg.click('#red-voltar-corr');await pg.click('[data-red-hist]');await pg.waitForSelector('.red-h');
  ok((await pg.$$('.red-h')).length===3&&/com versão melhorada/.test(await txt(pg)),'histórico lista as 3 redações e marca a que tem versão melhorada');
  await pg.click('.red-h');await pg.waitForSelector('#red-nota-n');
  ok(/Seu texto/.test(await txt(pg)),'abrir do histórico mostra a correção e o texto');
  await pg.goto(B+'/#raiox');await pg.waitForSelector('.kpi');
  const kp=await pg.$$eval('.card.kpi',els=>els.map(x=>x.innerText.replace(/\n+/g,' | ')));
  ok(kp.some(t=>/^3[,.]?\d* \| Média, de 0 a 10 \| 3 correções$/.test(t)),'Raio-X: com 3 redações a média (0, 7 e 2,5) aparece: '+kp[0]);
  ok(/Critério mais fraco/.test(await txt(pg)),'Raio-X aponta o critério mais fraco na média');
  await pg.screenshot({path:'red-raiox-'+nome+'.png',fullPage:true});
  for(const h of ['#redacao','#inicio','#raiox']){await pg.goto(B+'/'+h);await sleep(300);ok(await pg.evaluate(()=>document.documentElement.scrollWidth<=window.innerWidth+1),'sem rolagem horizontal em '+h)}
  ok(erros.length===0,'sem erros no navegador '+erros.join(' | '));
  await ctx.close();
 }

 // ---------------------------------------------------------------- servidor: casos de borda com a OpenAI simulada
 console.log('== servidor');await fetch(B+'/__reset');
 {
  const {ctx,pg}=await entrar(br,{width:1024,height:768});
  await preparar(pg,{semConteudo:true});await ctx.close();
  const token=(await (await fetch(B+'/api/unlock',{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify({code:'1234'})})).json()).token;
  const api=async(corpo)=>(await fetch(B+'/api/discursiva',{method:'POST',headers:{'content-type':'application/json','x-token':token},body:JSON.stringify(corpo)})).json();
  ok((await fetch(B+'/api/discursiva',{method:'POST',headers:{'content-type':'application/json'},body:'{}'})).status===401,'sem token: 401');
  ok((await api({acao:'proposta',modo:'tecnica'})).ok===true&&true,'pedido antigo com "modo" não quebra, mas a proposta é sempre redação');
  const pr=await api({acao:'proposta',evitar:['x']});
  ok(pr.ok&&pr.proposta.criterios.length===5&&pr.proposta.formato.linhas_min===35&&/Assunto sugerido para o tema:/.test((await ia()).ultimo.messages[1].content),'sem trechos: o tema sai da lista de assuntos de TI da configuração');
  const prop=pr.proposta;
  const nota=(n)=>({nota_total:n,nota_sem_zero:n,criterios:[1,2,3,4,5].map(i=>({id:'c'+i,nome:'Critério '+i,nota:n/5,maximo:2,como_melhorar:'melhore o critério '+i})),erros_linguagem:[],como_enriquecer:['cite a norma'],fuga_ao_tema:false});
  const com=(marca)=>LONGO.replace(/linhas\.$/,'linhas. '+marca);
  let r=await api({acao:'melhorar',proposta:prop,texto:com('REESCREVER-DEMAIS'),avaliacao:nota(7)});
  ok(r.ok===false&&/falharam/.test(r.mensagem)&&/tamanho|reescre/.test(r.mensagem),'reescrita que muda demais é recusada nos dois modelos ('+(r.mensagem||'').slice(0,90)+')');
  r=await api({acao:'melhorar',proposta:prop,texto:com('CITACAO-INVENTADA'),avaliacao:nota(7)});
  ok(r.ok===false&&/citação entre aspas/.test(r.mensagem),'aspas novas sem declarar a fonte: recusado');
  r=await api({acao:'melhorar',proposta:prop,texto:com('CITACAO-DECLARADA'),avaliacao:nota(7)});
  ok(r.ok&&r.melhoria.citacoes_novas.length===1&&r.melhoria.citacoes_novas[0].conferir_fonte===true&&/Constituição/.test(r.melhoria.citacoes_novas[0].autor_fonte),'citação nova declarada vem marcada "conferir_fonte"');
  r=await api({acao:'melhorar',proposta:prop,texto:com('IA-FRACO'),avaliacao:nota(7)});
  ok(r.ok&&r.melhoria.parecer==='texto_fraco'&&r.melhoria.texto_melhorado===''&&r.melhoria.orientacoes.length===2,'a própria IA pode declarar texto fraco: orientações em vez de reescrita');
  r=await api({acao:'melhorar',proposta:prop,texto:LONGO,avaliacao:nota(2)});
  ok(r.ok&&r.modelo===null&&r.melhoria.parecer==='texto_fraco'&&r.melhoria.orientacoes.length>=1,'nota 2 de 10: texto fraco por código, com orientações dos critérios mais fracos');
  r=await api({acao:'melhorar',proposta:prop,texto:'muito curto',avaliacao:nota(7)});
  ok(r.ok&&r.melhoria.parecer==='texto_fraco'&&/palavras/.test(r.melhoria.parecer_texto),'texto muito curto: texto fraco');
  r=await api({acao:'melhorar',proposta:prop,texto:LONGO,avaliacao:{nota_total:'x'}});
  ok(r.ok===false&&r.erro==='entrada_invalida','avaliação inválida: entrada recusada');
  r=await api({acao:'avaliar',proposta:prop,texto:LONGO.replace(/linhas\.$/,'linhas. FUGA-AO-TEMA')});
  ok(r.ok&&r.avaliacao.nota_total===0&&r.avaliacao.zerada&&r.avaliacao.nota_sem_zero>0&&r.avaliacao.penalidades.some(p=>/Fuga ao tema/.test(p.motivo)),'fuga ao tema: nota zero, guarda a nota que teria');
 }

 // ---------------------------------------------------------------- espaçamento por dia e a fase dentro da missão
 for(const [nome,vp] of [['tablet',{width:1024,height:768}]]){
  console.log('== '+nome+' (espaçamento por dia)');await fetch(B+'/__reset');
  const {ctx,pg,erros}=await entrar(br,vp,'2026-12-03T10:00:00');
  await preparar(pg);
  const estudados=['2026-11-28','2026-11-29','2026-11-30','2026-12-01'];
  ok(await fases(pg)===4&&/Hoje não há redação no plano/.test(await txt(pg,'.red-entrada')),'dia 3/12, nenhum dia de estudo antes: missão de 4 fases, sem redação');
  await mexer(pg,{dias:estudados.slice(0,3)});
  ok(await fases(pg)===4&&/mais 1 dia de estudo/.test(await txt(pg,'.red-entrada')),'3 dias de estudo: ainda 4 fases (falta 1)');
  await mexer(pg,{dias:estudados});
  c=await txt(pg,'.red-entrada');
  ok(await fases(pg)===5&&/Hoje a missão inclui uma redação/.test(c)&&await pg.$('.red-entrada .chip.ok')!==null,'4 dias de estudo: 5 fases e o Início avisa que hoje tem redação');
  ok(/Redação/.test(await pg.$$eval('.fase b',e=>e.map(x=>x.textContent).join('|'))),'a quinta fase se chama Redação');
  await pg.goto(B+'/#plano');await pg.waitForSelector('#descanso');await pg.click('#descanso');await sleep(200);
  await pg.goto(B+'/#inicio');await pg.waitForSelector('.brief');
  ok(await fases(pg)===4&&/descanso/.test(await txt(pg,'.red-entrada')),'descanso registrado: nunca há redação nesse dia (4 fases)');
  await pg.clock.setFixedTime(new Date('2026-12-04T10:00:00'));await mexer(pg,{});
  ok(await fases(pg)===5,'dia seguinte, sem descanso: volta a ser dia de redação');
  // a missão de 5 fases: a redação vem depois do simulado e abre sozinha
  await iniciar(pg);
  await passarVf(pg,VF_OK);await passarCartoes(pg);
  await pg.waitForSelector('[data-o]');
  for(let i=0;i<SIM_OK.length;i++){const t=await pg.waitForSelector('[data-o]:not([disabled])',{timeout:i?1500:8000}).catch(()=>null);if(!t)break;await pg.click('[data-o="'+SIM_OK[i]+'"]');await pg.click('#next');await sleep(120)}
  await pg.waitForSelector('#disc-hoje');
  c=await txt(pg);
  ok(/Fase 5 de 5: Redação/.test(c)&&/Hoje é dia de redação/.test(c)&&/continua disponível amanhã/.test(c)&&/Abrir a redação de hoje/.test(c),'fase 5 de 5: redação, com o aviso de que o rascunho continua amanhã');
  await pg.click('#disc-hoje');await pg.waitForSelector('#red-texto',{timeout:30000});
  ok(/Entre 35 e 40 linhas/.test(await txt(pg)),'tocar na fase abre a redação e gera a proposta sozinho');
  await pg.fill('#red-texto','Rascunho começado hoje e não terminado.');await sleep(600);
  await pg.goto(B+'/#sessao');await pg.waitForSelector('#next');await pg.click('#next');await pg.waitForSelector('.stamp');
  ok(true,'concluir a missão não exige enviar a redação');
  // rascunho continua no dia seguinte, mesmo sem descanso nem espaçamento
  await sleep(500);
  await pg.clock.setFixedTime(new Date('2026-12-05T10:00:00'));await mexer(pg,{});
  c=await txt(pg,'.red-entrada');
  ok(await fases(pg)===5&&/Continuar o rascunho/.test(c)&&/em andamento/.test(c),'dia seguinte: rascunho não terminado mantém a redação disponível (5 fases)');
  await pg.goto(B+'/#redacao');await pg.waitForSelector('#red-texto');
  ok((await pg.inputValue('#red-texto'))==='Rascunho começado hoje e não terminado.','e o texto escrito está lá, sem perda');
  // depois de enviar, o intervalo recomeça: 5 dias de estudo
  await enviarTexto(pg,LONGO);
  await pg.clock.setFixedTime(new Date('2026-12-06T10:00:00'));await mexer(pg,{});
  c=await txt(pg,'.red-entrada');
  ok(await fases(pg)===4&&/mais 5 dias de estudo/.test(c),'redação enviada: a próxima só depois de mais 5 dias de estudo');
  const ds=['2026-12-06','2026-12-07','2026-12-08','2026-12-09','2026-12-10'];
  await pg.clock.setFixedTime(new Date('2026-12-11T10:00:00'));await mexer(pg,{dias:(await pg.evaluate(()=>DB.get('estado'))).dias.concat(ds)});
  ok(await fases(pg)===5,'5 dias de estudo depois da redação: é dia de redação de novo');
  ok(erros.length===0,'sem erros no navegador '+erros.join(' | '));
  await ctx.close();
 }
 await br.close();console.log(falhas?('FALHAS: '+falhas):'TUDO OK');process.exit(falhas?1:0);
})();
