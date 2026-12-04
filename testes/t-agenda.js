// Unidade do dia e calendário (agenda.js): lógica pura, sem navegador e sem rede. Também confere a prioridade por nome.
const path=require('path'),fs=require('fs');
const R=path.resolve(__dirname,'..');
const A=require(R+'/agenda.js');
const PRIO=require(R+'/prioridade.js');
const C=A.CONFIG;
let falhas=0;const ok=(c,m)=>{console.log((c?'OK   ':'FALHA ')+m);if(!c)falhas++};
const semTrav=s=>!/[—–]/.test(String(s));
const dia=(d,n)=>A.somaDias(d,n);

const HOJE='2026-12-10';
const topico=(tid,nome,n,prontas,o={})=>Object.assign({tid,nome,disc:'Informática',n,prontas:Array.from({length:n},(_,i)=>typeof prontas==='number'?i<prontas:!!(prontas&&prontas[i])),peso:50,classe:'nucleo'},o);
// Planejador simples de teste: o primeiro tópico (na ordem dada) cuja cobertura não terminou; depois consolida o primeiro.
const escolherSimples=E=>cob=>{
 for(const t of E.topicos){const c=cob[t.tid];if(!c||!c.fim)return {tid:t.tid,nome:t.nome,disc:t.disc,fase:c&&c.rodada>0?'consolidacao':'nucleo',rodada:c?(c.rodada||0):0,motivo:'Núcleo.'}}
 const t=E.topicos[0];if(!t)return null;return {tid:t.tid,nome:t.nome,disc:t.disc,fase:'consolidacao',rodada:((cob[t.tid]||{}).rodada||0)+1,reinicia:true,motivo:'Consolidação.'};
};
function E0(o={}){
 const E=Object.assign({hoje:HOJE,descanso:false,topicos:[],cob:{},rel:{},cartoes:[],questoes:[],naoVistas:[],lerAtivo:true,semNovoSeguidos:0,
  redacao:{dias:[],descansos:[],redacoes:[],rascunho:false}},o);
 E.escolher=cob=>escolherSimples(E)(cob);
 return E;
}
const cartao=(i,due,o={})=>Object.assign({id:'c'+String(i).padStart(4,'0'),tid:'T1',due,reps:3,estab:5},o);
const questao=(i,due,o={})=>Object.assign({id:'q'+String(i).padStart(4,'0'),tid:'T1',due,errou:false},o);
const tipos=u=>u.blocos.map(b=>b.tipo);
const bl=(u,t)=>u.blocos.find(b=>b.tipo===t);
const ISO=/^\d{4}-\d{2}-\d{2}$/;

// ---------- 1. Sem material ----------
console.log('== sem material');
let u=A.compor(E0());
ok(u.livre&&u.blocos.length===0&&u.motivo==='sem_material','sem nenhum tópico com texto: dia livre, motivo sem_material');
ok(/Ler com a IA/.test(A.textoMotivo(u.motivo)),'a frase do motivo manda importar e tocar em Ler com a IA');
u=A.compor(E0({topicos:[topico('T1','Redes',3,0)],lerAtivo:false}));
ok(u.livre&&u.motivo==='sem_leitura'&&/Toque em Ler com a IA/.test(A.textoMotivo(u.motivo)),'material importado mas sem o toque em Ler com a IA: pede o toque');
u=A.compor(E0({topicos:[topico('T1','Redes',3,0)],lerAtivo:true}));
ok(u.livre&&u.motivo==='gerando'&&/ainda está gerando/.test(A.textoMotivo(u.motivo)),'leitura ligada e parte ainda não pronta: diz que a leitura está gerando');
u=A.compor(E0({descanso:true,topicos:[topico('T1','Redes',3,3)],cartoes:[cartao(1,dia(HOJE,-1))]}));
ok(u.livre&&u.motivo==='descanso'&&u.blocos.length===0,'descanso: nenhum bloco, as revisões esperam');

