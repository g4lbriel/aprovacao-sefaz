# Padrão das questões de TI da Cesgranrio (com contraste da FGV)

Objetivo: transformar o que as provas mostram em instruções objetivas para um prompt de geração de questões de TI. Base: 437 questões de TI da Cesgranrio (10 provas, 2006 a 2024) e 25 da FGV (Sefaz-BA 2022), as mesmas do `docs/frequencia-informatica.md`. Todas as medidas foram feitas por script sobre o texto extraído das provas, com revisão por leitura; os números têm ruído de extração (colunas, figuras). Nenhuma questão foi copiada: os exemplos abaixo são paráfrases ou recortes de poucas palavras.

Peso das evidências: 77% das questões Cesgranrio analisadas são de 2023 e 2024 (337 de 437). A prova de 2006 (30 questões) e as de 2013 (70) são de estilo mais antigo e foram usadas só para contraste.

## 1. Resumo para quem vai escrever o prompt

1. Questão de **uma só afirmação a completar**, com 5 alternativas curtas, sem formato de "analise as afirmativas I, II e III".
2. Enunciado de **45 a 75 palavras**, em geral com uma situação curta (alguém precisa de algo) seguida de uma frase que termina deixando a lacuna para as alternativas ("... é o(a)", "Esse ataque é conhecido como", "Nesse contexto, ...").
3. Alternativas de **3 a 12 palavras**; uma terça parte tem 3 palavras ou menos (nomes, siglas, termos).
4. Uma única resposta correta, sem "todas as anteriores", sem "nenhuma das anteriores".
5. Comando negativo (INCORRETA, NÃO, EXCETO) é raro: 3% na Cesgranrio, contra 15% na FGV Sefaz 2022. Usar quase só o positivo.
6. Cobra **conceito reconhecível** mais do que cálculo longo ou código extenso. Cálculo e código aparecem, mas em minoria.

## 2. Tamanho do enunciado (palavras)

| Medida | Cesgranrio TI | Cesgranrio 2023-24 | FGV Sefaz 2022 TI |
|---|---|---|---|
| Mediana | 54 | 57 | 42 |
| Percentil 10 a 90 | 25 a 100 | 29 a 100 | 18 a 113 |
| Até 25 palavras | 10% | 8% | 20% |
| 26 a 60 | 49% | 47% | 44% |
| 61 a 100 | 31% | 35% | 20% |
| Mais de 100 | 10% | 9% | 16% |

Instrução: gerar enunciados com 40 a 80 palavras, e deixar uma minoria (cerca de 10%) com 15 a 25 palavras (definição direta) e outra minoria (cerca de 10%) acima de 100 palavras (cenário com figura, tabela ou trecho de código).

Variação por prova (mediana de palavras do enunciado): Transpetro Segurança 74, Transpetro Infraestrutura 66, CNU 66, Prova 19 (2006) 60, IPEA 59, Banco da Amazônia 56, e mais curtos em IBGE 2013 (37 e 43), Transpetro Processos 43 e Transpetro SAP 41. A Transpetro Segurança também tem alternativas curtíssimas (3,7 palavras em média).

## 3. Forma da pergunta (último trecho do enunciado)

Classifiquei a frase final do enunciado.

| Forma | Cesgranrio TI | FGV Sefaz 2022 TI |
|---|---|---|
| Frase a completar ("... é o(a)", "são", dois pontos ou preposição no fim; critério frouxo, inclui enunciado sem ponto final) | 73% | 32% |
| Denominação ("é conhecido como", "Trata-se de", "denomina-se") | 5% | 16% |
| Pergunta "Qual ...?" ou "Quais ...?" (mais 5% de pergunta direta de outro tipo) | 11% | 0% |
| "Está correto o que se afirma em" / "verifica-se que" | 5% | 20% |
| Imperativo "Assinale ..." | 1% | 16% |
| Analise as afirmativas I, II e III (ou V/F) | 0% em 2013 e em 2023-24 (26,7% em 2006) | 30% (4 de 20 em I/II/III, 2 de 20 em V/F) |
| Comando negativo (INCORRETA, NÃO, EXCETO) | 3% | cerca de 15% |
| Relacione/associe colunas | raro | cerca de 10% |

Padrões de frase final observados (paráfrase):
- "Considerando-se esse contexto, uma forma correta de ... é" (8% dos enunciados Cesgranrio terminam com "Considerando-se" ou "Nesse contexto/caso", 11% em 2023-24).
- "Esse componente é o", "Esse ataque é conhecido como", "O coletor descrito é o".
- "... é usado para" depois de um cenário.
- "Qual estágio de teste está descrito no cenário acima?"

