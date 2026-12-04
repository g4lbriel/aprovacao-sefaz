// Lógica pura da sincronização entre aparelhos (sincronia.js, Node puro): união por id, conflito por data FSRS, remoções,
// snapshot em aparelho vazio, idempotência, convergência entre dois aparelhos e cursor retomável.
const path=require('path'),REPO=process.env.REPO||path.join(__dirname,'..');
const store=new Map();
globalThis.DB={get:async k=>store.get(k),set:async(k,v)=>{store.set(k,v)},del:async k=>{store.delete(k)}};
globalThis.localStorage={getItem:()=>'tok'};
let chamadas=[],falharNaPagina=-1,paginas=[];
globalThis.fetch=async(url,o)=>{
 const b=JSON.parse(o.body);chamadas.push(b);
 const i=chamadas.length-1;
 if(falharNaPagina===i)return {ok:false,status:503,json:async()=>({})};
 const p=paginas[b.__p||0];
 return {ok:true,status:200,json:async()=>p};
};
const SINC=require(path.join(REPO,'sincronia.js')),N=SINC.nucleo;
let falhas=0;const ok=(c,m)=>{console.log((c?'OK   ':'FALHA ')+m);if(!c)falhas++};
const clone=o=>JSON.parse(JSON.stringify(o));
const fs=(lr,reps)=>({due:'2026-12-10T00:00:00.000Z',stability:1,difficulty:5,elapsed_days:0,scheduled_days:1,reps:reps||0,lapses:0,learning_steps:0,state:2,last_review:lr||null});

