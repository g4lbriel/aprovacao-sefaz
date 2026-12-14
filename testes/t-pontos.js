// Pontos centrais (pontos.js) e mapa com cobertura conferida (api/_lib/ia/missao.js): Node puro, sem rede.
// Usa os 8 trechos reais de "01 - Modelos OSI e TCP-IP.md" (testes/fx/redes-01.js).
const path = require('path');
const RAIZ = path.resolve(__dirname, '..');
const P = require(path.join(RAIZ, 'pontos.js'));
const CALC = require(path.join(RAIZ, 'calculo.js'));
const MI = require(path.join(RAIZ, 'api/_lib/ia/missao.js'));
const F = require('./fx/redes-01.js');
let falhas = 0; const ok = (c, m) => { console.log((c ? 'OK   ' : 'FALHA ') + m); if (!c) falhas++; };
const T = F.trechos;

console.log('== partes (janelas)');
const js = P.janelas(T);
ok(JSON.stringify(js) === '[[0,4],[4,8]]', 'o arquivo de 8 trechos vira 2 partes, cortadas num título: ' + JSON.stringify(js));
const outro = (n, tam, nome) => Array.from({ length: n }, (_, i) => ({ id: nome + ':' + i, arquivo: nome, texto: '## Seção ' + i + '\n' + 'x '.repeat(tam / 2) }));
const mix = outro(3, 2000, 'a').concat(outro(3, 2000, 'b'));
const jm = P.janelas(mix);
ok(jm.every(([i, f]) => new Set(mix.slice(i, f).map((t) => t.arquivo)).size === 1), 'parte nunca mistura dois arquivos grandes o bastante');
const mini = outro(3, 2000, 'a').concat(outro(1, 400, 'b'));
ok(P.janelas(mini).length === 1, 'arquivo minúsculo junta com o vizinho');
const longo = outro(30, 100, 'c');
ok(P.janelas(longo).every(([i, f]) => f - i <= P.CONFIG.MAX_TRECHOS), 'nenhuma parte passa de ' + P.CONFIG.MAX_TRECHOS + ' trechos');
ok(js.concat(jm).every((j, k, a) => j[1] > j[0]), 'partes não vazias');

console.log('== pontos centrais');
const ant1 = P.anteriorDe(T, 4);
ok(/Unidades de Dados de Protocolo/.test(ant1), 'a parte 2 herda o título pendurado no fim da parte 1');
const p0 = P.extrair(T.slice(0, 4), P.anteriorDe(T, 0)), p1 = P.extrair(T.slice(4, 8), ant1);
const rot = (p) => p.itens.map((i) => i.rotulo);
ok(p0.length === 3 && /OSI/.test(p0[0].titulo) && /TCP\/IP/.test(p0[2].titulo), 'parte 1: OSI, classificação, TCP/IP');
ok(JSON.stringify(rot(p0[0])) === JSON.stringify(['Física', 'Enlace de Dados', 'Rede', 'Transporte', 'Sessão', 'Apresentação', 'Aplicação']), 'P1 da parte 1 tem as 7 camadas como itens');
ok(rot(p0[2]).length === 4, 'P3 (TCP/IP) tem as 4 camadas');
ok(p1.length === 4 && p1[3].tipo === 'pegadinhas' && p1[3].itens.length === 12, 'parte 2: PDU, encapsulamento, comparação e 12 pegadinhas');
ok(rot(p1[0]).some((r) => /Transporte/.test(r)), 'rótulo fraco "Camada 4" ganha o nome do parêntese');

console.log('== cobertura do mapa');
const cit = (i, ini, n) => { const s = T[i].texto, k = s.indexOf(ini); return s.slice(k, k + (n || 90)); };
const fonte = (i, ini) => ({ trecho: T[i].id, citacao: cit(i, ini) });
// mapa raso, como o que saiu no primeiro teste: fala do OSI sem nomear as camadas
const raso = [
  { tipo: 'conceito', titulo: 'Modelo OSI', texto: 'Modelo conceitual em camadas hierárquicas.', fonte: fonte(0, 'O modelo OSI (Open Systems') },
  { tipo: 'pilar', titulo: 'TCP/IP', itens: [{ termo: 'Acesso à Rede', definicao: 'x' }, { termo: 'Internet', definicao: 'x' }, { termo: 'Transporte', definicao: 'x' }, { termo: 'Aplicação', definicao: 'x' }], fonte: fonte(3, 'São quatro as camadas do modelo TCP/IP') },
];
const c0 = P.cobertura(p0, raso);
ok(!c0.pontos[0].ok && c0.pontos[0].faltam.includes('Física'), 'mapa raso: P1 (camadas OSI) fica descoberto e aponta Física como faltando');
ok(c0.pontos[2].ok, 'mapa raso: P3 (TCP/IP) com as 4 camadas está coberto');
ok(raso[0].ponto === 'P1' && raso[1].ponto === 'P3', 'cada caixa ganha o ponto pela citação');
const bom = raso.concat([
  { tipo: 'pilar', titulo: 'Camadas OSI', itens: ['Física', 'Enlace de Dados', 'Rede', 'Transporte', 'Sessão', 'Apresentação', 'Aplicação'].map((t) => ({ termo: t, definicao: 'faz algo' })), fonte: fonte(1, 'É responsável pela transmissão e recepção') },
  { tipo: 'lembre', titulo: 'Grupos', colunas: ['Grupo', 'Camadas'], linhas: [['Camadas inferiores', '1 a 3'], ['Camadas superiores', '5 a 7'], ['Camada intermediária', '4']], fonte: { trecho: T[2].id, citacao: P.extrair([T[2]])[0] ? T[2].texto.slice(T[2].texto.indexOf('Classifica'), T[2].texto.indexOf('Classifica') + 80) : '' } },
]);
const c1 = P.cobertura(p0, bom);
ok(c1.cobertos === 3 && c1.fracao === 1, 'mapa bom cobre os 3 pontos (' + c1.cobertos + '/' + c1.total + ')');
const mapa = { v: P.CONFIG.VERSAO, caixas: bom, pontos: P.resumo(p0, c1) };
ok(JSON.stringify(P.cobertosDe(mapa)) === '["P1","P2","P3"]', 'cobertosDe devolve os pontos cobertos');
ok(P.cobertosDe({ caixas: bom }) === null, 'mapa sem versão nova não diz o que cobriu');

