# Análise combinatória e probabilidade
*Texto de estudo elaborado para preparação, a conferir com a bibliografia. Não é o edital.*

## Princípio fundamental da contagem
O princípio fundamental da contagem (princípio multiplicativo) diz que, se uma decisão pode ser tomada de m maneiras e, para cada uma delas, uma segunda decisão pode ser tomada de n maneiras, então as duas decisões em sequência podem ser tomadas de m · n maneiras. O princípio vale para qualquer número de etapas independentes em sequência. Exemplo: com 3 camisas e 4 calças, há 12 combinações de roupa. Uma senha numérica de 4 dígitos, com repetição permitida, admite 10 · 10 · 10 · 10 = 10.000 possibilidades. Uma placa no formato de três letras e quatro algarismos (com 26 letras disponíveis) admite 26³ · 10⁴ = 175.760.000 possibilidades.

O princípio aditivo, por sua vez, vale quando as escolhas são alternativas que não ocorrem ao mesmo tempo: se um evento pode ocorrer de m maneiras e outro, incompatível com o primeiro, de n maneiras, o total é m + n. A regra prática é: "e" (etapas sucessivas) multiplica, "ou" (casos que se excluem) soma. Em problemas com restrição, convém começar pela etapa mais restrita. Exemplo: quantos números de 3 algarismos distintos existem? O primeiro algarismo não pode ser zero (9 opções), o segundo pode ser qualquer um dos 9 restantes (incluindo o zero) e o terceiro tem 8 opções: 9 · 9 · 8 = 648, conferido por enumeração. Entre eles, os pares são 328: se o último algarismo é zero, há 9 · 8 = 72 números; se o último é 2, 4, 6 ou 8 (4 opções), o primeiro tem 8 opções (não pode ser zero nem repetir o último) e o do meio tem 8, ou seja, 4 · 8 · 8 = 256; somando, 72 + 256 = 328 (conferido por enumeração).

## Fatorial e permutações simples
O fatorial de n, escrito n!, é o produto n · (n - 1) · ... · 2 · 1, com 0! = 1 por definição. A permutação simples de n elementos distintos é o número de maneiras de ordená-los: P(n) = n!. Existem 5! = 120 maneiras de enfileirar 5 pessoas, e a enumeração por script confirma esse valor. Os anagramas de uma palavra de letras todas distintas são permutações simples: a palavra SEFAZ tem 5 letras distintas e, portanto, 120 anagramas. Se o enunciado pedir anagramas que começam por vogal, há 2 vogais possíveis (E ou A) e 4! = 24 maneiras de ordenar as demais, totalizando 48 (conferido).

## Permutação com repetição
Quando há elementos repetidos, divide-se o fatorial total pelo fatorial de cada repetição: se há n elementos, com n₁ iguais de um tipo, n₂ de outro e assim por diante, o número de permutações distintas é n!/(n₁! · n₂! · ...). A palavra ARARA tem 5 letras, com 3 A e 2 R, e 5!/(3! · 2!) = 10 anagramas. A palavra BAHIA tem 5 letras com 2 A, logo 5!/2! = 60 anagramas. A palavra CONCURSO tem 8 letras, com C repetido duas vezes e O repetido duas vezes, logo 8!/(2! · 2!) = 10.080 anagramas. Todos esses números foram conferidos listando os anagramas distintos por script.

Anagramas com letras juntas: trata-se o bloco como um único elemento. Em BAHIA, os anagramas em que os dois A ficam juntos correspondem a permutar o bloco AA com B, H e I, que são 4 elementos, logo 4! = 24 (conferido). Os anagramas de BAHIA que começam com B e terminam com A deixam livres as letras A, H e I, logo 3! = 6 (conferido). Se houver um bloco cujos elementos podem trocar de lugar entre si, multiplica-se pela permutação interna do bloco: duas pessoas específicas lado a lado numa fila de 6 pessoas formam 2 · 5! = 240 filas. As filas em que essas duas pessoas não ficam juntas são 6! - 240 = 480, pelo método do complementar (ambos conferidos por script).

## Permutação circular
Na permutação circular, o que importa é a posição relativa, e não a posição absoluta: girar todos na mesa não gera novo arranjo. O número de maneiras de dispor n elementos distintos em círculo é (n - 1)!. Seis pessoas em torno de uma mesa redonda podem se sentar de 5! = 120 maneiras (conferido por contagem de arranjos distintos a menos de rotação). Se duas pessoas específicas devem sentar lado a lado, trata-se o par como bloco: o bloco e as outras 4 pessoas formam 5 elementos, logo (5 - 1)! = 24 arranjos circulares, vezes 2 permutações internas do bloco, dando 48 (conferido). Em colares e pulseiras, que podem ser virados, as disposições simétricas são consideradas iguais e o número é (n - 1)!/2 para n maior ou igual a 3: com 5 contas distintas, são 4!/2 = 12 (conferido).

