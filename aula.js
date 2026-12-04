/* Aula guiada: player de telas (lógica pura e HTML por texto, sem DOM, sem rede, sem relógio, sem sorteio).
   Funciona no navegador (window.AULA) e no Node (require), como agenda.js.

   A IA devolve DADOS (api/_lib/ia/aula.js, ação "aula" de api/missao.js): telas de um conjunto fechado de tipos e diagramas de formas fechadas.
   Este arquivo só lê esses dados e desenha. Todo texto passa por esc(): nada do modelo vira HTML.
   Método (docs/aula-interativa-metodo.md): uma ideia por tela, uma frase-guia por passo, "Continuar" sempre no mesmo lugar (o rodapé da sessão),
   cada toque mostra um passo e para, prática trava o Continuar e explica o porquê de cada alternativa, fontes numa gaveta.

   Estado do aluno (S.au no app): { i: tela, p: passo da tela, r: { tela: alternativa }, acc: ms ativos, ult: ms do último toque, dir: 'f'|'b'|'n' }.
   Offline por completo: o player só lê o JSON da aula já guardado. */
(function (raiz, fabrica) {
  var api = fabrica(raiz);
  if (typeof module === 'object' && module.exports) module.exports = api;
  else raiz.AULA = api;
})(typeof self !== 'undefined' ? self : this, function (raiz) {
  'use strict';

  var CONFIG = {
    MINUTOS: 15,                      // estimativa usada pelo plano do dia (a de agenda.js vale; esta é só a referência da aula)
    OCIOSO_MAX_MS: 120000,            // um intervalo parado maior que isto conta só até aqui no tempo da aula
    XP_CONCLUIR: 10,                  // XP por concluir a aula
    XP_PRATICA: 5,                    // XP por prática acertada
    ESPERA_MS: 45000                  // quanto o dia espera a aula ser gerada na hora; passou disso, o dia segue só com o mapa
  };

  var KICKER = { gancho: 'Abertura', revelacao: 'Revelação', definicao: 'Vocabulário', modelo: 'Modelo', mecanismo: 'Mecanismo', exemplo: 'Exemplo resolvido', pratica: 'Prática', fechamento: 'Fechamento' };
  var TOM = { gancho: 'accent', revelacao: 'rose', definicao: 'blue', modelo: 'violet', mecanismo: 'teal', exemplo: 'accent', pratica: 'blue', fechamento: 'teal' };
  var PRATICA = { prever: 'Prever', variar: 'Variar', diagnosticar: 'Diagnosticar' };
  var PEGADINHAS = { absoluta: 'Palavra absoluta', vizinho: 'Conceito vizinho', quem: 'Trocou quem faz', inverteu: 'Inverteu requisito ou relação', numero: 'Trocou prazo ou número', nao_responde: 'Verdadeira, mas não responde', sigla: 'Sigla ou versão trocada', generaliza: 'Generalização indevida', excecao: 'Exceção esquecida', norma: 'Contrariou a norma ou o padrão' };
  var LETRAS = 'ABCDE';

  function esc(s) { return String(s === null || s === undefined ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;'); }

  /* ---------- a aula ---------- */
  // Uma aula utilizável: objeto com versão e ao menos uma tela de tipo conhecido.
  function valida(a) {
    return !!(a && typeof a === 'object' && Array.isArray(a.telas) && a.telas.length >= 2 && a.telas.every(function (t) { return t && KICKER[t.tipo]; }));
  }
  function total(a) { return a.telas.length; }

  // Quantos passos (toques em Continuar) a tela tem.
  function diagramaPassos(d) {
    if (!d) return 1;
    if (d.forma === 'arvore') return 1 + (d.itens || []).length;
    if (d.forma === 'comparacao') return (d.itens || []).length + (d.conclusao ? 1 : 0);
    if (d.forma === 'tabela') return (d.linhas || []).length;
    return (d.itens || []).length;
  }
  function passos(t) {
    switch (t.tipo) {
      case 'gancho': case 'revelacao': return 2;
      case 'definicao': return Math.max(1, (t.termos || []).length);
      case 'modelo': case 'mecanismo': return Math.max(1, diagramaPassos(t.diagrama));
      case 'exemplo': return 1 + (t.passos || []).length;
      default: return 1;
    }
  }
  // Frase-guia do passo: o "detalhe" do item no diagrama; nas demais telas, a frase-guia da tela.
  function guiaDe(t, p) {
    var d = t.diagrama;
    if ((t.tipo === 'modelo' || t.tipo === 'mecanismo') && d) {
      var g = null;
      if (d.forma === 'arvore') g = p === 0 ? d.raiz : d.itens[p - 1];
      else if (d.forma === 'comparacao') g = p < d.itens.length ? d.itens[p] : { detalhe: d.conclusao };
      else if (d.forma === 'tabela') g = d.linhas[p];
      else g = d.itens[p];
      if (g && g.detalhe) return g.detalhe;
    }
    return t.guia || '';
  }

  /* ---------- estado e navegação ---------- */
  function novoEstado(agora) { return { i: 0, p: 0, r: {}, acc: 0, ult: agora || 0, dir: 'n' }; }
  function tique(est, agora) {
    if (agora) { if (est.ult) est.acc += Math.min(Math.max(0, agora - est.ult), CONFIG.OCIOSO_MAX_MS); est.ult = agora; }
  }
  function sane(a, est) {
    if (!est || typeof est !== 'object') return novoEstado(0);
    if (!(est.i >= 0 && est.i < a.telas.length)) est.i = 0;
    var n = passos(a.telas[est.i]);
    if (!(est.p >= 0 && est.p < n)) est.p = 0;
    if (!est.r || typeof est.r !== 'object') est.r = {};
    return est;
  }
  function tela(a, est) { return a.telas[est.i]; }
  function respondida(est, i) { return est.r[i] !== undefined && est.r[i] !== null; }
  function ehUltimo(a, est) { return est.i === a.telas.length - 1 && est.p === passos(a.telas[est.i]) - 1; }
  function podeAvancar(a, est) {
    var t = tela(a, est);
    if (t.tipo === 'pratica' && !respondida(est, est.i)) return false;
    return true;
  }
  function podeVoltar(a, est) { return est.i > 0 || est.p > 0; }
  // Continuar: mostra um passo e para. No último passo da tela abre a próxima; no último da aula devolve { fim: true }.
  function avancar(a, est, agora) {
    if (!podeAvancar(a, est)) return { fim: false, bloqueado: true };
    tique(est, agora);
    var t = tela(a, est);
    if (est.p < passos(t) - 1) { est.p++; est.dir = 'f'; return { fim: false }; }
    if (est.i < a.telas.length - 1) { est.i++; est.p = 0; est.dir = 'f'; return { fim: false }; }
    return { fim: true };
  }
  function voltar(a, est, agora) {
    if (!podeVoltar(a, est)) return false;
    tique(est, agora);
    if (est.p > 0) est.p--;
    else { est.i--; est.p = passos(a.telas[est.i]) - 1; }
    est.dir = 'b';
    return true;
  }
  // Escolha de alternativa numa prática: vale uma vez (a resposta fica travada, o feedback aparece na hora).
  function responder(a, est, k, agora) {
    var t = tela(a, est);
    if (t.tipo !== 'pratica' || respondida(est, est.i) || !(k >= 0 && k < t.alternativas.length)) return null;
    tique(est, agora);
    est.r[est.i] = k;
    est.dir = 'n';
    return { ok: k === t.correta, correta: t.correta };
  }
  function rotuloContinuar(a, est, rotuloFinal) {
    var t = tela(a, est);
    if (t.tipo === 'pratica' && !respondida(est, est.i)) return 'Escolha uma resposta';
    if (ehUltimo(a, est)) return rotuloFinal || 'Concluir a aula';
    return 'Continuar';
  }

  /* ---------- resumo da aula concluída ---------- */
  function resumo(a, est) {
    var pr = a.telas.map(function (t, i) { return { t: t, i: i }; }).filter(function (x) { return x.t.tipo === 'pratica'; });
    var resp = [], ac = 0;
    pr.forEach(function (x) {
      var k = est.r[x.i];
      if (k === undefined || k === null) return;
      var ok = k === x.t.correta;
      if (ok) ac++;
      resp.push({ tela: x.i + 1, tipo_pratica: x.t.tipo_pratica || null, enunciado: x.t.enunciado, escolha: LETRAS[k] + ') ' + x.t.alternativas[k], correta: LETRAS[x.t.correta] + ') ' + x.t.alternativas[x.t.correta], ok: ok, truque: x.t.truque || null });
    });
    return { telas: a.telas.length, praticas: pr.length, respondidas: resp.length, acertos: ac, tempo_s: Math.round(est.acc / 1000), respostas: resp };
  }

  /* ---------- desenho ---------- */
  function cls(base, vis, atual, novo) { return base + (vis ? ' vis' : ' fut') + (atual ? ' atual' : (vis ? ' feito' : '')) + (novo ? ' novo' : ''); }

  function diagramaHtml(d, p, animar) {
    var h = '', nv = function (k) { return animar && k === p; };
    if (d.forma === 'passos' || d.forma === 'ciclo') {
      h += '<ol class="dg dg-' + d.forma + '" aria-label="' + (d.forma === 'ciclo' ? 'Ciclo' : 'Passos') + '">' + d.itens.map(function (it, k) {
        return '<li class="' + cls('dg-i', k <= p, k === p, nv(k)) + '"><span class="dg-n">' + (k + 1) + '</span><b>' + esc(it.rotulo) + '</b></li>';
      }).join('');
      if (d.forma === 'ciclo') h += '<li class="' + cls('dg-volta', p >= d.itens.length - 1, false, nv(d.itens.length - 1)) + '" aria-hidden="true">volta ao passo 1</li>';
      h += '</ol>';
    } else if (d.forma === 'camadas') {
      h += '<div class="dg dg-camadas" role="list">' + d.itens.map(function (it, k) {
        return '<div role="listitem" class="' + cls('dg-i dg-camada', k <= p, k === p, nv(k)) + '"><span class="dg-n">' + (k + 1) + '</span><b>' + esc(it.rotulo) + '</b></div>';
      }).join('') + '</div>';
    } else if (d.forma === 'arvore') {
      h += '<div class="dg dg-arvore"><div class="' + cls('dg-i dg-raiz', p >= 0, p === 0, nv(0)) + '"><b>' + esc(d.raiz.rotulo) + '</b></div><ul class="dg-ramos">' + d.itens.map(function (it, k) {
        var vis = p >= k + 1;
        return '<li class="' + cls('dg-i dg-ramo', vis, p === k + 1, nv(k + 1)) + '"><b>' + esc(it.rotulo) + '</b>' + ((it.filhos || []).length ? '<span class="dg-filhos">' + it.filhos.map(function (f) { return '<span>' + esc(f) + '</span>'; }).join('') + '</span>' : '') + '</li>';
      }).join('') + '</ul></div>';
    } else if (d.forma === 'comparacao') {
      h += '<div class="dg dg-comp">' + d.itens.map(function (it, k) {
        return '<section class="' + cls('dg-i dg-col', k <= p, k === p, nv(k)) + '"><b class="dg-col-t">' + esc(it.rotulo) + '</b><ul>' + it.pontos.map(function (x) { return '<li>' + esc(x) + '</li>'; }).join('') + '</ul></section>';
      }).join('') + '</div>';
      if (d.conclusao) h += '<p class="' + cls('dg-i dg-conc', p >= d.itens.length, p === d.itens.length, nv(d.itens.length)) + '">' + esc(d.conclusao) + '</p>';
    } else if (d.forma === 'tabela') {
      h += '<div class="dg-tab-w"><table class="dg dg-tabela"><thead><tr>' + d.colunas.map(function (c) { return '<th scope="col">' + esc(c) + '</th>'; }).join('') + '</tr></thead><tbody>' + d.linhas.map(function (l, k) {
        return '<tr class="' + cls('dg-i', k <= p, k === p, nv(k)) + '">' + l.celulas.map(function (c) { return '<td>' + esc(c) + '</td>'; }).join('') + '</tr>';
      }).join('') + '</tbody></table></div>';
    }
    return h;
  }

  function praticaHtml(t, est, i, rotuloTruque) {
    var k = est.r[i], feito = k !== undefined && k !== null, ok = feito && k === t.correta;
    var alts = t.alternativas.map(function (a, j) {
      var c = feito ? (j === t.correta ? ' right' : (j === k ? ' wrong' : '')) : '';
      return '<button type="button" class="opt aula-opt' + c + '" data-au-o="' + j + '"' + (feito ? ' disabled' : '') + '><b>' + LETRAS[j] + '</b><span>' + esc(a) + (feito ? '<small>' + esc(t.porques[j]) + '</small>' : '') + '</span></button>';
    }).join('');
    var tq = feito && t.truque ? '<p class="src">Pegadinha da banca: ' + esc(rotuloTruque(t.truque)) + '.</p>' : '';
    var fb = feito ? '<div class="fb ' + (ok ? 'ok' : 'bad') + ' aula-fb" role="status"><b>' + (ok ? 'Você acertou' : 'Você errou, e o porquê está em cada alternativa') + '</b>' + tq + '</div>' : '';
    var dica = !feito && t.dica ? '<details class="opc aula-dica"><summary>Dica</summary><p class="src">' + esc(t.dica) + '</p></details>' : '';
    return '<div class="stmt aula-enun">' + esc(t.enunciado) + '</div><div class="aula-opts">' + alts + '</div>' + fb + dica;
  }

  function cenaHtml(a, est, opts) {
    var t = tela(a, est), p = est.p, animar = est.dir === 'f', nv = function (k) { return animar && k === p ? ' novo' : ''; };
    var rt = (opts && opts.rotuloTruque) || function (k) { return PEGADINHAS[k] || k; };
    if (t.tipo === 'gancho') {
      return '<div class="aula-gancho"><p class="aula-situacao stmt' + (p === 0 ? nv(0) : '') + '">' + esc(t.situacao) + '</p>' + (p >= 1 ? '<p class="aula-pergunta' + nv(1) + '">' + esc(t.pergunta) + '</p>' : '') + '</div>';
    }
    if (t.tipo === 'revelacao') {
      return '<div class="aula-revela"><p class="aula-destaque' + (p === 0 ? nv(0) : '') + '">' + esc(t.destaque) + '</p>' + (p >= 1 ? '<p class="aula-expl stmt' + nv(1) + '">' + esc(t.explicacao) + '</p>' : '') + '</div>';
    }
    if (t.tipo === 'definicao') {
      return '<div class="aula-termos">' + t.termos.map(function (x, k) {
        if (k > p) return '';
        return '<article class="' + cls('aula-termo', true, k === p, nv(k).length > 0) + '"><b class="aula-termo-n">' + esc(x.termo) + '</b><p>' + esc(x.definicao) + '</p>' + (x.exemplo ? '<p class="aula-ex">' + esc(x.exemplo) + '</p>' : '') + '</article>';
      }).join('') + '</div>';
    }
    if (t.tipo === 'modelo' || t.tipo === 'mecanismo') {
      var n = passos(t);
      return (t.tipo === 'mecanismo' && n > 1 ? '<p class="aula-cont" aria-hidden="true">Passo ' + (p + 1) + ' de ' + n + '</p>' : '') + diagramaHtml(t.diagrama, p, animar);
    }
    if (t.tipo === 'exemplo') {
      return '<div class="aula-exemplo"><p class="aula-cenario stmt">' + esc(t.cenario) + '</p><ol class="clean aula-resol">' + t.passos.map(function (x, k) {
        return '<li class="' + cls('', k + 1 <= p, k + 1 === p, nv(k + 1).length > 0).trim() + '">' + esc(x) + '</li>';
      }).join('') + '</ol>' + (p >= t.passos.length ? '<p class="aula-resultado' + nv(t.passos.length) + '">' + esc(t.resultado) + '</p>' : '') + '</div>';
    }
    if (t.tipo === 'pratica') return praticaHtml(t, est, est.i, rt);
    if (t.tipo === 'fechamento') {
      return '<ul class="clean aula-resumo">' + t.resumo.map(function (x) { return '<li><i aria-hidden="true">&#10003;</i><span>' + esc(x) + '</span></li>'; }).join('') + '</ul><p class="aula-volta stmt">' + esc(t.volta) + '</p>';
    }
    return '';
  }

  function fonteHtml(t) {
    var f = t.fonte;
    if (!f) return '';
    return '<details class="aula-fontes"><summary>Fontes desta tela</summary><p class="src">' + esc(f.arquivo || 'arquivo') + (f.pagina ? ', página ' + esc(f.pagina) : '') + '</p>' + (f.citacao ? '<blockquote class="aula-cit">' + esc(f.citacao) + '</blockquote>' : '') + '</details>';
  }

  // Corpo da tela atual (o rodapé com Continuar e Voltar é do chamador, para ficar no mesmo lugar em toda a sessão).
  function corpo(a, est, opts) {
    est = sane(a, est);
    var t = tela(a, est), n = passos(t), nT = a.telas.length;
    var pontos = n > 1 ? '<span class="aula-pontos" aria-hidden="true">' + Array.apply(null, Array(n)).map(function (_, k) { return '<i class="' + (k < est.p ? 'd' : (k === est.p ? 'c' : '')) + '"></i>'; }).join('') + '</span>' : '';
    var pct = Math.round(((est.i + (est.p + 1) / n) / nT) * 100);
    var kicker = KICKER[t.tipo] + (t.tipo === 'pratica' && t.tipo_pratica && PRATICA[t.tipo_pratica] ? ': ' + PRATICA[t.tipo_pratica] : '');
    var guia = guiaDe(t, est.p), mostraGuia = !!guia && !(t.tipo === 'pratica' && respondida(est, est.i));
    return '<div class="aula" data-tela="' + esc(t.tipo) + '" data-i="' + est.i + '" data-p="' + est.p + '">' +
      '<div class="aula-prog"><span class="aula-ct">Tela ' + (est.i + 1) + ' de ' + nT + '</span><span class="aula-barra" role="progressbar" aria-valuemin="0" aria-valuemax="100" aria-valuenow="' + pct + '" aria-label="Progresso da aula"><i style="width:' + pct + '%"></i></span>' + pontos + '</div>' +
      '<p class="aula-kicker tom-' + TOM[t.tipo] + '"><i aria-hidden="true"></i>' + esc(kicker) + '</p>' +
      '<h2 class="aula-titulo">' + esc(t.titulo || a.titulo || '') + '</h2>' +
      '<div class="aula-cena">' + cenaHtml(a, est, opts) + '</div>' +
      (mostraGuia ? '<p class="aula-guia" role="status" aria-live="polite">' + esc(guia) + '</p>' : '') +
      fonteHtml(t) + '</div>';
  }

  // Rodapé: rótulo e estado do botão principal, texto de apoio e se há Voltar.
  function rodape(a, est, rotuloFinal) {
    est = sane(a, est);
    var ok = podeAvancar(a, est);
    return { rotulo: rotuloContinuar(a, est, rotuloFinal), desabilitado: !ok, dica: 'Tela ' + (est.i + 1) + ' de ' + a.telas.length, voltar: podeVoltar(a, est) };
  }

  return { CONFIG: CONFIG, KICKER: KICKER, valida: valida, total: total, passos: passos, diagramaPassos: diagramaPassos, guiaDe: guiaDe, novoEstado: novoEstado, sane: sane, tique: tique,
    podeAvancar: podeAvancar, podeVoltar: podeVoltar, avancar: avancar, voltar: voltar, responder: responder, ehUltimo: ehUltimo, rotuloContinuar: rotuloContinuar,
    resumo: resumo, corpo: corpo, rodape: rodape, esc: esc };
});
