const {chromium}=require('playwright');
const B='http://localhost:'+(process.env.PORT||4100);const sleep=ms=>new Promise(r=>setTimeout(r,ms));
let falhas=0;const ok=(c,m)=>{console.log((c?'OK   ':'FALHA ')+m);if(!c)falhas++};
const TOK='sk-teste-valido-1234567890',TOPICO='51d78806-61c6-44a1-9710-292568b53077';
const disc=async(q)=>(await fetch(B+'/__disc'+(q||''))).json();
(async()=>{
 const br=await chromium.launch();
 for(const [nome,vp] of [['tablet',{width:1024,height:768}],['celular',{width:390,height:844}]]){
  console.log('== '+nome);await fetch(B+'/__reset');await disc('?zerar=1');
  const ctx=await br.newContext({viewport:vp});const pg=await ctx.newPage();
  const erros=[];pg.on('pageerror',e=>erros.push(e.message));
  pg.on('console',m=>{if(m.type()==='error'&&!/fonts|ERR_FAILED|ERR_INTERNET|503/.test(m.text()))erros.push('console: '+m.text())});
  await pg.route(/fonts\.(googleapis|gstatic)\.com/,r=>r.abort());
  await pg.goto(B);await pg.fill('#gc','1234');await pg.click('#gf button');await pg.waitForSelector('#start');
  const txt=async(sel)=>pg.evaluate(s=>document.querySelector(s).innerText,sel||'#app');
  const est=async()=>{await sleep(450);return pg.evaluate(()=>DB.get('estado'))};
  // texto para o tópico (discursiva técnica) e IA configurada
  await pg.goto(B+'/#disciplinas');await pg.waitForSelector('[data-top="'+TOPICO+'"]');await pg.click('[data-top="'+TOPICO+'"]');await pg.waitForSelector('#files');
  await pg.setInputFiles('#files',['fx/utf8.txt']);
  await pg.waitForFunction(t=>CONT.arquivosDe(t).length===1&&CONT.arquivosDe(t).every(a=>a.status!=='extraindo'),TOPICO,{timeout:30000});
  await pg.goto(B+'/#ajustes');await pg.waitForSelector('#ia-card');await sleep(300);
  await pg.fill('#tok',TOK);await pg.click('#ia-testar');await pg.waitForSelector('#mod-p');
  await pg.selectOption('#mod-p','gpt-5');await pg.selectOption('#mod-f','gpt-5-mini');await pg.click('#ia-salvar');
  await pg.waitForFunction(()=>/Modelos salvos/.test(document.getElementById('ia-msg').textContent));
  // entradas
  await pg.goto(B+'/#inicio');await pg.waitForSelector('.red-entrada');
  ok(/Prática de redação|Redação e discursiva/.test(await txt('.red-entrada')),'cartão de prática de redação no Início');
  await pg.goto(B+'/#raiox');await pg.waitForSelector('.kpi');
  ok(await pg.$('a[href="#redacao"]')!==null,'link para a prática a partir do Raio-X');
  ok(/ainda não sei|sem correções/.test(await txt('#app')),'Raio-X sem correções diz que não sabe');
  // etapa Discursiva da missão tem o atalho para a proposta completa
  await pg.goto(B+'/#inicio');await pg.waitForSelector('#start');await pg.click('#start');await pg.waitForSelector('#next');
  await pg.click('#next');
  const rv=['1','0','1','0','0'];
  for(let i=0;i<5;i++){await pg.click('[data-v="'+rv[i]+'"]');await pg.click('#next')}
  await pg.waitForSelector('#flip');
  for(let i=0;i<5;i++){await pg.click('#flip');await pg.click('[data-r="3"]');await sleep(150)}
  await pg.waitForSelector('[data-o]');
  for(let i=0;i<3;i++){await pg.click('[data-o="1"]');await pg.click('#next');await sleep(100)}
  await pg.waitForSelector('#essay');
  ok(await pg.$('.study-body a[href="#redacao"]')!==null&&/Praticar com proposta completa/.test(await txt('.study-body')),'etapa Discursiva da missão tem "Praticar com proposta completa"');
  await pg.goto(B+'/#redacao');await pg.waitForSelector('#red-gerar');await sleep(500);
  ok(/provisório/i.test(await txt('#app')),'aviso de modelo provisório na escolha');
  ok(!(await pg.$eval('#red-gerar',e=>e.disabled)),'IA pronta: botão de gerar liga');
  // 1. gerar proposta de redação
  await pg.click('#red-gerar');await pg.waitForSelector('#red-texto');
  ok(/Tema de redação nº 1/.test(await txt('.red-prop')),'proposta de redação mostrada');
  ok((await pg.$$('.red-apoio')).length===2&&(await pg.$$eval('.red-apoio .chip',e=>e.filter(x=>/elaborado para treino/.test(x.textContent)).length))===2,'dois textos de apoio, cada um com a etiqueta "elaborado para treino"');
  ok((await pg.$$('.red-apoio.open')).length===1,'só o primeiro texto de apoio começa aberto');
  await pg.click('[data-red-ap="t2"]');ok((await pg.$$('.red-apoio.open')).length===2,'texto de apoio recolhível: segundo abre');
  await pg.click('[data-red-ap="t1"]');ok((await pg.$$('.red-apoio.open')).length===1,'e o primeiro recolhe');
  ok(/Dado fictício/.test(await txt('#app'))&&/Entre 20 e 30 linhas/.test(await txt('#app'))&&/Tempo sugerido: 60 min/.test(await txt('#app')),'informações de apoio, formato e tempo sugerido');
  ok((await pg.$$('[data-mic]')).length===0&&(await pg.$$('.mic')).length===0,'nenhum microfone na tela de redação');
  // contadores
  await pg.fill('#red-texto','Texto curto de teste.');
  ok(/4 palavras/.test(await txt('#red-cont'))&&/abaixo do mínimo/.test(await txt('#red-cont')),'contador: poucas palavras e abaixo do mínimo');
  const longo=Array.from({length:12},(_,i)=>'Parágrafo '+(i+1)+' do meu texto sobre transparência pública, com argumentos e exemplos concretos para sustentar a tese defendida, que ocupa várias linhas.').join('\n');
  await pg.fill('#red-texto',longo);
  const cont=await txt('#red-cont');
  ok(/\d+ palavras/.test(cont)&&/de 20 a 30/.test(cont)&&!/abaixo do mínimo|acima do máximo/.test(cont),'contador: dentro da faixa de linhas ('+cont.replace(/\n/g,' ')+')');
  await pg.fill('#red-texto',longo+'\n'+longo+'\n'+longo);
  ok(/acima do máximo/.test(await txt('#red-cont')),'contador: acima do máximo');
  await pg.fill('#red-texto',longo);
  // cronômetro
  await pg.click('#red-cron');await sleep(2300);
  ok((await txt('#red-tempo'))!=='00:00','cronômetro corre sem travar nada');
  await pg.click('#red-cron');
  const tp=await txt('#red-tempo');await sleep(1300);ok((await txt('#red-tempo'))===tp,'cronômetro pausa');
  // alvos de toque
  const alturas=await pg.evaluate(()=>['#red-enviar','#red-desc','#red-cron','.red-apoio-t'].map(s=>document.querySelector(s).getBoundingClientRect().height));
  ok(alturas.every(h=>h>=44),'alvos de toque com 44px ou mais: '+alturas.map(Math.round).join(','));
  await pg.screenshot({path:'red-escrever-'+nome+'.png',fullPage:true});
  // rascunho sobrevive a recarregar
  let e=await est();ok(e.red&&e.red.texto===longo,'rascunho salvo no estado');
  await pg.reload();await pg.waitForSelector('#red-texto');
  ok((await pg.inputValue('#red-texto'))===longo&&/Tema de redação nº 1/.test(await txt('.red-prop')),'rascunho e proposta sobrevivem ao recarregar');
  // offline: escrever funciona, corrigir avisa
  await ctx.setOffline(true);await sleep(300);
  await pg.fill('#red-texto',longo+'\nMais uma linha escrita sem rede.');
  await pg.click('#red-enviar');
  await pg.waitForFunction(()=>/Sem rede/.test(document.getElementById('red-msg').textContent));
  ok((await pg.inputValue('#red-texto')).includes('sem rede'),'offline: o texto fica e a correção avisa que exige internet');
  e=await est();ok(e.red&&e.red.texto.includes('sem rede'),'offline: rascunho salvo no aparelho');
  await ctx.setOffline(false);await sleep(300);
  // texto curto vem do servidor, texto fica
  const guarda=await pg.inputValue('#red-texto');
  await pg.fill('#red-texto','curto');await pg.click('#red-enviar');
  await pg.waitForFunction(()=>/curto demais/.test(document.getElementById('red-msg').textContent));
  ok((await pg.inputValue('#red-texto'))==='curto','texto curto: mensagem do servidor e o texto fica');
  // falha do servidor mantém o texto
  await disc('?falhar=1');await pg.fill('#red-texto',guarda);await pg.click('#red-enviar');
  await pg.waitForFunction(()=>/falharam/.test(document.getElementById('red-msg').textContent));
  ok((await pg.inputValue('#red-texto'))===guarda&&!(await pg.$eval('#red-enviar',x=>x.disabled)),'falha do servidor: texto mantido e botão volta');
  await disc('?falhar=0');
  // correção
  await pg.click('#red-enviar');await pg.waitForSelector('#red-nota-n',{timeout:15000});
  ok((await txt('#red-nota-n'))==='67','nota total exibida (67)');
  const ult=await disc();
  ok(ult.ultimo.acao==='avaliar'&&ult.ultimo.proposta.titulo==='Tema de redação nº 1'&&ult.ultimo.texto===guarda,'a proposta e o texto foram enviados sem alteração');
  let c=await txt('#app');
  ok(/Domínio do conteúdo/.test(c)&&/Organização e coerência/.test(c)&&/Norma culta/.test(c)&&/Peso 40/.test(c),'três critérios com peso');
  ok((await pg.$$('.cit')).length===2&&/1 citação foi descartada/.test(c),'citações do texto do aluno e aviso de descartada');
  ok(/verificação por código/.test(c)&&/avaliação da IA/.test(c),'penalidades marcam a origem (código ou IA)');
  ok(/Pontos fortes/.test(c)&&/Para melhorar/.test(c)&&/Contagem/.test(c),'pontos fortes, melhorias e contagem');
  ok(/Corrigido por gpt-5\./.test(c)&&/Modelo provisório/.test(c),'modelo informado e aviso de provisório');
  ok(!/O que a resposta devia cobrir/.test(c),'redação não mostra "o que devia cobrir"');
  ok(!/[—–]/.test(c),'sem travessão no texto exibido');
  await pg.screenshot({path:'red-correcao-'+nome+'.png',fullPage:true});
  e=await est();ok(e.red===null&&e.redacoes.length===1&&e.redacoes[0].avaliacao.nota_total===67,'histórico guarda a correção e o rascunho foi limpo');
  await sleep(2500);
  const fk=await (await fetch(B+'/__fake')).json();
  ok(fk.eventos.some(x=>x.tipo==='redacao_proposta')&&fk.eventos.some(x=>x.tipo==='redacao_avaliada'),'eventos redacao_proposta e redacao_avaliada chegaram ao servidor');
  // 2. discursiva técnica
  await pg.click('#red-nova');await pg.waitForSelector('#red-gerar');
  await ctx.setOffline(true);await sleep(300);
  await pg.click('[data-redmodo=tecnica]');await pg.waitForSelector('#red-top');
  ok(await pg.$eval('#red-gerar',x=>x.disabled)&&/Sem rede/.test(await txt('#red-msg')),'offline: gerar fica desligado e explica');
  await ctx.setOffline(false);await sleep(300);await pg.click('[data-redmodo=redacao]');await pg.click('[data-redmodo=tecnica]');await pg.waitForSelector('#red-top');
  ok(/Governança de TI/.test(await pg.$eval('#red-top',x=>x.innerText))&&!/Gestão de projetos/.test(await pg.$eval('#red-top',x=>x.innerText)),'só tópicos com texto aparecem para a técnica');
  await pg.screenshot({path:'red-escolha-'+nome+'.png',fullPage:true});
  await pg.click('#red-gerar');await pg.waitForSelector('#red-texto');
  let u=await disc();
  ok(u.ultimo.modo==='tecnica'&&u.ultimo.disciplina==='Informática'&&u.ultimo.topico==='Governança de TI'&&u.ultimo.trechos.length>=1&&u.ultimo.evitar.includes('Tema de redação nº 1'),'técnica envia disciplina, tópico, trechos e evitar o título anterior');
  e=await est();ok(typeof e.gerD[TOPICO]==='number','ponteiro da discursiva avança só com sucesso (S.gerD)');
  ok(/Discursiva de Governança de TI/.test(await txt('.red-prop')),'proposta técnica mostrada');
  await pg.fill('#red-texto',longo);await pg.click('#red-enviar');await pg.waitForSelector('#red-nota-n');
  c=await txt('#app');
  ok(/O que a resposta devia cobrir/.test(c)&&/Definir o conceito central/.test(c),'técnica: depois da correção mostra o que a resposta devia cobrir');
  // 3. cópia dos textos de apoio e modelo de reserva
  await pg.click('#red-nova');await pg.click('[data-redmodo=redacao]');
  await disc('?reserva=1');
  await pg.click('#red-gerar');await pg.waitForSelector('#red-texto');
  await pg.fill('#red-texto',longo+'\nCOPIA do texto de apoio escrita aqui mesmo para testar o aviso.');await pg.click('#red-enviar');await pg.waitForSelector('#red-nota-n');
  c=await txt('#app');
  ok(/copiados dos textos de apoio/.test(c),'aviso de cópia dos textos de apoio');
  ok(/modelo de reserva, porque o principal falhou: A OpenAI respondeu com erro 503/.test(c),'correção avisa que a reserva respondeu');
  await disc('?reserva=0');
  // falha ao gerar
  await pg.click('#red-nova');await pg.waitForSelector('#red-gerar');
  await disc('?falhar=1');await pg.click('#red-gerar');
  await pg.waitForFunction(()=>/falharam/.test(document.getElementById('red-msg').textContent));
  ok(!(await pg.$eval('#red-gerar',x=>x.disabled)),'falha ao gerar: mensagem e botão volta');
  await disc('?falhar=0');
  // descartar rascunho com confirmação
  await pg.click('#red-gerar');await pg.waitForSelector('#red-texto');await pg.fill('#red-texto','algo para descartar depois');
  await pg.click('#red-desc');await pg.waitForSelector('#dlg[open]');
  ok(/Descartar rascunho/.test(await txt('#dlg'))&&/Descartar/.test(await txt('#dlg .dlg-a')),'confirmação antes de descartar');
  await pg.click('#dlg-c');await sleep(150);ok(!!(await pg.$('#red-texto')),'cancelar mantém o rascunho');
  await pg.click('#red-desc');await pg.waitForSelector('#dlg[open]');await pg.click('#dlg-f button[type=submit]');
  await pg.waitForSelector('#red-gerar');
  e=await est();ok(e.red===null,'descartar limpa o rascunho');
  // histórico
  await pg.click('[data-red-hist]');await pg.waitForSelector('.red-h');
  const nh=(await pg.$$('.red-h')).length;
  ok(nh===3,'histórico lista as 3 correções ('+nh+')');
  await pg.screenshot({path:'red-hist-'+nome+'.png',fullPage:true});
  await pg.click('.red-h');await pg.waitForSelector('#red-nota-n');
  ok(/Seu texto/.test(await txt('#app')),'abrir do histórico mostra a correção e o texto');
  // Raio-X: média
  await pg.goto(B+'/#raiox');await pg.waitForSelector('.kpi');
  const kp=await pg.$$eval('.card.kpi',els=>els.map(x=>x.innerText.replace(/\n+/g,' | ')).filter(t=>/média/.test(t)));
  ok(kp.length===2&&/^- .*Redação, média.*2 correções, ainda não sei/.test(kp[0])&&/^- .*Discursiva técnica, média.*1 correção/.test(kp[1]),'média no Raio-X: com menos de 3 correções mostra traço e "ainda não sei" ('+kp.join(' ## ')+')');
  await pg.screenshot({path:'red-raiox-'+nome+'.png',fullPage:true});
  await pg.goto(B+'/#redacao');await pg.waitForSelector('#red-nova');await pg.click('#red-nova');await pg.waitForSelector('#red-gerar');await pg.click('[data-redmodo=redacao]');
  await pg.click('#red-gerar');await pg.waitForSelector('#red-texto');await pg.fill('#red-texto',longo);await pg.click('#red-enviar');await pg.waitForSelector('#red-nota-n');
  await pg.goto(B+'/#raiox');await pg.waitForSelector('.kpi');
  const kp2=await pg.$$eval('.card.kpi',els=>els.map(x=>x.innerText.replace(/\n+/g,' | ')).filter(t=>/média/.test(t)));
  ok(/^67 .*Redação, média.*3 correções/.test(kp2[0]),'com 3 correções a média aparece ('+kp2[0]+')');
  ok(await pg.evaluate(()=>document.documentElement.scrollWidth<=window.innerWidth+1),'sem rolagem horizontal no Raio-X');
  for(const h of ['#redacao','#inicio']){await pg.goto(B+'/'+h);await sleep(300);ok(await pg.evaluate(()=>document.documentElement.scrollWidth<=window.innerWidth+1),'sem rolagem horizontal em '+h)}
  ok(erros.length===0,'sem erros no navegador '+erros.join(' | '));
  await ctx.close();
 }
 await br.close();console.log(falhas?('FALHAS: '+falhas):'TUDO OK');process.exit(falhas?1:0);
})();