// ---------- 2. Só novo, só revisão, misto ----------
console.log('== composições');
u=A.compor(E0({topicos:[topico('T1','Redes',3,[true,true,false])]}));
ok(JSON.stringify(tipos(u))==='["novo"]'&&bl(u,'novo').j===0&&bl(u,'novo').total===3,'só novo: um bloco, a primeira parte');
ok(u.minutos===bl(u,'novo').min&&u.minutos>=20&&u.minutos<=40,'o novo custa cerca de meia hora ('+u.minutos+' min)');
u=A.compor(E0({topicos:[topico('T1','Redes',3,0)],cartoes:[cartao(1,dia(HOJE,-1)),cartao(2,HOJE),cartao(3,dia(HOJE,2))]}));
ok(JSON.stringify(tipos(u))==='["rev_cartoes"]'&&bl(u,'rev_cartoes').n===2,'só revisão: cartões vencidos e de hoje entram, o de depois de amanhã não');
ok(u.motivoNovo==='gerando','o dia de revisão sabe por que não tem parte nova');
const base={topicos:[topico('T1','Redes',4,4)],cob:{T1:{j:1,fim:false,rodada:0}},
 rel:{T1:{0:{ult:'2026-12-01',n:0}}},
 cartoes:[cartao(1,dia(HOJE,-2)),cartao(2,HOJE)],questoes:[questao(1,dia(HOJE,-1),{errou:true}),questao(2,HOJE)]};
u=A.compor(E0(base));
ok(JSON.stringify(tipos(u))==='["rev_cartoes","rev_questoes","releitura","novo"]','misto: revisões primeiro, depois a releitura, depois o novo (ordem do CONFIG)');
ok(u.blocos.map(b=>b.id).join()===C.ORDEM.filter(k=>tipos(u).includes(k)).join(),'a ordem dos blocos vem de CONFIG.ORDEM');
ok(bl(u,'novo').j===1&&bl(u,'releitura').itens[0].j===0&&bl(u,'releitura').itens[0].vez===1,'o novo é a parte 2 (a 1 já foi lida) e a releitura é da parte 1, primeira vez');
ok(bl(u,'rev_questoes').ids[0]==='q0001','questão errada vem antes das outras');
ok(u.blocos.every(b=>b.min>0&&Number.isInteger(b.min))&&u.minutos===u.blocos.reduce((a,b)=>a+b.min,0),'cada bloco tem minutos inteiros e o total é a soma');
ok(u.minutos<=C.ORCAMENTO_MIN,'o dia cabe no orçamento ('+u.minutos+' de '+C.ORCAMENTO_MIN+')');
ok(/Hoje: .*cartões para rever.*questões para rever.*releitura.*parte nova.*minutos\./.test(A.resumoTexto(u))&&semTrav(A.resumoTexto(u)),'o resumo do Início diz o que há, em linguagem simples, sem travessão');
// dia só com a redação
u=A.compor(E0({redHoje:{sim:true,motivo:'espacamento',faltam:0}}));
ok(JSON.stringify(tipos(u))==='["redacao"]'&&!u.livre,'sem material, mas com redação decidida: o dia tem a redação');
// tudo em dia
u=A.compor(E0({topicos:[topico('T1','Redes',2,2)],cob:{T1:{j:2,fim:true,rodada:0}}}));
ok(u.livre===false||tipos(u).length>0,'consolidação mantém conteúdo novo (rodada seguinte)');
u=A.compor(E0({topicos:[],redHoje:{sim:false,motivo:'cedo',faltam:2}}));
ok(u.livre&&u.motivo==='sem_material','sem material e sem redação: dia livre, nada inventado');
u=A.compor(E0({topicos:[topico('T1','Redes',2,2)],escolher:null}));
ok(u.motivoNovo!==undefined,'compor não quebra sem planejador');

