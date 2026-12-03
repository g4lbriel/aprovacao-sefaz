# Auditoria de registro

Pedido do Gabriel: toda resposta, inclusive nas redações, precisa ficar no banco, e ele precisa navegar pelo que já estudou (aba Histórico). Esta auditoria percorre `app.js`, `srs.js`, `conteudo.js` e `sync.js` e diz, para cada coisa que o usuário faz ou que o sistema produz, onde ela fica registrada hoje.

Legenda: ANTES é o que existia, DEPOIS é o que passa a valer com esta mudança.

## Como o registro funciona

- Cada ação emite um evento (`SYNC.registrar`, via `emit` em `app.js`). O aparelho guarda na fila local (IndexedDB), envia a `/api/sync` quando há rede, e o id do evento é a chave primária em `eventos` (reenviar não duplica).
- `emit` agora passa o payload por `HIST.enriquecer` (`historico.js`), que acrescenta o conteúdo completo (pergunta, alternativas, gabarito, fonte, tempo, id da missão). O payload original não é alterado.
- `api/sync.js` grava o evento bruto em `eventos` e, em `api/_lib/registro.js`, derivam-se as linhas das tabelas novas.
- Cada evento do histórico é espelhado no IndexedDB (store `historico`) no instante em que nasce, então a aba Histórico funciona offline. Com rede, `api/historico.js` devolve do servidor o que falta (aparelho novo, ou o outro aparelho).

## Inventário

| O que | ANTES | DEPOIS |
| --- | --- | --- |
| Resposta de V ou F | evento `vf_resposta` só com `{i, ok}`; `S.resp` guarda `{t,tipo,i,ok,topico}` (até 2000) | evento com afirmação, o que marcou, gabarito, comentário, truque da banca, fonte, explicação digitada, tempo, missão e tópico; tabela `respostas` (tipo `vf`) |
| Resposta de simulado | evento `sim_resposta` só com `{i,k,ok}` | evento com enunciado, 5 alternativas, marcada, correta, porquês, fonte, tempo; tabela `respostas` (tipo `simulado`) |
| Explicação digitada no V ou F | só no texto do erro (`pensou`), e só se errou | campo `porque` no evento (lido da caixa no instante do clique); coluna `respostas.explicacao` |
| Avaliação de cartão | `cartao_avaliado` com cartão, nota e FSRS; `cards` recebe o agendamento | igual, mais tópico, fonte e tempo; também vira linha em `respostas` (tipo `cartao`) |
| Cartão criado | `cartao_criado` só `{id, topico_id, origem}`; o cartão só subia na primeira avaliação | evento com o cartão completo (frente, verso, fonte, FSRS inicial, se foi editado e o texto original); o cartão sobe para `cards` ao ser criado, com `topico_id`, `fonte`, `origem` |
| Sugestão de cartão da IA | só em `S.pend`, sem rastro no banco | eventos `cartao_sugerido` e `cartao_descartado`; tabela `cartoes_sugeridos` (pendente, aprovada, descartada, texto final, se foi editada) |
| Cartão editado antes de aprovar | perdido | `editada`, `frente_original` e `verso_original` no evento de criação |
| Cartão removido | não há tela para remover; a limpeza do protótipo remove local | evento `cartao_removido` aceito pelo servidor (`cards.removido_em`); nenhuma tela o emite ainda |
| Erro de V ou simulado | `erro_registrado` com o objeto completo; só em `S.erros` e `eventos` | também com missão e tópico; tabela `erros` |
| Classificação do erro (caixa, truque, resolvido) | `erro_classificado` em `eventos` | também atualiza `erros.caixa`, `truque`, `resolvido` |
| Mapa gerado por parte | só em `S.miss` e, ao concluir, em `S.mapas` (estado) | dentro de `missoes.mapa` (jsonb), um por missão, com modelo usado |
| Missão preparada, iniciada e concluída | `etapa_concluida` e `missao_concluida` (sem conteúdo) | evento `missao_salva` (preparada, iniciada, concluída) com mapa, V ou F, simulado, modelos, parte, fase e resultado; tabela `missoes` |
| Resultado da missão | contas em `fimOps` na tela | `missoes.resultado` (V ou F certas, simulado certo, cartões revistos, erros, XP) |
| Dia estudado | `S.dias` (estado) | tabela `dias` (`estudado`), a partir de `missao_concluida` com `dia` |
| Descanso | `dia_descanso` em `eventos` | também `dias.descanso` |
| Redação: proposta | evento sem conteúdo (formato antigo) | evento `redacao_proposta` do contrato; tabela `redacoes` (proposta completa em jsonb, título, tema, modo, tópico, modelo) |
| Redação: texto escrito e correção | `S.redacoes` (limitado a 30, só no estado) | `redacao_avaliada`: `redacoes.texto`, `avaliacao` completa, `nota_total`, `nota_maxima`, `linhas`, modelo, reserva e motivo |
| Redação: versão melhorada | não existia | `redacao_melhorada`: tabela `redacao_versoes` (texto melhorado, alterações antes e depois, parecer viável ou texto fraco, modelo) |
| Respostas e metadados de configuração de IA | `config_ia` (modelos e últimos 4 caracteres; token cifrado) | sem mudança; nunca se registra token em evento algum |
| Catálogo, arquivos e trechos | eventos próprios e tabelas próprias | sem mudança |
| Estado geral do app | snapshot `estado.app` | sem mudança |

## O que ficou de fora (e por quê)

- Rascunho de redação não enviado: o texto só é guardado quando vai para correção (`redacao_avaliada`). O rascunho segue em `S.red`, no estado do aparelho. Se a tela de redação passar a emitir rascunhos, basta um evento novo.
- Explicação digitada depois de responder: a caixa "Explique por quê" fica na tela depois da resposta, mas o app só lê o texto no clique de V ou F; o que for digitado depois entra na resposta seguinte (comportamento antigo do app, não alterado aqui). O registro pega o que estava digitado no instante do clique.
- Áudio do microfone: o microfone ainda é simulado, não há áudio a guardar.
- Cartões sugeridos antes desta versão: entram como sugeridos na próxima vez que o estado for salvo; descartes anteriores não têm rastro.
- Tempo de resposta: medido no aparelho desde que a pergunta apareceu (clique em Continuar, ou entrada na sessão). Vem vazio se a página foi recarregada no meio.
- Mapas e redações que já existiam no estado (`S.mapas`, `S.redacoes`) entram no histórico uma vez por aparelho (`hist_legado`), como missão concluída e como redação com proposta e correção.
- Limites: eventos grandes (missão, redação) aceitam até 300 mil caracteres; os demais continuam em 16 mil. O lote de envio também é limitado a cerca de 1,5 MB para não passar do limite de corpo do Vercel.
