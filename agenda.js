/* Unidade do dia e calendário automático (lógica pura: sem DOM, sem rede, sem relógio, sem sorteio).
   Funciona no navegador (window.AGENDA) e no Node (require), como redacao-plano.js e prioridade.js.

   POLÍTICA DE REPETIÇÃO (fica toda neste arquivo e no CONFIG abaixo)
   1. Cartões e questões: o agendamento é do FSRS (srs.js e questoes.js). Aqui só se decide QUANTO do que venceu entra em cada dia.
   2. Releitura de partes: depois de estudar uma parte, o mapa dela volta em recordação (caixas fechadas) em datas fixas, contadas
      da última vez que a parte foi estudada ou relida: RELEITURA.intervalos (3, 7, 14, 30 e 60 dias). Tópico de maior peso volta
      antes (RELEITURA.fator: núcleo x1, complementar x1,5). Estado: S.rel[topico][parte] = { ult, n }.
   3. Depois que todo o conteúdo foi lido: rodadas de consolidação do tópico mais fraco (prioridade.js, escolher), que entram
      como parte nova em recordação.
   4. Dia perdido: nada zera. O que venceu continua vencido e entra nos dias seguintes, os mais atrasados e mais frágeis primeiro,
      até o teto diário (TETO). O resto se espalha pelos dias seguintes. Nenhum contador de atraso é mostrado.

   UNIDADE DO DIA = lista ordenada de blocos (ORDEM) que o Gabriel completa em sequência:
     rev_cartoes   cartões vencidos (já avaliados ao menos uma vez)
     rev_questoes  questões vencidas pelo FSRS (erradas primeiro) e, se sobrar espaço, não vistas de partes já estudadas
     releitura     mapas de partes já estudadas, em recordação, nas datas fixas
     novo          uma parte nova (mapa, questões da parte e cartões novos)
     redacao       só nos dias decididos por REDPLANO.redacaoHoje
   Orçamento: ORCAMENTO_MIN minutos. A redação é reservada primeiro; o novo reserva o seu custo; as revisões ocupam o resto
   (partilha em PARTILHA, tetos em TETO). Sem nada de novo nem de revisão, o dia é livre.

   TODO NÚMERO MORA EM CONFIG. Datas são sempre 'AAAA-MM-DD' (dia local), nunca o relógio. */