console.log('== montarMapa e segunda passada');
const e = MI.validarEntrada({ acao: 'mapa', disciplina: 'Informática', topico: 'Redes e segurança', trechos: T.slice(0, 4), anterior: P.anteriorDe(T, 0) || undefined });
ok(!e.erro && e.pontos.length === 3, 'validarEntrada extrai os pontos da parte');
const crua = (c) => Object.assign({}, c, { fonte: { trecho: c.fonte.trecho, citacao: c.fonte.citacao } });
const fx = { tipo: 'fixar', titulo: 'Para fixar', itens: ['um', 'dois', 'três'] };
const v = MI.montarMapa({ titulo: 'Modelos', caixas: raso.map(crua).concat([{ tipo: 'cuidado', titulo: 'Cuidado', texto: 'Hub é da camada física.', fonte: fonte(1, 'Equipamentos típicos: repetidores') }, { tipo: 'conceito', titulo: 'Serviço', texto: 'Cada camada serve a de cima.', fonte: fonte(0, 'Cada camada presta serviços') }, fx]) }, e);
ok(v.mapa && v.mapa.v === P.CONFIG.VERSAO, 'mapa novo sai com a versão ' + P.CONFIG.VERSAO);
ok(v.cob && v.cob.cobertos < v.cob.total, 'cobertura incompleta detectada (' + (v.cob && v.cob.cobertos) + '/' + (v.cob && v.cob.total) + ')');
const pedido = MI.usuarioComplemento(e, v.cob);
ok(/Física/.test(pedido), 'o pedido da segunda passada lista as camadas que faltaram');
const n = MI.juntarComplemento(v, { caixas: bom.slice(2).map(crua) }, e);
ok(n === 2 && v.cob.cobertos === 3, 'segunda passada completa a cobertura (' + v.cob.cobertos + '/' + v.cob.total + ')');
ok(v.mapa.caixas[v.mapa.caixas.length - 1].tipo === 'fixar', 'a caixa fixar continua no fim');
const cu = MI.montarMapa({ caixas: raso.map(crua).concat([{ tipo: 'cuidado', titulo: 'Pegadinhas', itens: ['Hub não é da camada 2.', 'Switch é da camada 2.'], fonte: fonte(1, 'Equipamentos típicos: repetidores') }, { tipo: 'conceito', titulo: 'Serviço', texto: 'Cada camada serve a de cima.', fonte: fonte(0, 'Cada camada presta serviços') }, fx]) }, e);
ok(cu.mapa && cu.mapa.caixas.some((c) => c.tipo === 'cuidado' && Array.isArray(c.itens) && c.itens.length === 2), 'cuidado aceita lista de armadilhas');

console.log('== localizar por citação (questões e cartões herdados)');
ok(P.localizar(p0, cit(1, 'É responsável pela transmissão e recepção', 70)) === 'P1', 'citação sobre a camada Física cai em P1');
ok(P.localizar(p0, 'São quatro as camadas do modelo TCP/IP clássico') === 'P3', 'citação das 4 camadas TCP/IP cai em P3');
ok(P.localizar(p0, 'texto que não existe em lugar nenhum deste arquivo') === null, 'citação inexistente não cai em ponto nenhum');
const tp = P.trechosDosPontos(p0, ['P1'], T);
ok(tp.length >= 1 && tp.every((x) => x.texto.length <= 3000 && /^499cf0af/.test(x.id)), 'trechosDosPontos: pedaços de até 3000 caracteres com id de trecho real');
ok(!tp.some((x) => /São quatro as camadas do modelo TCP/.test(x.texto)), 'trechosDosPontos não leva o texto de ponto não pedido');

console.log('== cálculo só do que foi ensinado');
const txt = (a, b) => T.slice(a, b).map((x) => x.texto).join('\n');
ok(CALC.familiasDoTexto(null, 'Redes e segurança', txt(0, 4)).length === 0, 'parte 1 (OSI e TCP/IP) não libera sub-rede nem prefixo');
ok(CALC.familiasDoTexto(null, 'Redes e segurança', txt(4, 8)).length === 0, 'parte 2 também não');
const ipv4 = 'A máscara de sub-rede 255.255.255.192 em notação CIDR /26 define o endereço de broadcast e os hosts válidos por sub-rede.';
const fi = CALC.familiasDoTexto(null, 'Redes e segurança', ipv4);
ok(fi.includes('ti-subrede') && fi.includes('ti-prefixo'), 'texto de IPv4 libera sub-rede e prefixo: ' + fi.join(','));
ok(CALC.FAMS.every((f) => CALC.GATILHOS[f.id]), 'toda família de cálculo tem gatilho');

console.log(falhas ? '\n' + falhas + ' FALHA(S)' : '\nTODOS OK');
process.exit(falhas ? 1 : 0);
