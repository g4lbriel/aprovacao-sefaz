# Padrão Cesgranrio nas disciplinas gerais e específicas não-TI

Documento do Analista 2. Descreve como a Cesgranrio escreve as questões objetivas de Português, Direito, Contabilidade, Raciocínio Lógico, Estatística, Matemática Financeira, Gestão Organizacional e Economia e Finanças Públicas, em forma de instrução que pode virar prompt de geração de questões. A frequência dos tópicos está em `docs/frequencia-outras-disciplinas.md`.

## Base e limites

- Base: 342 questões Cesgranrio com as 5 alternativas detectadas, de 11 concursos (2006 a 2024), no escopo das disciplinas acima. Para comparar, 55 questões da FGV (Sefaz-BA 2022), que **não é** Cesgranrio e aparece só como contraste.
- Os números de tamanho são medianas em caracteres, medidas sobre o texto extraído do PDF. O texto-base das questões de Português (o "Texto I") fica fora do enunciado extraído, então o tamanho do enunciado de Português é só o do comando.
- Nada aqui foi calibrado com o edital 2026, que ainda não saiu. Onde digo "sugestão", é decisão de projeto minha e não medida.
- Não calculei a distribuição das letras do gabarito. Para o gerador, embaralhar a posição da alternativa correta de modo uniforme.
- Citei trechos de questões só quando necessário (até uma frase curta). Os enunciados completos não foram copiados.

## Regras gerais (valem para todas as disciplinas)

1. **Formato.** Questão de múltipla escolha com **5 alternativas (A a E)** e uma única correta. Todas as questões que medi têm esse formato, em provas de 2006 a 2024, inclusive no CNU 2024.
2. **Enunciado sem título.** Um parágrafo de contexto (quando há) e uma frase de comando no fim, que termina em dois pontos, em "é", "são" ou em uma lacuna que a alternativa completa. Exemplos de fechamento vistos: "o termo ... é", "a alternativa que ... é", "Nesse caso, existe a aplicação do princípio ... denominado", "É correto APENAS o que se afirma em".
3. **Comando negativo é raro.** NÃO, EXCETO ou INCORRETO em maiúsculas aparecem em cerca de 3% das questões (9 de 342). Em Língua Portuguesa chegam a 6% (5 de 85). Gerar poucas, sempre com o termo em maiúsculas.
4. **Listas "I, II, III" com "apenas I e III" são raras** nos dados (5 de 342 pelo meu detector, que pode subcontar). Não é o formato dominante da Cesgranrio, ao contrário do que muita gente espera. Usar com parcimônia, só em Direito e em Gestão.
5. **Alternativas paralelas.** As cinco alternativas têm a mesma estrutura gramatical e tamanho parecido. Nos casos que li, a errada costuma copiar a certa e trocar uma palavra (quem faz, prazo, número, palavra absoluta) ou inverter a relação.
6. **Alternativas numéricas** (Contabilidade, Estatística, Raciocínio, Tributário) vêm ordenadas, crescente ou decrescente. Os valores incorretos são resultados de erros típicos de cálculo (esquecer um desconto, usar a base errada), não números aleatórios.
7. **Contexto de trabalho.** Em Gestão, Direito Administrativo e Raciocínio, o enunciado abre com uma situação concreta (uma empresa, um órgão, uma autarquia, um prefeito, um gestor público) e pede o conceito ou a conta. No CNU 2024 isso é frequente, com cenário do setor público.
8. **"Nos termos da Lei" e "à luz da Constituição".** Em Direito e orçamento, o comando cita a lei por número e pede um conceito literal. Ver a seção de Direito.

## Tamanho típico por disciplina (Cesgranrio, entre parênteses a FGV da Sefaz-BA 2022)

