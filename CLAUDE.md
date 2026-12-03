# aprovacao-sefaz

Plataforma de estudo pessoal do Gabriel para o concurso Sefaz-BA 2026-2027, cargo Agente de Tributos Estaduais, área TI, banca Cesgranrio (edital ainda não publicado). Uso principal: Chrome no tablet Android, também no celular. Mobile first.

## Estado atual
- Site estático no Vercel (projeto `aprovacao-sefaz`, deploy automático a cada push na `main`).
- Supabase (projeto `ojpqllbzfvdcwurgwdkg`, us-east-1): tabelas `eventos`, `estado`, `cards`, com RLS ligado e sem policies. Acesso só por service role em funções do servidor.
- `index.html`, `base.css`, `theme.css`, `gate.css`, `gate.js`, `app.js`: protótipo navegável do tema "Operação" (grafite, latão, serifa para texto de estudo). Todo o conteúdo é de exemplo. Microfone, upload e correção por IA são simulados.
- `api/unlock.js`: valida o código de acesso contra a variável `ACCESS_CODE_HASH` (sha256, já configurada no Vercel). O código nunca vai para o repositório.
- `sw.js` e `manifest.webmanifest`: PWA com cache do shell para abrir offline (versão do cache em `V`, subir ao adicionar arquivos ao shell; hoje `aprovacao-v6`).
- `db.js`: IndexedDB (`kv` para estado, `fila` para eventos), pedido de armazenamento persistente, id do aparelho. `sync.js`: envia a fila para `/api/sync` (lotes de 100, backoff, reenvio ao voltar a rede), mostra o estado real no menu e em Ajustes. O estado do app (`S` em `app.js`) é salvo no IndexedDB com debounce e sobe como snapshot (`estado.app`, última escrita vence pela função SQL `gravar_estado`).
- `api/unlock.js` devolve também um token (HMAC do `ACCESS_CODE_HASH`); `api/sync.js` exige esse token no cabeçalho `x-token`. `api/_lib/` tem auth e cliente PostgREST (usa `SUPABASE_URL` e `SUPABASE_SERVICE_ROLE_KEY`, já no Vercel pela integração, só no alvo production).
- `srs.js` + `vendor/ts-fsrs.umd.js` (ts-fsrs 5.4.2, UMD, sem build): agendamento FSRS no aparelho, com `enable_short_term:false` (intervalos em dias, sem passos de minutos) e fuzz ligado. Cartões ficam no IndexedDB (store `cards`, índice `due`) e em memória no `SRS`. A prévia dos intervalos é calculada uma vez por cartão e estado, então o rótulo do botão é o agendamento gravado. Cada avaliação emite `cartao_avaliado` com o cartão e o estado FSRS novo; `api/sync.js` grava em `cards` pela função SQL `gravar_card` (última escrita vence). Os 5 cartões de exemplo têm UUIDs fixos em `app.js`.
- `conteudo.js` (`window.CONT`): catálogo de disciplinas e tópicos (semente de exemplo com UUIDs fixos, gravada uma vez, flag `catalogo_semeado`), cadastro e remoção lógica, importação de PDF, TXT e MD. Stores no IndexedDB: `disciplinas`, `topicos`, `arquivos`, `trechos` (índice `arquivo_id`), `blobs` (original, apagado do aparelho depois de enviado).
- Extração: TXT e MD com UTF-8 e fallback Windows-1252, divididos em trechos de até 2500 caracteres; PDF com pdf.js 4.10.38 (build legacy ESM em `vendor/`, carregado sob demanda, `isEvalSupported:false`), um ou mais trechos por página com o número da página. PDF sem texto (escaneado) fica marcado como "sem texto", ainda sem OCR. Limites: 50 MB por arquivo e 3 milhões de caracteres de texto.
- Sincronização do catálogo: eventos `disciplina_salva`, `topico_salvo`, `arquivo_salvo`, `arquivo_trecho`, `arquivo_enviado`. `api/sync.js` grava em `disciplinas`, `topicos`, `arquivos` e `trechos` (sem chaves estrangeiras, de propósito). Os eventos têm `ts` estritamente crescente por aparelho para manter a ordem. O original vai para o bucket privado `arquivos` por URL assinada gerada em `api/upload.js` (envio direto do aparelho ao Supabase, `<id>/original.<ext>`). A remoção grava `removido_em`; o objeto no Storage não é apagado.
- IA, configuração (feito): tabela `config_ia` (linha única `principal`, RLS sem policies, GRANT à `service_role`). `api/ia.js` (POST, exige `x-token`) com ações `estado`, `testar`, `modelos`, `salvar_modelos`, `remover_token`. O token é cifrado com AES-256-GCM (`api/_lib/segredo.js`), chave derivada de `ACCESS_CODE_HASH` (trocar o código de acesso invalida o token salvo, é só cadastrar de novo). Só salva se a OpenAI aceitar; nunca volta ao navegador (a resposta traz só `configurado`, os 4 últimos caracteres e os nomes dos modelos). `api/_lib/ia/openai.js` é o adaptador do provedor (hoje só `listarModelos`, filtra modelos de texto). A lógica dos agentes de IA fica para depois.
- Painel só com o que foi registrado (decisão tomada a partir da thread de referência): sem número inventado, onde falta dado aparece um traço. Domínio por tópico em 3 estados calculados no aparelho (`S.dom[topicoId]` em `app.js`): estudado (missão com mapa concluída), revisado (cartão do tópico já aprendido, revisto com nota Bom ou Fácil), dominado (questão acertada depois de revisar). Os campos `progresso` e `situacao` da semente do catálogo são legados e não aparecem mais. Respostas ficam em `S.resp`, dias estudados em `S.dias`, descansos em `S.descansos`. O XP antigo de exemplo (840) foi descontado uma vez (`xpv`). A missão volta ao início a cada dia (`S.diaMissao`).
- Modos do dia (`MODOS`): integral, reduzida (sem discursiva), manutenção (cartões e simulado, sem conteúdo novo), descanso (registra o dia, não zera nada). Só encurtam a mesma sequência. O modo trava depois que a missão começa. Ainda não há conteúdo real por tópico: a missão do dia e os mapas continuam de exemplo até a geração por IA.
- Caderno de erros (aba do Raio-X): cada erro de V ou F e de simulado vira `S.erros` com enunciado, o que o usuário pensou, o certo e a fonte. Classificação opcional em 3 caixas (não sabia, li errado, a banca enganou) e, na terceira, o truque da banca (`TRUQUES`: trocou quem faz, trocou prazo ou número, palavra absoluta, inverteu requisito ou termo, contrariou a norma ou o padrão). Eventos `erro_registrado`, `erro_classificado`, `dia_descanso`. Raio-X (`#raiox`): domínio por disciplina, acerto (traço com menos de 5 respostas), cartões em dia, padrão dos erros ("ainda não sei" com menos de 3 classificados).
- Eventos já emitidos: `vf_resposta`, `cartao_avaliado` (payload `{cartao,nota,fsrs,revisao}`), `sim_resposta`, `etapa_concluida`, `missao_concluida`. O id do evento é a chave primária em `eventos`, então reenviar não duplica.
- Os privilégios da `service_role` nas tabelas são concedidos por migration (`grants_service_role`); tabela nova precisa de GRANT próprio, senão `/api/sync` falha com 403.
- `supabase/migrations/`: versões iguais às aplicadas no projeto (conferir com `list_migrations`).

