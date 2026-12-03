// Funções puras da redação: espaçamento, destaque, e as conferências do servidor (sem navegador, sem rede).
const path=require('path');
const R=path.resolve(__dirname,'..');
const P=require(R+'/redacao-plano.js');
const D=require(R+'/api/_lib/ia/discursiva.js');
const M=require(R+'/api/_lib/ia/melhoria.js');
let falhas=0;const ok=(c,m)=>{console.log((c?'OK   ':'FALHA ')+m);if(!c)falhas++};
const dias=(...l)=>l;
const h=(o)=>P.redacaoHoje(Object.assign({hoje:'2026-12-10',dias:[],descansos:[],redacoes:[],rascunho:false},o));

// ---- espaçamento
ok(h({dias:dias('2026-12-01','2026-12-02','2026-12-03')}).sim===false&&h({dias:dias('2026-12-01','2026-12-02','2026-12-03')}).faltam===1,'3 dias de estudo: ainda não é a primeira redação (falta 1)');
ok(h({dias:dias('2026-12-01','2026-12-02','2026-12-03','2026-12-04')}).sim===true,'4 dias de estudo: primeira redação');
ok(h({dias:dias('2026-12-01','2026-12-01','2026-12-02','2026-12-03')}).sim===false,'dia repetido não conta duas vezes');
ok(h({hoje:'2026-12-10',dias:dias('2026-12-01','2026-12-02','2026-12-03','2026-12-04'),descansos:['2026-12-10']}).motivo==='descanso','nunca em dia de descanso');
ok(h({descansos:['2026-12-10'],rascunho:true}).sim===false,'descanso vence até o rascunho pendente');
ok(h({rascunho:true}).sim===true&&h({rascunho:true}).motivo==='rascunho','rascunho pendente: continua disponível mesmo sem a regra de dias');
ok(h({redacoes:[{em:'2026-12-10T09:00:00.000Z'}]}).motivo==='feita_hoje','redação feita hoje: o dia segue como dia de redação');
// depois da 1ª redação (em 12-05): exige 5 dias de estudo depois dela
const base={redacoes:[{em:'2026-12-05T10:00:00Z'}]};
ok(h(Object.assign({dias:dias('2026-12-05','2026-12-06','2026-12-07','2026-12-08','2026-12-09')},base)).sim===false&&h(Object.assign({dias:dias('2026-12-05','2026-12-06','2026-12-07','2026-12-08','2026-12-09')},base)).faltam===1,'depois da 1ª: o dia da própria redação não conta (falta 1 de 5)');
ok(h(Object.assign({dias:dias('2026-12-06','2026-12-07','2026-12-08','2026-12-09','2026-12-09')},base)).faltam===1,'depois da 1ª: 4 dias distintos (um repetido), falta 1');
ok(h(Object.assign({hoje:'2026-12-12',dias:dias('2026-12-06','2026-12-07','2026-12-08','2026-12-09','2026-12-10')},base)).sim===true,'depois da 1ª: 5 dias de estudo depois dela, é dia de redação');
// o intervalo alterna 5, 6, 7
ok([0,1,2,3,4].map(n=>P.intervaloPara(n)).join()==='4,5,6,7,5','intervalos: primeira 4, depois 5, 6, 7, 5 (...) ('+[0,1,2,3,4].map(n=>P.intervaloPara(n)).join()+')');
ok(D.CONFIG.ESPACAMENTO===P.CONFIG,'o espaçamento mora no mesmo objeto do CONFIG do servidor');

// ---- diferenças entre textos
const orig='Primeira frase aqui. Segunda frase com argumento. Terceira frase final do texto.';
ok(P.fracaoMantida(orig,orig).fracao===1,'texto igual: 100% mantido');
ok(P.fracaoMantida(orig,'Primeira frase aqui. Segunda frase com argumento forte. Terceira frase final do texto.').fracao===1,'frase só ajustada continua mantida');
ok(P.fracaoMantida(orig,'Algo totalmente diferente e novo. Nada a ver com antes. Outro assunto inteiro agora.').fracao===0,'texto reescrito: 0% mantido');
const seg=P.destacar('Um texto  com erro aqui.\nOutro parágrafo',['com   erro','não existe']);
ok(seg.length===2&&seg[0].some(x=>x.m&&x.t==='com erro')&&seg[1].every(x=>!x.m),'destaque por trecho, ignorando espaços, por parágrafo');