(function (raiz, fabrica) {
  var api = fabrica(raiz);
  if (typeof module === 'object' && module.exports) module.exports = api;
  else raiz.AGENDA = api;
})(typeof self !== 'undefined' ? self : this, function (raiz) {
  'use strict';

  var CONFIG = {
    ORCAMENTO_MIN: 105,                                       // minutos de estudo por dia
    ORDEM: ['rev_cartoes', 'rev_questoes', 'releitura', 'novo', 'redacao'],   // sequência do dia: revisões, novo, redação por último
    MIN: {                                                    // minutos por unidade
      cartao_rev: 0.5, cartao_novo: 0.5, questao_rev: 1.5, questao_nova: 1.5,
      aula: 15, mapa_novo: 12, mapa_recordacao: 8, releitura: 6, redacao: 60
    },
    TETO: { cartoes_rev: 60, questoes_rev: 20, releituras: 2, nao_vistas: 0 },   // máximo por dia de cada tipo de revisão. nao_vistas (questões ainda não vistas de partes lidas, na folga) está desligado: consumiria o banco das próximas consolidações
    PARTILHA: { rev_cartoes: 0.45, rev_questoes: 0.35, releitura: 0.2 },        // fatia do tempo de revisão de cada tipo (a sobra passa adiante)
    REV_MIN_GARANTIDO: 15,                                    // tempo de revisão que o novo nunca tira
    NOVO: {
      partes_dia: 1,                                          // partes novas por dia (a missão prepara uma por vez)
      minimo_para_entrar: 25,                                 // minutos que precisam sobrar (depois da redação) para o novo entrar
      questoes: 6, questoes_redacao: 4,                       // questões da parte (dia comum e dia de redação)
      cartoes_novos: 12, cartoes_novos_redacao: 6,            // cartões novos da parte (dia comum e dia de redação)
      cartoes_estimados: 8                                    // cartões novos que a leitura gera por parte (projeção de dias futuros)
    },
    BACKLOG: { pesado_min: 75, adia_max_dias: 2 },            // revisão acima disto adia o novo, no máximo por este número de dias seguidos
    RELEITURA: {
      intervalos: [3, 7, 14, 30, 60],                         // dias depois da última vez, na 1a, 2a, 3a... releitura
      fator: { nucleo: 1, complementar: 1.5, fora_do_foco: 2, sem_peso: 1.5 }
    },
    PROJECAO: { dias: 21 }                                    // dias do calendário (de 14 a 28)
  };

  var ROTULO = { rev_cartoes: 'Cartões', rev_questoes: 'Questões', releitura: 'Releitura', novo: 'Parte nova', redacao: 'Redação' };

  /* ---------- datas ---------- */
  function p2(n) { return (n < 10 ? '0' : '') + n; }
  function partes(d) { var a = String(d).slice(0, 10).split('-'); return [+a[0], +a[1], +a[2]]; }
  function somaDias(d, n) {
    var a = partes(d), t = new Date(Date.UTC(a[0], a[1] - 1, a[2] + n));
    return t.getUTCFullYear() + '-' + p2(t.getUTCMonth() + 1) + '-' + p2(t.getUTCDate());
  }
  function dif(a, b) { var x = partes(a), y = partes(b); return Math.round((Date.UTC(y[0], y[1] - 1, y[2]) - Date.UTC(x[0], x[1] - 1, x[2])) / 864e5); }
  function diaSemana(d) { var a = partes(d); return new Date(Date.UTC(a[0], a[1] - 1, a[2])).getUTCDay(); }

  function clone(E) {
    var f = E.escolher;
    var c = JSON.parse(JSON.stringify(E, function (k, v) { return typeof v === 'function' ? undefined : v; }));
    c.escolher = f;
    return c;
  }
  function RP() { return (typeof module === 'object' && module.exports && typeof require === 'function') ? require('./redacao-plano.js') : raiz.REDPLANO; }
  function porId(a, b) { return a < b ? -1 : (a > b ? 1 : 0); }
  function topMap(E) { var m = {}; (E.topicos || []).forEach(function (t) { m[t.tid] = t; }); return m; }

  /* ---------- releitura ---------- */
  // Dias até a próxima releitura de uma parte já relida n vezes; null quando a lista acabou.
  function intervaloRel(classe, n) {
    var b = CONFIG.RELEITURA.intervalos;
    if (n >= b.length) return null;
    var f = CONFIG.RELEITURA.fator[classe];
    if (f === undefined) f = CONFIG.RELEITURA.fator.sem_peso;
    return Math.max(1, Math.round(b[n] * f));
  }
  // Releituras vencidas em `hoje`, as mais atrasadas primeiro, depois as de maior peso.
  function candRel(E, hoje) {
    var tp = topMap(E), out = [];
    Object.keys(E.rel || {}).forEach(function (tid) {
      var t = tp[tid], classe = t ? (t.classe || 'sem_peso') : 'sem_peso';
      Object.keys(E.rel[tid] || {}).forEach(function (j) {
        var r = E.rel[tid][j], iv = r && intervaloRel(classe, r.n || 0);
        if (!r || !r.ult || iv === null) return;
        var due = somaDias(r.ult, iv);
        if (due <= hoje) out.push({ tid: tid, j: +j, n: r.n || 0, due: due, atraso: dif(due, hoje), peso: t ? t.peso || 0 : 0, nome: t ? t.nome : '', disc: t ? t.disc : '', total: t ? t.n : null });
      });
    });
    return out.sort(function (a, b) { return b.atraso - a.atraso || b.peso - a.peso || porId(a.tid, b.tid) || a.j - b.j; });
  }
  // Datas das próximas releituras de uma parte (para a projeção e para os testes).
  function proximasRel(classe, ult, n) {
    var out = [], d = ult;
    for (var k = n; ; k++) { var iv = intervaloRel(classe, k); if (iv === null) break; d = somaDias(d, iv); out.push(d); }
    return out;
  }

  /* ---------- candidatos de revisão ---------- */
  function candCartoes(E, hoje) {
    var tp = topMap(E);
    return (E.cartoes || []).filter(function (c) { return c.reps > 0 && c.due <= hoje; }).map(function (c) {
      return { c: c, atraso: dif(c.due, hoje), peso: (tp[c.tid] || {}).peso || 0 };
    }).sort(function (a, b) {
      return b.atraso - a.atraso || (a.c.estab || 0) - (b.c.estab || 0) || b.peso - a.peso || porId(a.c.id, b.c.id);
    }).map(function (x) { return x.c; });
  }
  function candQuestoes(E, hoje) {
    return (E.questoes || []).filter(function (q) { return q.due <= hoje; }).map(function (q) {
      return { q: q, atraso: dif(q.due, hoje) };
    }).sort(function (a, b) {
      return (a.q.errou ? 0 : 1) - (b.q.errou ? 0 : 1) || b.atraso - a.atraso || porId(a.q.id, b.q.id);
    }).map(function (x) { return x.q; });
  }

  /* ---------- o que é novo ---------- */
  // Alvo novo calculado pelo planejador: { tid, nome, disc, j, n, rodada, fase, motivo, reinicia, pronta } ou null (com motivo em E._motivoNovo).
  function alvoNovo(E) {
    E._motivoNovo = '';
    if (!E.topicos || !E.topicos.length) { E._motivoNovo = 'sem_material'; return null; }
    if (E.carregando) { E._motivoNovo = 'carregando'; return null; }
    if (E.novoBloqueado) { E._motivoNovo = E.lerAtivo ? 'gerando' : 'sem_leitura'; return null; }
    var a = E.escolher ? E.escolher(E.cob || {}) : null;
    if (!a) { E._motivoNovo = 'sem_alvo'; return null; }
    var t = topMap(E)[a.tid];
    if (!t || !t.n) { E._motivoNovo = 'carregando'; return null; }
    var c = (E.cob || {})[a.tid];
    var j = (a.reinicia || !c) ? 0 : Math.min(c.j || 0, t.n - 1);
    var pronta = !!(t.prontas && t.prontas[j]);
    var o = { tid: a.tid, nome: a.nome || t.nome, disc: a.disc || t.disc, j: j, n: t.n, rodada: a.rodada || 0, fase: a.fase || 'cobertura', motivo: a.motivo || '', reinicia: !!a.reinicia, pronta: pronta,
      qN: CONFIG.NOVO.questoes, cartoesNovos: CONFIG.NOVO.cartoes_estimados };
    o.aula = !o.rodada && !!(t.aulas && t.aulas[j]);   // só conta a aula que já existe (gerada pela leitura); sem ela o dia é só o mapa
    if (!pronta) E._motivoNovo = E.lerAtivo ? 'gerando' : 'sem_leitura';
    return o;
  }
  function novoDe(E) {
    if (E.novo !== undefined) { E._motivoNovo = E.novo ? '' : (E.novoMotivo || 'sem_leitura'); return E.novo; }
    return alvoNovo(E);
  }
  function custoNovo(nv, reduzido) {
    var M = CONFIG.MIN, N = CONFIG.NOVO;
    var q = Math.min(nv.qN || N.questoes, reduzido ? N.questoes_redacao : N.questoes);
    var c = Math.min(nv.cartoesNovos === undefined ? N.cartoes_estimados : nv.cartoesNovos, reduzido ? N.cartoes_novos_redacao : N.cartoes_novos);
    var mapa = (nv.rodada || 0) > 0 ? M.mapa_recordacao : M.mapa_novo;
    var aula = nv.aula && !(nv.rodada > 0) ? M.aula : 0;   // aula guiada só na primeira vez da parte; releitura e consolidação não têm
    return { q: q, c: c, mapa: mapa, aula: aula, min: Math.round(aula + mapa + q * M.questao_nova + c * M.cartao_novo) };
  }

  function decidirRedacao(E) {
    if (E.redHoje) return E.redHoje;
    var R = E.redacao || {};
    return RP().redacaoHoje({ hoje: E.hoje, dias: R.dias || [], descansos: R.descansos || [], redacoes: R.redacoes || [], rascunho: !!R.rascunho });
  }

  /* ---------- composição de um dia ---------- */
  function compor(E) {
    var C = CONFIG, M = C.MIN, hoje = E.hoje;
    var un = { dia: hoje, blocos: [], minutos: 0, livre: false, motivo: '', motivoNovo: '', pesada: false, novoAdiado: false, adiados: { cartoes: 0, questoes: 0, releituras: 0 }, redacao: null };
    if (E.descanso) { un.livre = true; un.motivo = 'descanso'; return un; }
    var red = decidirRedacao(E); un.redacao = { sim: !!red.sim, motivo: red.motivo, faltam: red.faltam || 0 };
    var cc = candCartoes(E, hoje), qq = candQuestoes(E, hoje), rl = candRel(E, hoje), nv = novoDe(E);
    un.motivoNovo = E._motivoNovo || '';
    var custoRed = red.sim ? M.redacao : 0;
    var cn = nv && nv.pronta ? custoNovo(nv, red.sim) : null;
    var backlog = cc.length * M.cartao_rev + qq.length * M.questao_rev + rl.length * M.releitura;
    var entra = !!cn && (C.ORCAMENTO_MIN - custoRed >= C.NOVO.minimo_para_entrar);
    if (nv && nv.pronta && !entra) un.motivoNovo = 'orcamento';
    if (entra && backlog > C.BACKLOG.pesado_min && (E.semNovoSeguidos || 0) < C.BACKLOG.adia_max_dias) { entra = false; un.novoAdiado = true; un.pesada = true; un.motivoNovo = 'adiado'; }
    // Com aula o novo é maior; em dia de redação o tempo de revisão garantido não pode estourar o orçamento (a revisão que não coube vai para o dia seguinte).
    var garantido = entra ? (cn.aula > 0 ? Math.min(C.REV_MIN_GARANTIDO, Math.max(0, C.ORCAMENTO_MIN - custoRed - cn.min)) : C.REV_MIN_GARANTIDO) : 0;
    var tempoRev = Math.max(garantido, C.ORCAMENTO_MIN - custoRed - (entra ? cn.min : 0));

    var teto = { rev_cartoes: Math.min(cc.length, C.TETO.cartoes_rev), rev_questoes: Math.min(qq.length, C.TETO.questoes_rev), releitura: Math.min(rl.length, C.TETO.releituras) };
    var custo = { rev_cartoes: M.cartao_rev, rev_questoes: M.questao_rev, releitura: M.releitura };
    var ord = ['rev_cartoes', 'rev_questoes', 'releitura'], take = {}, resto = tempoRev;
    ord.forEach(function (k) { take[k] = Math.min(teto[k], Math.floor(tempoRev * C.PARTILHA[k] / custo[k])); resto -= take[k] * custo[k]; });
    ord.forEach(function (k) { var extra = Math.min(teto[k] - take[k], Math.floor(resto / custo[k])); if (extra > 0) { take[k] += extra; resto -= extra * custo[k]; } });

    var idsQ = qq.slice(0, take.rev_questoes).map(function (q) { return q.id; });
    // Questões ainda não vistas de partes já estudadas só entram com o que sobrou (depois das vencidas).
    var folga = Math.min(C.TETO.nao_vistas, C.TETO.questoes_rev - idsQ.length, Math.floor(resto / M.questao_rev));
    if (folga > 0 && qq.length - idsQ.length === 0) {
      var nvs = (E.naoVistas || []).slice(0, folga);
      nvs.forEach(function (q) { idsQ.push(q.id); });
      resto -= nvs.length * M.questao_rev;
    }
    var idsC = cc.slice(0, take.rev_cartoes).map(function (c) { return c.id; });
    var itensRel = rl.slice(0, take.releitura);
    un.adiados = { cartoes: cc.length - idsC.length, questoes: qq.length - Math.min(qq.length, take.rev_questoes), releituras: rl.length - itensRel.length };

    C.ORDEM.forEach(function (tipo) {
      if (tipo === 'rev_cartoes' && idsC.length) un.blocos.push({ id: tipo, tipo: tipo, rotulo: ROTULO[tipo], n: idsC.length, min: Math.max(1, Math.ceil(idsC.length * M.cartao_rev)), ids: idsC });
      else if (tipo === 'rev_questoes' && idsQ.length) un.blocos.push({ id: tipo, tipo: tipo, rotulo: ROTULO[tipo], n: idsQ.length, min: Math.max(1, Math.ceil(idsQ.length * M.questao_rev)), ids: idsQ });
      else if (tipo === 'releitura' && itensRel.length) un.blocos.push({ id: tipo, tipo: tipo, rotulo: ROTULO[tipo], n: itensRel.length, min: itensRel.length * M.releitura, porItem: M.releitura,
        itens: itensRel.map(function (r) { return { tid: r.tid, j: r.j, tn: r.nome, dn: r.disc, n: r.total, vez: r.n + 1 }; }) });
      else if (tipo === 'novo' && entra) un.blocos.push({ id: tipo, tipo: tipo, rotulo: ROTULO[tipo], n: 1, min: cn.min, tid: nv.tid, tn: nv.nome, dn: nv.disc, j: nv.j, total: nv.n, rodada: nv.rodada, fase: nv.fase, motivo: nv.motivo,
        qLimite: cn.q, cLimite: cn.c, aula: cn.aula > 0, min_aula: cn.aula, min_mapa: cn.mapa, min_q: Math.round(cn.q * M.questao_nova), min_c: Math.max(1, Math.round(cn.c * M.cartao_novo)), reduzido: !!red.sim, reinicia: nv.reinicia });
      else if (tipo === 'redacao' && red.sim) un.blocos.push({ id: tipo, tipo: tipo, rotulo: ROTULO[tipo], n: 1, min: M.redacao });
    });
    un.minutos = un.blocos.reduce(function (a, b) { return a + b.min; }, 0);
    if (!un.blocos.length) { un.livre = true; un.motivo = un.motivoNovo && un.motivoNovo !== 'orcamento' ? un.motivoNovo : 'livre'; }
    return un;
  }

  /* ---------- avanço do estado quando um dia é cumprido (usado na projeção) ---------- */
  function aplicar(E, u) {
    var h = u.dia, ids = {};
    u.blocos.forEach(function (b) {
      if (b.tipo === 'rev_cartoes' || b.tipo === 'rev_questoes') {
        b.ids.forEach(function (i) { ids[i] = 1; });
      } else if (b.tipo === 'releitura') {
        b.itens.forEach(function (it) { (E.rel[it.tid] = E.rel[it.tid] || {})[it.j] = { ult: h, n: it.vez }; });
      } else if (b.tipo === 'novo') {
        var c = E.cob[b.tid];
        if (b.reinicia || !c) c = E.cob[b.tid] = { j: 0, fim: false, rodada: b.rodada };
        c.j = b.j + 1; c.rodada = b.rodada; c.ult = h; if (c.j >= b.total) c.fim = true;
        var prev = (E.rel[b.tid] || {})[b.j];
        (E.rel[b.tid] = E.rel[b.tid] || {})[b.j] = { ult: h, n: prev ? prev.n + 1 : 0 };
      } else if (b.tipo === 'redacao') {
        E.redacao = E.redacao || { dias: [], descansos: [], redacoes: [], rascunho: false };
        E.redacao.redacoes = (E.redacao.redacoes || []).concat([{ em: h }]); E.redacao.rascunho = false;
      }
    });
    E.cartoes = (E.cartoes || []).filter(function (c) { return !ids[c.id]; });
    E.questoes = (E.questoes || []).filter(function (q) { return !ids[q.id]; });
    E.naoVistas = (E.naoVistas || []).filter(function (q) { return !ids[q.id]; });
    if (u.blocos.length) { E.redacao = E.redacao || { dias: [], descansos: [], redacoes: [], rascunho: false }; E.redacao.dias = (E.redacao.dias || []).concat([h]); }
    E.semNovoSeguidos = u.novoAdiado ? (E.semNovoSeguidos || 0) + 1 : 0;
  }

  /* ---------- projeção: os próximos dias, gerados do que existe agora ---------- */
  // E.hojeFeito: o dia de hoje já foi cumprido (o estado E já reflete isso); a projeção começa amanhã e o dia 0 vem de E.hojeUnidade.
  function projetar(E, dias) {
    var n = dias || CONFIG.PROJECAO.dias, S = clone(E), out = [], limite = null, ini = 0;
    S.redacao = S.redacao || { dias: [], descansos: [], redacoes: [], rascunho: false };
    S.rel = S.rel || {}; S.cob = S.cob || {};
    if (E.hojeFeito) {
      var h0 = E.hojeUnidade || { blocos: [], minutos: 0 };
      out.push(resumirDia(E.hoje, 0, h0, true));
      ini = 1;
    }
    for (var k = ini; k < n; k++) {
      S.hoje = somaDias(E.hoje, k);
      S.descanso = k === 0 ? !!E.descanso : false;
      if (k > 0) { S.novo = undefined; S.novoMotivo = ''; S.redHoje = null; }
      var u = compor(S);
      if (!limite && (u.motivoNovo === 'gerando' || u.motivoNovo === 'sem_leitura' || u.motivoNovo === 'sem_alvo' || u.motivoNovo === 'sem_material')) {
        var a = alvoNovoAtual(S);
        limite = { dia: S.hoje, motivo: u.motivoNovo, tid: a ? a.tid : null, nome: a ? a.nome : '', j: a ? a.j : null, n: a ? a.n : null };
      }
      if (u.motivoNovo === 'gerando' || u.motivoNovo === 'sem_leitura') S.novoBloqueado = true;   // não pula uma parte sem material para uma mais adiante
      out.push(resumirDia(S.hoje, k, u, false));
      aplicar(S, u);
    }
    var estudo = out.filter(function (d) { return !d.livre; });
    return { dias: out, limite: limite, resumo: { diasDeEstudo: estudo.length, minutos: estudo.reduce(function (a, d) { return a + d.minutos; }, 0), dias: out.length } };
  }
  function alvoNovoAtual(S) { var s = clone(S); s.novo = undefined; s.novoBloqueado = false; return alvoNovo(s); }
  function resumirDia(data, k, u, feito) {
    return { data: data, indice: k, feito: !!feito, livre: !!u.livre, motivo: u.motivo || '', minutos: u.minutos || 0, pesada: !!u.pesada,
      blocos: (u.blocos || []).map(function (b) { return { tipo: b.tipo, rotulo: ROTULO[b.tipo] || b.tipo, n: b.n, min: b.min, tid: b.tid || null, nome: b.tn || null, j: b.j === undefined ? null : b.j, total: b.total === undefined ? null : b.total, rodada: b.rodada || 0, aula: !!b.aula,
        itens: b.itens ? b.itens.map(function (i) { return { tid: i.tid, j: i.j, nome: i.tn, n: i.n }; }) : null }; }) };
  }

  /* ---------- ordem em que a leitura pela IA deve gerar o material ---------- */
  // Sequência das próximas partes novas segundo o planejador, ignorando o que já está pronto: hoje, amanhã, o núcleo por peso, o resto.
  // Consolidação não entra na lista (o material daquela parte já existe), mas é simulada: uma rodada já começada termina antes do próximo
  // tópico novo. Para quando não resta tópico por ler.
  function sequenciaNovo(E, max) {
    var S = clone(E), out = [], lim = max || 2000;
    S.novo = undefined; S.novoBloqueado = false; S.carregando = false;
    S.topicos.forEach(function (t) { t.prontas = t.prontas || []; for (var i = 0; i < t.n; i++) t.prontas[i] = true; });
    var porLer = function () { return S.topicos.some(function (t) { var c = (S.cob || {})[t.tid]; return !c || !c.fim; }); };
    for (var i = 0; i < lim; i++) {
      var a = alvoNovo(S);
      if (!a || (a.fase === 'consolidacao' && !porLer())) break;
      if (a.fase !== 'consolidacao') out.push({ tid: a.tid, j: a.j, n: a.n, fase: a.fase, rodada: a.rodada });
      var c = S.cob[a.tid];
      if (a.reinicia || !c) c = S.cob[a.tid] = { j: 0, fim: false, rodada: a.rodada };
      c.j = a.j + 1; c.rodada = a.rodada; if (c.j >= a.n) c.fim = true;
    }
    return out;
  }

  /* ---------- textos (sem travessão) ---------- */
  function juntar(l) { return l.length < 2 ? (l[0] || '') : l.slice(0, -1).join(', ') + ' e ' + l[l.length - 1]; }
  var NUM = ['', 'uma', 'duas', 'três', 'quatro'];
  function resumoTexto(u) {
    var p = [];
    (u.blocos || []).forEach(function (b) {
      if (b.tipo === 'rev_cartoes') p.push(b.n + (b.n === 1 ? ' cartão para rever' : ' cartões para rever'));
      else if (b.tipo === 'rev_questoes') p.push(b.n + (b.n === 1 ? ' questão para rever' : ' questões para rever'));
      else if (b.tipo === 'releitura') p.push(b.n === 1 ? 'uma releitura de mapa' : (NUM[b.n] || b.n) + ' releituras de mapa');
      else if (b.tipo === 'novo') p.push((b.rodada > 0 ? 'uma parte para consolidar' : 'uma parte nova' + (b.aula ? ' com aula' : '')) + ' (' + b.tn + ', parte ' + (b.j + 1) + ' de ' + b.total + ')');
      else if (b.tipo === 'redacao') p.push('a redação');
    });
    if (!p.length) return '';
    return 'Hoje: ' + juntar(p) + '. Cerca de ' + u.minutos + ' minutos.';
  }
  var MOTIVOS = {
    descanso: 'Hoje é dia de descanso. Nada foi zerado e as revisões continuam esperando.',
    sem_material: 'Importe seu material no Edital e toque em Ler com a IA. O dia de estudo sai sozinho.',
    sem_leitura: 'O material está importado. Toque em Ler com a IA para o sistema preparar o dia.',
    gerando: 'A leitura ainda está gerando o material desta parte. Assim que chegar, ela entra no dia.',
    preparando: 'O sistema está preparando a parte de hoje. Ela entra no dia assim que ficar pronta.',
    carregando: 'O sistema está montando o plano do dia.',
    sem_alvo: 'Todo o material importado está fora do foco do plano. Importe outros tópicos para o dia ter conteúdo novo.',
    adiado: 'Hoje o tempo vai para pôr as revisões em dia. A parte nova volta nos próximos dias.',
    orcamento: 'O tempo do dia não comporta uma parte nova junto com a redação. Ela volta amanhã.',
    livre: 'Nada para rever e nenhuma parte nova pronta. Dia livre, sem tarefa inventada.'
  };
  function textoMotivo(codigo) { return MOTIVOS[codigo] || MOTIVOS.livre; }
  function textoLimite(l) {
    if (!l) return '';
    if (l.motivo === 'sem_material') return 'O calendário está vazio porque ainda não há material. Importe os arquivos e toque em Ler com a IA.';
    if (l.motivo === 'sem_leitura') return 'O calendário só mostra revisões porque a IA ainda não leu a parte' + (l.nome ? ' ' + (l.j + 1) + ' de ' + l.nome : '') + '. Toque em Ler com a IA.';
    if (l.motivo === 'gerando') return 'Partes novas entram aqui conforme a leitura chega. A próxima ainda sem material' + (l.nome ? ' é a parte ' + (l.j + 1) + ' de ' + l.nome : '') + '.';
    if (l.motivo === 'sem_alvo') return 'Não há mais partes novas no plano: o que sobrou está fora do foco.';
    return '';
  }

  return { CONFIG: CONFIG, ROTULO: ROTULO, somaDias: somaDias, dif: dif, diaSemana: diaSemana, intervaloRel: intervaloRel, proximasRel: proximasRel, candRel: candRel,
    compor: compor, aplicar: aplicar, projetar: projetar, sequenciaNovo: sequenciaNovo, resumoTexto: resumoTexto, textoMotivo: textoMotivo, textoLimite: textoLimite, clone: clone };
});
