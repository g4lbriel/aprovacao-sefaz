# Conjuntos, razão, porcentagem, juros, médias e estatística básica
*Texto de estudo elaborado para preparação, a conferir com a bibliografia. Não é o edital.*

## Conjuntos: notação e relações
Conjunto é uma coleção de elementos bem definida. Escreve-se a ∈ A quando o elemento a pertence ao conjunto A, e a ∉ A quando não pertence. A pertinência liga elemento a conjunto. Já a inclusão liga conjunto a conjunto: A ⊂ B (A está contido em B) quando todo elemento de A também é elemento de B. O conjunto vazio, indicado por ∅ ou { }, está contido em qualquer conjunto. O erro típico é escrever 2 ⊂ {1, 2, 3}, que mistura os dois símbolos: o correto é 2 ∈ {1, 2, 3} e {2} ⊂ {1, 2, 3}. Também vale lembrar que {∅} não é vazio, pois tem um elemento (o próprio conjunto vazio).

Dois conjuntos são iguais quando têm exatamente os mesmos elementos, ou seja, A ⊂ B e B ⊂ A. Um conjunto com n elementos tem 2 elevado a n subconjuntos. Com n = 4, são 16 subconjuntos, dos quais 15 são não vazios e 15 são próprios (todos, exceto o próprio conjunto). Esse valor foi conferido por enumeração.

## Operações com conjuntos
A união A ∪ B reúne os elementos que estão em A, em B ou em ambos. A interseção A ∩ B contém os elementos comuns. A diferença A - B contém os elementos de A que não estão em B. O complementar de A em relação a um universo U, escrito A^c ou U - A, contém os elementos do universo que não estão em A. Dois conjuntos cuja interseção é vazia são chamados disjuntos. Valem as leis de De Morgan para conjuntos: o complementar da união é a interseção dos complementares, e o complementar da interseção é a união dos complementares.

Para contar elementos, a fórmula com dois conjuntos é n(A ∪ B) = n(A) + n(B) - n(A ∩ B). Com três conjuntos, vale n(A ∪ B ∪ C) = n(A) + n(B) + n(C) - n(A ∩ B) - n(A ∩ C) - n(B ∩ C) + n(A ∩ B ∩ C). A soma simples conta duas vezes os elementos das interseções, por isso se subtrai, e depois se soma a tripla, que foi subtraída vezes demais.

Exemplo resolvido com dois conjuntos: numa turma de 100 pessoas, 60 estudam inglês, 45 estudam espanhol e 20 estudam os dois idiomas. A união tem 60 + 45 - 20 = 85 pessoas, então 100 - 85 = 15 não estudam nenhum idioma. Quem estuda só inglês são 60 - 20 = 40, e só espanhol são 45 - 20 = 25. O resultado foi conferido construindo os conjuntos por script.

Exemplo com três conjuntos: n(A) = 40, n(B) = 35, n(C) = 30, n(A ∩ B) = 15, n(A ∩ C) = 10, n(B ∩ C) = 12 e n(A ∩ B ∩ C) = 5. A união tem 40 + 35 + 30 - 15 - 10 - 12 + 5 = 73 elementos. Pelo método do diagrama, preenche-se de dentro para fora: a região tripla tem 5; só A e B tem 15 - 5 = 10; só A e C tem 10 - 5 = 5; só B e C tem 12 - 5 = 7; só A tem 40 - 10 - 5 - 5 = 20; só B tem 35 - 10 - 7 - 5 = 13; só C tem 30 - 5 - 7 - 5 = 13. A soma das sete regiões é 73, igual ao resultado da fórmula (conferido por script). Em questões de diagrama, o caminho seguro é sempre começar pela interseção de todos os conjuntos e trabalhar para fora.

## Razão e proporção
Razão entre dois números a e b (com b diferente de zero) é o quociente a/b. Proporção é a igualdade entre duas razões: a/b = c/d, o que equivale a a·d = b·c (propriedade fundamental, produto dos meios igual ao produto dos extremos). Grandezas diretamente proporcionais variam no mesmo sentido, com razão constante. Grandezas inversamente proporcionais variam em sentidos opostos, com produto constante.

Divisão proporcional direta: dividir 960 em partes proporcionais a 3, 5 e 8. A soma das partes é 16, cada parte vale 960/16 = 60, e as quantias são 180, 300 e 480 (soma 960, conferida). Na divisão inversamente proporcional, dividem-se as partes proporcionalmente aos inversos dos números dados. Exemplo de proporção simples: se x/12 = 15/9, então x = 12·15/9 = 20.

