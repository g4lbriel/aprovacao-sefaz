# prioridade.json: formato e como atualizar

`prioridade.json` (raiz do site) diz o peso estimado de cada tópico do catálogo. O planejador (`prioridade.js`, função `escolher`, chamada por `alvo()` em `app.js`) e o Edital leem esse arquivo. Tudo é provisório até sair o edital de 2026.

O arquivo é gerado por `node tools/gerar-prioridade.js [pasta com os frequencia-*.json]` (sem argumento, procura em `docs/`). Dá para editar à mão, mas rodar o gerador de novo sobrescreve. Para conferir se o arquivo ainda bate com o gerador: `node tools/gerar-prioridade.js --verificar`.

## Estrutura

```
{
 "versao": 1,
 "provisorio": true,                   // false só quando vier do edital de 2026
 "atualizado_em": "2026-12-03",
 "referencia": { "edital", "fonte", "nota" },
 "parametros": { "nucleo_alvo": 0.8, "cauda_fora": 0.05, "k_prior": 10 },
 "total_pontos": 175,
 "disciplinas": [ { "id", "nome", "itens", "peso_item", "pontos", "fonte", "no_catalogo" } ],
 "frequencia": { "arquivos": [], "provas_analisadas": [ { "arquivo", "provas", "questoes_classificadas", "fonte" } ] },
 "sem_topico_no_catalogo": [ { "nome", "disciplina", "disciplina_edital", "questoes", "provas", "no_edital_2022", "fonte" } ],
 "topicos": { "<topico_id do catálogo>": { ... } }
}
```

- `disciplinas`: FATO do edital de referência (Sefaz-BA 2022, item 10.1). `pontos` = itens x peso do item. Só é mostrado na tela o que está aqui. Disciplina com `no_catalogo: false` não tem tópico no site; entra só para o total de 175 pontos. Hoje todas têm (a atualização `ementa_v2` do catálogo criou os tópicos de Direito Constitucional, Direito Administrativo, Estatística e Igualdade Racial e de Gênero).
- `topicos`, por chave `topico_id` (UUID do catálogo, o mesmo de `conteudo.js` e de `conteudo/manifest.json`):
  - `peso` (0 a 100): relevância estimada. É o único número que o app lê para decidir. O maior peso vale 100.
  - `prioridade`: `nucleo`, `complementar` ou `fora_do_foco`. É o resultado do cálculo, gravado para leitura humana. O app recalcula a partir de `peso`, então este campo não manda.
  - `forcar` (opcional, escrito à mão): `nucleo`, `complementar` ou `fora_do_foco`. Vence o cálculo. O gerador preserva este campo quando roda de novo.
  - `motivo`, `fonte`, `confianca` (`baixa`, `media`, `alta`), mais os campos de apoio do gerador (`itens_anexo_i`, `prior`, `questoes_observadas`, `provas_com_o_assunto`, `share`, `pontos`).
- Tópico que não está em `topicos` (criado depois pelo usuário) é tratado como médio: peso na mediana, complementar. Nunca quebra nada. Sem `prioridade.json` carregado, o planejador mantém o comportamento antigo (cobertura em ordem do catálogo).

## Fórmula do peso

1. Pontos da disciplina: fato do edital (`itens x peso_item`).
2. Parte a priori de cada tópico dentro da disciplina: `prior = itens_do_topico / soma_dos_itens_dos_tópicos_da_disciplina_no_catálogo`. Os itens são os assuntos listados no Anexo I que o tópico cobre, contados à mão (estimativa, confiança baixa).
3. Frequência observada (arquivos `docs/frequencia-*.json`):
   - `q` do tópico = questões das entradas com o `topico_id` dele. Entradas com a mesma chave (assunto + disciplina da prova) em dois arquivos contam uma vez (vale o maior valor, porque os escopos se sobrepõem); chaves diferentes somam (ex.: Gestão de projetos aparece como Informática e como Gestão Organizacional).
   - `Q` da disciplina = soma de `q` dos tópicos dela no catálogo + questões de assuntos do edital que ainda NÃO têm tópico no catálogo (`topico_id` nulo, disciplina conhecida). Assunto cuja observação diz "fora do edital" ou "sem aderência ao edital" (ERP/SAP, IHC, IA, governo digital) e disciplinas que não são do cargo (economia, matemática financeira, contabilidade pública) ficam fora da conta.
   - `share = (K x prior + q) / (K + Q)`, com `K = 10` (o a priori vale como 10 questões observadas). Sem frequência, `Q = 0` e `share = prior`. Os `share` dos tópicos do catálogo somam menos de 1 quando há questões sem tópico no catálogo: o resto são pontos que o plano não consegue agendar (`questoes_sem_topico_no_catalogo` na disciplina).
