# Gerenciamento de projetos (parte 2)

*Texto de estudo elaborado para preparação, a conferir com a bibliografia. Não é o edital.*

Esta é a parte 2 do tópico de gerenciamento de projetos, com custos, valor agregado, riscos, comunicações e partes interessadas, segundo as edições 5 e 6 do PMBOK. A parte 1 trata de conceitos, grupos de processos, escopo e cronograma; a parte 3, de aquisições, qualidade, PMBOK 7, métodos ágeis e comparação com a abordagem preditiva.

## Custos

Os processos de Custos, nas duas edições, são: Planejar o Gerenciamento dos Custos, Estimar os Custos, Determinar o Orçamento (Planejamento) e Controlar os Custos (Monitoramento e Controle). Técnicas de estimativa: analógica (usa dados de projetos semelhantes, rápida e menos precisa), paramétrica (usa relação estatística entre variáveis, como custo por unidade), ascendente ou bottom-up (soma custos dos pacotes de trabalho, mais precisa e mais trabalhosa) e de três pontos.

A linha de base de custos é o orçamento aprovado por fase de tempo, sem a reserva gerencial; inclui as reservas de contingência. O orçamento do projeto é a linha de base de custos mais a reserva gerencial. A reserva de contingência cobre riscos identificados (as incógnitas conhecidas) e fica sob controle do gerente de projetos. A reserva gerencial cobre trabalho imprevisto no escopo (incógnitas desconhecidas) e depende de aprovação superior para uso. A curva S representa o custo acumulado ao longo do tempo.

## Gerenciamento do valor agregado (EVM)

O gerenciamento do valor agregado (EVM, Earned Value Management) integra escopo, cronograma e custo para medir desempenho. Definições: BAC (Budget at Completion, orçamento no término) é o orçamento total planejado. PV (Planned Value, valor planejado) é o orçamento autorizado para o trabalho que deveria estar feito até a data. EV (Earned Value, valor agregado) é o valor do trabalho de fato concluído, medido pelo orçamento. AC (Actual Cost, custo real) é o custo efetivamente incorrido pelo trabalho realizado.

Variações: CV = EV - AC (variação de custos); SV = EV - PV (variação de prazos). Valor positivo é favorável, negativo é desfavorável. Índices: CPI = EV / AC (índice de desempenho de custos); SPI = EV / PV (índice de desempenho de prazos). Acima de 1 é favorável (abaixo do orçamento ou adiantado), abaixo de 1 é desfavorável. Atenção: o PMBOK define CV e SV com EV na frente, e a banca pode trocar a ordem para induzir erro.

Projeções: EAC (Estimate at Completion, estimativa no término) é o custo total previsto. Há várias fórmulas conforme a hipótese sobre o futuro. Se o desempenho de custos até agora vai continuar: EAC = BAC / CPI. Se o desvio foi atípico e o restante seguirá o orçamento: EAC = AC + (BAC - EV). Se custo e prazo influenciam o restante: EAC = AC + (BAC - EV) / (CPI x SPI). Se a estimativa original é considerada falha e há nova estimativa ascendente: EAC = AC + ETC (nova estimativa para terminar). ETC (Estimate to Complete) é o custo estimado do que falta: ETC = EAC - AC. VAC (variação no término) = BAC - EAC. TCPI (To-Complete Performance Index) é o desempenho de custos necessário no restante para atingir uma meta: TCPI para o BAC = (BAC - EV) / (BAC - AC); TCPI para o EAC = (BAC - EV) / (EAC - AC).

Exemplo numérico (verificado por script). BAC = R$ 100.000. Na data de corte, o plano previa 50% do trabalho (PV = 50.000), foram concluídos 40% (EV = 40.000) e gastaram-se R$ 45.000 (AC). Então CV = 40.000 - 45.000 = -5.000 (acima do orçamento); SV = 40.000 - 50.000 = -10.000 (atrasado); CPI = 40.000 / 45.000 = 0,8889; SPI = 40.000 / 50.000 = 0,80. Com desempenho de custos mantido, EAC = 100.000 / 0,8889 = 112.500; ETC = 112.500 - 45.000 = 67.500; VAC = 100.000 - 112.500 = -12.500. Com desvio atípico, EAC = 45.000 + (100.000 - 40.000) = 105.000 e ETC = 60.000. Com custo e prazo juntos, EAC = 45.000 + 60.000 / (0,8889 x 0,80) = 129.375. TCPI para o BAC = 60.000 / 55.000 = 1,0909, ou seja, seria preciso render cerca de 9% acima do orçamento no restante para fechar no BAC. TCPI para o EAC de 112.500 = 60.000 / 67.500 = 0,8889, igual ao CPI atual, como esperado.

