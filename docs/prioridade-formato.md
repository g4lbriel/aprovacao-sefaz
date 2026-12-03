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
 "frequencia": { "arquivos": [], "provas_analisadas": 0, "questoes_classificadas": 0 },
 "topicos": { "<topico_id do catálogo>": { ... } }
}
```

- `disciplinas`: FATO do edital de referência (Sefaz-BA 2022, item 10.1). `pontos` = itens x peso do item. Só é mostrado na tela o que está aqui. Disciplinas com `no_catalogo: false` não têm tópico no site (Direito Constitucional, Direito Administrativo, Estatística, Igualdade Racial); entram só para o total de 175 pontos.
- `topicos`, por chave `topico_id` (UUID do catálogo, o mesmo de `conteudo.js` e de `conteudo/manifest.json`):
  - `peso` (0 a 100): relevância estimada. É o único número que o app lê para decidir. O maior peso vale 100.
  - `prioridade`: `nucleo`, `complementar` ou `fora_do_foco`. É o resultado do cálculo, gravado para leitura humana. O app recalcula a partir de `peso`, então este campo não manda.
  - `forcar` (opcional, escrito à mão): `nucleo`, `complementar` ou `fora_do_foco`. Vence o cálculo. O gerador preserva este campo quando roda de novo.
  - `motivo`, `fonte`, `confianca` (`baixa`, `media`, `alta`), mais os campos de apoio do gerador (`itens_anexo_i`, `prior`, `questoes_observadas`, `provas_com_o_assunto`, `share`, `pontos`).
- Tópico que não está em `topicos` (criado depois pelo usuário) é tratado como médio: peso na mediana, complementar. Nunca quebra nada. Sem `prioridade.json` carregado, o planejador mantém o comportamento antigo (cobertura em ordem do catálogo).

## Fórmula do peso

1. Pontos da disciplina: fato do edital (`itens x peso_item`).
2. Parte a priori de cada tópico dentro da disciplina: `prior = itens_do_topico / soma_dos_itens_dos_tópicos_da_disciplina_no_catálogo`. Os itens são os assuntos listados no Anexo I que o tópico cobre, contados à mão (estimativa, confiança baixa).
3. Se houver frequência observada: `share = (K x prior + q) / (K + Q)`, em que `q` são as questões classificadas no tópico (campo `questoes` dos arquivos `docs/frequencia-*.json`, casando pelo `topico_id`), `Q` é a soma de `q` dos tópicos da mesma disciplina no catálogo e `K = 10` (o a priori vale como 10 questões observadas). Sem frequência, `share = prior`. Os `share` de uma disciplina somam 1.
4. `pontos_do_topico = pontos_da_disciplina x share`.
5. `peso = 100 x pontos_do_topico / maior_pontos_entre_todos_os_tópicos`, com uma casa decimal.
6. `confianca`: `baixa` sem frequência; `media` com `Q >= 30` na disciplina; `alta` com `Q >= 100` e pelo menos 8 provas analisadas.

Questões da frequência cujo `topico_id` é nulo (assunto que não tem tópico no catálogo) ficam fora do cálculo e aparecem só como aviso do gerador.

## Núcleo, complementar e fora do foco

Calculado em `PRIO.classificar` a partir de `peso`:
- Núcleo: tópicos de maior peso até a soma ficar o mais perto possível de 80% do peso total (`nucleo_alvo`). Empates nunca se dividem: o grupo inteiro entra ou fica fora.
- Fora do foco: a cauda de menor peso (tópicos com peso 0 sempre), enquanto a soma dela não passar de 5% do total (`cauda_fora`). Nunca entra sozinho na missão.
- Complementar: o resto.

## Como outros agentes atualizam quando chegarem mais provas

1. Gere ou atualize `docs/frequencia-informatica.json` e `docs/frequencia-outras-disciplinas.json` (campos `topico_id`, `questoes`, `provas`, e no topo `provas_analisadas` e `total_questoes_classificadas`). Use sempre o `topico_id` do catálogo; sem ele, a contagem não entra no peso.
2. Rode `node tools/gerar-prioridade.js` na raiz do repositório e revise o `git diff` de `prioridade.json` (confira quais tópicos mudaram de classe).
3. Rode `PORT=4400 ./testes/rodar.sh t5 t11` e, se mudou a lista de tópicos ou o catálogo, a suíte inteira.
4. Quando sair o edital de 2026: troque a tabela `DISC` e a contagem de itens `TOP` em `tools/gerar-prioridade.js` e ponha `provisorio: false` somente se os pontos vierem do edital novo.
5. Se o catálogo ganhar um tópico com UUID fixo, acrescente-o em `TOP` no gerador.