Instrução: para a Cesgranrio, gerar **frase a completar** (cerca de 70%), **pergunta "Qual/Quais"** (cerca de 10%), **denominação** (5 a 10%) e **demais formas** (10%). Para treinar a FGV, incluir também afirmativas numeradas e sequências V/F, que nunca aparecem na Cesgranrio recente.

## 4. Abertura do enunciado

- Em 22% das questões Cesgranrio o enunciado começa com um personagem ou organização em situação (um analista, um desenvolvedor, uma equipe, a empresa). Em 2023-24 o mesmo índice é 22%.
- Contando também "Considere que", "Suponha", "Em um/uma", "Durante", abertura de cenário chega a cerca de 49% em geral, 72% no Banco da Amazônia e 69% no IPEA.
- Cenário típico: dois ou três períodos curtos, sem muito detalhe de negócio; o que importa é um dado técnico que leva ao conceito (um erro de execução, um comportamento observado, um requisito).
- Por tópico, a presença de cenário foi de 74% em Banco de dados, 77% em Redes e segurança, 76% em Sistemas operacionais, 73% em Governança, 83% em Arquitetura de software, mas só 50% em Gestão de projetos e 33% em BPMN (poucas questões).

Instrução: abrir cerca de metade das questões com cenário curto e deixar as demais como definição ou descrição técnica direta ("O protocolo X fornece ...").

## 5. Alternativas

- Sempre 5 alternativas (A a E) nas provas lidas; em 430 de 437 questões Cesgranrio a extração achou 5 (as demais são ruído de extração).
- Tamanho médio: 9,9 palavras na Cesgranrio (10,5 em 2023-24), 6,5 na FGV. Distribuição bimodal: 32% das questões Cesgranrio têm alternativas de até 3 palavras (siglas e nomes) e muitas têm 10 a 20 palavras (descrições de função).
- Alternativas numéricas ou curtas e comparáveis (valores, tamanhos, tempos): 37% em Arquitetura/armazenamento e 31% em Lógica de programação.
- Palavras absolutas ("sempre", "nunca", "apenas", "somente", "exclusivamente", "todos", "nenhum"): aparecem em 5% das alternativas Cesgranrio (20% na FGV) e em 11% das questões. Quando aparecem, quase sempre estão numa alternativa **errada**: só 3% das respostas certas da Cesgranrio contêm uma. Na FGV, 21% das respostas certas contêm uma.
- Tamanho da resposta certa: em 40% das questões Cesgranrio com gabarito (399) a alternativa certa é a mais longa ou empata como a mais longa (acaso puro daria cerca de 20 a 25%); 77% das certas têm tamanho até a mediana das cinco, ou seja, a certa não é sistematicamente a mais curta. Na FGV, 42% das certas são as mais longas (19 casos, amostra pequena).
- Letra da resposta certa: distribuição quase uniforme (Cesgranrio 80 a 83 por letra nas provas com gabarito; geral 2022 a 2024: A 83, B 87, C 82, D 86, E 87). Sem padrão a explorar; o gerador deve embaralhar.

Instrução: gerar 5 alternativas homogêneas em forma e tamanho; evitar absolutos na correta; usar absolutos só em distratores (e em no máximo uma ou duas alternativas); alternar a posição da correta uniformemente; em questões de definição, não deixar a correta ser sempre a mais longa.

## 6. Tipos de pegadinha (distratores)

Tipos observados por leitura (os exemplos são paráfrases de itens reais, genéricos):

1. **Termo vizinho do mesmo campo**: o distrator é outro termo real da mesma família. Ex.: pedir o ataque que esgota conexões com origem falsificada e oferecer, ao lado do correto, outras variações de flood ou nomes inventados parecidos (SYN/ACK Flood, "FIND Drain"). Ocorre muito em Redes e segurança e em padrões de projeto.
2. **Termo inventado com cara de verdadeiro**: siglas e nomes que não existem (como "SEND Drain") completam o conjunto de cinco. Útil para gerar quando faltarem distratores reais.
3. **Permutação de variáveis em fórmulas**: criptografia (expoente e módulo trocados), disponibilidade (MTBF e MTTR), análise de pontos de função, RAID. A correta e três distratores usam as mesmas letras em ordens diferentes.
4. **Definição trocada**: cada alternativa descreve outro conceito do mesmo tópico (stub versus mock versus sobrecarga; registro de serviços versus barramento versus orquestrador). A pergunta dá a definição e pede o nome, ou dá o nome e pede a definição.
5. **Propriedade invertida ou parcial**: uma alternativa descreve a propriedade certa de outro componente (por exemplo, atribuir ao receptor o papel do emissor no controle de fluxo do TCP). Ou omite uma parte ("lista completa e correta" com um item faltando ou sobrando).
6. **Escopo errado**: correta é específica; distratores são genéricos demais ou específicos demais ("todos os serviços usam a mesma linguagem").
7. **Cenário com causa aparente**: enunciado mostra um erro de execução e o distrator troca a função certa por outra que parece resolver (chamar uma função assíncrona de forma que não resolve o erro de laço de eventos).
8. **Número ou sigla de norma trocados**: ISO/IEC 27001 versus 27002 versus 27005, PMBOK por área de conhecimento, níveis do CMMI/MPS.BR. É mais frequente na FGV, e aparece em 10% dos enunciados Cesgranrio recentes.
9. **Troca de ordem ou de fase**: ciclo de vida, grupos de processos, passos de um algoritmo; distratores trocam a sequência.
10. **Palavra absoluta** (já medida acima): alternativa errada com "sempre/apenas/somente".