Para interpretar rapidamente: CPI e SPI menores que 1 significam acima do custo e atrasado; CPI maior que 1 e SPI menor que 1 significam abaixo do custo e atrasado; e assim por diante. O SV em valor monetário tende a zero no fim do projeto, mesmo atrasado, por isso o SPI e a análise do cronograma por método próprio são mais confiáveis perto do término.

## Riscos

Risco é um evento ou condição incerta que, se ocorrer, tem efeito positivo ou negativo sobre pelo menos um objetivo do projeto. Risco negativo é chamado de ameaça e risco positivo é chamado de oportunidade. Uma característica do risco é que ele ainda não aconteceu: quando um risco se materializa, passa a ser uma questão (issue) ou problema e deixa de ser tratado como risco. Na 5ª edição os processos de Riscos são: Planejar o Gerenciamento dos Riscos, Identificar os Riscos, Realizar a Análise Qualitativa dos Riscos, Realizar a Análise Quantitativa dos Riscos, Planejar as Respostas aos Riscos (todos em Planejamento) e Controlar os Riscos (Monitoramento e Controle). A 6ª edição acrescentou Implementar Respostas aos Riscos (Execução) e renomeou o último para Monitorar os Riscos.

Identificar os Riscos produz o registro dos riscos, que lista os riscos identificados, possíveis responsáveis e respostas. Técnicas de identificação: brainstorming, técnica Delphi (consenso anônimo entre especialistas, em rodadas), entrevistas, análise de causa-raiz, listas de verificação, análise de premissas, diagrama de Ishikawa e análise SWOT (forças, fraquezas, oportunidades e ameaças). A estrutura analítica dos riscos (EAR) organiza os riscos por categoria. O risco pode ser identificado ao longo de todo o projeto, e a identificação é iterativa.

A análise qualitativa prioriza os riscos por probabilidade e impacto, em geral usando uma matriz de probabilidade e impacto, e avalia também urgência e qualidade dos dados. É rápida e subjetiva. A análise quantitativa analisa numericamente o efeito dos riscos mais relevantes sobre os objetivos e não é obrigatória para todos os projetos. Técnicas quantitativas: análise de sensibilidade (diagrama de tornado), valor monetário esperado (VME), análise de árvore de decisão e simulação de Monte Carlo.

O VME é o produto da probabilidade pelo impacto monetário, com sinal negativo para ameaça e positivo para oportunidade. Exemplo verificado: uma ameaça com probabilidade de 30% e impacto de R$ 20.000 tem VME de -R$ 6.000; uma oportunidade com probabilidade de 20% e ganho de R$ 50.000 tem VME de +R$ 10.000. Os VMEs de riscos independentes podem ser somados, o que ajuda a dimensionar a reserva de contingência. Na árvore de decisão, calcula-se o VME de cada ramo e escolhe-se o de melhor valor esperado. A simulação de Monte Carlo executa o modelo do projeto muitas vezes com valores sorteados em distribuições para gerar a probabilidade de atingir prazos ou custos.

As respostas a ameaças são: evitar (eliminar a causa ou mudar o plano para a ameaça não ocorrer), transferir (passar o impacto a terceiros, como seguro, garantia ou contrato de preço fixo, sem eliminar o risco), mitigar (reduzir probabilidade ou impacto) e aceitar (ativa, com reserva de contingência ou plano de contingência, ou passiva, sem ação). As respostas a oportunidades são: explorar (garantir que ocorra), compartilhar (atribuir a um terceiro mais capaz de aproveitá-la), melhorar (aumentar probabilidade ou impacto positivo) e aceitar. A 6ª edição acrescentou a estratégia escalar, para riscos fora do escopo ou da autoridade do projeto, e a aplica a ameaças e oportunidades.

Plano de contingência é uma resposta preparada para ser ativada se um gatilho ocorrer. Plano alternativo (fallback) é usado se a resposta principal falhar. Risco residual é o que permanece após a resposta. Risco secundário é o que surge como consequência da resposta. A lista de observação (watchlist) reúne riscos de baixa prioridade acompanhados sem ação imediata.

## Comunicações

Nas duas edições, a área de Comunicações tem três processos: Planejar o Gerenciamento das Comunicações (Planejamento), Gerenciar as Comunicações (Execução) e, em Monitoramento e Controle, Controlar as Comunicações na 5ª edição e Monitorar as Comunicações na 6ª. O plano de gerenciamento das comunicações define quem precisa de qual informação, quando, em que formato e por quem.

O número de canais de comunicação entre n pessoas é n(n - 1) / 2. Com 5 pessoas são 10 canais; com 10 são 45; com 12 são 66. Acrescentar duas pessoas a uma equipe de 10 eleva os canais de 45 para 66, ou seja, 21 canais novos. Por isso o aumento de equipe aumenta a complexidade da comunicação, e a fórmula é usada para dimensionar essa complexidade. O gerente de projetos conta como uma das pessoas.