## Regra de três simples e composta
A regra de três simples relaciona duas grandezas. Se forem diretamente proporcionais, multiplica-se em cruz. Se forem inversamente proporcionais, inverte-se uma das razões. Exemplo direto: 5 kg custam R$ 35,00, então 12 kg custam 35·12/5 = R$ 84,00. Exemplo inverso: 8 máquinas fazem um serviço em 6 dias, então 12 máquinas fazem o mesmo serviço em 8·6/12 = 4 dias.

Na regra de três composta há três ou mais grandezas. O método é comparar cada grandeza com aquela que contém a incógnita, decidindo se a relação é direta ou inversa, e multiplicar as razões. Exemplo: 5 operários, trabalhando 8 horas por dia, constroem 200 m de muro em 10 dias. Quantos dias levam 8 operários, trabalhando 5 horas por dia, para construir 320 m? Mais operários, menos dias (inversa); menos horas por dia, mais dias (inversa); mais muro, mais dias (direta). Logo, dias = 10 · (5/8) · (8/5) · (320/200) = 16 dias (conferido por script).

## Porcentagem
Porcentagem é uma razão de denominador 100: 25% é 25/100 ou 0,25. Calcular p% de um valor V é multiplicar V por p/100. O valor depois de um aumento de p% é V·(1 + p/100), e depois de um desconto de p% é V·(1 - p/100). Esses fatores multiplicativos permitem resolver sucessões de aumentos e descontos com uma só conta.

Aumentos e descontos sucessivos não se somam: multiplicam-se os fatores. Um aumento de 20% seguido de um desconto de 20% dá fator 1,2 · 0,8 = 0,96, ou seja, uma queda líquida de 4%. Dois descontos sucessivos de 10% e 20% dão fator 0,9 · 0,8 = 0,72, desconto total de 28% (e não 30%). Três aumentos sucessivos de 10% dão 1,1 elevado a 3, igual a 1,331, aumento total de 33,1%.

Porcentagem de porcentagem também é produto: 30% de 40% de 500 é 500 · 0,4 · 0,3 = 60. A variação percentual é (valor final - valor inicial) / valor inicial. De 80 para 100, a variação é +25%. De 100 para 80, a variação é -20%. A assimetria acontece porque a base de cálculo muda. Para achar o valor original após um aumento, divide-se pelo fator: se um produto custa R$ 336,00 depois de um aumento de 12%, o preço anterior era 336/1,12 = R$ 300,00. Para achar a diferença em pontos percentuais, subtrai-se uma taxa da outra: passar de 8% para 10% é aumento de 2 pontos percentuais, o que representa variação relativa de 25%.

Lucro sobre o custo e lucro sobre a venda são coisas diferentes. Com custo de R$ 80,00 e lucro de 25% sobre o custo, o preço de venda é 80 · 1,25 = R$ 100,00. Com lucro de 25% sobre o preço de venda, o preço é 80/0,75, que dá aproximadamente R$ 106,67.

## Juros simples
Juros são a remuneração do capital emprestado. No regime de juros simples, os juros incidem sempre sobre o capital inicial C: J = C · i · n, e o montante é M = C + J = C · (1 + i · n). A taxa i e o tempo n precisam estar na mesma unidade. Em juros simples, taxas proporcionais são também equivalentes: 18% ao ano equivale a 1,5% ao mês.

Exemplo: capital de R$ 2.000,00 a 3% ao mês durante 8 meses. Os juros são 2000 · 0,03 · 8 = R$ 480,00 e o montante é R$ 2.480,00. Outro: R$ 15.000,00 a 18% ao ano durante 8 meses rendem 15000 · 0,015 · 8 = R$ 1.800,00. O capital dobra, a 5% ao mês em juros simples, em 100/5 = 20 meses.

## Juros compostos
No regime de juros compostos, os juros de cada período são incorporados ao capital e passam a render juros: M = C · (1 + i) elevado a n. Os juros totais são J = M - C. O crescimento é exponencial, enquanto o dos juros simples é linear. Para n menor que 1 período, os juros simples superam os compostos; para n igual a 1, são iguais; para n maior que 1, os compostos superam os simples.

Exemplo: R$ 1.000,00 a 2% ao mês durante 12 meses viram 1000 · 1,02 elevado a 12, que é R$ 1.268,24, com juros de R$ 268,24. Outro: R$ 5.000,00 a 10% ao ano durante 2 anos viram 5000 · 1,1 elevado a 2 = R$ 6.050,00. Com R$ 8.000,00 a 3% ao mês por 4 meses, o montante é 8000 · 1,03 elevado a 4, aproximadamente R$ 9.004,07. Todos os valores foram conferidos por script.