Na FGV acrescentam-se: afirmativas I, II e III com uma falsa por troca de termo; sequências V/F; lacunas com dois termos cruzados.

Instrução: para cada questão, escolher o tipo de pegadinha antes de redigir os distratores e gerar 4 distratores de pelo menos dois tipos diferentes. Registrar o tipo no campo de comentário ("por que cada uma está errada").

## 7. Conceito, aplicação, cálculo e código

Proporções aproximadas, Cesgranrio TI (n=437), por leitura mais heurística:

| Categoria | Proporção | Observação |
|---|---|---|
| Conceito direto (sem personagem ou cenário de abertura) | cerca de 50% | Estimativa a partir da abertura do enunciado (ver seção 4), não de leitura de cada item |
| Aplicação em cenário (abre com situação, caso ou "Considere que") | cerca de 50% | Mais frequente em Banco da Amazônia (72%), IPEA (69%), Banco de dados, Sistemas operacionais, Redes e segurança |
| Cálculo ou valor numérico (parte das anteriores) | cerca de 11% | Alternativas numéricas ou pergunta de quantidade: disponibilidade, RAID, pontos de função, endereçamento, criptografia, estimativa PERT |
| Código ou comando em tela | 7 a 8% | Banco de dados (cerca de 20%) e Linguagens (cerca de 31%); SQL, Java, Python, scripts shell, JavaScript |
| Figura, diagrama, tabela ou quadro no enunciado | 17 a 20% | Modelos ER, UML, BPMN, tabelas de dados |

Cenário, cálculo, código e figura foram medidos por regras de texto sobre o enunciado; a divisão conceito versus aplicação é só a abertura do enunciado e não distingue o nível cognitivo. Sirvam como ordem de grandeza, não como proporção exata.

Instrução: em um lote de 10 questões, gerar cerca de 5 de conceito direto e 5 com cenário, entre elas 1 de cálculo e 1 com trecho de código ou comando em tópicos que comportam. Cálculos devem ser gerados e verificados por código, como já previsto no projeto.

## 8. Profundidade por tópico

Observação sobre o nível, por tópico (Cesgranrio):

- **Redes e segurança** (127): detalhe de protocolo e mecanismo, não só nome. Criptografia vai a RSA (chave e expoente), hash, certificado, TLS; ataques vão ao tipo e ao efeito (SYN Flood, DoS); normas ISO 27001/27002 trazem controles; MITRE ATT&CK pede tática e técnica; segurança em Windows e Linux (BitLocker, firewall, chmod).
- **Banco de dados** (53): SQL com um ou dois comandos e pergunta do resultado; DER para tabelas; transações com propriedades ACID e bloqueios; NoSQL por tipo (chave-valor, documento, grafo); otimização de consultas e índices.
- **Sistemas operacionais** (42): comandos e scripts (Linux e Windows), serviços, Active Directory, contêineres e Kubernetes, nuvem.
- **Engenharia de software** (39): tipos e estágios de teste, TDD, requisitos, Processo Unificado, Scrum/Kanban/XP/SAFe, pontos de função.
- **Linguagens** (29): Java com código curto (coleta de lixo, JDBC), Python (async, estruturas), JavaScript, XML e JSON; poucos itens exigem decorar sintaxe fina.
- **Gestão de projetos** (22): ciclo de vida, grupos de processos e áreas do PMBOK, caminho crítico e folgas.
- **BI** (21): DW, ETL, modelagem dimensional, OLAP, mineração; fórmulas e tipos de tabela fato e dimensão.
- **Orientação a objetos** (21): UML (diagramas e relacionamentos), padrões de projeto (nome e propósito), SOLID.
- **Governança** (15): ITIL, COBIT e BSC no nível de "o que é" e "para que serve", pouco decorar de lista numerada.