## Arranjos e combinações
O arranjo simples de n elementos tomados p a p é o número de sequências ordenadas de p elementos distintos escolhidos entre n: A(n, p) = n!/(n - p)!. Em um arranjo, a ordem importa. Exemplo: escolher presidente, vice e tesoureiro entre 8 candidatos, sem acumular cargos, dá A(8, 3) = 8 · 7 · 6 = 336. Já A(10, 3) = 720, e A(10, 4) = 5040 são as senhas de 4 dígitos sem repetição.

A combinação simples de n elementos tomados p a p é o número de subconjuntos de p elementos escolhidos entre n: C(n, p) = n!/(p! · (n - p)!). Na combinação a ordem não importa, e vale C(n, p) = A(n, p)/p!. Exemplo: C(10, 3) = 720/6 = 120. Propriedades que costumam ser cobradas: C(n, p) = C(n, n - p), por exemplo C(10, 3) = C(10, 7); a relação de Stifel C(n, p) + C(n, p + 1) = C(n + 1, p + 1), por exemplo C(5, 2) + C(5, 3) = C(6, 3); e a soma da linha n do triângulo de Pascal é 2 elevado a n, de modo que C(5, 0) + ... + C(5, 5) = 32 (conferido).

Para decidir entre arranjo e combinação, a pergunta é se trocar a ordem dos elementos escolhidos gera uma situação diferente. Escolher 3 representantes entre 10 pessoas sem funções distintas é combinação (120). Escolher presidente, vice e secretário é arranjo (720). Outras contagens clássicas: o número de diagonais de um polígono convexo de n lados é C(n, 2) - n, logo 9 no hexágono e 35 no decágono (conferido). O número de soluções inteiras não negativas de x + y + z = 10 é C(12, 2) = 66 (combinação com repetição, conferida por enumeração).

## Problemas com restrição e complementar
O método do complementar conta o total e subtrai o que não interessa. É muito útil em enunciados com "pelo menos". Exemplo 1: uma comissão de 4 pessoas é escolhida entre 6 homens e 5 mulheres, com pelo menos 2 mulheres. O total é C(11, 4) = 330. Saem os casos sem mulher, C(6, 4) = 15, e com exatamente 1 mulher, 5 · C(6, 3) = 100. Restam 330 - 15 - 100 = 215 comissões (conferido por enumeração).

Exemplo 2: quantas senhas de 4 dígitos têm pelo menos um dígito repetido? O total é 10⁴ = 10.000 e as senhas sem repetição são 10 · 9 · 8 · 7 = 5040. Logo são 10.000 - 5040 = 4960 (conferido). Em casos com "no máximo" ou "pelo menos", conte pelo complemento quando houver menos casos a excluir do que a incluir. Em restrições do tipo "A não pode ficar ao lado de B", conte o total e subtraia os casos em que ficam juntos (como no exemplo da fila de 6).

## Binômio de Newton
O desenvolvimento de (x + y) elevado a n é a soma, para k de 0 a n, de C(n, k) · x^(n-k) · y^k. O termo geral, de índice k + 1, é T(k+1) = C(n, k) · x^(n-k) · y^k. O desenvolvimento tem n + 1 termos. Os coeficientes binomiais são as linhas do triângulo de Pascal: para n = 4, são 1, 4, 6, 4, 1. A soma dos coeficientes de (ax + b) elevado a n é obtida fazendo x = 1, resultando em (a + b) elevado a n; em particular, a soma dos coeficientes binomiais é 2 elevado a n. Exemplo: em (x + 2) elevado a 5, o coeficiente de x² é C(5, 2) · 2³ = 10 · 8 = 80, e a soma de todos os coeficientes é 3⁵ = 243 (ambos conferidos). Em (2x - 1) elevado a 4, a soma dos coeficientes é (2 - 1)⁴ = 1, e os coeficientes são 16, -32, 24, -8 e 1. Em (x + y) elevado a 6, o termo central (k = 3) tem coeficiente C(6, 3) = 20.

## Probabilidade: conceitos básicos
Experimento aleatório é aquele cujo resultado não pode ser previsto com certeza, embora se conheçam os resultados possíveis. O espaço amostral Ω é o conjunto de todos os resultados possíveis. Evento é um subconjunto do espaço amostral. Quando os resultados são equiprováveis, a probabilidade de um evento A é P(A) = n(A)/n(Ω), isto é, casos favoráveis sobre casos possíveis. A probabilidade é sempre um número entre 0 e 1 (ou entre 0% e 100%). O evento impossível tem probabilidade 0 e o evento certo tem probabilidade 1. Em um lançamento de dado honesto, Ω = {1, 2, 3, 4, 5, 6}, e a probabilidade de sair número par é 3/6 = 1/2.