| Disciplina | Questões medidas | Enunciado mediano (faixa p25 a p75) | Alternativa mediana |
|---|---|---|---|
| Língua Portuguesa | 85 (7) | 150 (107 a 213), só o comando | 61 (70) |
| Direito Administrativo | 29 (5) | 363 (222 a 557) | 41 (161) |
| Direito Constitucional | 4 (5) | 340 (324 a 675) | 110 (103) |
| Direito Tributário | 8 (5) | 133 (117 a 367) | 13 (132) |
| Contabilidade Geral | 22 (5) | 366 (173 a 518) | 22 (83) |
| Raciocínio Lógico-Matemático | 24 (11) | 406 (211 a 597) | 20 (27) |
| Estatística | 17 (6) | 325 (287 a 500) | 30 (13) |
| Matemática Financeira e Finanças | 12 | 258 (173 a 444) | 38 |
| Gestão Organizacional | 93 (8) | 360 (256 a 521) | 89 (110) |
| Economia e Finanças Públicas | 40 | 215 (147 a 344) | 58 |
| Igualdade racial e direitos humanos | 8 (3) | 665 (545 a 878) | 132 (111) |

Leitura: a Cesgranrio escreve alternativas curtas em Direito Tributário, Contabilidade, Raciocínio e Estatística (são números ou uma palavra) e longas em Gestão e em Direitos Humanos (frases inteiras). A FGV da Sefaz-BA escreve alternativas bem mais longas em Direito Administrativo (161 caracteres contra 41) e enunciados maiores em Direito Constitucional (536 contra 340; amostra de 4 e 5 questões, então só indicativo).

## Distribuição de dificuldade (sugestão, não medida)

Não existe nota oficial de dificuldade por questão no zip. Como ponto de partida para o gerador, uma mistura que reproduz o que li:

- cerca de 40% diretas: definição ou literalidade, uma ideia só (muito comum em Direito, orçamento, Gestão e Português de vocabulário e função de palavras);
- cerca de 40% de aplicação: caso curto ou conta de um ou dois passos;
- cerca de 20% elaboradas: caso com dados, interpretação de texto com relação entre trechos, ou conta com três ou mais passos.

Estatística do IBGE 2013 e Raciocínio e Estatística do CNU 2024 têm mais questões elaboradas (ver abaixo). Português e Direito me pareceram ter mais questões diretas; é impressão de leitura, não medida.

## Língua Portuguesa

**Base textual.** Um texto por bloco de questões, crônica (Transpetro 2023, com parágrafos numerados) ou ensaio argumentativo (BNDES 2012, com linhas numeradas por "ℓ." até cerca de 65). As alternativas de várias questões são trechos do próprio texto, com a referência de linha ou parágrafo entre parênteses. No CNU 2024 não encontrei questão de Português nas gerais da manhã nem na tarde dos blocos que li.

**Tipos de questão (todos vistos no corpus), na ordem aproximada em que aparecem (não contei por tipo):**

1. Compreensão: "De acordo com o texto, ..." ou "No texto, ... é devida a...". Alternativas parafraseiam o texto; a errada inverte a relação, generaliza ("sempre", "unicamente") ou cita algo que o texto não diz.
2. Argumentação: o contra-argumento ou a tese que o texto defende, e o papel de um parágrafo.
3. Coesão: "o termo em destaque se refere à informação ..." (referenciação), e a relação lógica de um conector (contraste, conclusão, condição, concessão). Pede para trocar o conectivo "sem alterar o sentido".
4. Sintaxe e pontuação por **exemplo equivalente**: "a frase em que as vírgulas têm a mesma função que em ...", "o trecho que exemplifica a vírgula que separa o adjunto adverbial antecipado". A alternativa certa é outra frase com a mesma estrutura.
5. Gramática por **mesma justificativa**: a crase proibida em um trecho e "a mesma justificativa" em outra alternativa; o verbo que "exige preposição" como o do texto; o verbo haver impessoal "NÃO é impessoal em". São as questões em que a Cesgranrio costuma pôr EXCETO ou NÃO.
6. Verbos: completar o período por correlação de tempos e modos (por exemplo, o período iniciado por "se" pede o tempo certo do subjuntivo).
7. Vocabulário: a palavra que substitui outra "sem alteração de sentido", com cinco palavras isoladas como alternativa.
8. Acento grave explicado por substituição ("soneto à língua", testar com "para", "em", "sobre" etc.).
9. Reescrita e equivalência, figuras de linguagem, colocação pronominal: poucas por prova.

