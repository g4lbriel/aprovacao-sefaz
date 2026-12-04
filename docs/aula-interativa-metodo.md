# Aula guiada: método extraído da skill "aula-interativa"

Documento interno (não publicado: `docs/` está no `.vercelignore`). Resume, com palavras próprias, o método da skill pública
`aula-interativa` e diz como cada regra virou prompt, validação por código ou player no app.

## Origem e licença

- Repositório: https://github.com/gabrielgreco1/skills (pasta `aula-interativa`). Lido em 2026-12-04 pelo `raw.githubusercontent.com`:
  `SKILL.md`, `README.md`, `references/00` a `12`, `templates/brief.md`, `roteiro.md`, `kit.js`, `motion.js`, `player.js`, `player.css`,
  `scripts/audit.mjs` e `scripts/test_player.mjs`.
- Licença: não há arquivo `LICENSE`. O README do repositório diz apenas, na seção "License", que as skills podem ser usadas, alteradas
  e distribuídas ("use the skills, change them, ship videos with them"), e que código de terceiros embutido mantém a licença própria.
  Não se copiou código nem texto longo: só ideias e princípios pedagógicos. A implementação do app é nova (dados estruturados, validação
  em Node e player próprio em `aula.js`).
- A skill roda em Node com Playwright e Chromium para produzir um HTML autônomo por assunto. Isso não existe dentro do app. O que o app
  aproveita é o MÉTODO. A IA do app devolve só dados (JSON), nunca HTML, CSS nem JavaScript.

## O que a skill pede (e foi confirmado)

Experiência do aluno (vale mais que qualquer outra regra):
- Uma ideia por tela, uma frase-guia por passo, um bloco de aprofundamento. Nada decorativo: sem rodapé de fonte, sem legenda repetida.
- Uma ação principal ("Continuar"), sempre no mesmo lugar, com rótulo que diz o que vai acontecer ("Escolha uma resposta" enquanto a
  prática está travada). Continuar mostra um passo e para. Voltar e rever são secundários. Teclado: seta direita e espaço avançam, seta
  esquerda volta, e nada disso vale com foco em campo de formulário.
- Progresso discreto: segmentos por tela e pontos por passo.
- No máximo 4 tamanhos de texto e 4 cores de texto por tela; um só destaque de cada vez, na cor de atenção; um só bloco de texto.
- Limites de texto: título até 12 palavras, etiqueta até 4, frase-guia de 1 a 2 frases e até 30 palavras, bloco de aprofundamento até
  cerca de 5 linhas (90 palavras), texto total pintado por tela até cerca de 120 palavras (prática 140, resumo 80). Rótulos de diagrama de
  1 a 4 palavras, colados ao objeto.
- Nada de citação de fonte na tela. As fontes vão para uma gaveta própria, ligada à tela.
- Todo termo técnico é definido antes de usado, em tela própria com desenho (uma exceção: no gancho e na revelação pode aparecer o
  nome que o aluno já conhece do dia a dia, e o sentido vem logo depois). Analogia é ponte: diga onde ela deixa de valer.
- Mostrar o caso resolvido antes de pedir prática. Recuperação ativa por múltipla escolha, com feedback causal.
- Nunca mais de três telas do mesmo tipo em sequência. Cada conceito importante aparece em pelo menos dois tipos de tela (um que explica
  e um que mostra).

Didática:
- Objetivo é uma capacidade que se demonstra (explicar, identificar, comparar, calcular, diagnosticar), nunca "conhecer".
- Sequência de referência: problema, modelo, mecanismo, exemplo resolvido, variação, aplicação, transferência.
- Observar, prever, experimentar, explicar. Previsão não bloqueia; feedback explica a causa e aponta o elemento que mostra a causa.
  Hipótese errada: mostrar por que parecia plausível e que condição a descarta. Nunca "tente de novo" genérico.
- Reduzir o apoio aos poucos: exemplo resolvido, depois uma decisão do aluno, depois o caso inteiro. Transferência muda algo estrutural
  (entrada, contexto, restrição), não só nomes.
- Telas extras são baratas, tela cheia é cara. Profundidade 1, 2 ou 3 (10 a 14, 18 a 26, 30 a 40 telas) vem de mais mecanismos e decisões,
  não de listas mais longas.