Taxas equivalentes em juros compostos não são proporcionais: relacionam-se por (1 + i_ano) = (1 + i_mês) elevado a 12. A taxa de 1% ao mês equivale a (1,01 elevado a 12) - 1, que é cerca de 12,68% ao ano (e não 12%). Três meses a 6% ao mês acumulam 1,06 elevado a 3 - 1, que é 19,1016%, contra 18% se fossem juros simples. Taxa nominal é a taxa cujo período de capitalização difere do período da taxa (por exemplo, 24% ao ano capitalizados mensalmente); a taxa efetiva é obtida pela taxa proporcional ao período de capitalização: 2% ao mês, que equivale a cerca de 26,82% ao ano.

## Médias
A média aritmética simples de n números é a soma dividida por n. Para 4, 6, 8 e 10, é 28/4 = 7. A média ponderada multiplica cada valor pelo seu peso e divide pela soma dos pesos. Exemplo: notas 6, 8 e 10 com pesos 2, 3 e 5 dão (12 + 24 + 50)/10 = 8,6.

A média geométrica de n números positivos é a raiz n-ésima do produto: a de 2 e 8 é a raiz de 16, que é 4; a de 1, 3 e 9 é a raiz cúbica de 27, que é 3. É usada para taxas de crescimento acumulado. A média harmônica de n números positivos é n dividido pela soma dos inversos. Ela é a média correta de velocidades quando as distâncias percorridas são iguais: ao ir a 40 km/h e voltar a 60 km/h, a velocidade média é 2/(1/40 + 1/60) = 48 km/h (e não 50). Para números positivos, vale H ≤ G ≤ A, com igualdade apenas se todos os números forem iguais. Para 40 e 60, as médias valem 48, cerca de 48,99 e 50, nessa ordem.

Algumas propriedades da média aritmética aparecem muito. Somar uma constante a todos os valores soma essa constante à média; multiplicar todos por k multiplica a média por k. Se a média de 4 valores é 10 (soma 40) e entra um quinto valor 20, a nova média é 60/5 = 12. Se a média de 5 notas deve ser 7 e as quatro primeiras foram 6, 7, 5 e 8, a quinta nota precisa ser 35 - 26 = 9.

## Estatística descritiva: mediana, moda e desvio padrão
A mediana é o valor central dos dados ordenados. Com número ímpar de dados, é o termo do meio: em 1, 3, 4, 8, 9, a mediana é 4. Com número par, é a média dos dois termos centrais. A moda é o valor mais frequente (pode haver mais de uma, ou nenhuma). A amplitude é o maior valor menos o menor. Diferentemente da média, a mediana não é afetada por valores extremos.

O desvio padrão mede a dispersão em torno da média. A variância populacional é a média dos quadrados dos desvios: σ² = Σ(x - μ)²/N, e o desvio padrão é a raiz quadrada da variância. Na variância amostral, divide-se por N - 1 em vez de N. Exemplo com os dados 2, 4, 4, 4, 5, 5, 7, 9: média 5, mediana 4,5, moda 4, soma dos quadrados dos desvios 32, variância populacional 4 e desvio padrão populacional 2. A variância amostral é 32/7, cerca de 4,571, e o desvio padrão amostral é cerca de 2,138 (tudo conferido por script). Somar uma constante a todos os dados não altera o desvio padrão; multiplicar todos por k multiplica o desvio padrão por |k|.

## Unidades e conversões
Conversões de comprimento, área e volume: 1 km = 1000 m; 1 km² = 1.000.000 m²; 1 hectare = 10.000 m²; 1 m³ = 1000 litros; 1 litro = 1000 mL. Para tempo, 1 h = 60 min = 3600 s; 2,5 h = 150 min; 1 h 45 min = 105 min. Para velocidade, divide-se km/h por 3,6 para obter m/s e multiplica-se m/s por 3,6 para obter km/h: 72 km/h = 20 m/s e 90 km/h = 25 m/s. Em unidades de informação, o padrão decimal do SI usa 1 GB = 10 elevado a 9 bytes, e o padrão binário usa 1 KiB = 1024 bytes, 1 MiB = 1.048.576 bytes e 1 GiB = 1.073.741.824 bytes. A diferença entre as duas notações é fonte de pegadinha.

## Equações do 1º e do 2º graus em problemas
A equação do 1º grau ax + b = 0 tem solução x = -b/a (com a diferente de zero). Exemplo: 3x + 7 = 22 dá x = 5. Em problemas, traduz-se o enunciado em equação: se a soma de dois números é 40 e a diferença é 8, os números são (40 + 8)/2 = 24 e (40 - 8)/2 = 16. Outro: hoje o pai tem o triplo da idade do filho e daqui a 10 anos terá o dobro. Com x a idade do filho, 3x + 10 = 2(x + 10), logo x = 10 (filho com 10, pai com 30; daqui a 10 anos, 40 e 20).