// ---------- 3. Muito atrasado: teto e prioridade ----------
console.log('== muito atrasado');
const muitos=Array.from({length:300},(_,i)=>cartao(i,dia(HOJE,-(1+(i%30))),{estab:i%7}));
const Eatr=E0({topicos:[topico('T1','Redes',4,4)],cartoes:muitos,questoes:Array.from({length:60},(_,i)=>questao(i,dia(HOJE,-(i%10)),{errou:i%5===0}))});
u=A.compor(Eatr);
const bc=bl(u,'rev_cartoes'),bq=bl(u,'rev_questoes');
ok(bc.n<=C.TETO.cartoes_rev&&bq.n<=C.TETO.questoes_rev,'teto diário: '+bc.n+' cartões (máx '+C.TETO.cartoes_rev+') e '+bq.n+' questões (máx '+C.TETO.questoes_rev+')');
ok(u.adiados.cartoes===300-bc.n&&u.adiados.cartoes>0,'o que passou do teto fica para os dias seguintes ('+u.adiados.cartoes+')');
const atrasoMax=Math.max(...muitos.map(c=>A.dif(c.due,HOJE)));
ok(bc.ids.slice(0,10).every(id=>A.dif(muitos.find(c=>c.id===id).due,HOJE)>=atrasoMax-2),'os mais atrasados entram primeiro');
ok(bq.ids.slice(0,12).every(id=>questao(0,'x').errou===false&&Eatr.questoes.find(q=>q.id===id).errou),'as questões erradas entram antes das acertadas');
ok(u.pesada&&u.novoAdiado&&!bl(u,'novo'),'revisão pesada: o novo é adiado para pôr tudo em dia');
ok(A.compor(Object.assign(A.clone(Eatr),{semNovoSeguidos:C.BACKLOG.adia_max_dias,escolher:Eatr.escolher})).blocos.some(b=>b.tipo==='novo'),'depois de '+C.BACKLOG.adia_max_dias+' dias sem novo, o novo volta mesmo com revisão pesada');
ok(!/dívida|atrasad/i.test(A.textoMotivo('adiado')),'nenhuma frase de culpa ou dívida');
ok(u.minutos<=C.ORCAMENTO_MIN+1,'mesmo atrasado, o dia respeita o orçamento ('+u.minutos+' min)');
// projeção do atraso: espalha pelos dias seguintes
const pj=A.projetar(Eatr,14);
const cartoesPorDia=pj.dias.map(d=>(d.blocos.find(b=>b.tipo==='rev_cartoes')||{n:0}).n);
ok(cartoesPorDia.slice(0,5).every(n=>n>0)&&cartoesPorDia.reduce((a,b)=>a+b,0)===300||cartoesPorDia.reduce((a,b)=>a+b,0)>=240,'o atraso se espalha em vários dias ('+cartoesPorDia.join(',')+')');
ok(pj.dias.every(d=>d.minutos<=C.ORCAMENTO_MIN+1),'nenhum dia projetado passa do orçamento');
ok(pj.dias.some((d,i)=>i>0&&d.blocos.some(b=>b.tipo==='novo')),'passado o adiamento, a parte nova volta no calendário');

// ---------- 4. Dia de redação ----------
console.log('== redação');
const Ered=E0(Object.assign({},base,{redHoje:{sim:true,motivo:'espacamento',faltam:0}}));
u=A.compor(Ered);
ok(tipos(u).pop()==='redacao','a redação vem por último');
ok(bl(u,'novo')&&bl(u,'novo').reduzido&&bl(u,'novo').qLimite===C.NOVO.questoes_redacao&&bl(u,'novo').cLimite<=C.NOVO.cartoes_novos_redacao,'dia de redação reduz o novo (questões e cartões novos)');
const semRed=A.compor(E0(base));
ok(bl(u,'novo').min<bl(semRed,'novo').min,'o novo do dia de redação é mais curto ('+bl(u,'novo').min+' contra '+bl(semRed,'novo').min+' min)');
ok(u.minutos<=C.ORCAMENTO_MIN+C.REV_MIN_GARANTIDO,'dia de redação cabe no orçamento ('+u.minutos+' min)');
const pequeno=A.compor(Object.assign(E0(base),{redHoje:{sim:true,motivo:'x',faltam:0}}));
CONFIG_TESTE: {
 const salvo=C.ORCAMENTO_MIN;C.ORCAMENTO_MIN=80;
 const u2=A.compor(Ered);
 ok(!bl(u2,'novo')&&u2.motivoNovo==='orcamento'&&bl(u2,'redacao'),'com orçamento curto, a redação fica e o novo espera ('+u2.motivoNovo+')');
 C.ORCAMENTO_MIN=salvo;
}
// ---------- 4b. Aula guiada: 15 minutos a mais só na primeira vez da parte, e só quando a aula existe ----------
console.log('== aula guiada');
ok(C.MIN.aula===15,'a aula custa 15 minutos no CONFIG');
const comAula=A.compor(E0({topicos:[topico('T1','Redes',3,[true,true,false],{aulas:[true,true,false]})]}));
const semAula=A.compor(E0({topicos:[topico('T1','Redes',3,[true,true,false])]}));
ok(bl(comAula,'novo').aula===true&&bl(comAula,'novo').min_aula===15&&bl(semAula,'novo').aula===false&&!bl(semAula,'novo').min_aula,'a parte nova leva o bloco de aula só quando a aula existe');
ok(bl(comAula,'novo').min===bl(semAula,'novo').min+15&&comAula.minutos===semAula.minutos+15,'os minutos do dia incluem os 15 da aula ('+semAula.minutos+' para '+comAula.minutos+')');
const consol=A.compor(E0({topicos:[topico('T1','Redes',2,2,{aulas:[true,true]})],cob:{T1:{j:2,fim:true,rodada:0}}}));
ok(bl(consol,'novo')&&bl(consol,'novo').rodada>0&&!bl(consol,'novo').aula,'consolidação (rodada acima de 0) nunca tem aula');
const novoCom=A.compor(E0({topicos:[topico('T1','Redes',3,3)],novo:{tid:'T1',nome:'Redes',disc:'Informática',j:0,n:3,rodada:0,fase:'nucleo',pronta:true,qN:6,cartoesNovos:8,aula:true}}));
ok(bl(novoCom,'novo').aula&&bl(novoCom,'novo').min_aula===15,'o novo vindo da missão preparada (E.novo.aula) também leva a aula');
const comAulaRed=A.compor(E0(Object.assign({},base,{redHoje:{sim:true,motivo:'espacamento',faltam:0},topicos:[topico('T1','Redes',4,4,{aulas:[true,true,true,true]})]})));
ok(comAulaRed.minutos<=C.ORCAMENTO_MIN+1,'dia de redação com aula cabe no orçamento ('+comAulaRed.minutos+' min)');
const pjA=A.projetar(E0({topicos:[topico('T1','Redes',3,3,{aulas:[true,true,true]})]}),10);
ok(pjA.dias.filter(d=>d.blocos.some(b=>b.tipo==='novo')).every(d=>d.minutos<=C.ORCAMENTO_MIN+1),'a projeção com aulas respeita o orçamento de cada dia');
ok(pjA.dias.some(d=>d.blocos.some(b=>b.tipo==='novo'&&b.aula)),'a projeção mostra a aula nos dias das partes que já a têm');

