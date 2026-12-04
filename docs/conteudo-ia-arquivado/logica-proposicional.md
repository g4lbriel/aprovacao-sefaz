# Lógica proposicional e de argumentação
*Texto de estudo elaborado para preparação, a conferir com a bibliografia. Não é o edital.*

## O que é uma proposição
Proposição é uma sentença declarativa, afirmativa ou negativa, à qual se pode atribuir um, e somente um, de dois valores lógicos: verdadeiro (V) ou falso (F). Frases interrogativas, exclamativas e imperativas não são proposições, assim como sentenças abertas (aquelas com variável, como "x + 2 = 5", que só ganham valor quando x é fixado) e paradoxos (como "Esta frase é falsa"). A frase "Salvador é a capital da Bahia" é uma proposição verdadeira. A frase "Quanto custa o ingresso?" não é proposição.

A lógica clássica se apoia em três princípios. Pelo princípio da identidade, toda proposição é igual a si mesma. Pelo princípio da não contradição, uma proposição não pode ser verdadeira e falsa ao mesmo tempo. Pelo princípio do terceiro excluído, uma proposição é verdadeira ou falsa, sem terceira possibilidade. Proposição simples (ou atômica) não contém outra proposição como parte, e proposição composta (ou molecular) é formada por proposições simples ligadas por conectivos. Uma tabela-verdade que envolve n proposições simples distintas tem 2 elevado a n linhas: 4 linhas para duas proposições e 8 linhas para três.

## Conectivos e tabelas-verdade
Os conectivos lógicos usuais são: negação (~p, "não p"), conjunção (p ∧ q, "p e q"), disjunção inclusiva (p ∨ q, "p ou q"), condicional (p → q, "se p, então q"), bicondicional (p ↔ q, "p se e somente se q") e disjunção exclusiva (p ⊻ q, "ou p ou q"). A tabela abaixo foi gerada e conferida por script.

| p | q | ~p | p ∧ q | p ∨ q | p → q | p ↔ q | p ⊻ q |
|---|---|----|-------|-------|-------|-------|-------|
| V | V | F | V | V | V | V | F |
| V | F | F | F | V | F | F | V |
| F | V | V | F | V | V | F | V |
| F | F | V | F | F | V | V | F |

A conjunção só é verdadeira quando as duas componentes são verdadeiras. A disjunção inclusiva só é falsa quando as duas componentes são falsas. A condicional só é falsa quando o antecedente (p) é verdadeiro e o consequente (q) é falso: com antecedente falso, a condicional é sempre verdadeira, qualquer que seja o consequente. A bicondicional é verdadeira quando as duas componentes têm o mesmo valor lógico. A disjunção exclusiva é verdadeira quando as componentes têm valores diferentes, ou seja, é a negação da bicondicional.

## Formas de ler a condicional
A condicional p → q admite várias redações equivalentes na linguagem comum. São todas a mesma proposição: "se p, então q"; "q, se p"; "p implica q"; "p somente se q"; "p é condição suficiente para q"; "q é condição necessária para p"; "todo p é q" (na leitura de implicação). O erro mais frequente é inverter o papel de suficiente e necessário. Em "Ter nascido em Salvador é condição suficiente para ter nascido na Bahia", a suficiência está no antecedente. Já "ter nascido na Bahia é condição necessária para ter nascido em Salvador" diz a mesma coisa, olhando pelo outro lado.

A bicondicional p ↔ q equivale a (p → q) ∧ (q → p). Lê-se também "p é condição necessária e suficiente para q" ou "p se, e somente se, q". Na prática, a bicondicional expressa que as duas proposições estão sempre juntas: ou ambas são verdadeiras, ou ambas são falsas.

## Tautologia, contradição e contingência
Tautologia é a proposição composta que é verdadeira para todas as combinações de valores das proposições simples. Contradição é a proposição composta que é falsa para todas as combinações. Contingência é a proposição composta que, na tabela-verdade, apresenta tanto V quanto F. Exemplos verificados por script: "p ∨ ~p" é tautologia; "p ∧ ~p" é contradição; "(p → q) → (~q → ~p)" é tautologia; "(p → q) ∧ p → q" (modus ponens escrito como proposição) é tautologia; "p → q" sozinha é contingência, pois vale V, F, V, V nas quatro linhas.

Uma relação importante: a proposição "A → B" é uma tautologia exatamente quando A implica logicamente B. E a proposição "A ↔ B" é uma tautologia exatamente quando A e B são logicamente equivalentes. Por isso testar validade de argumento e testar equivalência são, no fundo, testes de tautologia.