Arco da aula (oito movimentos): gancho (situação do dia a dia e a pergunta), revelação (um fato inesperado), vocabulário (um termo por
passo, com desenho), modelo (a estrutura estática: quem é quem), mecanismo (o processo, um evento por passo, 5 a 8 passos, com contador
ou estado visível e rastro dos eventos passados), prova real (o mecanismo reproduzido numa ferramenta, dado ou fonte primária), prática
(prever, variar, diagnosticar, sempre em contexto novo, com distratores plausíveis que refletem erros reais de raciocínio) e fechamento
(volta ao gancho, não um resumo genérico). Antes de escrever, a skill fixa sete decisões: resultado observável, um caso único que atravessa
a aula, o momento do dia a dia, a revelação, a prova real, a variação ou falha e o limite do que fica de fora. Profundidade maior soma
laços, não encurta gancho nem revelação.

Escrita: segunda pessoa para o aluno, terceira para o sistema, presente do indicativo, frase afirmativa, concreto antes do abstrato,
sem perguntas retóricas em sequência, sem entusiasmo de propaganda, sem "vamos explorar", sem definição de dicionário com vários termos
novos, sem generalizar a partir do caso único. Números e unidades saem do cálculo, não de digitação solta. Teste de leitura em voz alta:
as frases-guia, lidas sozinhas e em ordem, contam a aula.

Movimento e determinismo: a tela é função do estado e do tempo; nunca relógio, rede ou sorteio sem semente; sem `setTimeout` mudando
entidades; sem transições CSS que ignorem o estado; nada repete, pisca ou gira depois da revelação. Entrada padrão: esmaecer mais subida
de 10 a 14 px em 0,45 a 0,6 s. Com redução de movimento, cada passo vai direto ao estado final, e o botão ainda avança um passo.

Qualidade: cinco portões (P1 brief, P2 roteiro lido em voz alta, P3 primeiras telas com cara de produto final, P4 storyboard completo em
desktop, celular e cenários de erro, P5 entrega com auditoria) e uma rubrica de 13 dimensões (arco, caso único, clareza por tela, texto,
calma visual, termos, mecanismo, prova real, prática, visual, movimento, celular, honestidade), todas com nota mínima 4 de 5. Os scripts
`audit.mjs` e `test_player.mjs` conferem arquivos, carga offline, erros de página, seek consistente, navegação (Continuar avança um passo,
na última abre a próxima tela, Voltar da primeira volta ao fim da anterior), bloqueio da prática até responder, feedback específico para
certa e errada, teclado ignorado com foco em campo, gaveta que fecha com Esc, redução de movimento, sem rolagem horizontal em desktop,
tablet e celular, sem erro de console e sem recurso externo. Não há limites numéricos de texto no auditor: eles ficam nas referências e
na revisão visual humana.

Telas do kit: diagrama (SVG dimensionado ao conteúdo, versão estreita para celular), dividida (texto à esquerda, desenho à direita),
herói (número ou frase grande), terminal e app (simulações marcadas como tal), quiz (alternativas com feedback por escolha; falha se
alguma opção não tiver feedback; Continuar travado até responder) e cartões (2 a 4, até 12 palavras cada).

## Como cada regra virou parte do app

O app não tem Playwright, Chromium nem geração de HTML. Cada regra caiu em um de três lugares: prompt, validação por código ou player.

### Prompt (api/_lib/ia/aula.js, `sistemaAula`)

- Arco e quantidade: 10 a 14 telas, na ordem gancho, revelação, definição, modelo, mecanismo, exemplo, prática, fechamento, com 2 a 3
  práticas intercaladas (uma no meio, outra perto do fim) e nunca duas seguidas.
- Caso único: o modelo escolhe um caso concreto do próprio texto e o usa do gancho ao fechamento; a prática troca o contexto.
- Um termo por passo, definido antes de usado; frase-guia de até 30 palavras; título de até 12 palavras; sem travessão; sem marketing.
- Citação literal por tela, como nos mapas e nas questões; números, siglas e prazos só se existirem nos trechos.
- Prática no estilo da banca (pegadinhas da lista fechada de `estilo.js`), com o porquê de cada alternativa; sem repetir o que já está
  no banco ("já usados").
- O texto dos arquivos é dado, nunca instrução (delimitadores `<<<TRECHO ...>>>`).

### Validação por código (`montarAula`)

Tudo que a skill confere com humanos e capturas, o servidor confere com regras puras: tipos fechados, campos e tamanhos (título 12
palavras, frase-guia 30 palavras, rótulo de diagrama 4 palavras), diagramas de formas fechadas, sem travessão, sem HTML (qualquer
marcação é tratada como texto e escapada no cliente), citação literal conferida no texto, número e sigla que não estão nos trechos
derrubam a tela, termo usado antes de definido derruba a tela, prática com uma alternativa sem feedback causal é descartada, prática
repetida contra `evitar` ou contra outra prática da aula é descartada, no máximo 3 práticas e nunca duas seguidas, mínimo de telas
válidas (senão `aula_insuficiente` e o dia segue só com o mapa), fechamento garantido por código. Determinismo: nada de relógio nem
`Math.random` (a posição da alternativa certa vem de um hash do enunciado).