// ---- avaliação: nota, c5 por código, zero
const par=i=>'Parágrafo '+i+' do meu texto sobre transparência pública, com argumentos e exemplos concretos para sustentar a tese defendida, que ocupa várias linhas.';
const texto=Array.from({length:18},(_,i)=>par(i+1)).join('\n'); // 36 linhas
const prop=D.validarPropostaEntrada({titulo:'t',tema:'tema',comando:'cmd',textos_apoio:[{texto:'apoio de teste que não será copiado'}]}).proposta;
const crit=(notas)=>D.CONFIG.CRITERIOS.map((c,i)=>({id:c.id,nota:notas[i],justificativa:'j',trechos:[texto.slice(0,45)],como_melhorar:'cm'}));
let a=D.montarAvaliacao({criterios:crit([2,1.5,1.5,1,1]),erros_linguagem:[{trecho:'Parágrafo 1 do meu texto',tipo:'pontuacao',sugestao:'x'}]},prop,texto).avaliacao;
ok(a.nota_total===7&&a.nota_maxima===10&&!a.zerada&&a.criterios.length===5,'5 critérios de 0 a 2: soma 7 de 10, calculada por código');
ok(a.criterios.every(c=>c.maximo===2&&typeof c.como_melhorar==='string'&&Array.isArray(c.trechos)),'cada critério traz maximo, como_melhorar e trechos');
a=D.montarAvaliacao({criterios:crit([2,2,2,2,1.7])},prop,texto).avaliacao;
ok(a.criterios[4].nota===1.5&&a.nota_total===9.5,'nota fora dos passos de 0,5 é arredondada (1,7 vira 1,5)');
const erros=Array.from({length:10},(_,i)=>({trecho:'Parágrafo '+(i+1)+' do meu texto',tipo:'ortografia',sugestao:'x'}));
a=D.montarAvaliacao({criterios:crit([2,2,2,2,2]),erros_linguagem:erros},prop,texto).avaliacao;
ok(a.criterios[4].nota===1&&a.criterios[4].desvios_contados===10&&a.nota_total===9,'c5: a contagem de 10 desvios válidos limita a nota a 1,0 (a IA deu 2)');
a=D.montarAvaliacao({criterios:crit([2,2,2,2,2]),erros_linguagem:[{trecho:'erro que nunca existiu',tipo:'ortografia',sugestao:'x'}].concat(erros.slice(0,2))},prop,texto).avaliacao;
ok(a.erros_linguagem.length===2,'erro cujo trecho não existe no texto é descartado');
a=D.montarAvaliacao({criterios:crit([0.5,0.5,2,2,2])},prop,texto).avaliacao;
ok(a.criterios[3].nota===1&&a.criterios[4].nota===1&&a.nota_total===5,'conteúdo fraco (c1+c2 até 1): coerência e norma limitadas a 1,0 (a IA deu 2)');
a=D.montarAvaliacao({criterios:crit([0,2,2,2,2])},prop,texto).avaliacao;
ok(a.nota_total===0&&a.zerada&&a.nota_sem_zero>0&&a.penalidades.some(p=>p.zera),'adequação zero: nota final 0 e guarda a nota que teria');
a=D.montarAvaliacao({criterios:crit([2,0,2,2,2])},prop,texto).avaliacao;
ok(a.nota_total===0&&a.zerada,'conteúdo zero: nota final 0 (o idioma nem é avaliado)');
const curto=Array.from({length:10},(_,i)=>par(i+1)).join('\n');
a=D.montarAvaliacao({criterios:crit([2,2,2,2,2])},prop,curto).avaliacao;
ok(a.nota_total===0&&a.zerada&&a.contagem.abaixo_do_minimo&&a.nota_sem_zero===10,'menos linhas que o mínimo: zero pelo edital, mostrando que valeria 10');
a=D.montarAvaliacao({criterios:crit([2,2,2,2,2]),fuga_ao_tema:{sim:true,motivo:'x'}},prop,texto).avaliacao;
ok(a.nota_total===10&&!a.zerada,'fuga marcada pela IA mas c1 em 2,0: contradição, não zera');
a=D.montarAvaliacao({criterios:crit([0.5,2,2,2,2]),fuga_ao_tema:{sim:true,motivo:'outro assunto'}},prop,texto).avaliacao;
ok(a.zerada&&a.penalidades.some(p=>/Fuga ao tema/.test(p.motivo)),'fuga ao tema com c1 baixo zera');
const copiado=Array.from({length:18},(_,i)=>par(i+1)).join('\n')+'\n'+'apoio de teste que não será copiado aqui mesmo';
const propCopia=Object.assign({},prop,{textos_apoio:[{texto:'apoio de teste que não será copiado aqui mesmo'}]});
a=D.montarAvaliacao({criterios:crit([2,2,2,2,2])},propCopia,copiado).avaliacao;
ok(a.copia_textos_apoio.detectada&&a.nota_total<10&&a.penalidades.some(p=>!p.zera&&p.pontos===1),'cópia dos textos de apoio desconta 1 ponto, sem zerar');
a=D.montarAvaliacao({criterios:crit([2,2,2,2,2]),citacoes_repertorio:[{trecho:'transparência pública, com argumentos',avaliacao:'duvidosa',comentario:'c'},{trecho:'não está no texto de jeito nenhum',avaliacao:'pertinente',comentario:'c'}]},prop,texto).avaliacao;
ok(a.citacoes_repertorio.length===1&&a.citacoes_repertorio[0].avaliacao==='duvidosa','citação do aluno só entra se existir no texto, e a avaliação duvidosa é preservada');
ok(D.montarAvaliacao({criterios:crit([2,2,2,2,2]).slice(0,4)},prop,texto).erro,'sem a nota de um critério: erro (vai para o modelo de reserva)');