A equação do 2º grau ax² + bx + c = 0 (com a diferente de zero) tem discriminante Δ = b² - 4ac. Se Δ > 0, há duas raízes reais distintas; se Δ = 0, uma raiz real dupla; se Δ < 0, nenhuma raiz real. A fórmula de Bhaskara é x = (-b ± raiz de Δ)/(2a). A soma das raízes é -b/a e o produto é c/a. Exemplo: x² - 5x + 6 = 0 tem Δ = 1 e raízes 3 e 2 (soma 5, produto 6). Exemplo de problema: o perímetro de um retângulo é 30 m e a área é 56 m². Os lados x e y satisfazem x + y = 15 e xy = 56, logo são raízes de t² - 15t + 56 = 0, com Δ = 1 e raízes 8 e 7 (conferido por script). Outro: x² - 2x - 15 = 0 tem raízes 5 e -3, e em contexto de problema se descarta a raiz que não faz sentido (por exemplo, um comprimento negativo). Já x² - 2x + 5 = 0 tem Δ = -16, sem raízes reais.

## O que a banca costuma cobrar
Em provas de cinco alternativas, os temas mais frequentes são: porcentagem em contexto de preços, aumentos e descontos sucessivos; regra de três composta; juros simples e compostos (frequentemente com dado de potência fornecido no enunciado, pois a prova costuma dispensar calculadora); médias e média ponderada; mediana e moda a partir de uma lista; problemas de conjuntos com dois ou três grupos de pessoas; equações do 1º grau em texto. Questões da Cesgranrio costumam apresentar quatro alternativas plausíveis que resultam de erros comuns, como somar porcentagens sucessivas ou usar taxa proporcional em juros compostos.

## Pegadinhas comuns
- Somar aumentos ou descontos sucessivos. O correto é multiplicar os fatores.
- Calcular variação percentual sobre a base errada, esquecendo que a base é o valor inicial.
- Usar taxa proporcional onde a taxa equivalente é exigida (juros compostos), ou o contrário.
- Misturar unidades de taxa e de tempo, como taxa ao ano com tempo em meses.
- Confundir ∈ com ⊂, ou esquecer de subtrair a interseção ao contar a união.
- Tomar a média aritmética de velocidades quando a distância é a mesma. O correto é a média harmônica.
- Esquecer de reparar em palavra como "pelo menos", "apenas", "exatamente" em problemas de conjuntos.
- Em regra de três composta, errar o sentido (direta ou inversa) de uma das grandezas.
- Confundir pontos percentuais com percentual de variação.
- Dividir por N em vez de N - 1 na variância amostral, ou vice-versa.

## Resumo para revisão
- n(A ∪ B) = n(A) + n(B) - n(A ∩ B). Com três conjuntos, soma, subtrai as interseções duas a duas e soma a tripla.
- Conjunto com n elementos tem 2 elevado a n subconjuntos.
- Proporção: produto dos meios é igual ao produto dos extremos.
- Regra de três composta: compare cada grandeza com a da incógnita, direta ou inversa, e multiplique as razões.
- Aumento de p%: fator 1 + p/100. Desconto de p%: fator 1 - p/100. Sucessões: multiplica-se.
- Juros simples: M = C(1 + in). Juros compostos: M = C(1 + i)^n. Taxas equivalentes compostas: potência; simples: proporção.
- Média harmônica para velocidades com mesma distância; H ≤ G ≤ A.
- Mediana é o valor central ordenado; moda é o mais frequente; desvio padrão é a raiz da variância.
- Bhaskara: x = (-b ± raiz de Δ)/(2a); soma das raízes -b/a; produto c/a.

## Para conferir
- Iezzi, Gelson; Murakami, Carlos. *Fundamentos de matemática elementar*, vol. 1 (conjuntos e funções) e vol. 11 (matemática comercial e financeira, estatística descritiva). Atual Editora.
- Morgado, Augusto C. et al. *Progressões e matemática financeira*. SBM.
- Bussab, Wilton; Morettin, Pedro. *Estatística básica*. Saraiva.
- Assaf Neto, Alexandre. *Matemática financeira e suas aplicações*. Atlas.
- Bureau Internacional de Pesos e Medidas (BIPM). *O Sistema Internacional de Unidades (SI)*.

Pontos marcados com `[conferir na fonte]`: nenhum. Todos os exemplos numéricos foram verificados por script.