4. `pontos_do_topico = pontos_da_disciplina x share`.
5. `peso = 100 x pontos_do_topico / maior_pontos_entre_todos_os_tópicos`, com uma casa decimal.
6. `confianca`: `baixa` com menos de 30 questões na disciplina; `media` a partir de 30. Nunca `alta`: só existe uma prova do cargo-alvo (Sefaz-BA TI 2022, FGV) e o resto é de outros cargos da Cesgranrio.
7. Regras que nunca deixam um tópico fora do foco (se a cauda o pegar, o gerador grava `forcar: "complementar"` e diz o motivo no `motivo`): (a) o tópico teve questão na prova do cargo-alvo (tabela `NA_PROVA_ALVO`); (b) o assunto consta no Anexo I de 2022 (`itens_anexo_i` maior que 0); (c) teve 10 questões ou mais nas provas analisadas (`MIN_FREQ_FORA`).
8. Tópico com `itens_anexo_i` 0 não está no Anexo I de 2022 (veio de provas de outras bancas, por exemplo Planejamento e estratégia): o `prior` é 0 e o peso sai só da frequência observada.
9. Os arquivos `docs/frequencia-*.json` foram levantados antes dos tópicos novos, então muitos assuntos vêm com `topico_id` nulo. O gerador liga cada assunto ao tópico certo pelas tabelas `ASSUNTO_TOPICO` (nome do assunto para tópico; vários assuntos no mesmo tópico somam), `DISC_INTEIRA` (disciplina tratada como um tópico só: toda questão dela conta) e `REDIRECIONAR` (assunto contado na disciplina errada). `DESMEMBRAR` tira de um tópico um subtema que ganhou tópico próprio (testes de software saiu de Engenharia de software). Assunto sem ligação continua em `sem_topico_no_catalogo`.

`sem_topico_no_catalogo` no JSON lista os assuntos com questões que não têm tópico (nome, disciplina, questões, provas, `no_edital_2022`). O app só mostra os maiores no Edital; nenhum tópico é criado sozinho. Para criar um tópico novo: UUID v4 fixo em `ATUALIZACOES` de `conteudo.js` (atualização versionada do catálogo, com flag nova, para os aparelhos que já têm catálogo; ver a seção 4 de `docs/ementa-completa.md`), linha em `TOP` e, se houver frequência, em `ASSUNTO_TOPICO` no gerador, e depois o conteúdo.

O edital de 2022 (PMBOK 5, ITIL v4, COBIT 5) não pode ser assumido para 2026-2027: versões e blocos podem mudar.

## Núcleo, complementar e fora do foco

Calculado em `PRIO.classificar` a partir de `peso`:
- Núcleo: tópicos de maior peso até a soma ficar o mais perto possível de 80% do peso total (`nucleo_alvo`). Empates nunca se dividem: o grupo inteiro entra ou fica fora.
- Fora do foco: a cauda de menor peso (tópicos com peso 0 sempre), enquanto a soma dela não passar de 5% do total (`cauda_fora`). Nunca entra sozinho na missão.
- Complementar: o resto.

## Como outros agentes atualizam quando chegarem mais provas

1. Gere ou atualize `docs/frequencia-informatica.json` e `docs/frequencia-outras-disciplinas.json` (campos `topico_id`, `questoes`, `provas`, `disciplina`, `observacao`, e no topo `provas_analisadas` e `total_questoes_classificadas`). Use o `topico_id` do catálogo quando existir; sem ele, a contagem entra só como assunto sem tópico.
2. Rode `node tools/gerar-prioridade.js` na raiz do repositório e revise o `git diff` de `prioridade.json` (confira quais tópicos mudaram de classe).
3. Rode `PORT=4400 ./testes/rodar.sh t5 t11` e, se mudou a lista de tópicos ou o catálogo, a suíte inteira.
4. Quando sair o edital de 2026: troque a tabela `DISC` e a contagem de itens `TOP` em `tools/gerar-prioridade.js` e ponha `provisorio: false` somente se os pontos vierem do edital novo.
5. Se o catálogo ganhar um tópico com UUID fixo, acrescente-o em `TOP` no gerador e em `ATUALIZACOES` de `conteudo.js` (com flag nova, `ementa_v3` e assim por diante). Testes: `t14` (atualização do catálogo) e `t11` (contagens).