## Decisões já tomadas
- Acesso por código na primeira visita, sem login. Barreira leve. Dados protegidos por RLS.
- IA atrás de uma camada trocável, começando por GPT. Token cadastrado em Ajustes e guardado no servidor, nunca no navegador. Sem limite mensal no app (o limite vale na própria conta da OpenAI). Dois modelos escolhidos em Ajustes: principal e reserva (fallback), listados a partir da conta.
- Offline sem perder progresso: IndexedDB local primeiro, fila de eventos com id único enviada ao Supabase quando houver rede, repetição espaçada (FSRS, `ts-fsrs`) rodando no aparelho, pedir armazenamento persistente.
- Voz em todos os campos de texto, exceto redação. Web Speech API por padrão. Sem rede: gravar o áudio, guardar localmente e transcrever depois.
- O dia de estudo é uma sequência forçada: mapa, pré-teste V ou F, cartões, mini simulado, discursiva. O usuário não escolhe a próxima etapa.
- Nenhuma pergunta se repete entre V ou F, cartões e simulado. Itens de cálculo são gerados e verificados por código.
- Sem ranking e sem sequência que zera. Patente nunca desce.
- Gamificação adulta, como missão. Nada infantil.

## Regras de interface
- Todo texto corrido justificado.
- Nenhum travessão em texto exibido.
- Fundo sempre escuro (sem opção de tema claro). Latão continua sendo a cor da ação. Quatro tons de apoio, discretos, dão sentido: azul, verde-água, violeta e rosado (variáveis `--c-*` em `theme.css`), usados nos tipos de caixa dos mapas, nas disciplinas (classes `d0` a `d5`) e nos estados de domínio.
- Mapas de conteúdo variam de composição conforme o tipo (conceito, cálculo, fluxo, e depois legislação e prazos). Misturar figuras, destaques e números grandes para aliviar o peso do texto.

## Próximos passos
1. (feito) Estado em IndexedDB com fila de sincronização.
2. (feito) Repetição espaçada nos cartões com `ts-fsrs`.
3. (feito) Cadastro de disciplinas, tópicos e upload de arquivos (PDF, TXT, MD).
4. Camada de IA trocável (token e escolha de modelos já feitos; falta a geração): gerar mapas, afirmações V ou F, cartões e simulados a partir dos arquivos, conferidos contra o texto.
5. Microfone real com transcrição, mais gravação offline.
6. Mapa de legislação e prazos como quarto tipo.
