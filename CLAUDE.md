# aprovacao-sefaz

Plataforma de estudo pessoal do Gabriel para o concurso Sefaz-BA 2026-2027, cargo Agente de Tributos Estaduais, área TI, banca Cesgranrio (edital ainda não publicado). Uso principal: Chrome no tablet Android, também no celular. Mobile first.

## Estado atual
- Site estático no Vercel (projeto `aprovacao-sefaz`, deploy automático a cada push na `main`).
- Supabase (projeto `ojpqllbzfvdcwurgwdkg`, us-east-1): tabelas `eventos`, `estado`, `cards`, com RLS ligado e sem policies. Acesso só por service role em funções do servidor.
- `index.html`, `base.css`, `theme.css`, `gate.css`, `gate.js`, `app.js`: protótipo navegável do tema "Operação" (grafite, latão, serifa para texto de estudo). Todo o conteúdo é de exemplo. Microfone, upload e correção por IA são simulados.
- `api/unlock.js`: valida o código de acesso contra a variável `ACCESS_CODE_HASH` (sha256, já configurada no Vercel). O código nunca vai para o repositório.
- `sw.js` e `manifest.webmanifest`: PWA com cache do shell para abrir offline.

## Decisões já tomadas
- Acesso por código na primeira visita, sem login. Barreira leve. Dados protegidos por RLS.
- IA atrás de uma camada trocável, começando por GPT. Token cadastrado em Ajustes e guardado no servidor, nunca no navegador. Modelo e orçamento mensal ainda em aberto.
- Offline sem perder progresso: IndexedDB local primeiro, fila de eventos com id único enviada ao Supabase quando houver rede, repetição espaçada (FSRS, `ts-fsrs`) rodando no aparelho, pedir armazenamento persistente.
- Voz em todos os campos de texto, exceto redação. Web Speech API por padrão. Sem rede: gravar o áudio, guardar localmente e transcrever depois.
- O dia de estudo é uma sequência forçada: mapa, pré-teste V ou F, cartões, mini simulado, discursiva. O usuário não escolhe a próxima etapa.
- Nenhuma pergunta se repete entre V ou F, cartões e simulado. Itens de cálculo são gerados e verificados por código.
- Sem ranking e sem sequência que zera. Patente nunca desce.
- Gamificação adulta, como missão. Nada infantil.

## Regras de interface
- Todo texto corrido justificado.
- Nenhum travessão em texto exibido.
- Mapas de conteúdo variam de composição conforme o tipo (conceito, cálculo, fluxo, e depois legislação e prazos). Misturar figuras, destaques e números grandes para aliviar o peso do texto.

## Próximos passos
1. Trocar o estado em localStorage por IndexedDB com fila de sincronização para o Supabase (função de servidor com service role).
2. Repetição espaçada nos cartões com `ts-fsrs`.
3. Cadastro de disciplinas, tópicos e upload de arquivos (PDF, TXT, MD).
4. Camada de IA trocável: gerar mapas, afirmações V ou F, cartões e simulados a partir dos arquivos, conferidos contra o texto.
5. Microfone real com transcrição, mais gravação offline.
6. Mapa de legislação e prazos como quarto tipo.