A probabilidade do evento complementar é P(A^c) = 1 - P(A). A regra do complementar é muito útil em "pelo menos um". Em 3 lançamentos de moeda honesta, a probabilidade de sair pelo menos uma cara é 1 - (1/2)³ = 7/8. Em 4 lançamentos de um dado, a probabilidade de sair pelo menos um 6 é 1 - (5/6)⁴ = 671/1296, cerca de 51,77% (conferidos).

## Regra da soma e regra do produto
Regra da soma (união de eventos): P(A ∪ B) = P(A) + P(B) - P(A ∩ B). Se A e B são mutuamente exclusivos (não ocorrem juntos), P(A ∩ B) = 0 e P(A ∪ B) = P(A) + P(B). Exemplo: ao lançar um dado, a probabilidade de sair par ou múltiplo de 3 é 3/6 + 2/6 - 1/6 = 4/6 = 2/3, pois o 6 é par e múltiplo de 3 (conferido). Ao sortear uma carta de um baralho de 52, a probabilidade de ser ás ou copas é 4/52 + 13/52 - 1/52 = 16/52 = 4/13.

Regra do produto (interseção de eventos): P(A ∩ B) = P(A) · P(B | A). Se os eventos são independentes, P(A ∩ B) = P(A) · P(B). Exemplo com independência: a probabilidade de sair cara três vezes seguidas numa moeda honesta é (1/2)³ = 1/8. Exemplo sem reposição: uma urna tem 5 bolas vermelhas e 3 azuis, e se retiram duas bolas sem reposição. A probabilidade de as duas serem vermelhas é (5/8) · (4/7) = 20/56 = 5/14, o mesmo valor que C(5, 2)/C(8, 2). Com reposição, seria (5/8)² = 25/64. A probabilidade de as duas bolas terem cores diferentes é 5 · 3/C(8, 2) = 15/28 (todos conferidos por script).

## Probabilidade condicional e independência
A probabilidade condicional de A dado que B ocorreu é P(A | B) = P(A ∩ B)/P(B), com P(B) maior que zero. Ela restringe o espaço amostral ao evento B. Exemplo: dois dados são lançados, e sabe-se que o primeiro deu número par. A probabilidade de a soma ser 8 é 3/18 = 1/6, pois, entre as 18 combinações com primeiro dado par, três somam 8: (2, 6), (4, 4) e (6, 2). Outro exemplo clássico: uma família tem 3 filhos. Sabendo que há pelo menos um menino (7 das 8 combinações), a probabilidade de haver exatamente dois meninos é 3/7 (conferido por enumeração).

Dois eventos A e B são independentes quando P(A ∩ B) = P(A) · P(B), ou seja, quando P(A | B) = P(A). Por exemplo, se P(A) = 0,5, P(B) = 0,4 e P(A ∩ B) = 0,2, então P(A | B) = 0,2/0,4 = 0,5 e os eventos são independentes. Dois eventos mutuamente exclusivos com probabilidades positivas NUNCA são independentes, porque a ocorrência de um torna o outro impossível. Para eventos independentes, P(A ∪ B) = 1 - P(A^c) · P(B^c): com P(A) = 1/2 e P(B) = 1/3, resulta 1 - (1/2)(2/3) = 2/3.

## Teorema da probabilidade total e de Bayes
Se os eventos B₁, B₂, ..., Bₙ formam uma partição do espaço amostral (são disjuntos e sua união é Ω), vale a probabilidade total: P(A) = Σ P(Bᵢ) · P(A | Bᵢ). O teorema de Bayes inverte a condicional: P(Bⱼ | A) = P(Bⱼ) · P(A | Bⱼ)/P(A). Exemplo: uma fábrica tem duas máquinas. A máquina A produz 60% das peças, com 2% de defeituosas. A máquina B produz 40%, com 5% de defeituosas. A probabilidade de uma peça escolhida ao acaso ser defeituosa é 0,6 · 0,02 + 0,4 · 0,05 = 0,032. Dado que a peça é defeituosa, a probabilidade de ter vindo da máquina A é 0,012/0,032 = 3/8 = 37,5%, e de ter vindo da B é 5/8 = 62,5% (conferido). Note que a máquina A produz mais peças, mas a defeituosa tem mais chance de ter vindo da B por causa da taxa de defeito maior.

## Distribuição binomial e esperança
A distribuição binomial descreve o número de sucessos em n tentativas independentes, cada uma com a mesma probabilidade p de sucesso. A probabilidade de exatamente k sucessos é C(n, k) · p^k · (1 - p)^(n-k). Exemplo 1: em 5 lançamentos de moeda honesta, a probabilidade de exatamente 3 caras é C(5, 3)/2⁵ = 10/32 = 5/16. Exemplo 2: um candidato acerta cada questão com probabilidade 0,8 em 4 questões independentes. A probabilidade de acertar exatamente 3 é C(4, 3) · 0,8³ · 0,2 = 0,4096, e a de acertar pelo menos 3 é 0,4096 + 0,8⁴ = 0,4096 + 0,4096 = 0,8192 (conferidos). A esperança (valor esperado) de uma binomial é n · p.