**Pegadinhas.** Alternativa que amplia o texto (palavras como "sempre", "todos", "unicamente", "exclusivamente"); alternativa que inverte causa e efeito; trecho do texto copiado, mas cujo sentido não responde à pergunta; opção que explica a crase com a regra errada.

**Para gerar.** Escrever um texto original de 25 a 40 linhas, numerado por linha, no registro de crônica ou ensaio, e fazer de 5 a 8 questões sobre ele misturando os tipos 1 a 7. Citar os trechos nas alternativas com "(ℓ. x-y)". O comando de gramática deve apontar um trecho do texto e pedir um paralelo em outra frase.

**FGV (contraste).** A Sefaz-BA 2022 tem 4 questões de argumentação (falácias e posição do enunciador) e usa enunciados curtos com alternativas descritivas de 70 caracteres em média. Se o edital 2026 for Cesgranrio, priorizar os tipos acima, não as falácias.

## Direito Constitucional e Direito Administrativo

**Literalidade.** A Cesgranrio testa o texto da lei e da Constituição, não a doutrina. O enunciado cita o diploma ("nos termos da Lei nº ...", "à luz da Constituição Federal de 1988") e a alternativa certa reproduz ou parafraseia o dispositivo. Exemplos vistos: prazo de validade de concurso público (dois anos, prorrogável uma vez, por igual período), Lei de Acesso à Informação, Decreto-Lei 200/1967 (princípios da Administração Federal: planejamento, coordenação, descentralização, delegação de competência e controle), Lei 4.320/1964.

**Estrutura do CNU 2024.** Muitas questões abrem com "Considere o texto a seguir" e um trecho de notícia ou de norma, depois o comando "O trecho faz referência a ...". O candidato identifica o instituto e escolhe o conceito certo.

**Pegadinhas.**
- Palavras absolutas na alternativa errada: "nunca", "apenas", "tem por escopo único", "sempre" ("podem afetar a previsibilidade, mas nunca a tempestividade" é o tipo).
- Trocar quem faz (órgão competente), prazo ou número, ou o requisito (por exemplo, exigir "prévia autorização" onde a lei não exige).
- Parte verdadeira e parte falsa na mesma alternativa.
- Conceitos próximos: delegação e descentralização, poder de polícia e poder hierárquico, anulação e revogação, prorrogação e renovação.
- Separação dos Poderes: uma das questões gira em torno de a intervenção do Judiciário em política pública, em caso de omissão grave do serviço, violar ou não a separação; as alternativas oscilam entre negar e ampliar o papel de um Poder (não conferi com o gabarito).

**Tamanho.** Enunciado de 220 a 560 caracteres (Administrativo); alternativas de 40 caracteres em média, com casos de frase inteira em Constitucional.

**Temas de maior chance na Cesgranrio (por frequência, ver o relatório):** transparência, LAI e governo digital; controle da Administração (TCU, controle interno e externo); agentes públicos (concurso, retorno do servidor); improbidade e anticorrupção; atos administrativos (convalidação, extinção por razões de oportunidade, nos termos clássicos); organização administrativa; separação dos Poderes; direitos e garantias fundamentais.

**FGV (contraste).** A Sefaz-BA 2022 traz enunciados e alternativas mais longos, com questões sobre direitos políticos e nacionalidade, repartição de competências e ordem social. Se o edital for Cesgranrio, aproximar do estilo curto e literal acima.

## Direito Tributário

**Dois formatos.**