## Equivalências lógicas
Duas proposições são logicamente equivalentes quando têm a mesma tabela-verdade, isto é, assumem sempre o mesmo valor lógico. As equivalências abaixo foram todas conferidas por script e devem ser memorizadas.

- Dupla negação: ~(~p) é equivalente a p.
- Contrapositiva: p → q é equivalente a ~q → ~p.
- Condicional como disjunção: p → q é equivalente a ~p ∨ q.
- Disjunção como condicional: p ∨ q é equivalente a ~p → q.
- Bicondicional: p ↔ q é equivalente a (p → q) ∧ (q → p), e também a ~(p ⊻ q).
- Leis de De Morgan: ~(p ∧ q) é equivalente a ~p ∨ ~q; ~(p ∨ q) é equivalente a ~p ∧ ~q.
- Absorção: p ∧ (p ∨ q) é equivalente a p.
- Comutativa e associativa valem para ∧, ∨ e ↔, mas não para →.

A contrapositiva é a única reescrita da condicional que preserva o valor lógico em todos os casos. A recíproca (q → p) e a inversa (~p → ~q) NÃO são equivalentes à condicional original (conferido por script: as tabelas diferem na segunda e na terceira linhas). A recíproca e a inversa, no entanto, são equivalentes entre si, porque uma é a contrapositiva da outra.

## Negação de proposições compostas
Negar uma proposição é construir outra que tenha sempre o valor oposto. Resumo das negações mais cobradas:

- ~(p ∧ q) é "~p ∨ ~q". Exemplo: a negação de "Ana estuda e trabalha" é "Ana não estuda ou não trabalha".
- ~(p ∨ q) é "~p ∧ ~q". Exemplo: a negação de "Ana estuda ou trabalha" é "Ana não estuda e não trabalha".
- ~(p → q) é "p ∧ ~q". Exemplo: a negação de "Se chove, a rua molha" é "Chove e a rua não molha". Atenção: a negação de uma condicional NÃO é outra condicional.
- ~(p ↔ q) é "p ⊻ q", ou seja, "(p ∧ ~q) ∨ (q ∧ ~p)".
- ~(p ⊻ q) é "p ↔ q".

Para negar uma condicional cujo antecedente é composto, aplica-se a mesma regra: ~((p ∨ q) → r) é "(p ∨ q) ∧ ~r" (equivalência conferida por script). Também é comum aparecer a negação de "p ou q" na forma "nem p nem q".

## Quantificadores e suas negações
Os quantificadores universal ("todo", "qualquer", "para todo") e existencial ("algum", "existe", "pelo menos um") transformam sentenças abertas em proposições. Em lógica, "algum" significa "pelo menos um", sem excluir que sejam todos. As negações seguem uma regra simples: trocar o quantificador e negar o predicado.

- Negação de "Todo A é B": "Algum A não é B" (ou "Existe A que não é B").
- Negação de "Nenhum A é B": "Algum A é B".
- Negação de "Algum A é B": "Nenhum A é B" (ou "Todo A não é B").
- Negação de "Algum A não é B": "Todo A é B".

Um erro clássico é achar que a negação de "Todo aluno passou" é "Nenhum aluno passou". Basta que um aluno tenha sido reprovado para que a afirmação original seja falsa, então a negação correta é "Algum aluno não passou". Um contraexemplo derruba uma afirmação universal, e um exemplo basta para provar uma existencial. Num domínio finito pequeno, é possível conferir por força bruta: no conjunto {1, 2, 3, 4, 5, 6}, a afirmação "todo número é par" é falsa e "existe número não par" é verdadeira, como esperado.

## Argumentos: premissas, conclusão e validade
Argumento é um conjunto de proposições chamadas premissas, das quais se pretende derivar outra proposição, a conclusão. Um argumento é válido quando é impossível as premissas serem todas verdadeiras e a conclusão falsa. Validade é uma propriedade da forma do argumento e não depende de as premissas serem verdadeiras no mundo real. Um argumento pode ser válido com premissas falsas e pode ser inválido com premissas e conclusão verdadeiras. Um argumento válido com premissas verdadeiras é chamado de sólido (ou correto).

Para testar a validade há dois caminhos. O primeiro é a tabela-verdade: constrói-se a tabela com premissas e conclusão e procura-se alguma linha em que todas as premissas sejam V e a conclusão seja F. Se existir tal linha, o argumento é inválido, e essa linha é o contraexemplo. O segundo é o método de atribuição: supõe-se a conclusão falsa e as premissas verdadeiras e tenta-se encontrar valores consistentes. Se for impossível, o argumento é válido.

## Formas válidas e falácias
Formas válidas de argumento (todas conferidas por script):