// espaçamento real da redação na projeção
const dias4=['2026-12-06','2026-12-07','2026-12-08','2026-12-09'];
const Eesp=E0({topicos:[topico('T1','Redes',30,30)],redacao:{dias:dias4,descansos:[],redacoes:[],rascunho:false}});
const proj=A.projetar(Eesp,21);
const diasRed=proj.dias.filter(d=>d.blocos.some(b=>b.tipo==='redacao')).map(d=>d.indice);
ok(diasRed[0]===0,'quatro dias de estudo feitos: a primeira redação cai hoje');
ok(diasRed.length>=3&&diasRed.slice(1).every((x,i)=>x-diasRed[i]>=5&&x-diasRed[i]<=7),'depois, uma redação a cada 5 a 7 dias de estudo ('+diasRed.join(',')+')');

// ---------- 5. Releitura e repetição ----------
console.log('== releitura');
ok(JSON.stringify(C.RELEITURA.intervalos)==='[3,7,14,30,60]','intervalos fixos de releitura: 3, 7, 14, 30 e 60 dias');
ok(A.intervaloRel('nucleo',0)===3&&A.intervaloRel('nucleo',3)===30&&A.intervaloRel('nucleo',5)===null,'núcleo: 3, 7, 14, 30, 60 e depois acaba a lista');
ok(A.intervaloRel('complementar',0)>A.intervaloRel('nucleo',0)&&A.intervaloRel('complementar',2)>A.intervaloRel('nucleo',2),'tópico de maior peso volta antes que o complementar');
const proxs=A.proximasRel('nucleo','2026-12-01',0);
ok(proxs.join()==='2026-12-04,2026-12-11,2026-12-25,2027-01-24,2027-03-25','datas das próximas releituras a partir de 01/12: '+proxs.join(' '));
const Er=E0({topicos:[topico('T1','Redes',5,5),topico('T2','Banco',5,5,{classe:'complementar',peso:20})],cob:{T1:{j:2,fim:false,rodada:0}},
 rel:{T1:{0:{ult:'2026-12-01',n:0},1:{ult:'2026-12-05',n:0}},T2:{0:{ult:'2026-12-05',n:0}}}});
let cr=A.candRel(Er,'2026-12-04');
ok(cr.length===1&&cr[0].tid==='T1'&&cr[0].j===0,'em 04/12 só a parte 1 de T1 venceu (3 dias depois de 01/12)');
cr=A.candRel(Er,'2026-12-10');
ok(cr.length===3&&cr[0].atraso>=cr[1].atraso&&cr[1].atraso>=cr[2].atraso,'em 10/12 há 3 vencidas, a mais atrasada primeiro');
u=A.compor(Object.assign(Er,{hoje:'2026-12-12'}));
ok(bl(u,'releitura').n<=C.TETO.releituras,'no máximo '+C.TETO.releituras+' releituras por dia');
const antes=A.candRel(Er,'2026-12-12').length;
const E2=A.clone(Er);E2.escolher=Er.escolher;E2.hoje='2026-12-12';
const u3=A.compor(E2);A.aplicar(E2,u3);
ok(E2.rel.T1[0].n===1&&E2.rel.T1[0].ult==='2026-12-12'&&A.candRel(E2,'2026-12-12').length<antes,'cumprida a releitura, o contador sobe e a data anda');
ok(A.candRel(E2,'2026-12-14').filter(r=>r.tid==='T1'&&r.j===0).length===0,'a releitura cumprida não volta no dia seguinte');
// o novo estudado hoje entra no calendário de releituras
const Eprj=E0({topicos:[topico('T1','Redes',6,6)]});
const pr=A.projetar(Eprj,25);
const relDias=pr.dias.filter(d=>d.blocos.some(b=>b.tipo==='releitura')).map(d=>d.indice);
ok(pr.dias[0].blocos[0].tipo==='novo'&&relDias[0]===3,'a parte estudada no dia 0 volta em releitura no dia 3 ('+relDias.slice(0,4).join(',')+')');
ok(relDias.includes(7)||relDias.includes(10),'e de novo uns dias depois, nos intervalos fixos');