(async()=>{
 // ---- Estado FSRS: o de última revisão mais recente vence ----
 ok(N.cmpFsrs(fs('2026-12-02T10:00:00Z',2),fs('2026-12-01T10:00:00Z',5))>0,'FSRS: revisão mais recente vence mesmo com menos repetições');
 ok(N.cmpFsrs(fs('2026-12-02T10:00:00Z',3),fs('2026-12-02T10:00:00Z',2))>0,'FSRS: mesma data, mais repetições vence');
 ok(N.cmpFsrs(fs('2026-12-02T10:00:00Z',3),fs('2026-12-02T10:00:00Z',3))===0,'FSRS: empate total é 0');
 ok(N.cmpFsrs(fs(null,0),fs('2026-12-01T00:00:00Z',1))<0,'FSRS: cartão nunca revisto perde para revisto');

 // ---- Cartões ----
 const cLoc={id:'c1',frente:'f',verso:'v',fsrs:fs('2026-12-03T10:00:00Z',2)};
 ok(N.decidirCartao(null,{fsrs:fs(null,0)})==='criar','cartão ausente: criar');
 ok(N.decidirCartao(null,{fsrs:fs(null,0)},{removidoLocal:true})==='ignorar','cartão que o usuário removeu aqui não é recriado');
 ok(N.decidirCartao(cLoc,{fsrs:fs('2026-12-04T10:00:00Z',3)})==='atualizar','cartão: servidor mais recente atualiza o agendamento');
 ok(N.decidirCartao(cLoc,{fsrs:fs('2026-12-02T10:00:00Z',1)})==='manter','cartão: servidor mais antigo não desfaz o local');
 ok(N.decidirCartao(cLoc,{lr:'2026-12-05T10:00:00Z',reps:'3'})==='atualizar','cartão: o índice compacto (lr, reps) basta para decidir');
 ok(N.decidirCartao(cLoc,{removido_em:'2026-12-04T00:00:00Z'})==='remover','cartão removido no servidor sai daqui');
 ok(N.decidirCartao(null,{removido_em:'2026-12-04T00:00:00Z'})==='ignorar','cartão removido que não existe aqui: nada a fazer');
 const lin={id:'c2',disciplina:'D',topico:'T',frente:'F',verso:'V',fsrs:fs('2026-12-01T00:00:00Z',1),topico_id:'t1',fonte:{arquivo:'a.md'}};
 const cc=N.cartaoDeLinha(lin);
 ok(cc.id==='c2'&&cc.due===lin.fsrs.due&&cc.topico_id==='t1'&&cc.fonte.arquivo==='a.md'&&cc.fsrs.reps===1,'cartão reconstruído com due, tópico e fonte');

 // ---- Questões ----
 const qLoc={id:'q1',fsrs:fs('2026-12-03T10:00:00Z',1),vista:1,removida:false};
 ok(N.decidirQuestao(null,{estado:null})==='criar','questão ausente: criar');
 ok(N.decidirQuestao(null,{removida_em:'x'})==='ignorar','questão removida e ausente: ignorar');
 ok(N.decidirQuestao(qLoc,{lr:'2026-12-04T00:00:00Z',reps:'2'})==='atualizar','questão: resposta mais nova no servidor atualiza o estado');
 ok(N.decidirQuestao(qLoc,{lr:'2026-12-01T00:00:00Z',reps:'1'})==='manter','questão: resposta mais velha no servidor não desfaz');
 ok(N.decidirQuestao(qLoc,{lr:null,reps:null})==='manter','questão nunca respondida no servidor: mantém o local');
 ok(N.decidirQuestao(qLoc,{removida_em:'2026-12-05T00:00:00Z'})==='remover'&&N.decidirQuestao({removida:true},{removida_em:'x'})==='manter','questão: remoção vale e é monotônica');
 ok(N.questaoPrecisaBaixar(qLoc,{lr:'2026-12-01T00:00:00Z',reps:'1'})===false&&N.questaoPrecisaBaixar(null,{})===true,'índice: só baixa o que falta ou está mais novo');
 const ql=N.questaoDeLinha({id:'q2',topico_id:'t',janela:3,enunciado:'e',alternativas:['a','b','c','d','e'],correta:2,porques:[],truque:'numero',origem:'calculo',familia:'raid',semente:7,assinatura:'calc:raid:x',estado:null,vista:0,extra:{resolucao:['1','2'],verificacao:'ok'}},9);
 ok(ql.janela==='3'&&ql.ordem===9&&ql.familia==='raid'&&ql.resolucao.length===2&&ql.verificacao==='ok'&&ql.fsrs===null&&ql.removida===false,'questão reconstruída (janela como texto, resolução do cálculo, estado nulo)');

 // ---- Mapas ----
 const mat={id:'t|a..b#3',topico_id:'t',janela:0,chave:'a..b#3',total_janelas:2,mapa:null,cartoes:false,questoes:false};
 ok(N.materialPrecisaBaixar(null,{})===true&&N.materialPrecisaBaixar(mat,{tit:'x'})===true&&N.materialPrecisaBaixar(mat,{cartoes:true})===true&&N.materialPrecisaBaixar(Object.assign({},mat,{mapa:{a:1},cartoes:true,questoes:true}),{tit:'x',cartoes:true,questoes:true})===false,'mapa: baixa se falta mapa ou marca; senão não');
 let r=N.fundirMaterial(null,{id:'t|k',topico_id:'t',janela:2,chave:'k',total_janelas:5,mapa:{titulo:'M'},modelo:'gpt',cartoes:true,questoes:false,n_cartoes:8});
 ok(r.mudou&&r.m.mapa.titulo==='M'&&r.m.cartoes===true&&r.m.questoes===false&&r.m.fl_sig==='10:8','mapa novo entra com as marcas e sem pedir reenvio das marcas');
 const local={id:'t|k',mapa:{titulo:'LOCAL'},cartoes:false,questoes:true,n_cartoes:2};
 r=N.fundirMaterial(local,{id:'t|k',mapa:{titulo:'REMOTO'},cartoes:true,questoes:false,n_cartoes:8});
 ok(r.mudou&&r.m.mapa.titulo==='LOCAL'&&r.m.cartoes&&r.m.questoes&&r.m.n_cartoes===8,'mapa: o local fica; as marcas são o OU dos dois lados');
 r=N.fundirMaterial(r.m,{id:'t|k',mapa:{titulo:'REMOTO'},cartoes:true,questoes:false,n_cartoes:8});
 ok(!r.mudou,'mapa: idempotente (aplicar de novo não muda nada)');

 // ---- Catálogo ----
 ok(N.decidirCatalogo('topicos',null,{id:'x',nome:'n'}).acao==='criar','catálogo: id novo entra');
 ok(N.decidirCatalogo('arquivos',null,{id:'x',removido_em:'z'}).acao==='ignorar','catálogo: removido que não existe aqui não entra');
 ok(N.decidirCatalogo('topicos',{id:'x',nome:'Meu nome'},{id:'x',nome:'Outro nome',recebido_em:'2026-12-05T00:00:00Z'}).acao==='ignorar','catálogo: registro de autoria local mantém o nome local');
 let d=N.decidirCatalogo('topicos',{id:'x',nome:'Meu'},{id:'x',nome:'Meu',removido_em:'2026-12-05T00:00:00Z'});
 ok(d.acao==='atualizar'&&d.campos.removido===true,'catálogo: remoção lógica vale mesmo em registro local');
 d=N.decidirCatalogo('arquivos',{id:'a',topico_id:'t1',nome:'a.md',_sv:'2026-12-01T00:00:00.000Z'},{id:'a',topico_id:'t2',nome:'a.md',recebido_em:'2026-12-05T00:00:00.000Z'});
 ok(d.acao==='atualizar'&&d.campos.topico_id==='t2'&&d.campos._sv==='2026-12-05T00:00:00.000Z','catálogo: arquivo trazido do servidor acompanha a mudança de tópico feita lá');
 d=N.decidirCatalogo('arquivos',{id:'a',topico_id:'t1',_sv:'2026-12-09T00:00:00.000Z'},{id:'a',topico_id:'t2',recebido_em:'2026-12-05T00:00:00.000Z'});
 ok(d.acao==='ignorar','catálogo: servidor mais antigo que o já visto não muda nada');
 d=N.decidirCatalogo('arquivos',{id:'a',lido:false},{id:'a',lido_em:'2026-12-05T00:00:00Z'});
 ok(d.acao==='atualizar'&&d.campos.lido===true,'catálogo: "lido" sobe');
 d=N.decidirCatalogo('arquivos',{id:'a',lido:true,lido_em:'x'},{id:'a',lido_em:null});
 ok(d.acao==='ignorar','catálogo: "lido" nunca volta atrás');
 const rg=N.registroDeLinha('arquivos',{id:'a',topico_id:'t',nome:'n.pdf',tipo:'pdf',tamanho:'10',paginas:3,total_trechos:4,sem_texto:false,caminho:'a/original.pdf',lido_em:null,recebido_em:'R'});
 ok(rg.status==='extraindo'&&rg.baixando===true&&rg.enviado===true&&rg._sv==='R'&&rg.tamanho===10,'arquivo vindo do servidor fica "extraindo" até ter todos os trechos');
 ok(N.registroDeLinha('arquivos',{id:'b',topico_id:'t',nome:'n',tipo:'pdf',total_trechos:0,sem_texto:true}).status==='sem_texto','arquivo sem texto fica "sem texto" direto');

 // ---- Estado do app ----
 const hoje='2026-12-05';
 const vazio=()=>({limpo:1,ler:null,miss:null,cob:{},rel:{},dia:null,agenda:{semNovo:0},mapas:{},vistos:{},step:0,q:{i:0,fila:null,pick:[],err:{},rev:{}},cd:{i:0},xp:0,xpv:2,done:false,started:false,diaMissao:hoje,dom:{},resp:[],erros:[],dias:[],descansos:[],pend:[],cartRem:[],prox:null,gen:{},ger:{},red:null,redacoes:[],gerD:{},redDia:null});
 const remotoA={limpo:1,ler:{ativo:true,desde:'2026-12-01'},miss:{id:'m',tid:'t1'},cob:{t1:{j:3,fim:false,rodada:0,ult:'2026-12-04T10:00:00Z'}},rel:{t1:{0:{ult:'2026-12-04',n:1}}},mapas:{t1:{0:{mapa:{a:1},em:'2026-12-02T10:00:00Z',rodada:0}}},vistos:{t1:['s1','s2']},
  xp:300,xpv:2,done:false,started:true,diaMissao:hoje,dom:{t1:{e:'2026-12-02T10:00:00Z',r:'2026-12-03T10:00:00Z'}},
  resp:[{t:'2026-12-03T10:00:00Z',tipo:'q',i:0,ok:true,topico:'t1'},{t:'2026-12-04T10:00:00Z',tipo:'q',i:1,ok:false,topico:'t1'}],
  erros:[{id:'e1',t:'2026-12-04T10:00:00Z',topico:'t1',caixa:'nao_sabia',truque:null,resolvido:false}],dias:['2026-12-02','2026-12-03','2026-12-04'],descansos:['2026-12-01'],cartRem:['frente x'],
  redacoes:[{id:'r1',em:'2026-12-03T10:00:00Z',titulo:'R',texto:'t',avaliacao:{nota_total:7},melhorias:[{id:'mm1',em:'2026-12-03T11:00:00Z'}]}],pend:[],gen:{ok:{k:1}},ger:{},gerD:{},agenda:{semNovo:1},hrs:100};
 ok(N.estadoVazio(vazio())===true&&N.estadoVazio(Object.assign(vazio(),{xp:10}))===false&&N.estadoVazio(Object.assign(vazio(),{dias:['2026-12-01']}))===false,'estadoVazio: reconhece o aparelho sem estado próprio');
 let S=vazio();
 r=N.fundirEstado(S,clone(remotoA),hoje);
 ok(r.mudou&&r.vazio&&S.cob.t1.j===3&&S.dias.length===3&&S.resp.length===2&&S.xp===300&&S.ler.ativo===true&&S.redacoes.length===1&&S.hrs===100,'aparelho vazio adota o snapshot do servidor');
 ok(S.miss===null&&S.started===false&&S.step===0&&S.done===false,'aparelho vazio NÃO adota a missão em andamento do outro (transitórios ficam de fora)');
 ok(S.limpo===1&&S.xpv===2,'aparelho vazio mantém limpo e xpv locais');
 const jsA=JSON.stringify(S);
 r=N.fundirEstado(S,clone(remotoA),hoje);
 ok(!r.mudou&&JSON.stringify(S)===jsA,'fusão idempotente: repetir não muda nada (nada de novo para enviar, sem vai e volta)');
 // dia concluído no outro aparelho: o pacote do dia vem junto
 S=vazio();
 const feito=Object.assign(clone(remotoA),{done:true,started:true,miss:{id:'m',tid:'t1',concluida:true},dia:{dia:hoje,blocos:[],res:{q:6,qok:5,cards:3,rel:0}},step:5});
 N.fundirEstado(S,feito,hoje);
 ok(S.done===true&&S.miss&&S.miss.concluida&&S.dia&&S.dia.res.q===6,'dia já concluído hoje no outro aparelho: este mostra o dia feito');
 S=vazio();N.fundirEstado(S,Object.assign(clone(feito),{diaMissao:'2026-12-04'}),hoje);
 ok(S.done===false&&S.miss===null,'dia concluído em outra data não vem');

 // aparelho com estado: funde campo a campo
 const B=vazio();
 Object.assign(B,{xp:120,ler:{ativo:false,desde:'x'},cob:{t1:{j:5,fim:false,rodada:0,ult:'2026-12-05T10:00:00Z'},t2:{j:1,fim:false,rodada:0}},rel:{t1:{0:{ult:'2026-12-05',n:2}}},dom:{t1:{e:'2026-12-02T09:00:00Z'}},
  resp:[{t:'2026-12-04T10:00:00Z',tipo:'q',i:1,ok:false,topico:'t1'},{t:'2026-12-05T08:00:00Z',tipo:'q',i:0,ok:true,topico:'t1'}],erros:[{id:'e1',t:'2026-12-04T10:00:00Z',topico:'t1',caixa:null,truque:null,resolvido:false},{id:'e2',t:'2026-12-05T08:00:00Z',topico:'t2'}],
  dias:['2026-12-04','2026-12-05'],descansos:['2026-12-02'],cartRem:['frente y'],miss:{id:'meu',tid:'t2'},started:true,step:2,red:{id:'rascunho'},
  redacoes:[{id:'r1',em:'2026-12-03T10:00:00Z',titulo:'R',texto:'t',melhorias:[]}],vistos:{t1:['s2','s3']}});
 const antes=clone(B);
 r=N.fundirEstado(B,clone(remotoA),hoje);
 ok(r.mudou&&!r.vazio,'aparelho com estado: funde');
 ok(B.cob.t1.j===5&&B.cob.t2.j===1,'cobertura: fica o maior avanço (local 5 > remoto 3; tópico só local mantido)');
 ok(B.xp===300,'XP: o maior dos dois');
 ok(B.dias.join()==='2026-12-02,2026-12-03,2026-12-04,2026-12-05'&&B.descansos.sort().join()==='2026-12-01,2026-12-02','dias e descansos: união ordenada');
 ok(B.resp.length===3&&B.resp[0].t<B.resp[1].t,'respostas: união por chave, em ordem de data (a repetida não duplica)');
 ok(B.erros.length===2&&B.erros.find(e=>e.id==='e1').caixa==='nao_sabia'&&B.erros.find(e=>e.id==='e2'),'erros: união por id e a classificação do outro aparelho completa o que faltava');
 ok(B.redacoes.length===1&&B.redacoes[0].avaliacao&&B.redacoes[0].avaliacao.nota_total===7&&B.redacoes[0].melhorias.length===1,'redação: a correção do outro entra e as versões se somam');
 ok(B.rel.t1[0].n===2&&B.dom.t1.e==='2026-12-02T09:00:00Z'&&B.dom.t1.r==='2026-12-03T10:00:00Z','releitura: data mais recente; domínio: marca mais antiga, e o que faltava entra');
 ok(B.vistos.t1.join()==='s2,s3,s1','vistos: união');
 ok(B.ler.ativo===false,'leitura (S.ler) local não é trocada pela do outro');
 ok(B.miss.id==='meu'&&B.started===true&&B.step===2&&B.red.id==='rascunho','missão em andamento, passo e rascunho locais não são tocados');
 ok(B.mapas.t1&&B.mapas.t1[0].mapa.a===1&&B.cartRem.length===2,'mapas já estudados e cartões removidos: união');
 const dep=JSON.stringify(B);
 r=N.fundirEstado(B,clone(remotoA),hoje);
 ok(!r.mudou&&JSON.stringify(B)===dep,'aparelho com estado: fusão idempotente');
 // convergência: A funde B, B funde A, ficam iguais nos campos fundíveis
 const A=clone(remotoA),Bc=clone(antes);
 const A2=clone(A),B2=clone(Bc);
 N.fundirEstado(A2,clone(Bc),hoje);N.fundirEstado(B2,clone(A),hoje);
 const campos=['cob','rel','dom','dias','xp'],ord=o=>JSON.stringify(Object.keys(o.vistos).sort().map(k=>[k,o.vistos[k].slice().sort()]));
 ok(campos.every(c=>JSON.stringify(A2[c])===JSON.stringify(B2[c]))&&ord(A2)===ord(B2)&&A2.resp.length===B2.resp.length&&A2.erros.length===B2.erros.length&&A2.redacoes.length===B2.redacoes.length,'convergência: dois aparelhos que se fundem mutuamente chegam ao mesmo progresso');
 // XP menor no servidor não derruba o local; cobertura de rodada maior vence
 const C=vazio();Object.assign(C,{xp:900,cob:{t1:{j:1,fim:false,rodada:1,ult:'2026-12-05T00:00:00Z'}},dias:['2026-12-05']});
 N.fundirEstado(C,{cob:{t1:{j:9,fim:true,rodada:0}},xp:10,dias:[]},hoje);
 ok(C.xp===900&&C.cob.t1.rodada===1&&C.cob.t1.j===1,'rodada maior vence a cobertura; XP menor não derruba o local');
 // snapshot malformado
 const E0=vazio();E0.dias=['2026-12-05'];
 r=N.fundirEstado(E0,{cob:'x',dias:'y',resp:5,erros:null,redacoes:{}},hoje);
 ok(!r.mudou,'snapshot malformado do servidor é ignorado sem erro');

 // ---- Servidor: o que o registro grava para o aparelho novo poder reconstruir ----
 const reg=require(path.join(REPO,'api/_lib/registro.js'));
 const U1='11111111-1111-4111-8111-111111111111',T1='22222222-2222-4222-8222-222222222222';
 const ev=(tipo,payload,ts)=>({id:'e'+Math.random(),tipo,payload,ocorrido_em:ts||'2026-12-05T10:00:00.000Z',dispositivo:'d1'});
 const R=reg.registros([
  ev('mapa_gerado',{id:T1+'|k#2',topico_id:T1,janela:0,chave:'k#2',total_janelas:2,mapa:{titulo:'M'}}),
  ev('material_flags',{id:T1+'|k#2',topico_id:T1,janela:0,cartoes:true,questoes:true,n_cartoes:7}),
  ev('material_flags',{id:T1+'|z#1',topico_id:T1,janela:1,cartoes:false,questoes:true}),
  ev('questao_criada',{questoes:[{id:U1,topico_id:T1,janela:'0',enunciado:'e',alternativas:['a','b','c','d','e'],correta:1,familia:'raid',semente:3,resolucao:['p1','p2'],verificacao:'ok',origem:'calculo'}]}),
  ev('questao_removida',{id:U1,topico_id:T1},'2026-12-05T11:00:00.000Z')
 ]);
 const mt1=R.materiais.get(T1+'|k#2'),mt2=R.materiais.get(T1+'|z#1'),qq=R.questoes.get(U1);
 ok(mt1&&mt1.mapa&&mt1.mapa.titulo==='M'&&mt1.cartoes===true&&mt1.questoes===true&&mt1.n_cartoes===7,'servidor: mapa_gerado e material_flags da mesma janela se juntam numa linha');
 ok(mt2&&mt2.questoes===true&&mt2.cartoes===undefined&&!('mapa' in mt2),'servidor: marca sozinha cria linha parcial e só sobe o que é verdadeiro');
 ok(qq&&qq.extra&&qq.extra.resolucao.length===2&&qq.extra.verificacao==='ok','servidor: questão de cálculo guarda resolução e verificação (extra)');
 ok(qq&&qq.removida_em==='2026-12-05T11:00:00.000Z','servidor: questao_removida grava removida_em');

 // ---- Cursor retomável ----
 store.clear();chamadas=[];
 const pg=(ids,mais,ult)=>({ok:true,itens:ids.map(id=>({id,recebido_em:'2026-12-05T10:00:0'+id.slice(-1)+'.000Z'})),mais,ultimo:ult?{r:'2026-12-05T10:00:0'+ult+'.000Z',id:'x'+ult}:null});
 paginas=[pg(['a1','a2'],true,'2'),pg(['a3','a4'],true,'4'),pg(['a5'],false,'5')];
 // a chamada de índice i usa a página i (o corpo carrega o cursor, que o falso ignora): cada pedido avança uma página
 let n=0;
 globalThis.fetch=async(url,o)=>{const b=JSON.parse(o.body);chamadas.push(b);const i=n++;if(i===1&&falharNaPagina===1)return {ok:false,status:503,json:async()=>({})};return {ok:true,status:200,json:async()=>paginas[i]}};
 falharNaPagina=1;const vistos=[];
 let erro=null;
 try{await N.passada('questoes','indice',2,async its=>{its.forEach(i=>vistos.push(i.id))})}catch(e){erro=e}
 ok(!!erro&&vistos.join()==='a1,a2','passada interrompida na 2ª página: só a 1ª foi aplicada');
 ok(JSON.stringify(store.get('sinc_cur_questoes'))===JSON.stringify({r:'2026-12-05T10:00:02.000Z',id:'x2'})&&store.get('sinc_fim_questoes')===undefined,'cursor da página aplicada guardado no kv; fim ainda não');
 falharNaPagina=-1;n=1;chamadas=[];
 await N.passada('questoes','indice',2,async its=>{its.forEach(i=>vistos.push(i.id))});
 ok(chamadas[0].depois&&chamadas[0].depois.id==='x2'&&vistos.join()==='a1,a2,a3,a4,a5','retomada: recomeça do cursor guardado (não da primeira página) e termina');
 ok(store.get('sinc_fim_questoes')==='2026-12-05T10:00:05.000Z'&&store.get('sinc_cur_questoes')===undefined,'ao terminar: fim = última linha vista e cursor temporário apagado');
 chamadas=[];n=0;paginas=[{ok:true,itens:[],mais:false,ultimo:null}];
 await N.passada('questoes','indice',2,async()=>{});
 const ini=chamadas[0].depois;
 ok(ini&&ini.r==='2026-12-05T09:58:05.000Z'&&ini.id===null,'passada seguinte começa 2 min antes do fim guardado (margem para gravação concorrente)');
 ok(store.get('sinc_fim_questoes')==='2026-12-05T10:00:05.000Z','passada vazia não regride o fim');
 ok(N.inicioPasse(null)===null&&N.inicioPasse('1970-01-01T00:00:00.000Z')===null,'sem fim guardado: começa do início');

 {
  const m0={id:'t|k',topico_id:'t',janela:0,mapa:{titulo:'M'},cartoes:true,questoes:true};
  ok(N.materialPrecisaBaixar(m0,{aul:'Aula X'})===true,'aula só no servidor: vale baixar');
  ok(N.materialPrecisaBaixar(Object.assign({},m0,{aula:{titulo:'A'}}),{aul:'Aula X'})===false,'aula já local: não baixa de novo');
  const f=N.fundirMaterial(m0,{id:'t|k',aula:{titulo:'Aula X'}});
  ok(f.mudou&&f.m.aula&&f.m.aula.titulo==='Aula X'&&f.m.mapa.titulo==='M','aula chega no mesmo registro sem apagar o mapa');
  const g=N.fundirMaterial(f.m,{id:'t|k',aula:{titulo:'Outra'}});
  ok(!g.mudou&&g.m.aula.titulo==='Aula X','aula local nunca é substituída');
 }

 console.log(falhas?'FALHAS: '+falhas:'TUDO OK');process.exit(falhas?1:0);
})().catch(e=>{console.log('FALHA exceção: '+(e&&e.stack||e));process.exit(1)});