- Modus ponens (afirmação do antecedente): p → q; p; logo q.
- Modus tollens (negação do consequente): p → q; ~q; logo ~p.
- Silogismo hipotético: p → q; q → r; logo p → r.
- Silogismo disjuntivo: p ∨ q; ~p; logo q.
- Dilema construtivo: p → q; r → s; p ∨ r; logo q ∨ s.

Falácias comuns (formas inválidas, todas com contraexemplo verificado):

- Afirmação do consequente: p → q; q; logo p. Contraexemplo: p falso e q verdadeiro. Exemplo: "Se choveu, a rua está molhada. A rua está molhada. Logo, choveu." A rua pode ter sido lavada.
- Negação do antecedente: p → q; ~p; logo ~q. Contraexemplo: p falso e q verdadeiro. Exemplo: "Se estudou, passou. Não estudou. Logo, não passou." Pode ter passado por outro motivo.

Exemplo resolvido: premissas "Se Rui viaja, Léo fica" (p → q), "Se Léo fica, Mara trabalha" (q → r) e "Mara não trabalha" (~r). Conclusão: "Rui não viaja" (~p). Por modus tollens na segunda premissa, conclui-se ~q (Léo não fica). Por modus tollens na primeira, conclui-se ~p. A tabela-verdade com 8 linhas confirma que o argumento é válido, pois não há linha com as três premissas verdadeiras e a conclusão falsa.

Os silogismos categóricos, formados por proposições com "todo", "algum" e "nenhum", costumam ser resolvidos com diagramas de conjuntos. Exemplo: "Todo auditor é concursado; algum concursado é professor; logo algum auditor é professor" é inválido, porque os professores concursados podem ser todos não auditores.

## Problemas de verdade e mentira
Nesses problemas, cada personagem diz uma frase e o enunciado informa quem sempre mente, quem sempre diz a verdade ou quantas frases são verdadeiras. O método seguro é enumerar as hipóteses de forma sistemática (por tabela ou por script) e eliminar as que geram contradição.

Exemplo resolvido 1: Ana diz "Bia mente". Bia diz "Carla mente". Carla diz "Ana e Bia mentem". Cada uma ou sempre diz a verdade, ou sempre mente. Das 8 combinações possíveis, apenas uma é consistente (conferida por script): Ana mente, Bia diz a verdade e Carla mente. Conferindo: Ana diz que Bia mente, o que é falso, coerente com Ana mentirosa. Bia diz que Carla mente, o que é verdadeiro. Carla diz que Ana e Bia mentem, o que é falso porque Bia fala a verdade, coerente com Carla mentirosa.

Exemplo resolvido 2: um, e só um, entre A, B e C é culpado. A diz "Eu não fui". B diz "A foi". C diz "Eu não fui". Sabe-se que exatamente uma das três declarações é verdadeira. Testando cada culpado possível (script): se A é culpado, há duas declarações verdadeiras (B e C); se B é culpado, há duas verdadeiras (A e C); se C é culpado, há uma só verdadeira (a de A, pois B erra ao dizer "A foi" e C mente ao dizer "Eu não fui"). Portanto o culpado é C.

Uma dica de método: procure a frase que se contradiz com outra, pois duas frases contraditórias entre si têm exatamente uma verdadeira.

## Sequências lógicas
Questões de sequência pedem o próximo termo ou o n-ésimo termo. Os padrões mais comuns são: progressão aritmética (soma de razão constante), progressão geométrica (multiplicação por razão constante), diferenças crescentes, termos de potências e a sequência de Fibonacci.

- Progressão aritmética: o termo geral é a_n = a_1 + (n - 1)·r. Para a sequência 7, 12, 17, ..., o vigésimo termo é 7 + 19·5 = 102, e a soma dos 20 primeiros é 20·(7 + 102)/2 = 1090 (conferido por script).
- Progressão geométrica: o termo geral é a_n = a_1·q elevado a (n - 1). Para 3, 6, 12, 24, ..., os próximos termos são 48 e 96.
- Quadrados mais um: 2, 5, 10, 17, 26, ... (n ao quadrado mais 1).
- Números triangulares: 1, 3, 6, 10, 15, 21, 28, ... (cada termo soma o índice ao anterior).
- Fibonacci: 1, 1, 2, 3, 5, 8, 13, 21, 34, 55, ... (cada termo é a soma dos dois anteriores).
- Letras: A, C, F, J, O, U, ... corresponde às posições 1, 3, 6, 10, 15, 21 no alfabeto, ou seja, os triangulares.

Quando a sequência não é reconhecida de imediato, calcule as diferenças entre termos consecutivos e, se necessário, as diferenças das diferenças. Se as primeiras diferenças são constantes, é progressão aritmética. Se as segundas diferenças são constantes, o termo geral é um polinômio do segundo grau.