// ---------- 6. Material chegando ----------
console.log('== material novo');
const Ech=E0({topicos:[topico('T1','Redes',6,2)]});
const p1=A.projetar(Ech,14);
ok(p1.limite&&p1.limite.motivo==='gerando'&&p1.limite.j===2&&p1.limite.nome==='Redes','com 2 de 6 partes prontas, o calendário diz onde a leitura ainda não chegou (parte 3)');
ok(p1.dias.filter(d=>d.blocos.some(b=>b.tipo==='novo')).length===2,'só 2 dias com parte nova (as 2 prontas)');
ok(A.textoLimite(p1.limite)&&semTrav(A.textoLimite(p1.limite)),'a razão do calendário curto vem em uma frase');
const Ech2=E0({topicos:[topico('T1','Redes',6,6)]});
const p2=A.projetar(Ech2,14);
ok(p2.dias.slice(0,6).every((d,i)=>d.blocos.some(b=>b.tipo==='novo'&&b.j===i&&b.rodada===0))&&p2.dias[6].blocos.some(b=>b.tipo==='novo'&&b.rodada===1)&&!p2.limite,'quando a leitura termina, as 6 partes entram em ordem, depois vem a consolidação, e o calendário não tem limite');
const Ech3=E0({topicos:[topico('T1','Redes',6,2),topico('T2','Banco',3,3)]});
const p3=A.projetar(Ech3,14);
ok(p3.dias.filter(d=>d.blocos.some(b=>b.tipo==='novo'&&b.tid==='T2')).length===0,'não pula uma parte sem material para uma parte mais adiante do plano');
const Ech4=E0({topicos:[topico('T1','Redes',6,2),topico('T2','Banco',3,3)],lerAtivo:false});
ok(A.projetar(Ech4,10).limite.motivo==='sem_leitura','sem o toque em Ler com a IA, a razão é essa');
// arquivo novo muda o calendário
const antesTop=[topico('T1','Redes',2,2)];
const calA=A.projetar(E0({topicos:antesTop}),14);
const calB=A.projetar(E0({topicos:antesTop.concat([topico('T2','Banco',3,3)])}),14);
const nv0=c=>c.dias.filter(d=>d.blocos.some(b=>b.tipo==='novo'&&b.rodada===0)).length;
const novosA=nv0(calA),novosB=nv0(calB);
ok(novosB===novosA+3,'um tópico novo com 3 partes prontas acrescenta 3 dias de parte nova ('+novosA+' para '+novosB+')');
// hoje feito
const Ef=E0({topicos:[topico('T1','Redes',6,6)],cob:{T1:{j:1,fim:false,rodada:0}},hojeFeito:true,hojeUnidade:{blocos:[{tipo:'novo',rotulo:'Parte nova',n:1,min:27,tid:'T1',tn:'Redes',j:0,total:6}],minutos:27}});
const pf=A.projetar(Ef,7);
ok(pf.dias[0].feito&&pf.dias[0].blocos[0].tipo==='novo'&&pf.dias[1].blocos.some(b=>b.tipo==='novo'&&b.j===1),'hoje já cumprido: o dia 0 aparece como feito e amanhã segue na parte 2');

