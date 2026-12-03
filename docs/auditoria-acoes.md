# Auditoria das ações exigidas do usuário

Pedido do Gabriel: só subir arquivos e estudar. Esta auditoria percorreu `app.js`, `conteudo.js`, `sync.js`, `index.html` e `gate.js` e lista cada ação manual que o sistema exigia, com a decisão tomada.

Legenda: **Essencial** (é o próprio estudo ou o ato de subir o arquivo), **Automático** (o sistema passa a fazer sozinho), **Opcional** (continua existindo, discreto, nunca bloqueia), **Configuração única** (feita uma vez).

## Antes da rodada

| # | Ação exigida | Onde | Classe | Decisão |
|---|---|---|---|---|
| 1 | Digitar o código de acesso | `gate.js` | Configuração única | Mantida (primeira visita em cada aparelho). |
| 2 | Cadastrar o token da OpenAI, testar, escolher os dois modelos e salvar | Ajustes | Configuração única | Mantida. Depois de salvar, tudo o que depende da IA começa sozinho. |
| 3 | Abrir o tópico certo no Edital antes de enviar o arquivo | Edital | Automático | Novo envio global no alto do Edital. O servidor (`api/classificar.js`) escolhe o tópico. |
| 4 | Subir o arquivo | Edital | Essencial | Mantida. |
| 5 | Tocar em "Carregar" / "Carregar tudo" do conteúdo preparado | Edital | Opcional | Continua, mas como botão secundário no fim do Edital, rotulado "Opcional". Nada depende dele. |
| 6 | Tocar em "Gerar cartões" por tópico | Edital, card do tópico | Automático | Botão removido. A geração roda em segundo plano. |
| 7 | Editar, aprovar ou descartar cada sugestão (e "Aprovar todas") | Edital e passo de cartões | Automático | Etapa removida. Sugestão que passa na conferência da citação entra direto na fila. Editar ou remover ficou opcional, no verso do cartão. |
| 8 | Passo extra "Continuar para a revisão" antes de ver os cartões | Passo de cartões | Automático | Removido junto com a aprovação. |
| 9 | Tocar em "Preparar e iniciar a missão" e esperar a preparação | Início | Automático | O Início mostra só "Iniciar missão". A missão é preparada em segundo plano. Se o toque vier antes, mostra o progresso e entra sozinho no mapa. |
| 10 | Escolher o tópico da missão | Início | Já automático | Já era decidido pelo planejador. Sem mudança. |
| 11 | Passo de cartões vazio ("Nenhum cartão vencido") exigia um toque para seguir | Passo de cartões | Automático | O passo é pulado quando não há cartão (e a geração não está em curso). |
| 12 | Tocar em "Sincronizar agora" | Menu e Ajustes | Opcional | Já era opcional (a sincronização é automática). Mantido. |
| 13 | Digitar o código de novo quando o token expira | Banner | Configuração única | Mantida (segurança). |

## Itens do estudo (essenciais)

| Ação | Decisão |
|---|---|
| Tocar em Iniciar | Essencial. Um toque só. |
| Ler o mapa e tocar em continuar | Essencial (é o estudo). |
| Responder V ou F, tocar em continuar | Essencial. |
| Virar o cartão e avaliar (Errei, Difícil, Bom, Fácil) | Essencial (alimenta a repetição espaçada). |
| Responder o simulado | Essencial. |
| Discursiva do dia | Essencial como estudo, mas concluir a missão não exige enviar o texto (sem mudança; a região da redação é de outra frente). |

## Itens opcionais que ficam opcionais

| Item | Antes | Depois |
|---|---|---|
| "Por que errou?" (3 caixas e truque da banca) | Bloco sempre aberto abaixo do erro | Recolhido em uma linha ("Por que errou? (opcional)"). No Caderno de erros continua aberto, pois lá é o objetivo da tela. Nunca bloqueia o avanço. |
| "Explique por quê" no V ou F (voz) | Campo sempre aberto | Recolhido em uma linha ("Explicar por quê (opcional)"). |
| Registrar descanso | Botão discreto em Plano | Sem mudança. |
| Mudar um arquivo de tópico | Não existia | Seletor discreto na linha do arquivo (remédio para uma classificação errada). |
| Editar ou remover um cartão | Só na aprovação | Menu "Opções do cartão" no verso, durante a revisão. |

## O que continua exigindo ação do usuário

1. Subir arquivo (envio global, ou dentro de um tópico).
2. Tocar em Iniciar.
3. Responder (V ou F, cartões, simulado, discursiva).
4. Configuração única: código de acesso, token e modelos.

## Decisões de projeto desta rodada

- **Geração de cartões em segundo plano** (`auto.js`): janela por janela (as mesmas de `janelasDe`, uns 10 mil caracteres), em ordem: primeiro a janela da missão de hoje e a da missão de amanhã, depois os tópicos na ordem do edital. Teto no `CONFIG` de `auto.js`: 3 janelas por tópico por dia e 12 por dia no total (a janela da missão não é barrada pelo teto). O que já foi gerado fica marcado por janela (`S.gen.ok`), então reenviar o arquivo, recarregar ou voltar no dia seguinte retoma de onde parou, sem repetir. Falha da IA gera espera crescente (1, 5, 15 e 30 minutos). Sem rede, sem token ou sem modelos: espera e retoma sozinho (evento `online`, volta à aba e verificação a cada minuto).
- **Sem aprovação, mas com proteção**: o servidor continua conferindo a citação e descartando repetidas. O app também descarta frente repetida contra os cartões existentes e contra os removidos pelo usuário (`S.cartRem`).
- **Limite de cartões novos por missão** (12, os do tópico de hoje primeiro): sem a aprovação, cartões novos poderiam chegar às centenas e afogar a sessão. As revisões vencidas entram todas.
- **Sem tópico**: grupo fixo (disciplina "Arquivos sem tópico" e tópico "Sem tópico", ids fixos). Escolha pela simplicidade e robustez: o arquivo é sempre guardado primeiro (a extração não precisa de destino), depois é movido. O planejador já varre todos os tópicos com texto, então o grupo funciona sem mudar `alvo` ou `planejar`. O grupo fica escondido enquanto vazio.
- **Classificação** (`api/classificar.js`): recebe o nome, os primeiros trechos e o catálogo. O servidor só aceita um id que esteja na lista enviada. Confiança mínima de 0,6. Abaixo disso, ou se a IA falhar três vezes, vale o nome do arquivo só quando ele cobre todas as palavras do tópico; senão o arquivo fica em Sem tópico. Sem rede, token ou modelos: espera, e só move na hora se o nome for claro. Palavra solta no nome (como "geral") não decide nada.
- **Duplicados**: o arquivo é barrado por nome e tamanho em todo o catálogo e por hash do texto extraído (mesmo conteúdo com outro nome).
- **Missão em segundo plano**: preparada ao abrir o app, depois de subir arquivo, ao salvar o token e os modelos, ao voltar a rede e ao concluir uma missão (a do dia seguinte fica em `S.prox`, e é usada só se o planejador de amanhã escolher a mesma parte). Virada de dia detectada ao voltar para a aba.