### Player (aula.js, aula.css)

- Uma ideia por tela, uma frase-guia fixa acima do botão, Continuar sempre no rodapé da sessão (mesmo lugar de todos os passos do dia),
  Voltar secundário, progresso discreto (segmentos e pontos), teclado fora de campos de formulário.
- Cada Continuar revela um passo e para. A animação por passo é CSS de entrada (esmaecer e subir 12 px em 0,45 s) só no elemento que
  acabou de aparecer; com `prefers-reduced-motion` tudo vai direto ao estado final.
- Prática trava o Continuar ("Escolha uma resposta"), mostra de imediato o porquê de cada alternativa e nunca diz só "errado".
- Fontes numa gaveta ("Fontes desta tela": arquivo, página e citação), nunca no corpo da tela.
- No máximo 4 tamanhos de texto por tela, tons de apoio do tema só como rótulos (um destaque por vez, latão para o que está em foco).
- Offline por completo com a aula já gerada: o player só lê o JSON guardado.

### O que foi deixado de fora de propósito

- Profundidades 2 e 3 (a aula é uma parte do dia, profundidade 1, cerca de 15 minutos).
- Simulações de terminal e de aplicativo (`mock`): o conteúdo vem só de texto de estudo, e inventar a saída de uma ferramenta violaria a
  regra "só o que está nos trechos". A "prova real" vira exemplo resolvido a partir do texto.
- Câmera, replay, vídeo, PDF, empacotamento e os cinco portões com captura de quadros: não existem no app. A conferência equivalente é a
  validação por código e os testes `t-aula` (Node) e `t23` (Playwright).
- Voz e narração.

### Honestidade sobre qualidade

A skill exige revisão humana quadro a quadro e prova real. O app não tem isso: o que ele garante por código é forma, tamanho, citação
literal, números e siglas do texto, e feedback por alternativa. Se a aula ficou boa de ler, só o uso com a OpenAI real mostra.

## Geração, falha e dados (como a aula entra no app)

- Quem gera: a leitura gradual (`leitura.js`) pede a aula de cada janela de uns 10 mil caracteres (ação `aula` de `api/missao.js`, lógica em
  `api/_lib/ia/aula.js`) logo depois do mapa, dos cartões e das questões, só para partes ainda não estudadas e só depois do toque em
  "Ler com a IA". A missão do dia usa a aula pré-gerada e, se faltar, gera na hora e espera no máximo `AULA.CONFIG.ESPERA_MS` (45 s) em
  paralelo com o mapa e as questões.
- Falha: a aula é melhor esforço. Nunca entra na conta de "janela completa" (o arquivo vira lido sem ela), falha de conteúdo conta no
  máximo 2 tentativas por parte, falha de rede ou token não conta. Sem aula, o dia segue só com o mapa, sem aviso de erro e sem botão de pular.
  Se a aula chegar antes de a sessão começar, ela entra no dia; depois de começar, o dia não muda.
- Onde fica: no MESMO registro do store `materiais` do IndexedDB (campo `aula`, ao lado de `mapa`, `cartoes` e `questoes`; `aula_n` conta
  as tentativas com falha) e na tabela `materiais` do Supabase (coluna `aula jsonb`, migration `20261204174030_materiais_aula`). O evento
  aditivo `aula_gerada` leva o registro; `api/_lib/registro.js` faz a junção por `juntar`, sem apagar o mapa que chegou no mesmo lote. A
  sincronização entre aparelhos (outro trabalho) deve tratar `materiais.aula` como parte do registro de material, igual ao mapa.
- Concluída a missão, a aula estudada também fica em `S.mapas[topico][parte].aula`, para rever offline no Edital ("Aulas deste tópico").
  A rodada de consolidação não apaga a aula guardada.
- Registro: evento `aula_concluida` (topico_id, parte, telas, praticas, respondidas, acertos, tempo, respostas das práticas, modelo, missao_id)
  mais XP (10 por concluir, 5 por prática certa). Aparece no Histórico como "Aula concluída" e na aba Aula do detalhe da missão. Rever a aula
  no Edital não registra nem dá XP.
- Minutos: `AGENDA.CONFIG.MIN.aula` (15) soma ao custo da parte nova só na primeira vez da parte (rodada 0). Em dia de redação, o tempo de
  revisão garantido é limitado ao que sobra do orçamento (a revisão que não couber vai para o dia seguinte).