// ---------- 7. Determinismo, ordem de leitura e textos ----------
console.log('== determinismo e textos');
const j1=JSON.stringify(A.projetar(Eatr,21)),j2=JSON.stringify(A.projetar(Eatr,21));
ok(j1===j2,'a mesma entrada dá sempre o mesmo calendário');
ok(JSON.stringify(A.compor(Eatr))===JSON.stringify(A.compor(Eatr)),'compor é determinista');
ok(!/Math\.random|Date\.now|new Date\(\)/.test(fs.readFileSync(R+'/agenda.js','utf8')),'agenda.js não usa Math.random, Date.now nem o relógio');
ok(pj.dias.every(d=>ISO.test(d.data))&&pj.dias[1].data===dia(HOJE,1),'datas em AAAA-MM-DD, um dia depois do outro');
const textos=[].concat(Object.values({a:A.textoMotivo('descanso'),b:A.textoMotivo('sem_material'),c:A.textoMotivo('sem_leitura'),d:A.textoMotivo('gerando'),e:A.textoMotivo('preparando'),f:A.textoMotivo('carregando'),g:A.textoMotivo('sem_alvo'),h:A.textoMotivo('adiado'),i:A.textoMotivo('orcamento'),j:A.textoMotivo('livre')}),[A.resumoTexto(A.compor(Ered)),A.textoLimite(p1.limite),A.textoLimite({motivo:'sem_leitura',nome:'X',j:0}),A.textoLimite({motivo:'sem_material'}),A.textoLimite({motivo:'sem_alvo'})]);
ok(textos.every(t=>t&&semTrav(t)),'nenhum texto da agenda tem travessão ('+textos.length+' textos)');
const Eo=E0({topicos:[topico('A','Fraco',3,3,{peso:10,classe:'complementar'}),topico('B','Forte',3,3,{peso:90})]});
Eo.escolher=cob=>{const ts=Eo.topicos.slice().sort((x,y)=>y.peso-x.peso);for(const t of ts){const c=cob[t.tid];if(!c||!c.fim)return {tid:t.tid,nome:t.nome,disc:t.disc,fase:t.classe==='nucleo'?'nucleo':'complementar',rodada:0}}return {tid:'B',nome:'Forte',disc:'x',fase:'consolidacao',rodada:1,reinicia:true}};
const seq=A.sequenciaNovo(Eo);
ok(seq.map(s=>s.tid+s.j).join()==='B0,B1,B2,A0,A1,A2','a ordem de leitura segue o plano: o núcleo por peso primeiro, depois o resto, e para na consolidação ('+seq.map(s=>s.tid+s.j).join()+')');

// consolidação já começada de um tópico não esconde os tópicos ainda por ler: a leitura segue a ordem do plano
const Ec=E0({topicos:[topico('A','Lido',3,3,{peso:10,classe:'complementar'}),topico('B','Novo',2,2,{peso:90})],cob:{A:{j:1,fim:false,rodada:1}}});
Ec.escolher=cob=>{const c=cob.A;if(c&&!c.fim&&c.rodada>0)return {tid:'A',nome:'Lido',disc:'x',fase:'consolidacao',rodada:1};const b=cob.B;if(!b||!b.fim)return {tid:'B',nome:'Novo',disc:'x',fase:'nucleo',rodada:0};return {tid:'A',nome:'Lido',disc:'x',fase:'consolidacao',rodada:2,reinicia:true}};
const seqc=A.sequenciaNovo(Ec);
ok(seqc.map(s=>s.tid+s.j).join()==='B0,B1','consolidação em andamento: a leitura pula o que já foi lido e segue para os tópicos novos ('+seqc.map(s=>s.tid+s.j).join()+')');