Acrônimos: quase todas as questões trazem siglas (RSA, SYN, MTTR, ACID, SOA, KPI). A sigla vem muitas vezes com o nome por extenso dentro do enunciado, e a alternativa traz a sigla ou o termo em português. Normas e frameworks são citados pelo nome no enunciado em 8 a 10% dos itens (ISO/IEC, NIST, PMBOK, ITIL, COBIT, CMMI, LGPD, OWASP, MITRE, BPMN); a FGV 2022 citou em 32 a 36%.

## 9. Contraste com a FGV (Sefaz-BA 2022)

| Aspecto | FGV 2022 (Sefaz TI) | Cesgranrio recente |
|---|---|---|
| Formato dominante | misto: afirmativas I/II/III, V/F, lacunas, definição | uma afirmação a completar |
| Comando "Assinale" | 16% | raro (1%) |
| Comando negativo | cerca de 15% | cerca de 3% |
| Alternativas | curtas, médias de 6,5 palavras | médias de 10 palavras |
| Cenário | raro (4%) | 22 a 49% |
| Citação de norma ou framework | alta (cerca de 30%+) | cerca de 10% |
| Código | uma questão | 7 a 8% |

Interpretação: a banca prevista para o concurso de 2026-2027 é a Cesgranrio (decisão do projeto), então o gerador deve seguir a coluna da direita. A FGV serve para treinar variedade de formato, já que a Sefaz usou a FGV em 2022. Se o edital novo for da FGV, inverter as proporções.

## 10. Discursiva (evidência disponível)

Dois exemplos do próprio conjunto, descritos em `docs/cesgranrio-discursivas.md`:

- **FGV, Sefaz-BA 2022, TI**: uma questão sobre BI (arquitetura de DW de Kimball, modelos multidimensionais, três características de OLAP); 25 linhas; 25 pontos; mínimo 13. Pede enumerar elementos e explicar, em texto corrido.
- **Cesgranrio, CNU 2024, Bloco 2**: uma dissertativa de 35 a 40 linhas, 100 pontos, a partir de um gráfico (Censo Escolar), com cinco aspectos a abordar (interpretação do gráfico, eixo em zero, coluna de total em SGBD relacional, operação SQL automática). Mistura leitura de dados, conceito de banco de dados e aplicação.

Instrução: gerar discursiva técnica com enunciado de 3 a 5 linhas, mais um recurso (gráfico, tabela ou cenário), e uma lista de 3 a 5 aspectos nomeados no comando. O formato proposto de critérios e nota está em `docs/criterios-redacao-proposta.md`.

## 11. Modelo de instrução para gerar uma questão (resumo operacional)

Pode ser colado quase literal em um prompt:

1. Escreva 1 questão de múltipla escolha com 5 alternativas (A a E), 1 correta.
2. Enunciado de 40 a 80 palavras, em português formal, sem travessão. Em metade das questões, abra com situação curta (quem é o personagem e o que precisa); nas demais, descreva diretamente o conceito.
3. Termine o enunciado com uma frase a completar ("... é o(a)", "Nesse contexto, ...") ou com "Qual/Quais ...?". Evite "Assinale" e evite comando negativo (use no máximo 1 em 30).
4. Alternativas na mesma forma gramatical e com tamanho parecido (3 a 12 palavras), sem "todas/nenhuma das anteriores". Evite palavras absolutas na correta.
5. Distratores: 4, de pelo menos 2 dos tipos (termo vizinho, termo inventado plausível, definição trocada, fórmula permutada, escopo errado).
6. Conteúdo só do texto fornecido (arquivos do Gabriel); quando houver cálculo, usar valores gerados e conferidos por código.
7. Dar o gabarito e uma linha de "por que cada alternativa está certa ou errada".
8. Em lotes de 10: cerca de 5 de conceito direto e 5 com cenário, incluindo 1 de cálculo e 1 com código ou comando quando o tópico permitir; letras corretas embaralhadas.

## 12. Limites

- Estatísticas calculadas sobre texto extraído de PDF; colunas e figuras geram ruído (por exemplo, enunciados com texto de outras questões misturado). Por isso arredondei e dei intervalos.
- A amostra Cesgranrio mistura cargos (TI geral, infraestrutura, segurança, SAP, desenvolvimento), então "padrão da Cesgranrio" aqui é do conjunto, não de uma prova da Sefaz-BA.
- Não há prova Cesgranrio de Agente de Tributos Estaduais da Bahia no material; o estilo vem de provas de TI de outros órgãos.
- Gabaritos usados: Transpetro (4 provas), IBGE (2), Sefaz-BA TI, Banco da Amazônia, IPEA e CNU. Não há gabarito da Prova 19 (2006); suas estatísticas de resposta ficam de fora.