No modelo básico de comunicação, o emissor codifica a mensagem, transmite por um meio, o receptor decodifica e dá retorno (feedback). O ruído é qualquer interferência que prejudica a compreensão. Os métodos de comunicação são: interativa (troca em tempo real, como reunião e telefone), push (enviada a destinatários específicos, como e-mail e relatório, sem garantia de que foi compreendida) e pull (disponibilizada para acesso, como intranet e repositório, quando o receptor decide consultar). A comunicação pode ser formal ou informal, escrita ou oral, e a documentação formal é adequada a mudanças e comunicações contratuais.

## Partes interessadas

Parte interessada (stakeholder) é pessoa, grupo ou organização que pode afetar, ser afetada ou se perceber afetada por uma decisão, atividade ou resultado do projeto. Na 5ª edição os processos são: Identificar as Partes Interessadas (Iniciação), Planejar o Gerenciamento das Partes Interessadas (Planejamento), Gerenciar o Engajamento das Partes Interessadas (Execução) e Controlar o Engajamento das Partes Interessadas (Monitoramento e Controle). Na 6ª edição, o segundo passa a ser Planejar o Engajamento das Partes Interessadas, o terceiro mantém o nome Gerenciar o Engajamento e o quarto passa a ser Monitorar o Engajamento das Partes Interessadas.

O principal produto de Identificar é o registro das partes interessadas, com identificação, avaliação (requisitos, expectativas, influência) e classificação. Ferramentas de análise incluem a grade poder e interesse: alto poder e alto interesse, gerenciar de perto; alto poder e baixo interesse, manter satisfeito; baixo poder e alto interesse, manter informado; baixo poder e baixo interesse, monitorar com esforço mínimo. Outros modelos são poder e influência, influência e impacto, e o modelo de saliência, que usa poder, urgência e legitimidade.

A matriz de avaliação do engajamento compara o nível atual com o desejado para cada parte interessada. Os níveis são: desconhecedor, resistente, neutro, apoiador e líder. O gerente de projetos deve resolver problemas e expectativas das partes interessadas de forma proativa, e a satisfação do cliente é um objetivo, não uma consequência automática da entrega.

## O que a banca costuma cobrar

Costumam aparecer: cálculo de CPI, SPI, EAC, ETC e interpretação dos índices; diferença entre contingência e reserva gerencial; estratégias de resposta a ameaças e a oportunidades (e a troca entre as duas listas); diferença entre análise qualitativa e quantitativa; cálculo de VME; cálculo do número de canais de comunicação; classificação na grade poder e interesse; e identificação de quem usa a reserva de contingência.

## Pegadinhas comuns

- Inverter as fórmulas: CV = EV - AC, e não AC - EV; SV = EV - PV.
- Usar BAC / CPI sem verificar a hipótese do enunciado (desvio atípico ou continuado).
- Dizer que transferir elimina o risco: ele apenas passa o impacto, o risco continua existindo.
- Aplicar a oportunidades as respostas de ameaças (por exemplo, mitigar uma oportunidade): para oportunidades, o nome certo é melhorar, explorar ou compartilhar.
- Afirmar que a análise quantitativa é obrigatória e anterior à qualitativa: a qualitativa vem antes, e a quantitativa é opcional.
- Calcular canais como n(n + 1) / 2 ou n x n: a fórmula correta é n(n - 1) / 2.
- Confundir método push com pull: no push, o emissor envia; no pull, o receptor busca.
- Dizer que uma parte interessada de alto poder e baixo interesse deve apenas ser monitorada: ela deve ser mantida satisfeita.

## Resumo para revisão

- CV = EV - AC; SV = EV - PV; CPI = EV / AC; SPI = EV / PV.
- EAC com desempenho mantido = BAC / CPI; ETC = EAC - AC; VAC = BAC - EAC.
- TCPI = (BAC - EV) / (BAC - AC) ou (BAC - EV) / (EAC - AC).
- Reserva de contingência cobre riscos identificados; reserva gerencial cobre imprevistos.
- Ameaças: evitar, transferir, mitigar, aceitar; oportunidades: explorar, compartilhar, melhorar, aceitar; escalar na 6ª edição.
- VME = probabilidade x impacto.
- Canais = n(n - 1) / 2.
- Grade poder e interesse: gerenciar de perto, manter satisfeito, manter informado, monitorar.
- Níveis de engajamento: desconhecedor, resistente, neutro, apoiador, líder.

## Para conferir

- PMI. *A Guide to the Project Management Body of Knowledge (PMBOK Guide)*, 5ª edição (2013) e 6ª edição (2017).
- PMI. *Practice Standard for Earned Value Management*.
- PMI. *Practice Standard for Project Risk Management*.
- Kerzner, Harold. *Project Management: A Systems Approach to Planning, Scheduling, and Controlling*.