// ---------- 8. Prioridade por nome ----------
console.log('== prioridade por nome');
const J=JSON.parse(fs.readFileSync(R+'/prioridade.json','utf8')),AL=JSON.parse(fs.readFileSync(R+'/prioridade-aliases.json','utf8'));
PRIO.configurar(J);PRIO.configurarAliases(AL);
const nomes=[['Redes de Computadores','Informática'],['Segurança da Informação','Informática'],['Banco de Dados','Informática'],['Engenharia de Software','Informática'],['Governança de TI','Informática'],['Contabilidade','Contabilidade'],['Legislação Tributária','Direito Tributário'],['Culinária Avançada','Hobbies'],['Balanço Patrimonial','Contabilidade Geral'],['Crase e pontuação','Português'],];
const L2=[{tid:'uuid-x',nome:'  BANCO   de dados!! ',disc:'Informática'}];
const L=nomes.map((x,i)=>({tid:'uuid-novo-'+i,nome:x[0],disc:x[1]}));
PRIO.vincular(L);
const inf=n=>PRIO.info(L.find(x=>x.nome===n).tid);
ok(inf('Redes de Computadores').conhecido&&inf('Redes de Computadores').chave===inf('Segurança da Informação').chave,'"Redes de Computadores" e "Segurança da Informação" casam com o peso de Redes e segurança');
ok(inf('Redes de Computadores').div===2&&inf('Redes de Computadores').peso===Math.round(J.topicos[inf('Redes de Computadores').chave].peso/2*10)/10,'o peso compartilhado por dois tópicos é dividido entre eles');
ok(J.topicos[inf('Banco de Dados').chave].nome==='Banco de dados'&&inf('Banco de Dados').classe==='nucleo','"Banco de Dados" casa com Banco de dados (núcleo)');
PRIO.vincular(L2);const cx=PRIO.info('uuid-x').chave;PRIO.vincular(L);
ok(cx===inf('Banco de Dados').chave,'nome com caixa, espaços e pontuação diferentes casa igual');
ok(J.topicos[inf('Engenharia de Software').chave].nome==='Engenharia de software'&&J.topicos[inf('Governança de TI').chave].nome==='Governança de TI','Engenharia de Software e Governança de TI casam');
ok(J.topicos[inf('Legislação Tributária').chave].nome==='Direito Tributário'&&J.topicos[inf('Contabilidade').chave].nome==='Contabilidade Geral','Legislação Tributária e Contabilidade casam por sinônimo');
ok(inf('Balanço Patrimonial').via==='disciplina'&&J.topicos[inf('Balanço Patrimonial').chave].nome==='Contabilidade Geral','tópico de nome desconhecido dentro de uma disciplina inteira herda o peso da disciplina');
ok(inf('Crase e pontuação').via==='disciplina'&&inf('Crase e pontuação').classe!=='fora_do_foco','Crase e pontuação herda o peso de Língua Portuguesa');
const cul=inf('Culinária Avançada');
ok(!cul.conhecido&&cul.classe==='complementar'&&cul.rotulo!=='Núcleo'&&cul.peso>0&&cul.peso<=100,'sem correspondência: peso médio, complementar e sem selo de núcleo');
const resolvido=PRIO.escolher(L.map(x=>({tid:x.tid,nome:x.nome,disc:x.disc})),{},()=>0);
ok(resolvido&&resolvido.fase==='nucleo'&&resolvido.conhecido!==false,'o planejador escolhe pelo peso por nome: começa pelo núcleo ('+(resolvido&&resolvido.nome)+')');
ok(resolvido.nome==='Redes de Computadores'||resolvido.nome==='Segurança da Informação'||resolvido.nome==='Crase e pontuação','o primeiro alvo é um tópico de peso alto, nunca o sem correspondência');
const sem=PRIO.escolher([{tid:'x1',nome:'Culinária Avançada',disc:'Hobbies'},{tid:'x2',nome:'Banco de Dados',disc:'Informática'}],{},()=>0);
ok(sem.nome==='Banco de Dados','tópico sem correspondência fica atrás do núcleo');
// dois nomes parecidos: ambíguo não casa
const amb=PRIO.acharChave('processos');
ok(amb===null,'nome genérico demais ("processos") não casa com nada');
PRIO.limpar();
PRIO.configurar(J);   // sem aliases: só o nome exato
PRIO.configurarAliases(null);
PRIO.vincular([{tid:'z1',nome:'Redes de Computadores',disc:'Informática'},{tid:'z2',nome:'Banco de dados',disc:'Informática'}]);
ok(!PRIO.info('z1').conhecido&&PRIO.info('z2').conhecido,'sem o arquivo de sinônimos, só o nome exato casa');
PRIO.limpar();
// o arquivo de sinônimos só aponta para nomes que existem
const nomesJ={};Object.values(J.topicos).forEach(t=>{nomesJ[PRIO.norm(t.nome)]=1});
ok(Object.keys(AL.aliases).every(n=>nomesJ[PRIO.norm(n)])&&Object.keys(J.topicos).every(k=>AL.aliases[J.topicos[k].nome]),'prioridade-aliases.json tem uma linha para cada tópico de prioridade.json e nenhuma sobrando');


