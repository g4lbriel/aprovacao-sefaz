/* Redação: espaçamento decidido pelo sistema e auxiliares puros (sem DOM, sem rede, sem relógio).
   Carregado no navegador (window.REDPLANO) e também pelo servidor (api/_lib/ia/discursiva.js), para que os
   números do espaçamento morem num só lugar: CONFIG.ESPACAMENTO do servidor aponta para o objeto abaixo.
   Todos os números são PROVISÓRIOS. */
(function (raiz, fabrica) {
  var api = fabrica();
  if (typeof module === 'object' && module.exports) module.exports = api;
  else raiz.REDPLANO = api;
})(typeof self !== 'undefined' ? self : this, function () {
  'use strict';

  // Parâmetros do espaçamento. Contam-se DIAS DE ESTUDO (dias com missão concluída), não dias do calendário.
  var CONFIG = {
    primeira_apos_dias: 4,   // a primeira redação cai depois de 4 dias de estudo concluídos
    intervalo_min: 5,        // depois, a cada 5 a 7 dias de estudo
    intervalo_max: 7,        // o intervalo exato alterna 5, 6, 7, 5, 6, 7... conforme quantas redações já foram feitas
  };

  function iso(d) { return typeof d === 'string' ? d.slice(0, 10) : ''; }

  // Quantos dias de estudo são exigidos antes da próxima redação.
  function intervaloPara(nFeitas, cfg) {
    var c = cfg || CONFIG;
    if (!nFeitas) return c.primeira_apos_dias;
    return c.intervalo_min + ((nFeitas - 1) % (c.intervalo_max - c.intervalo_min + 1));
  }

  /* Decide se hoje é dia de redação.
     ctx: { hoje:'AAAA-MM-DD', dias:[datas de dias estudados], descansos:[datas], redacoes:[{em}] (corrigidas),
            rascunho: boolean (há redação iniciada e não terminada), config? }
     Devolve { sim, motivo, faltam }:
       motivo: 'descanso' | 'rascunho' | 'feita_hoje' | 'espacamento' | 'cedo'
       faltam: dias de estudo que ainda faltam (0 quando sim). */
  function redacaoHoje(ctx) {
    var c = Object.assign({}, CONFIG, (ctx && ctx.config) || {});
    var hoje = iso(ctx && ctx.hoje);
    var dias = ((ctx && ctx.dias) || []).map(iso).filter(Boolean);
    var descansos = ((ctx && ctx.descansos) || []).map(iso);
    var feitas = ((ctx && ctx.redacoes) || []).map(function (r) { return iso(r && r.em); }).filter(Boolean).sort();
    if (descansos.indexOf(hoje) >= 0) return { sim: false, motivo: 'descanso', faltam: 0 };
    if (ctx && ctx.rascunho) return { sim: true, motivo: 'rascunho', faltam: 0 };
    if (feitas.indexOf(hoje) >= 0) return { sim: true, motivo: 'feita_hoje', faltam: 0 };
    var ultima = feitas.length ? feitas[feitas.length - 1] : '';
    var estudados = dias.filter(function (d) { return d < hoje && (!ultima || d > ultima); });
    var unicos = estudados.filter(function (d, i) { return estudados.indexOf(d) === i; }).length;
    var exigidos = intervaloPara(feitas.length, c);
    if (unicos >= exigidos) return { sim: true, motivo: 'espacamento', faltam: 0 };
    return { sim: false, motivo: 'cedo', faltam: exigidos - unicos };
  }

  /* ---- comparação de textos (usada para destacar mudanças e, no servidor, para limitar a reescrita) ---- */

  function norm(s) {
    return String(s == null ? '' : s).normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim();
  }

  function frases(texto) {
    return String(texto == null ? '' : texto).split(/(?<=[.!?…;:])\s+|\n+/).map(function (f) { return f.trim(); }).filter(function (f) { return norm(f).length > 0; });
  }

  function jaccard(a, b) {
    var A = norm(a).split(' '), B = norm(b).split(' ');
    var sa = {}, sb = {}, i, inter = 0, uniao = 0, k;
    for (i = 0; i < A.length; i++) sa[A[i]] = 1;
    for (i = 0; i < B.length; i++) sb[B[i]] = 1;
    for (k in sa) { uniao++; if (sb[k]) inter++; }
    for (k in sb) if (!sa[k]) uniao++;
    return uniao ? inter / uniao : 1;
  }

  /* Fração das frases do original que continuam (iguais ou quase iguais) no texto novo. */
  function fracaoMantida(original, novo, limiar) {
    var lim = typeof limiar === 'number' ? limiar : 0.6;
    var fo = frases(original), fn = frases(novo);
    if (!fo.length) return { total: 0, mantidas: 0, fracao: 1 };
    var usadas = {}, mantidas = 0;
    fo.forEach(function (f) {
      var melhor = -1, mj = 0;
      fn.forEach(function (g, i) { if (usadas[i]) return; var j = jaccard(f, g); if (j > mj) { mj = j; melhor = i; } });
      if (melhor >= 0 && mj >= lim) { usadas[melhor] = 1; mantidas++; }
    });
    return { total: fo.length, mantidas: mantidas, fracao: mantidas / fo.length };
  }

  /* ---- destaque de trechos ---- */

  function escRe(s) { return s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'); }

  // Procura o trecho no texto ignorando diferenças de espaços; devolve [ini, fim] ou null.
  function acharTrecho(texto, trecho) {
    var palavras = String(trecho || '').trim().split(/\s+/).filter(Boolean);
    if (!palavras.length) return null;
    var re = new RegExp(palavras.map(escRe).join('\\s+'), 'i');
    var m = re.exec(texto);
    return m ? [m.index, m.index + m[0].length] : null;
  }

  /* Divide o texto em parágrafos e cada parágrafo em pedaços {t, m}, com m=true onde há trecho destacado. */
  function destacar(texto, trechos) {
    var paras = String(texto == null ? '' : texto).split(/\n+/).filter(function (p) { return p.trim(); });
    return paras.map(function (p) {
      var faixas = [];
      (trechos || []).forEach(function (t) {
        var r = acharTrecho(p, t);
        if (r) faixas.push(r);
      });
      faixas.sort(function (a, b) { return a[0] - b[0]; });
      var fund = [];
      faixas.forEach(function (f) {
        var u = fund[fund.length - 1];
        if (u && f[0] <= u[1]) u[1] = Math.max(u[1], f[1]); else fund.push([f[0], f[1]]);
      });
      var out = [], pos = 0;
      fund.forEach(function (f) {
        if (f[0] > pos) out.push({ t: p.slice(pos, f[0]), m: false });
        out.push({ t: p.slice(f[0], f[1]), m: true });
        pos = f[1];
      });
      if (pos < p.length) out.push({ t: p.slice(pos), m: false });
      return out;
    });
  }

  return { CONFIG: CONFIG, intervaloPara: intervaloPara, redacaoHoje: redacaoHoje, norm: norm, frases: frases, jaccard: jaccard, fracaoMantida: fracaoMantida, destacar: destacar };
});