1. Conceito de uma palavra: enunciado de cerca de 130 caracteres, alternativas de uma palavra ("lançamento", "impugnação", "capital", "extraordinários"). Exemplos: o princípio ou valor por trás da vedação de tratamento desigual entre contribuintes na mesma situação, e o ato que marca a constituição definitiva do crédito tributário. Literalidade do CTN e da Constituição.
2. Cálculo de base de cálculo: um parágrafo com dados da nota fiscal (produtos, frete, seguro, desconto incondicional) e a pergunta "a base de cálculo do ICMS é, em reais, ...", com cinco valores numéricos. As alternativas erradas são o resultado de somar ou subtrair um item errado (incluir o desconto incondicional, esquecer o frete). Aparece também a margem de valor agregado.

**Pegadinhas.** Percentual de repasse de contribuição com DRU (CIDE aos estados), inclusão ou exclusão de itens na base, classificação de atos de fiscalização (vistoria de mercadorias) como obrigação acessória ou outra categoria, e nomes de atos próximos (lançamento, impugnação).

**Amostra.** 8 questões Cesgranrio, todas de auditoria (Transpetro 2016, Liquigás 2018) e CHESF 2012. Para prova fiscal da Sefaz-BA, a base é o edital, não esta amostra.

## Contabilidade Geral

**Dois formatos.**

1. Cálculo com dados: um caso de empresa com números em reais (duas casas decimais) em lista ou em tabela, e a pergunta "o valor ..., em reais, é". Foram vistos: lucro bruto com compras e vendas a prazo e à vista, custo de estoque pelo método da média móvel, grau de alavancagem operacional, correção integral de demonstrações por inflação, contas da Demonstração dos Fluxos de Caixa (recebimento de clientes, pagamento a fornecedores, resultado do exercício ajustado), lançamento de aquisição de coligada com ágio, incorporação.
2. Conceito ou índice: estrutura da demonstração, regime de competência, equação patrimonial (Ativo menos Passivo igual a Situação Líquida), o índice de liquidez que corrige a incerteza de estoques e direitos a receber (o enunciado pede o nome do índice), análise vertical e horizontal.

**Regras.** O enunciado diz "considerando exclusivamente as informações recebidas" e "de acordo com as normas contábeis" ou "com a legislação societária": o candidato não deve supor dados que não foram dados. Alternativas numéricas ordenadas. Quando a pergunta é de lançamento, as alternativas são os lançamentos completos (D e C com contas e valores), e isso aumenta o tamanho.

**Para gerar.** Gerar os números por código e conferir o resultado por código. Os erros típicos viram as alternativas incorretas.

**Observação.** Mais da metade dos meus dados vem de provas de auditoria (Transpetro 2016, Liquigás 2018), então a amostra pende para auditoria e CPCs.

## Raciocínio Lógico-Matemático

**Tipos (corpus Cesgranrio).**

1. Lógica proposicional: sequência de implicações do dia a dia ("se hoje for segunda ou quarta, Pedro tem aula de futebol ou natação; quando tem futebol, ...") e a conclusão que decorre de uma premissa afirmada; proposições verdadeiras dadas e a pergunta sobre qual fórmula é falsa (no estilo IBGE 2013).
2. Problemas de lógica: associação de pessoas e tarefas com uma afirmação verdadeira entre três (verdade e mentira), contagem de gols a partir de depoimentos, posição em figura (cubo com comandos "para a direita, para cima ..."), jogo de senhas.
3. Conjuntos: operação entre conjuntos com premissas ("P e Q disjuntos") e problema numérico de candidatos aprovados em duas provas (520 candidatos, Português e Matemática, e um número de reprovados em ambas igual à metade dos aprovados).
4. Probabilidade e contagem: probabilidade de pelo menos um erro em três processos com taxa de 20%, evento independente com dados, composição de comitê.
5. Porcentagem em contexto público: política "Escola Bela" com a pergunta sobre qual fração das escolas beneficiadas melhorou (porcentagem condicionada).
6. Funções e equações (uma questão, temperatura máxima a partir de um modelo de função).