// ---- Nomes reais do zip do Gabriel (docs/roteiro-temas.md, seção 3), com e sem acento ----
{
 PRIO.limpar();PRIO.configurar(J);PRIO.configurarAliases(AL);
 const semAc=t=>t.normalize('NFD').replace(/[̀-ͯ]/g,'');
 const info=[
  ['Informática',['Redes e segurança','Banco de dados','Sistemas operacionais, virtualização e nuvem','Programação, lógica e orientação a objetos','Linguagens e web','Arquitetura de software','Engenharia de software','Testes e qualidade de software','Gestão de projetos','Governança de TI','Business Intelligence','Processos e BPMN','Arquitetura de computadores']],
  ['Gestão Organizacional',['Comportamento organizacional','Estrutura organizacional','Licitações','Gestão da qualidade','Planejamento e estratégia','Governança corporativa e riscos','Tomada de decisão','Gestão de pessoas','Gestão de processos de trabalho']],
  ['Raciocínio Lógico-Matemático',['Lógica proposicional e raciocínio','Matemática e conjuntos','Contagem e probabilidade']]];
 const todos=[];
 info.forEach(([d,ts])=>ts.forEach(t=>{todos.push({tid:'r-'+todos.length,nome:t,disc:d});todos.push({tid:'s-'+todos.length,nome:semAc(t),disc:semAc(d)})}));
 PRIO.vincular(todos);
 const falt=todos.filter(x=>!PRIO.info(x.tid).conhecido).map(x=>x.nome);
 ok(falt.length===0,'os 25 nomes do roteiro (com e sem acento) casam com o peso certo'+(falt.length?': faltou '+falt.join(' | '):''));
 PRIO.vincular(todos.filter(x=>x.tid[0]==='r'));   // cada nome uma vez só (com e sem acento juntos dividiriam o mesmo peso)
 const peso=n=>PRIO.info(todos.find(x=>x.nome===n).tid);
 ok(peso('Redes e segurança').peso===100&&peso('Redes e segurança').classe==='nucleo','Redes e segurança: peso 100, núcleo');
 ok(peso('Lógica proposicional e raciocínio').chave===Object.keys(J.topicos).find(k=>J.topicos[k].nome==='Lógica proposicional'),'"Lógica proposicional e raciocínio" casa com Lógica proposicional');
 ok(peso('Matemática e conjuntos').chave===Object.keys(J.topicos).find(k=>J.topicos[k].nome==='Conjuntos e porcentagem'),'"Matemática e conjuntos" casa com Conjuntos e porcentagem');
 const L2=[
  ['Língua Portuguesa',['Interpretação e organização de textos','Semântica e vocabulário','Morfologia','Sintaxe','Concordância e regência','Crase, pontuação, ortografia e acentuação','Coesão, coerência e reescrita de frases'],80.1],
  ['Direito Constitucional',['Princípios e direitos fundamentais','Remédios constitucionais e controle','Organização do Estado'],57.2],
  ['Direito Administrativo',['Conceitos, fontes e princípios','Agentes públicos','Improbidade administrativa'],57.2],
  ['Direito Tributário',['Sistema Tributário Nacional e princípios','CTN: normas gerais, legislação tributária e interpretação','Obrigação tributária','Crédito tributário','Competências tributárias','ICMS','Reforma tributária'],57.2],
  ['Contabilidade Geral',['Fundamentos e patrimônio','Atos, fatos, contas e plano de contas','Demonstrações contábeis','NBC TSP Estrutura Conceitual'],57.2],
  ['Estatística',['Estatística descritiva','Correlação e regressão','Inferência estatística'],57.2],
  ['Noções de Igualdade Racial e de Gênero',['Igualdade racial','Igualdade de gênero'],34.3]];
 const l2=[];L2.forEach(([d,ts])=>ts.forEach((t,i)=>{l2.push({tid:'d-'+l2.length,nome:t,disc:d});l2.push({tid:'e-'+l2.length,nome:semAc(t),disc:semAc(d)})}));
 PRIO.vincular(l2);
 const erradas=[];
 L2.forEach(([d,ts,p])=>l2.filter(x=>x.disc===d||x.disc===semAc(d)).forEach(x=>{const i=PRIO.info(x.tid);if(!(i.conhecido&&i.peso===p&&i.classe==='nucleo'))erradas.push(x.nome+' ('+i.peso+')')}));
 ok(erradas.length===0,'todo tópico de disciplina inteira leva o peso da disciplina (80,1 Português; 57,2 Direito, Contabilidade, Estatística; 34,3 Igualdade Racial)'+(erradas.length?': '+erradas.slice(0,4).join(' | '):''));
 ok(L2.every(([d,ts])=>PRIO.info(l2.find(x=>x.disc===d).tid).via!=='id'),'os tópicos novos ligam por nome ou disciplina, não pelo id antigo');
 const opc=[{tid:'o1',nome:'Legislação de TI e proteção de dados',disc:'Informática'},{tid:'o2',nome:'Inteligência artificial e ciência de dados',disc:'Informática'},{tid:'o3',nome:'ERP e sistemas de informação',disc:'Informática'},{tid:'o4',nome:'Interação humano-computador',disc:'Informática'}];
 PRIO.vincular(opc);
 ok(opc.every(o=>{const i=PRIO.info(o.tid);return !i.conhecido&&i.classe==='complementar'&&i.rotulo!=='Núcleo'}),'os 4 tópicos opcionais, sem peso próprio, ficam no peso médio e sem selo de núcleo');
 PRIO.limpar();
}
console.log(falhas?('\n'+falhas+' FALHA(S)'):'\nTODOS OK');process.exit(falhas?1:0);