// ---- melhorar: texto fraco decidido por código e validação da reescrita
const av=(notas,extra)=>Object.assign({nota_total:notas.reduce((x,y)=>x+y,0),nota_sem_zero:notas.reduce((x,y)=>x+y,0),criterios:notas.map((n,i)=>({id:'c'+(i+1),nome:'C'+(i+1),nota:n,maximo:2,como_melhorar:'faça isto '+(i+1)})),erros_linguagem:[],como_enriquecer:['cite a norma'],fuga_ao_tema:false},extra||{});
ok(M.textoFraco(texto,av([1,1,1,1,1]))===null,'nota 5: dá para ajustar');
ok(M.textoFraco(texto,av([0.5,0.5,0.5,0.5,0.5])).motivo.includes('2,5'),'nota 2,5 está abaixo do limite de 3: texto fraco');
ok(M.textoFraco(texto,av([0,2,2,2,2],{nota_sem_zero:8}))!==null,'zero em adequação: texto fraco, mesmo com nota bruta alta');
ok(M.textoFraco('poucas palavras aqui',av([2,2,2,2,2]))!==null,'texto muito curto: texto fraco');
ok(M.textoFraco(texto,av([2,2,2,2,2],{fuga_ao_tema:true}))!==null,'fuga ao tema: texto fraco');
ok(D.CONFIG.MELHORAR.nota_minima===3,'limiar de texto fraco no CONFIG (3 de 10)');
const melhor=texto.replace('com argumentos e exemplos','com argumentos consistentes e exemplos');
const alts=[{antes:'com argumentos e exemplos concretos',depois:'com argumentos consistentes e exemplos concretos',motivo:'preciso',criterio:'c2'},{antes:'tese defendida',depois:'tese defendida',motivo:'igual',criterio:'c3'},{antes:'frase que não existe',depois:'x',motivo:'m',criterio:'c1'},{antes:'ocupa várias linhas',depois:'ocupa várias linhas',motivo:'m',criterio:'c9'}];
const melhor2=melhor.replace('Parágrafo 5 do meu texto','Parágrafo 5 do meu texto sobre transparência pública e acesso à informação');
const bom=(o)=>M.montarMelhoria(Object.assign({parecer:'viavel',parecer_texto:'ok',texto_melhorado:melhor,alteracoes:alts.concat([{antes:'transparência pública',depois:'transparência pública e acesso à informação',motivo:'amplia',criterio:'c2'}])},o||{}),texto,prop,av([1,1,1,1,1]));
let r=bom({texto_melhorado:melhor2});
ok(r.melhoria&&r.melhoria.alteracoes.length===2&&r.melhoria.estatisticas.alteracoes_descartadas===3,'alterações: só as verificáveis ficam ("antes" no original, "depois" no novo, critério válido, mudou de fato)');
ok(r.melhoria.estatisticas.percentual_mantido===100,'estatística de frases mantidas');
r=bom({texto_melhorado:Array.from({length:18},(_,i)=>'Frase completamente nova número '+(i+1)+' sobre outro assunto totalmente distinto do original, escrita do zero para este teste').join('\n')});
ok(r.erro&&/reescreveu demais|tamanho/.test(r.erro),'reescreveu demais: recusado ('+(r.erro||'').slice(0,60)+')');
r=bom({texto_melhorado:melhor.split('\n').slice(0,8).join('\n')});
ok(r.erro,'estrutura e tamanho alterados: recusado');
r=bom({texto_melhorado:melhor2+' Segundo o autor, “o dado é o novo petróleo da administração pública moderna”.'});
ok(r.erro&&/citação entre aspas/.test(r.erro),'aspas novas sem declarar: recusado (nunca aspas inventadas)');
r=bom({texto_melhorado:melhor2+' Segundo o autor, “o dado é o novo petróleo da administração pública moderna”.',citacoes_novas:[{trecho:'o dado é o novo petróleo da administração pública moderna',autor_fonte:'Fulano, Obra'}]});
ok(r.melhoria&&r.melhoria.citacoes_novas.length===1&&r.melhoria.citacoes_novas[0].conferir_fonte===true,'citação nova declarada fica marcada como "conferir a fonte"');
r=M.montarMelhoria({parecer:'texto_fraco',parecer_texto:'A base é fraca demais para ser ajustada.',orientacoes:['Defina a tese.']},texto,prop,av([1,1,1,1,1]));
ok(r.melhoria&&r.melhoria.parecer==='texto_fraco'&&r.melhoria.texto_melhorado===''&&r.melhoria.orientacoes[0]==='Defina a tese.','a IA também pode declarar texto fraco: orientações, sem texto reescrito');
ok(M.montarMelhoria({parecer:'viavel',texto_melhorado:melhor,alteracoes:[]},texto,prop,av([1,1,1,1,1])).erro,'sem alterações verificáveis: recusado');
ok(!/[—–]/.test(M.montarMelhoria({parecer:'viavel',parecer_texto:'a — b',texto_melhorado:melhor2.replace('Parágrafo 1 do','Parágrafo 1 — do'),alteracoes:alts.concat([{antes:'transparência pública',depois:'transparência pública e acesso à informação',motivo:'amplia',criterio:'c2'}])},texto,prop,av([1,1,1,1,1])).melhoria.texto_melhorado),'travessão trocado por vírgula no texto melhorado');

