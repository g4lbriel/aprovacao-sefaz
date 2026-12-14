/* Partes e pontos centrais (sem DOM, sem rede, sem relógio, sem sorteio).
   Carregado no navegador (window.PONTOS) e pelo servidor (api/_lib/ia/missao.js e aula.js), para que o aparelho e o servidor
   cortem o texto e enxerguem os mesmos pontos com a mesma função.

   1) janelas(tudo): corta o texto de um tópico em partes. Uma parte nunca mistura dois arquivos (salvo arquivo muito curto,
      que se junta ao vizinho) e, dentro de um arquivo longo, o corte cai de preferência numa fronteira de título.
   2) extrair(lista, anterior): os pontos centrais de uma parte, tirados da estrutura do texto (títulos e listas do Markdown).
      Cada ponto guarda o próprio texto, para localizar depois o que cada caixa, questão ou cartão cobre.
   3) localizar(pontos, citacao): em qual ponto está uma citação literal.
   4) cobertura(pontos, caixas): o que um mapa cobriu de fato (caixa ancorada no ponto e itens citados pelo nome). */
(function (raiz, fabrica) {
  var api = fabrica();
  if (typeof module === 'object' && module.exports) module.exports = api;
  else raiz.PONTOS = api;
})(typeof self !== 'undefined' ? self : this, function () {
  'use strict';

  var CONFIG = {
    VERSAO: 2,              // versão do corte e dos pontos; o mapa gerado com esta regra leva mapa.v = VERSAO
    ALVO: 10000,            // tamanho alvo de uma parte (caracteres)
    MAX: 12500,             // arquivo até este tamanho vira uma parte só
    MIN: 3000,              // arquivo menor que isto se junta à parte vizinha (se couber em MAX)
    MAX_TRECHOS: 20,        // teto de trechos por parte (limite da entrada do servidor)
    FOLGA: 0.35,            // o corte pode cair a até 35% do tamanho ideal de distância do ponto ideal
    BONUS_TITULO: 0.5,      // preferência por cortar numa fronteira de título
    MIN_SECAO: 60,          // seção com menos texto que isso (normalizado) não vira ponto
    MAX_PONTOS: 9,          // acima disso, seções pequenas vizinhas se juntam
    PEQUENA: 700,           // seção pequena, candidata a juntar
    ITENS_TODOS: 8,         // ponto com até 8 itens exige todos os itens no mapa
    FRACAO: 0.6,            // acima disso, exige 60% dos itens
    FRACAO_PEGADINHAS: 0.5, // pegadinhas: exige metade
    IGNORAR: /^(resumo|sumario|indice|fontes?|referencias?|bibliografia|(pontos )?para memorizar|pontos para memorizar|questoes (comentadas|de fixacao)|gabarito|exercicios resolvidos?)\b/,
    PEGADINHAS: /pegadinh|confus|armadilh|erros? comu/,
    PARADAS: { que: 1, dos: 1, das: 1, com: 1, por: 1, para: 1, uma: 1, sem: 1, nos: 1, nas: 1, aos: 1, entre: 1, sobre: 1, como: 1, mais: 1, menos: 1, seu: 1, sua: 1, seus: 1, suas: 1, ele: 1, ela: 1, eles: 1, elas: 1, este: 1, esta: 1, isso: 1, pela: 1, pelo: 1, pelas: 1, pelos: 1, num: 1, numa: 1, uns: 1, umas: 1, the: 1, and: 1 }
  };

  function norm(s) { return String(s || '').normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim(); }
  function arqDe(id) { var s = String(id), i = s.lastIndexOf(':'); return i < 0 ? s : s.slice(0, i); }
  var RE_TITULO = /^(#{1,6})\s+(.+?)\s*#*\s*$/;
  function linhas(s) { return String(s || '').split(/\r?\n/); }
  function ultimaLinha(s) { var l = linhas(s).filter(function (x) { return x.trim(); }); return l.length ? l[l.length - 1].trim() : ''; }
  function primeiraLinha(s) { var l = linhas(s).filter(function (x) { return x.trim(); }); return l.length ? l[0].trim() : ''; }
  function terminaComTitulo(s) { return RE_TITULO.test(ultimaLinha(s)); }
  function comecaComTitulo(s) { return RE_TITULO.test(primeiraLinha(s)); }
  function tituloDe(linha) { var m = RE_TITULO.exec(String(linha).trim()); return m ? { nivel: m[1].length, texto: limparRotulo(m[2], true) } : null; }

  /* ---------------------------------------------------------------- 1) partes */

  // tudo: [{id:'<arquivo>:<n>', texto}] na ordem do tópico. Devolve [[ini,fim), ...].
  function janelas(tudo) {
    var C = CONFIG, grupos = [], i = 0;
    while (i < tudo.length) {
      var a = arqDe(tudo[i].id), k = i;
      while (k < tudo.length && arqDe(tudo[k].id) === a) k++;
      grupos.push([i, k]);
      i = k;
    }
    var js = [];
    function tam(ini, fim) { var t = 0; for (var x = ini; x < fim; x++) t += String(tudo[x].texto).length; return t; }
    grupos.forEach(function (g) {
      var L = tam(g[0], g[1]);
      var ult = js[js.length - 1];
      // arquivo curto: junta à parte anterior se couber; senão abre parte nova (e o próximo curto pode se juntar a ela)
      if (L < C.MIN && ult && tam(ult[0], ult[1]) + L <= C.MAX && (g[1] - ult[0]) <= C.MAX_TRECHOS && ult[1] === g[0]) { ult[1] = g[1]; return; }
      if (ult && ult.curta && tam(ult[0], ult[1]) + L <= C.MAX && (g[1] - ult[0]) <= C.MAX_TRECHOS && ult[1] === g[0]) { ult[1] = g[1]; delete ult.curta; return; }
      var partes = cortarArquivo(g[0], g[1], L);
      partes.forEach(function (p) { js.push(p); });
      if (L < C.MIN) js[js.length - 1].curta = true;
    });
    // teto de trechos por parte
    var out = [];
    js.forEach(function (p) {
      for (var x = p[0]; x < p[1]; x += C.MAX_TRECHOS) out.push([x, Math.min(p[1], x + C.MAX_TRECHOS)]);
    });
    return out;

    function cortarArquivo(ini, fim, L) {
      if (L <= C.MAX || fim - ini < 2) return [[ini, fim]];
      var n = Math.ceil(L / C.ALVO), passo = L / n, cortes = [], cum = [0];
      for (var x = ini; x < fim; x++) cum.push(cum[cum.length - 1] + String(tudo[x].texto).length);
      var ultimo = 0;   // índice relativo do último corte
      for (var j = 1; j < n; j++) {
        var alvo = j * passo, melhor = -1, nota = Infinity;
        for (var b = ultimo + 1; b < fim - ini; b++) {
          var dist = Math.abs(cum[b] - alvo) / passo;
          if (dist > C.FOLGA) continue;
          if (cum[b] - cum[ultimo] < C.MIN * 0.5 || L - cum[b] < C.MIN * 0.5) continue;
          var t = dist - (terminaComTitulo(tudo[ini + b - 1].texto) || comecaComTitulo(tudo[ini + b].texto) ? C.BONUS_TITULO : 0);
          if (t < nota) { nota = t; melhor = b; }
        }
        if (melhor < 0) {   // nenhuma fronteira na folga: a mais próxima do ideal
          for (var b2 = ultimo + 1; b2 < fim - ini; b2++) { var d2 = Math.abs(cum[b2] - alvo); if (d2 < nota) { nota = d2; melhor = b2; } }
        }
        if (melhor > ultimo) { cortes.push(melhor); ultimo = melhor; }
      }
      var r = [], de = ini;
      cortes.forEach(function (c) { r.push([de, ini + c]); de = ini + c; });
      r.push([de, fim]);
      return r;
    }
  }

  // Título que fica pendurado no fim do trecho anterior à parte (o importador corta logo depois do título).
  function anteriorDe(tudo, ini) {
    if (!ini || ini <= 0 || !tudo[ini - 1] || !tudo[ini]) return null;
    if (arqDe(tudo[ini - 1].id) !== arqDe(tudo[ini].id)) return null;
    var u = ultimaLinha(tudo[ini - 1].texto), t = tituloDe(u);
    return t && t.nivel >= 2 ? t.texto : null;
  }

  /* ---------------------------------------------------------------- 2) pontos */

  // Rótulo limpo de um item de lista ou de um título.
  function limparRotulo(s, ehTitulo) {
    var t = String(s || '').replace(/`/g, '').trim();
    var negrito = /^\*\*(.+?)\*\*/.exec(t);
    if (negrito && !ehTitulo) t = negrito[1];
    var comParen = t.replace(/\*+/g, '').replace(/[()]/g, ' ').replace(/\s+/g, ' ').trim();
    t = t.replace(/\*+/g, '').replace(/\s*\([^()]*\)/g, '').replace(/\s+/g, ' ').trim();
    // rótulo fraco ("Camada 4"): o conteúdo do parêntese dá o nome
    if (chavesDe(t.replace(/^[^:]*\d[^:]*:\s*/, '')).length <= 1 && chavesDe(comParen).length > chavesDe(t).length && !/^[^:]{0,24}\d[^:]{0,10}:\s*\S/.test(t)) t = comParen;
    if (!negrito && !ehTitulo) {
      var dois = t.indexOf(':');
      if (dois > 0 && dois <= 70) t = t.slice(0, dois);
      else t = t.split(' ').slice(0, 8).join(' ');
    }
    // "Camada 1: Física" vira "Física"
    var m = /^([^:]{0,24}\d[^:]{0,10}):\s*(.+)$/.exec(t);
    if (m) t = m[2];
    return t.replace(/[\s:;,.]+$/, '').trim();
  }
  function chavesDe(rotulo) {
    return norm(rotulo).split(' ').filter(function (w) { return w.length >= 3 && !CONFIG.PARADAS[w]; });
  }

  // lista: [{id, texto, arquivo?}] (os trechos da parte, em ordem); anterior: título pendurado antes da parte (ou null).
  function extrair(lista, anterior) {
    var C = CONFIG;
    // 1. linhas com o trecho de origem; trecho cortado no meio de uma linha é emendado com espaço
    var L = [];
    (lista || []).forEach(function (tr, ix) {
      var ls = linhas(tr.texto);
      var prev = ix > 0 ? String(lista[ix - 1].texto) : '';
      var emenda = ix > 0 && L.length && (/(^|\n)\s*(\d+[.)]|[-*•])\s*$/.test(prev) || (!/[.!?:;)\]»"”`*|]\s*$/.test(prev) && /^[a-zà-ú(*`]/.test(String(tr.texto).trim())));
      ls.forEach(function (x, k) {
        if (k === 0 && emenda) { L[L.length - 1].t = (L[L.length - 1].t.replace(/\s+$/, '') + ' ' + x.trim()); L[L.length - 1].ids[tr.id] = 1; return; }
        var o = { t: x, ids: {} }; o.ids[tr.id] = 1; L.push(o);
      });
    });
    // 2. seções pelos títulos (nível 1 é o título do arquivo e não vira seção)
    var secoes = [], atual = { titulo: anterior ? limparRotulo(anterior, true) : null, pai: null, nivel: 2, ls: [] }, pai2 = null;
    function fecha() { if (atual.ls.length) secoes.push(atual); }
    L.forEach(function (o) {
      var t = tituloDe(o.t);
      if (t) {
        fecha();
        if (t.nivel <= 1) { atual = { titulo: null, pai: null, nivel: 2, ls: [] }; return; }
        if (t.nivel === 2) pai2 = t.texto;
        atual = { titulo: t.texto, pai: t.nivel > 2 ? pai2 : null, nivel: t.nivel, ls: [] };
        return;
      }
      if (o.t.trim()) atual.ls.push(o);
    });
    fecha();
    var semTitulos = !L.some(function (o) { return tituloDe(o.t); });
    // 3. texto sem nenhum título (PDF, TXT corrido): um ponto por trecho
    if (semTitulos && !anterior) {
      secoes = (lista || []).map(function (tr) { var o = { t: String(tr.texto), ids: {} }; o.ids[tr.id] = 1; return { titulo: null, pai: null, nivel: 2, ls: [o] }; });
    }
    // 4. pontos
    var pontos = [];
    secoes.forEach(function (s) {
      var texto = s.ls.map(function (o) { return o.t; }).join('\n'), n = norm(texto);
      if (n.length < C.MIN_SECAO) return;
      var titulo = s.titulo || limparRotulo(primeiraLinha(texto), false) || 'Trecho';
      if (C.IGNORAR.test(norm(titulo))) return;
      var ids = {}; s.ls.forEach(function (o) { Object.keys(o.ids).forEach(function (k) { ids[k] = 1; }); });
      var itens = [];
      s.ls.forEach(function (o) {
        var m = /^\s{0,1}(\d+[.)]|[-*•])\s+(.+)$/.exec(o.t);
        if (!m) return;
        var r = limparRotulo(m[2], false), ch = chavesDe(r);
        if (r && ch.length && !itens.some(function (x) { return x.n === norm(r); })) itens.push({ rotulo: r, n: norm(r), chaves: ch });
      });
      var blocos = [];
      s.ls.forEach(function (o) { var id = Object.keys(o.ids)[0], u = blocos[blocos.length - 1]; if (u && u.id === id) u.t += '\n' + o.t; else blocos.push({ id: id, t: o.t }); });
      pontos.push({ titulo: titulo, pai: s.pai || null, tipo: C.PEGADINHAS.test(norm(titulo)) ? 'pegadinhas' : 'secao', itens: itens, texto: texto, n: n, trechos: Object.keys(ids), blocos: blocos });
    });
    // 5. pontos demais: junta seções pequenas vizinhas com o mesmo pai
    var guarda = 0;
    while (pontos.length > C.MAX_PONTOS && guarda++ < 50) {
      var melhor = -1, menor = Infinity;
      for (var i = 0; i + 1 < pontos.length; i++) {
        var a = pontos[i], b = pontos[i + 1];
        if (a.tipo === 'pegadinhas' || b.tipo === 'pegadinhas') continue;
        var t = a.n.length + b.n.length + (a.pai && a.pai === b.pai ? 0 : C.PEQUENA);
        if (t < menor) { menor = t; melhor = i; }
      }
      if (melhor < 0) break;
      var x = pontos[melhor], y = pontos[melhor + 1];
      pontos.splice(melhor, 2, { titulo: x.pai && x.pai === y.pai ? x.pai : x.titulo + ' e ' + y.titulo, pai: x.pai === y.pai ? x.pai : null, tipo: 'secao', itens: x.itens.concat(y.itens), texto: x.texto + '\n' + y.texto, n: x.n + ' ' + y.n, trechos: x.trechos.concat(y.trechos.filter(function (k) { return x.trechos.indexOf(k) < 0; })), blocos: x.blocos.concat(y.blocos) });
    }
    pontos.forEach(function (p, i) { p.id = 'P' + (i + 1); });
    return pontos;
  }

  // Exige quantos itens de um ponto no mapa.
  function exigidos(p) {
    var n = p.itens.length;
    if (!n) return 0;
    if (p.tipo === 'pegadinhas') return Math.max(1, Math.ceil(n * CONFIG.FRACAO_PEGADINHAS));
    return n <= CONFIG.ITENS_TODOS ? n : Math.ceil(n * CONFIG.FRACAO);
  }

  /* ---------------------------------------------------------------- 3) localizar */

  function indice(pontos, citacao) {
    var nc = norm(citacao);
    if (nc.length < 12) return -1;
    for (var i = 0; i < pontos.length; i++) if (pontos[i].n.indexOf(nc) >= 0) return i;
    // citação que atravessa a emenda de dois trechos: vale o começo ou o fim
    var ini = nc.slice(0, 48), fim = nc.slice(-48);
    if (nc.length >= 60) for (var j = 0; j < pontos.length; j++) if (pontos[j].n.indexOf(ini) >= 0 || pontos[j].n.indexOf(fim) >= 0) return j;
    return -1;
  }
  function localizar(pontos, citacao) { var i = indice(pontos, citacao); return i < 0 ? null : pontos[i].id; }

  /* ---------------------------------------------------------------- 4) cobertura */

  function textosCaixa(c) {
    var out = [];
    (function vai(v) {
      if (typeof v === 'string') out.push(v);
      else if (Array.isArray(v)) v.forEach(vai);
      else if (v && typeof v === 'object') Object.keys(v).forEach(function (k) { if (k !== 'fonte' && k !== 'ponto' && k !== 'tipo') vai(v[k]); });
    })(c);
    return out.join(' ');
  }
  function temPalavras(texto, chaves) {
    if (!chaves.length) return false;
    var t = ' ' + texto + ' ', n = 0;
    chaves.forEach(function (w) { if (t.indexOf(' ' + w) >= 0) n++; });
    return chaves.length <= 2 ? n === chaves.length : n / chaves.length >= 0.6;
  }
  // caixas: as caixas já conferidas (com fonte.citacao). Marca caixa.ponto e devolve a cobertura por ponto.
  function cobertura(pontos, caixas) {
    var por = {}, todo = norm((caixas || []).map(textosCaixa).join(' '));
    (caixas || []).forEach(function (c) {
      var cit = c && c.fonte && c.fonte.citacao;
      var id = cit ? localizar(pontos, cit) : null;
      if (c) { if (id) c.ponto = id; else delete c.ponto; }
      if (id) por[id] = (por[id] || 0) + 1;
    });
    var r = pontos.map(function (p) {
      var faltam = p.itens.filter(function (it) { return !temPalavras(todo, it.chaves); }).map(function (it) { return it.rotulo; });
      var vistos = p.itens.length - faltam.length, precisa = exigidos(p);
      var ok = !!por[p.id] && vistos >= precisa;
      return { id: p.id, titulo: p.titulo, ok: ok, caixas: por[p.id] || 0, itens: p.itens.length, vistos: vistos, precisa: precisa, faltam: ok ? [] : faltam.slice(0, 12) };
    });
    var n = r.filter(function (x) { return x.ok; }).length;
    return { pontos: r, cobertos: n, total: r.length, fracao: r.length ? n / r.length : 1 };
  }

  // Resumo enxuto dos pontos para guardar no mapa (sem o texto).
  function resumo(pontos, cob) {
    var m = {}; (cob ? cob.pontos : []).forEach(function (x) { m[x.id] = x; });
    return pontos.map(function (p) { var c = m[p.id] || {}; return { id: p.id, titulo: p.titulo, ok: !!c.ok, itens: p.itens.map(function (i) { return i.rotulo; }).slice(0, 14) }; });
  }

  // Ids dos pontos que um mapa (já gerado com esta versão) cobriu.
  function cobertosDe(mapa) {
    if (!mapa || mapa.v !== CONFIG.VERSAO || !Array.isArray(mapa.pontos)) return null;
    return mapa.pontos.filter(function (p) { return p && p.ok; }).map(function (p) { return p.id; });
  }

  // Pseudo-trechos só com o texto dos pontos escolhidos (para gerar questões e cartões presos ao que foi ensinado).
  // O id é o do primeiro trecho real do ponto: a citação devolvida pela IA continua literal no trecho real.
  function trechosDosPontos(pontos, ids, lista) {
    var porId = {}, out = []; (lista || []).forEach(function (t) { porId[t.id] = t; });
    pontos.filter(function (p) { return ids.indexOf(p.id) >= 0; }).forEach(function (p) {
      var cab = (p.pai ? p.pai + ': ' : '') + p.titulo + '\n';
      p.blocos.forEach(function (b, k) {
        var t0 = porId[b.id] || {}, txt = (k === 0 ? cab : '') + b.t, u = out[out.length - 1];
        if (u && u.id === b.id && u.texto.length + txt.length + 1 <= 3000) { u.texto += '\n' + txt; return; }
        for (var x = 0; x < txt.length; x += 3000) out.push({ id: b.id, arquivo: t0.arquivo || '', pagina: t0.pagina || null, texto: txt.slice(x, x + 3000) });
      });
    });
    return out;
  }

  return { CONFIG: CONFIG, norm: norm, janelas: janelas, anteriorDe: anteriorDe, extrair: extrair, exigidos: exigidos, localizar: localizar, indice: indice,
    cobertura: cobertura, resumo: resumo, cobertosDe: cobertosDe, trechosDosPontos: trechosDosPontos, limparRotulo: limparRotulo, chavesDe: chavesDe };
});