**Nível.** Do básico (CHESF 2012, IBGE 2013 e Transpetro 2023: lógica verbal, conjuntos e puzzles) ao aplicado em contexto público (CNU 2024: probabilidade e porcentagem condicionada). Alternativas curtas (mediana de 20 caracteres) e numéricas, ou letras e conjuntos.

**Regras de estilo.** Contexto concreto (órgão, pessoas, escolas), enunciado de 200 a 600 caracteres, uma pergunta única, resposta única.

**Para gerar.** Itens de cálculo gerados e verificados por código, como já previsto no projeto: criar por programa o enunciado numérico, calcular a resposta e montar as 4 alternativas erradas com os erros típicos.

## Estatística

**Tipos.**

1. Descritiva: média, mediana, variância e desvio de uma série pequena, efeito de transformação linear (variância dos valores transformados), mediana menos média de acidentes; escolha do gráfico adequado; meta de duração de processos definida como média menos dois desvios, com uma tabela "Dado" de raízes quadradas no próprio enunciado para dispensar calculadora.
2. Amostragem: nome do tipo de amostragem de um planejamento descrito, propriedades de um estimador (viés, variância).
3. Inferência: intervalo de confiança da média com valor crítico dado (z = 1,96 ou 1,65), tamanho da amostra a partir do intervalo, teste de hipóteses de proporção ao nível de 5% com o valor crítico de 1,64 ou 1,96 e a conclusão em linguagem de "Sim" ou "Não" mais a justificativa.
4. Distribuição normal e variável aleatória: média e variância de Y = 2X + 1, coeficiente de variação.
5. IBGE 2013 vai além (máxima verossimilhança, função de densidade); o CNU 2024 fica em nível aplicado.

**Estilo.** Os valores críticos vêm no enunciado. Alternativas numéricas ou frações curtas; no teste de hipóteses, as alternativas combinam a decisão com a justificativa (e a errada acerta a decisão com justificativa errada). Contexto de política pública (benefício, processos, aposentadoria por invalidez).

**Para gerar.** Calcular por código e embaralhar a posição. Evitar fórmulas que dependam de tabela que não foi dada no enunciado.

## Matemática Financeira e Finanças

Amostra pequena (12 questões) e leitura menos detalhada da minha parte. O que vi: juros e taxas (retorno nominal de 20% com inflação de 6%, pergunta pela variação percentual da quantidade que se compra, taxa real), risco e retorno, análise de investimentos pelo nome do método (VPL, TIR, payback) e amortização. Alternativas curtas (12,8%, 13,2% e assim por diante, ordenadas) ou conceitos de uma ou duas palavras. Gerar por código.

## Gestão Organizacional

**Estilo.** Enunciado de 250 a 520 caracteres, com um caso breve: uma empresa farmacêutica que compra 49% de um laboratório (aliança estratégica), um diretor de logística rude e o mecanismo psicológico de defesa que ele usou, uma organização que adota um método de avaliação de desempenho que registra só sucessos e fracassos, quatro depoimentos que ilustram tipos de conflito "respectivamente". A pergunta pede o nome do conceito ou a característica "pertinente" ou "NÃO pertinente".

**Alternativas.** Frases inteiras de cerca de 90 caracteres, ou cinco termos técnicos (por exemplo, nomes de mecanismos de defesa ou de métodos). A errada usa um termo vizinho da mesma família.

**Temas.** Licitações e contratações (Lei 8.666/1993 e 14.133/2021, incluindo TIC), comportamento organizacional (conflito, liderança, motivação, defesa psicológica), planejamento e estratégia (BSC, SWOT, Porter), gestão de projetos (ciclo de vida, "não é pertinente à fase"), processos e BPMN, tomada de decisão, gestão de pessoas (métodos de avaliação), estrutura, qualidade, governança e riscos. Cálculo aparece em estoque de segurança com valor de z dado e em lucro com ponto de equilíbrio, mas esses itens de custos e logística ficaram fora da contagem.