## Lógica de argumentação em texto
Em questões com texto, a primeira tarefa é traduzir as frases para a linguagem simbólica, identificando o conectivo certo. Palavras como "mas", "porém" e "embora" funcionam como conjunção. "Ou ... ou ..." (com repetição do "ou") sinaliza disjunção exclusiva, enquanto "ou" simples é inclusivo na leitura padrão. "Só se", "somente se" e "apenas se" introduzem o consequente da condicional: "Passo somente se estudar" é "passo → estudo". Já "se e somente se" indica bicondicional.

A segunda tarefa é identificar o que a questão pede: a negação da frase, uma frase equivalente, uma conclusão que decorre das premissas ou a validade do argumento. Cada pedido tem técnica própria. Equivalência de condicional pede contrapositiva ou "~p ∨ q". Negação de condicional pede "p ∧ ~q". Conclusão a partir de premissas pede encadear silogismos e usar modus ponens e modus tollens, começando pela premissa mais simples (aquela que afirma um fato isolado), para propagar valores.

## O que a banca costuma cobrar
Em provas objetivas com cinco alternativas, o tema aparece com frequência em itens como: dada uma frase condicional, qual alternativa é equivalente (quase sempre a contrapositiva ou a forma "~p ∨ q"); qual é a negação de uma frase com "e", "ou" ou "se ... então"; qual das alternativas é uma tautologia; qual conclusão decorre de um conjunto de premissas; negação de frases com "todo", "algum" e "nenhum"; problemas de quem diz a verdade; e sequências numéricas ou de figuras. A Cesgranrio costuma redigir os enunciados em contexto concreto (pessoas, empresas, situações do trabalho) e as alternativas por vezes trazem a recíproca ou a inversa como armadilha.

## Pegadinhas comuns
- Tratar a recíproca ou a inversa como equivalente da condicional. Somente a contrapositiva é equivalente.
- Negar "Se p, então q" com outra condicional. A negação correta é "p e não q".
- Negar "Todo A é B" com "Nenhum A é B". A negação correta é "Algum A não é B".
- Esquecer de trocar "e" por "ou" (e vice-versa) ao aplicar De Morgan.
- Achar que um argumento com conclusão verdadeira é válido. Validade depende da forma, não do valor da conclusão.
- Concluir que "p → q" é falsa quando p é falsa. Com antecedente falso, a condicional é verdadeira.
- Confundir condição necessária com suficiente. Em "p → q", p é suficiente para q e q é necessária para p.
- Ler "ou" como exclusivo sem a marcação "ou ... ou ...", ou ler como inclusivo quando o enunciado diz "mas não ambos".
- Em problemas de verdade e mentira, assumir que todos mentem ou que todos falam a verdade sem checar a consistência.

## Resumo para revisão
- Proposição é sentença declarativa com valor V ou F; pergunta, ordem e sentença aberta não são proposições.
- Tabela-verdade com n proposições tem 2 elevado a n linhas.
- A condicional só é falsa em V → F. A bicondicional é V quando os valores são iguais. O ou exclusivo é V quando os valores diferem.
- Tautologia: sempre V. Contradição: sempre F. Contingência: V e F.
- p → q é equivalente a ~q → ~p e a ~p ∨ q. A recíproca e a inversa não são equivalentes.
- De Morgan: ~(p ∧ q) = ~p ∨ ~q; ~(p ∨ q) = ~p ∧ ~q.
- ~(p → q) = p ∧ ~q. ~(p ↔ q) = p ⊻ q.
- Negação de "todo" é "algum não"; negação de "nenhum" é "algum"; negação de "algum" é "nenhum".
- Argumento válido: não existe linha com premissas V e conclusão F. Modus ponens e modus tollens são válidos; afirmar o consequente e negar o antecedente são falácias.
- Verdade e mentira: enumere hipóteses e elimine as contraditórias.
- Sequências: teste PA, PG, diferenças, triangulares, quadrados e Fibonacci.

## Para conferir
- Alencar Filho, Edgard de. *Iniciação à lógica matemática*. Nobel.
- Copi, Irving M. *Introdução à lógica*. Mestre Jou.
- Mortari, Cezar A. *Introdução à lógica*. Editora UNESP.
- Gersting, Judith L. *Fundamentos matemáticos para a ciência da computação*. LTC.
- Cesgranrio (Fundação Cesgranrio): provas anteriores de Raciocínio Lógico-Matemático, para o estilo de redação dos enunciados.

Pontos marcados com `[conferir na fonte]`: nenhum. As tabelas e os exemplos numéricos foram verificados por script.