A esperança matemática de uma variável aleatória discreta é a soma dos valores multiplicados por suas probabilidades: E(X) = Σ x · P(X = x). Ela representa a média de longo prazo. Para um dado honesto, E = (1 + 2 + ... + 6)/6 = 3,5. Para a soma de dois dados, E = 7, que é a soma das esperanças (a esperança da soma é a soma das esperanças, independentemente de independência). Num jogo em que se ganha R$ 10,00 com probabilidade 0,2 e se perde R$ 3,00 com probabilidade 0,8, a esperança é 10 · 0,2 - 3 · 0,8 = -0,40, ou seja, perde-se em média R$ 0,40 por jogada. Um jogo é "justo" quando a esperança do ganho líquido é zero. Em loterias do tipo escolher 6 dezenas entre 60, há C(60, 6) = 50.063.860 combinações possíveis, e a chance de uma aposta simples é 1 em 50.063.860.

## O que a banca costuma cobrar
Em provas de cinco alternativas, os assuntos mais frequentes são: contagem de senhas, placas e números com restrição; anagramas (inclusive com letras repetidas e com letras juntas); comissões com condição do tipo "pelo menos"; probabilidade de eventos com dados, moedas, urnas e baralho; probabilidade condicional em situações de tabela de dupla entrada; probabilidade de "pelo menos um" pelo complementar; e esperança em jogos simples. A Cesgranrio costuma deixar o resultado em fração ou porcentagem e inclui como distratores os valores que resultam de confundir arranjo com combinação ou com reposição e sem reposição.

## Pegadinhas comuns
- Confundir arranjo (ordem importa) com combinação (ordem não importa).
- Esquecer de dividir pelas repetições nos anagramas de palavras com letras repetidas.
- Usar n! em vez de (n - 1)! em mesas circulares, ou esquecer a permutação interna do bloco.
- Somar probabilidades de eventos independentes quando o enunciado pede a ocorrência simultânea (que se multiplica).
- Tratar eventos sem reposição como se fossem independentes, mantendo as probabilidades originais na segunda retirada.
- Esquecer de subtrair P(A ∩ B) na regra da soma quando os eventos não são exclusivos.
- Confundir eventos independentes com mutuamente exclusivos.
- Confundir P(A | B) com P(B | A), o erro central do teorema de Bayes.
- Em "pelo menos um", fazer a conta direta com muitos casos em vez do complementar.
- Esquecer que o primeiro algarismo de um número não pode ser zero.

## Resumo para revisão
- Etapas sucessivas multiplicam; casos alternativos somam.
- P(n) = n!. Com repetição: n!/(n₁! n₂! ...). Circular: (n - 1)!.
- A(n, p) = n!/(n - p)! (ordem importa). C(n, p) = n!/(p!(n - p)!) (ordem não importa). C(n, p) = C(n, n - p).
- Complementar na contagem: total menos o que não interessa. Útil em "pelo menos".
- Binômio: termo geral C(n, k) x^(n-k) y^k; n + 1 termos; soma dos coeficientes de (ax + b)^n é (a + b)^n.
- P(A) = favoráveis/possíveis (equiprováveis). P(A^c) = 1 - P(A).
- P(A ∪ B) = P(A) + P(B) - P(A ∩ B). P(A ∩ B) = P(A) · P(B | A).
- Independentes: P(A ∩ B) = P(A) · P(B). Exclusivos com probabilidade positiva não são independentes.
- Bayes: P(B | A) = P(B) P(A | B)/P(A). Binomial: C(n, k) p^k (1 - p)^(n-k). Esperança: Σ x · P(x); da binomial, n p.

## Para conferir
- Morgado, Augusto C.; Carvalho, João B. P. de; Carvalho, Paulo C. P.; Fernandez, Pedro. *Análise combinatória e probabilidade*. SBM.
- Iezzi, Gelson et al. *Fundamentos de matemática elementar*, vol. 5 (combinatória e probabilidade). Atual Editora.
- Santos, José Plínio O.; Mello, Margarida P.; Murari, Idani T. C. *Introdução à análise combinatória*. Ciência Moderna.
- Bussab, Wilton; Morettin, Pedro. *Estatística básica*. Saraiva.
- Ross, Sheldon. *Probabilidade: um curso moderno com aplicações*. Bookman.

Pontos marcados com `[conferir na fonte]`: nenhum. Todos os exemplos numéricos foram verificados por script.