**Atenção.** A lei de licitações mudou em 2021. Quando houver questão de licitação, indicar no enunciado qual lei se aplica.

## Economia e Finanças Públicas

**Orçamento público.** Perguntas literais da Constituição, da Lei 4.320/1964 e da LRF: "as receitas de operações de crédito são Receitas de ... (Capital)", "créditos para despesas urgentes e imprevistas são adicionais ... (extraordinários)", o princípio financeiro que veda transposição de recursos sem autorização (estorno), o instrumento de planejamento (PPA, LDO ou LOA) que "deve dispor também sobre" o que não está no trecho citado, limites de despesa com pessoal em porcentagem da RCL, limitações à execução orçamentária. Alternativas de uma palavra ou de uma frase curta. Em 2024 vêm com texto de notícia ("Considere o texto").

**Macroeconomia e funções do Estado.** Funções alocativa, distributiva e estabilizadora, pergunta "NÃO terá o seguinte resultado"; política fiscal e monetária em provas de Administração e de auditoria (BNDES 2012, Transpetro 2016). Micro tem 3 questões do mesmo concurso, pouco para generalizar.

## Igualdade racial, direitos humanos e políticas sociais

Enunciado longo (mediana de 665 caracteres) por causa do texto de apoio (artigo sobre povos indígenas e desenvolvimento, matéria sobre etarismo), alternativas longas (130 caracteres). Pede o conceito certo (o nome da discriminação por idade e sua base legal, a interpretação de uma noção discutida no texto sobre povos indígenas), a diretriz de um programa (eixo do PNDH 3) ou a lei aplicável. A errada vira o argumento ao contrário. 8 questões Cesgranrio e 3 da FGV; amostra pequena. Para a Sefaz-BA, o edital 2022 pede Noções de Igualdade Racial (Estatuto da Igualdade Racial), então estudar a lei literalmente.

## Resumo para colar no prompt de geração

> Você escreve questões objetivas no estilo da banca Cesgranrio, para o concurso de Agente de Tributos Estaduais da Sefaz-BA. Cada questão tem enunciado e 5 alternativas (A a E) com uma única correta, em português do Brasil, sem travessão. O enunciado traz um contexto curto ou cita a lei por número e termina com o comando. Use comando negativo (NÃO, EXCETO) em no máximo 1 questão em 20. As alternativas têm a mesma estrutura e tamanho parecido. A errada copia a certa e troca uma palavra: quem faz, prazo ou número, requisito, palavra absoluta ("sempre", "nunca", "apenas", "unicamente"), ou inverte a relação. Em Direito, cobrar a literalidade do dispositivo. Em Português, trabalhar sobre um texto original numerado por linha, e usar os tipos: compreensão, referenciação, relação lógica do conector, vírgula, crase e regência por exemplo equivalente, correlação de tempos e modos, substituição de palavra. Em Raciocínio, Estatística, Contabilidade e Matemática Financeira, os números são gerados e conferidos por código e as alternativas erradas são erros típicos de cálculo, em ordem crescente. Em Gestão, abra com um caso breve de empresa ou órgão público e peça o nome do conceito. Cite no campo "fonte" o trecho do material de estudo que sustenta a resposta. Não repita pergunta já feita.

## O que esta análise não cobre

- Textos-base de Português (extraídos fora do bloco de questões) e figuras, tabelas e fórmulas (perdidas em parte na extração).
- Distribuição das respostas por letra e taxa de acerto de candidatos (o zip não traz).
- Matemática Financeira, Economia e Igualdade racial com pouca amostra; descrição mais frágil.
- Calibração com o edital 2026 da Cesgranrio, que ainda não foi publicado.