// ---- proposta
const prop2=D.montarProposta({titulo:'Governo digital',tema:'Tema de TI',comando:'Redija um texto dissertativo contínuo sobre a situação descrita, analisando:',aspectos:['o papel da TI','os riscos de segurança','duas medidas de governança'],textos_apoio:[1,2].map(n=>({titulo:'T',texto:'Texto elaborado para treino número '+n+', '.repeat(1)+'x'.repeat(400)})),informacoes_apoio:['Informação de apoio um.','Informação de apoio dois.']});
ok(prop2.proposta&&/analisando:\n• o papel da TI\n• os riscos de segurança\n• duas medidas de governança$/.test(prop2.proposta.comando),'comando termina com a lista de aspectos em linhas com marcador');
ok(prop2.proposta.formato.linhas_min===35&&prop2.proposta.formato.linhas_max===40&&prop2.proposta.criterios.length===5,'formato e 5 critérios vêm da configuração');
ok(D.montarProposta({titulo:'a',tema:'b',comando:'x',aspectos:['só um aspecto aqui'],textos_apoio:[],informacoes_apoio:[]}).erro,'poucos aspectos: proposta recusada');
ok(D.CONFIG.TEMAS_TI.length>=12&&D.CONFIG.TEMAS_TI.every(t=>!/[—–]/.test(t)),'temas dentro da área de TI, sem travessão');
ok(D.CONFIG.CRITERIOS.length===5&&D.CONFIG.CRITERIOS.every(c=>c.maximo===2)&&D.CONFIG.nota_maxima===10,'CONFIG: 5 critérios de 2,0 somando 10');

console.log(falhas?('FALHAS: '+falhas):'TUDO OK');process.exit(falhas?1:0);
