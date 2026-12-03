// Registro no banco (tabelas novas, offline e online, sem duplicar) e aba Histórico (lista, detalhes, reidratação).
const {chromium}=require('playwright');
const {B,sleep,LOGICA,preparar,iniciar,passarVf,passarCartoes,passarSim}=require('./lib');
const fake=async()=>(await fetch(B+'/__fake')).json();
let falhas=0;const ok=(c,m)=>{console.log((c?'OK   ':'FALHA ')+m);if(!c)falhas++};
const vals=o=>Object.values(o||{});
const RID='5c1d2e3f-4a5b-4c6d-8e7f-0a1b2c3d4e5f',VID='6d2e3f40-5b6c-4d7e-9f80-1b2c3d4e5f60',VID2='7e3f4051-6c7d-4e8f-8091-2c3d4e5f6071';
const PROPOSTA={titulo:'Serviço digital para todos?',tema:'Inclusão digital no atendimento ao cidadão',comando:'Redija um texto dissertativo-argumentativo.',textos_apoio:[{titulo:'Texto I',texto:'Primeiro texto de apoio sobre filas.'},{titulo:'Texto II',texto:'Segundo texto de apoio sobre celular.'}],informacoes_apoio:['Considere municípios pequenos.'],linhas_min:20,linhas_max:30};
const TEXTO='A tecnologia amplia o acesso aos serviços públicos. Porém ela sozinha nao resolve o problema da fila.\nÉ preciso treinar as equipes e manter o atendimento presencial.';
const AVAL={criterios:[{id:'adequacao',nome:'Adequação ao tema',nota:1.5,maximo:2,justificativa:'Atende bem ao tema proposto.',trechos:['A tecnologia amplia o acesso'],como_melhorar:'Citar um dado concreto.'},{id:'norma',nome:'Norma culta',nota:1.0,maximo:2,justificativa:'Há um erro de acentuação.',trechos:['nao resolve'],como_melhorar:'Revisar acentos.'}],nota_total:7.5,nota_maxima:10,erros_linguagem:[{trecho:'nao resolve',tipo:'acentuação',sugestao:'não resolve'}],citacoes_repertorio:['Constituição, art. 37'],como_enriquecer:['Citar o princípio da eficiência.'],penalidades:[]};
(async()=>{
 const br=await chromium.launch();
 for(const [nome,vp] of [['tablet',{width:1024,height:768}],['celular',{width:390,height:844}]]){
  console.log('== '+nome);await fetch(B+'/__reset');
  const ctx=await br.newContext({viewport:vp});const pg=await ctx.newPage();
  const erros=[];pg.on('pageerror',e=>erros.push(e.message));
  pg.on('console',m=>{if(m.type()==='error'&&!/fonts|ERR_FAILED|ERR_INTERNET|503/.test(m.text()))erros.push('console: '+m.text())});
  await pg.route(/fonts\.(googleapis|gstatic)\.com/,r=>r.abort());
  const txt=async s=>pg.evaluate(x=>document.querySelector(x||'#app').innerText,s);
  await pg.goto(B);await pg.fill('#gc','1234');await pg.click('#gf button');await pg.waitForSelector('.brief');
  // Histórico vazio, com estado vazio claro e a aba visível no menu
  await pg.goto(B+'/#historico');await pg.waitForSelector('.hx');
  ok(/Nada registrado ainda/.test(await txt()),'Histórico vazio explica que ainda não há nada');
  const aba=await pg.$eval('.tabbar a[href="#historico"]',e=>{const r=e.getBoundingClientRect();return {w:r.width,x:r.x,vis:r.right<=innerWidth&&r.left>=0}});
  ok(vp.width>=800||(aba.vis&&aba.w>40),'item Histórico cabe na barra inferior ('+Math.round(aba.w)+' px de largura)');
  ok(!/[—–]/.test(await txt()),'sem travessão no Histórico vazio');
  // Missão: prepara com internet, depois responde OFFLINE
  await preparar(pg);await iniciar(pg);
  await sleep(2500);
  await ctx.setOffline(true);await sleep(300);
  const base=(await fake());
  await passarVf(pg,['0','0','1','0','1']);   // erra a 1ª e a 5ª
  await passarCartoes(pg,3);
  await passarSim(pg,[1,0,2]);                // erra a 2ª e a 3ª (certas: 1,3,0)
  await sleep(700);
  const fila=await pg.evaluate(()=>DB.contar());
  ok(fila>10,'tudo ficou na fila local offline ('+fila+' eventos)');
  let f=await fake();
  ok(vals(f.t.respostas).length===vals(base.t.respostas).length,'offline: nada de respostas chegou ao servidor');
  // Histórico funciona offline com o que está no aparelho
  await pg.goto(B+'/#historico');await pg.waitForSelector('.hx-item');
  ok(/Hoje/.test(await txt('.hx-dia'))&&/Lógica proposicional/.test(await txt('.hx-dia')),'offline: dia de hoje lista a missão do tópico');
  ok(/V ou F 3\/5/.test(await txt('.hx-dia'))&&/Simulado 1\/3/.test(await txt('.hx-dia')),'offline: contagens de V ou F e simulado do dia');
  await ctx.setOffline(false);
  await pg.evaluate(()=>SYNC.enviar());
  for(let i=0;i<20&&(await pg.evaluate(()=>DB.contar()))>0;i++)await sleep(500);
  ok((await pg.evaluate(()=>DB.contar()))===0,'online: a fila esvaziou');
  f=await fake();
  const R=vals(f.t.respostas),vf=R.filter(r=>r.tipo==='vf'),si=R.filter(r=>r.tipo==='simulado'),ca=R.filter(r=>r.tipo==='cartao');
  ok(vf.length===5,'servidor: 5 respostas de V ou F ('+vf.length+')');
  ok(vf.every(r=>r.enunciado&&r.marcada&&r.gabarito&&typeof r.correta==='boolean'&&r.missao_id&&r.topico_id===LOGICA),'V ou F gravadas com afirmação, o que marcou, gabarito, missão e tópico');
  ok(vf.filter(r=>!r.correta).length===2&&vf.every(r=>r.dados&&r.dados.fonte&&r.dados.comentario),'V ou F: 2 erradas e fonte e comentário guardados');
  ok(vf.every(r=>Number.isInteger(r.tempo_ms)&&r.tempo_ms>=0),'V ou F: tempo de resposta registrado');
  ok(si.length===3&&si.every(r=>r.enunciado&&r.marcada&&r.gabarito&&r.dados.alternativas&&r.dados.alternativas.length===5&&r.dados.porques&&r.dados.fonte),'simulado: enunciado, alternativas, marcada, correta, porquês e fonte');
  ok(si.filter(r=>r.correta).length===1,'simulado: 1 certa e 2 erradas');
  ok(ca.length>=1&&ca.every(r=>r.enunciado&&r.gabarito&&r.marcada),'avaliações de cartão em respostas ('+ca.length+')');
  const E=vals(f.t.erros);
  ok(E.length===4&&E.every(e=>e.enunciado&&e.pensou&&e.certo&&e.missao_id),'caderno de erros: 4 erros com enunciado, o que pensou e o certo');
  const M=vals(f.t.missoes);
  ok(M.length===1&&M[0].topico_id===LOGICA&&M[0].mapa&&M[0].mapa.caixas&&M[0].vf.length===5&&M[0].sim.length===3,'missão gravada com mapa, V ou F e simulado');
  ok(M[0].concluida===true&&M[0].concluida_em&&M[0].iniciada_em&&M[0].resultado&&M[0].resultado.vf.certas===3&&M[0].resultado.sim.certas===1,'missão concluída com resultado (V ou F 3/5, simulado 1/3)');
  ok(M[0].modelo_mapa==='gpt-5'&&M[0].parte===1,'missão guarda modelo usado e a parte');
  ok(vals(f.t.dias).some(d=>d.estudado===true),'dia estudado registrado');
  const S1=vals(f.t.cartoes_sugeridos);
  ok(S1.every(s=>s.situacao==='aprovada'&&s.frente_final),'sem aprovação manual: sugestões gravadas, se houver, vêm aprovadas ('+S1.length+')');
  ok(Object.keys(f.cards).length>=1&&Object.values(f.cardsX).some(c=>c.topico_id===LOGICA&&c.origem==='ia'&&c.fonte),'cartões criados subiram para cards, com tópico, origem e fonte');
  const criados=f.eventos.filter(e=>e.tipo==='cartao_criado');
  ok(criados.length>=1&&criados.every(e=>e.payload.frente&&e.payload.verso&&e.payload.fsrs),'evento cartao_criado carrega o cartão completo');
  // classificação de erro vai para a tabela
  await pg.goto(B+'/#raiox');await pg.waitForSelector('[data-rx="erros"]');await pg.click('[data-rx="erros"]');await pg.waitForSelector('[data-cx]');
  await pg.click('[data-cx]');await sleep(500);
  await pg.evaluate(()=>SYNC.enviar());
  for(let i=0;i<20&&(await pg.evaluate(()=>DB.contar()))>0;i++)await sleep(500);
  f=await fake();
  ok(vals(f.t.erros).some(e=>e.caixa),'classificação do erro chegou à tabela erros');
  // reenvio dos mesmos eventos não duplica
  const antes={r:vals(f.t.respostas).length,m:vals(f.t.missoes).length,e:vals(f.t.erros).length,s:vals(f.t.cartoes_sugeridos).length,ev:f.eventos.length};
  const tk=await pg.evaluate(()=>localStorage.getItem('aprovacao-sefaz-token'));
  const reenv=f.eventos.filter(e=>['vf_resposta','sim_resposta','cartao_avaliado','erro_registrado','missao_salva','cartao_criado','cartao_sugerido'].includes(e.tipo)).map(e=>({id:e.id,tipo:e.tipo,ts:e.ocorrido_em,payload:e.payload}));
  for(let i=0;i<2;i++){const r=await fetch(B+'/api/sync',{method:'POST',headers:{'content-type':'application/json','x-token':tk},body:JSON.stringify({dispositivo:'x',eventos:reenv})});ok((await r.json()).ok,'reenvio '+(i+1)+' aceito')}
  f=await fake();
  ok(vals(f.t.respostas).length===antes.r&&vals(f.t.missoes).length===antes.m&&vals(f.t.erros).length===antes.e&&vals(f.t.cartoes_sugeridos).length===antes.s&&f.eventos.length===antes.ev,'reenviar os mesmos eventos não duplica nada');
  // Redação: eventos do contrato emitidos direto
  await pg.evaluate(([rid,vid,vid2,pr,tx,av])=>{
   SYNC.registrar('redacao_proposta',{id:rid,proposta:pr,topico_id:null,modelo:'gpt-5',reserva:false,em:new Date().toISOString()});
   SYNC.registrar('redacao_avaliada',{id:rid,texto:tx,avaliacao:av,modelo:'gpt-5',reserva:true,motivo_reserva:'principal fora do ar',linhas:12,em:new Date().toISOString()});
   SYNC.registrar('redacao_melhorada',{id:vid,redacao_id:rid,texto_melhorado:'A tecnologia amplia o acesso aos serviços públicos. Porém, sozinha, ela não resolve o problema da fila.\nÉ preciso treinar as equipes e manter o atendimento presencial.',alteracoes:[{antes:'Porém ela sozinha nao resolve',depois:'Porém, sozinha, ela não resolve',motivo:'Pontuação e acentuação.',criterio:'norma'}],parecer:'viavel',parecer_texto:'O texto tem base boa e aceita melhorias pontuais.',modelo:'gpt-5',reserva:false,em:new Date().toISOString()});
   SYNC.registrar('redacao_melhorada',{id:vid2,redacao_id:rid,texto_melhorado:'',alteracoes:[],parecer:'texto_fraco',parecer_texto:'Texto curto demais para uma melhoria confiável.',modelo:'gpt-5',reserva:false,em:new Date().toISOString()});
  },[RID,VID,VID2,PROPOSTA,TEXTO,AVAL]);
  for(let i=0;i<20&&(await pg.evaluate(()=>DB.contar()))>0;i++)await sleep(400);
  f=await fake();
  const rd=f.t.redacoes[RID];
  ok(rd&&rd.titulo==='Serviço digital para todos?'&&rd.proposta.textos_apoio.length===2&&rd.modo==='redacao','redação: proposta gravada (título, textos de apoio)');
  ok(rd&&rd.texto===TEXTO&&Number(rd.nota_total)===7.5&&Number(rd.nota_maxima)===10&&rd.avaliacao.criterios.length===2&&rd.reserva_correcao===true&&rd.linhas===12,'redação: texto, nota e correção completa gravados na mesma linha');
  ok(vals(f.t.redacao_versoes).length===2&&f.t.redacao_versoes[VID].redacao_id===RID&&f.t.redacao_versoes[VID].alteracoes.length===1&&f.t.redacao_versoes[VID2].parecer==='texto_fraco','versões melhoradas gravadas, ligadas à redação (inclusive "texto fraco")');
  // Histórico online: dia, missão, mapa, V ou F, simulado, cartões, erros
  await pg.goto(B+'/#historico');await pg.waitForSelector('.hx-item');
  await pg.click('[data-hx="tipo"][data-hv="erros"]');
  ok((await pg.$$('.hx-item')).length>=1&&/erro/.test(await txt('.hx-dia')),'filtro por tipo Erros mantém só o que tem erro');
  await pg.click('[data-hx="tipo"][data-hv="todos"]');
  const disc=await pg.$$eval('#hx-disc option',o=>o.map(x=>x.textContent));
  ok(disc.includes('Raciocínio Lógico-Matemático'),'filtro de disciplina lista a disciplina do tópico');
  await pg.selectOption('#hx-disc','Raciocínio Lógico-Matemático');
  ok((await pg.$$eval('#hx-top option',o=>o.map(x=>x.textContent))).includes('Lógica proposicional'),'filtro de tópico lista os tópicos da disciplina escolhida');
  await pg.selectOption('#hx-top','Lógica proposicional');
  ok((await pg.$$('.hx-item')).length>=1,'filtrando por disciplina e tópico a missão continua na lista');
  await pg.click('.hx-item[data-hx="missao"]');await pg.waitForSelector('[data-hx="msub"]');
  ok(/Lógica proposicional/.test(await txt('h1'))&&/Concluída/.test(await txt())&&/3\/5/.test(await txt()),'detalhe da missão: tópico, concluída e resultado');
  ok(!!(await pg.$('.sheet .pn'))&&/Mapa de teste/.test(await txt()),'detalhe: o mapa daquela parte reabre');
  await pg.click('[data-hv="vf"]');
  ok((await pg.$$('.hx-resp')).length===5&&/Você marcou/i.test(await txt())&&/Gabarito/i.test(await txt())&&/Fonte:/.test(await txt()),'detalhe V ou F: 5 afirmações com o que marcou, o gabarito e a fonte');
  ok((await pg.$$('.hx-resp.errou')).length===2,'V ou F: as 2 erradas aparecem destacadas');
  await pg.click('[data-hv="sim"]');
  ok((await pg.$$('.hx-alt')).length===15&&(await pg.$$('.hx-alt.right')).length===3&&(await pg.$$('.hx-alt.wrong')).length===2,'detalhe simulado: 15 alternativas, 3 corretas, 2 marcadas erradas');
  ok(/Errado, o texto não diz isso|Correto, conforme o texto/.test(await txt()),'simulado mostra o porquê de cada alternativa');
  await pg.click('[data-hv="cart"]');ok((await pg.$$('.hx-resp')).length>=1,'detalhe: cartões revistos listados');
  await pg.click('[data-hv="erros"]');ok((await pg.$$('.hx-resp.errou')).length===4&&/O que eu pensei/i.test(await txt()),'detalhe: 4 erros com o que pensei, o certo e a fonte');
  await pg.screenshot({path:`hx-missao-${nome}.png`,fullPage:true});
  await pg.click('[data-hx="voltar"]');await pg.waitForSelector('.hx-dia');
  // Redações
  await pg.click('[data-hx="aba"][data-hv="redacoes"]');await pg.waitForSelector('[data-hx="red"]');
  ok(/Serviço digital para todos/.test(await txt())&&/Nota 7,5 de 10/.test(await txt())&&/2 versões melhoradas/.test(await txt()),'lista de redações: título, nota e quantidade de versões');
  await pg.click('[data-hx="red"]');await pg.waitForSelector('[data-hx="rsub"]');
  ok(/7,5/.test(await txt('.hx'))&&/Adequação ao tema/.test(await txt())&&/Atende bem ao tema/.test(await txt())&&/Como melhorar/.test(await txt()),'detalhe da redação abre na correção por critério');
  ok(/não resolve/.test(await txt())&&/Constituição, art. 37/.test(await txt())&&/princípio da eficiência/.test(await txt()),'correção traz erros de linguagem, repertório e como enriquecer');
  await pg.click('[data-hv="proposta"]');ok(/Texto II/.test(await txt())&&/Considere municípios pequenos/.test(await txt()),'aba Proposta: textos e informações de apoio');
  await pg.click('[data-hv="texto"]');ok(/atendimento presencial/.test(await txt()),'aba Seu texto mostra o que foi escrito');
  await pg.click('[data-hv="versoes"]');await pg.waitForSelector('.hx-col');
  ok(/Seu texto/.test(await txt())&&/Versão melhorada/.test(await txt()),'versões: original e melhorada disponíveis');
  await pg.click('[data-hx="versao"][data-hv="'+VID+'"]');
  ok((await pg.$$('.hx mark.hx-mk')).length>=1&&/Pontuação e acentuação/.test(await txt()),'versão viável: alterações destacadas e motivo listado');
  await pg.click('[data-hx="vmodo"][data-hv="lado"]');
  ok((await pg.$$('.hx-lado .hx-col')).length===2,'modo lado a lado mostra as duas colunas');
  await pg.click('[data-hx="vmodo"][data-hv="alternar"]');ok((await pg.$$('.hx-col')).length===1,'modo alternar mostra uma coluna por vez');
  await pg.click('[data-hx="vsel"][data-hv="orig"]');ok(/atendimento presencial/.test(await txt('.hx-col')),'alternar: volta ao texto original');
  await pg.click('[data-hx="versao"][data-hv="'+VID2+'"]');
  ok(/Texto fraco/.test(await txt())&&/Texto curto demais/.test(await txt()),'parecer "texto fraco" aparece com a explicação');
  await pg.screenshot({path:`hx-red-${nome}.png`,fullPage:true});
  // Offline: recarrega sem rede e continua navegando
  await ctx.setOffline(true);await pg.reload();await pg.waitForSelector('.hx-item');
  ok(/Sem rede|neste aparelho/.test(await txt('.hx'))||(await pg.$$('.hx-item')).length>=1,'Histórico abre offline com os dados locais');
  await ctx.setOffline(false);
  // Aparelho novo: reidrata do servidor
  const ctx2=await br.newContext({viewport:vp});const p2=await ctx2.newPage();
  p2.on('pageerror',e=>erros.push('p2: '+e.message));
  await p2.route(/fonts\.(googleapis|gstatic)\.com/,r=>r.abort());
  await p2.goto(B);await p2.fill('#gc','1234');await p2.click('#gf button');await p2.waitForSelector('.brief');
  await p2.goto(B+'/#historico');await p2.waitForSelector('.hx');
  await p2.waitForFunction(()=>document.querySelectorAll('.hx-item').length>=1,null,{timeout:15000}).catch(()=>{});
  ok((await p2.$$('.hx-item')).length>=1&&/Lógica proposicional/.test(await p2.evaluate(()=>document.querySelector('.hx').innerText)),'aparelho novo: missão reidratada do servidor');
  await p2.click('[data-hx="aba"][data-hv="redacoes"]');await p2.waitForSelector('[data-hx="red"]');
  await p2.click('[data-hx="red"]');await p2.waitForSelector('[data-hx="rsub"]');
  ok(/Adequação ao tema/.test(await p2.evaluate(()=>document.querySelector('.hx').innerText)),'aparelho novo: redação e correção reidratadas');
  await p2.click('[data-hv="versoes"]');await p2.waitForSelector('.hx-col');
  ok((await p2.$$('[data-hx="versao"]')).length===2,'aparelho novo: as 2 versões melhoradas voltaram');
  const loc=await p2.evaluate(()=>DB.col('historico').todos().then(l=>l.length));
  ok(loc>10,'aparelho novo: histórico guardado localmente depois de reidratar ('+loc+' eventos)');
  await ctx2.close();
  ok(erros.length===0,'sem erros de página '+erros.join('|'));
  await ctx.close();
 }
 await br.close();
 console.log(falhas?('FALHAS: '+falhas):'TUDO OK');process.exit(falhas?1:0);
})();
