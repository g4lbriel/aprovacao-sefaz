# Temas e comandos plausíveis de discursiva para a área TI da Sefaz-BA

Autor: Analista 3. Data: 03/12/2026.

## Como ler

Esta lista é **hipótese de estudo**, não previsão. A única discursiva real da área TI no material (Sefaz-BA 2022, FGV) foi sobre BI e data warehouse. O edital de 2026 não foi publicado, e a banca de 2026 não está confirmada.

Etiquetas de âncora:
- **[E22]** está no Anexo I do edital da Sefaz-BA 2022, área TI (Informática, Gestão Organizacional) ou na retificação de 04/04/2022.
- **[P]** segue um padrão de discursiva real visto nas provas do zip (Sefaz 2022, CNU 2024, CFC 2022).
- **[CNU]** está no conteúdo programático geral do CNU 2024 (Bloco 2), lido no edital do gov.br.
- **[S]** é **sugestão minha**, plausível para TI aplicada à administração tributária, mas **sem confirmação** em edital. Conferir com o edital novo antes de dedicar tempo.

Cada comando está no estilo observado: preâmbulo curto e itens numerados (FGV, 25 linhas) ou "elabore um texto dissertativo contínuo abordando..." com tópicos (Cesgranrio, 35 a 40 linhas). Os comandos são **originais**, escritos para treino.

## A. Dados, BI e banco de dados (maior evidência)

1. **Arquitetura de data warehouse: Kimball (bottom-up) e Inmon (top-down), data marts e ETL** [E22][P]
   Comando: "Apresente as duas abordagens clássicas de construção de DW, o papel do ETL e os motivos para escolher cada uma numa Secretaria da Fazenda."
   Por quê: é o tema da discursiva de 2022, e o espelho pagou a comparação top-down e bottom-up mesmo sem pergunta literal. Repetir o tema é possível, mas variar o ângulo é mais provável.

2. **Modelagem multidimensional: estrela, floco de neve, tabela fato e dimensão, granularidade** [E22][P]
   Comando: "Descreva os modelos estrela e floco de neve e aplique a granularidade a um DW de arrecadação de ICMS."
   Por quê: o espelho de 2022 dá o maior bloco de pontos (5 + 5) a esses modelos.

3. **Processamento OLAP: roll-up, drill-down, slice, dice, pivot, ROLAP, MOLAP e HOLAP** [E22][P]
   Comando: "Apresente cinco características ou operações do OLAP e como apoiam a fiscalização."
   Por quê: o item 3 de 2022 pedia "três características do OLAP" (5 pontos no espelho).

4. **Visualização de dados e BI para decisão: escolha de gráfico, eixo, escala, painéis** [P][CNU]
   Comando: "Analise a adequação de um gráfico de série temporal de arrecadação, discuta o eixo vertical iniciando em zero e os efeitos de truncá-lo."
   Por quê: o Bloco 2 do CNU 2024 (Cesgranrio, TI e dados) cobrou exatamente a leitura de um gráfico e o eixo em zero.

5. **Banco de dados relacional: normalização, atributo derivado, desnormalização para análise, gatilhos e colunas calculadas em SQL** [E22][P]
   Comando: "Justifique guardar ou não um total calculável em tabela relacional e descreva o mecanismo SQL que o manteria atualizado."
   Por quê: é a outra metade do Bloco 2 do CNU 2024, e "Banco de Dados: Conceitos de desenvolvimento em banco de dados relacionais" está no Anexo I de 2022.

6. **Data mining e Big Data para detecção de fraude e sonegação** [E22][S]
   Comando: "Explique tarefas de mineração (classificação, associação, detecção de anomalias) e como a Sefaz poderia selecioná-las para a fiscalização."
   Por quê: Data Mining, Data Mart e Big Data constam do Anexo I de 2022, e a aplicação fiscal é a conexão natural com o cargo.

7. **Qualidade de dados e governança de dados em DW** [S]
   Comando: "Discuta qualidade, linhagem e dados mestres para um DW fiscal."
   Por quê: complementa o ETL da discursiva de 2022; é extensão minha, não está listada.

## B. Governança, projetos e processos

8. **Governança de TI com COBIT 2019 e ITIL v4** [E22]
   Comando: "Diferencie governança e gestão de TI, relacione COBIT e ITIL e explique como alinhar a TI aos objetivos da Fazenda."
   Por quê: "Fundamentos de ITIL v4" e "COBIT" (a retificação trocou COBIT 5 por COBIT 2019) estão no Anexo I; é terreno clássico de dissertativa conceitual.

9. **Gerenciamento de projetos pelo PMBOK 6ª edição: grupos de processos, áreas de conhecimento, riscos e escopo** [E22]
   Comando: "Descreva o ciclo de vida e os grupos de processos de um projeto de modernização de sistema fiscal e os riscos de escopo."
   Por quê: PMBOK 6ª é explícito no Anexo I de 2022 (retificado de 5ª para 6ª).

10. **Metodologias ágeis versus preditivas no setor público** [E22][S]
    Comando: "Compare Scrum e abordagem preditiva e discuta a adoção de práticas ágeis em órgão público sujeito a licitação."
    Por quê: "Metodologias ágeis" está listado; o ângulo do setor público é sugestão.

11. **Gestão de processos de negócio com BPMN: modelagem AS-IS e TO-BE** [E22]
    Comando: "Explique elementos do BPMN (eventos, atividades, gateways, raias) e como mapear e melhorar o processo de autuação ou restituição."
    Por quê: BPMN, técnicas de análise de processo e "mapeamento e gestão de processos de trabalho" (Gestão Organizacional) aparecem no edital de 2022.

12. **Qualidade de software e maturidade: MPS.BR, CMMI 2.0, testes e análise de pontos de função** [E22]
    Comando: "Relacione níveis de maturidade, tipos de teste e a estimativa por pontos de função na contratação de software."
    Por quê: todos constam do Anexo I e têm questões objetivas em 2022; serve também como discursiva conceitual.

## C. Contratação e gestão no setor público

13. **Contratação de soluções de TI: Lei 14.133/2021, Decreto estadual 15.404/2014 e CONQUALI** [E22]
    Comando: "Descreva as fases da contratação de TI (planejamento, termo de referência, gestão contratual) e os riscos de dependência de fornecedor."
    Por quê: Gestão Organizacional de 2022 lista a Lei 8.666/1993, a Lei 10.520/2002, a Lei 14.133 (por retificação), o Decreto 15.404/2014 e as Resoluções CONQUALI 001 e 002/2018. O Bloco 6 do CNU 2024 mostra que a Cesgranrio gosta de caso de gestão orçamentária e responsabilização.

14. **Gestão de riscos, controles internos e responsabilização do gestor em TI** [CNU][P][S]
    Comando: "Indique dois atos do gestor de TI que geram risco de responsabilização e medidas de mitigação."
    Por quê: o Bloco 6 do CNU 2024 pediu "duas ações do gestor que geram risco de responsabilização" e "medidas de mitigação"; a transposição para TI é minha.

15. **Gestão da mudança, cultura e liderança na transformação digital do órgão** [E22]
    Comando: "Analise resistência à mudança e papel da liderança na implantação de um novo sistema de fiscalização."
    Por quê: Gestão Organizacional (processo de mudança, cultura e clima, liderança, gestão de conflitos) tem 8 questões no edital.

## D. Segurança, continuidade e infraestrutura

16. **Segurança da informação: malware, crimes digitais, métodos de proteção e prevenção** [E22]
    Comando: "Explique ransomware como risco para a Sefaz e medidas preventivas e de resposta (defesa em profundidade, segmentação, privilégio mínimo)."
    Por quê: o item de segurança é exatamente "Conceitos sobre malwares, crimes digitais, métodos de proteção e prevenção". Confidencialidade, integridade e disponibilidade são a base de qualquer resposta.

17. **Plano de continuidade de negócio, backup e recuperação de dados (RTO e RPO)** [E22]
    Comando: "Defina PCN, RTO e RPO e proponha uma estratégia de backup e recuperação para um sistema de arrecadação."
    Por quê: "Plano de Continuidade de Negócio. Backup e recuperação de dados" é item literal de 2022.

18. **Continuidade dos serviços fiscais online (emissão de documentos e arrecadação) em indisponibilidade** [S]
    Comando: "Descreva como manter ou restabelecer a emissão de documentos fiscais eletrônicos diante de falha, ataque ou queda de energia."
    Por quê: conecta o PCN ao serviço que a Sefaz presta ao contribuinte; a conexão é minha.

19. **Virtualização, Active Directory e administração de servidores Windows e Linux** [E22]
    Comando: "Apresente vantagens e riscos da virtualização e o papel do Active Directory no controle de acesso e na política de grupo."
    Por quê: "Conceitos de virtualização. Active Directory." e administração de Windows Server e RHEL estão no Anexo I.

20. **Redes: arquiteturas, acesso remoto, VPN, redes sem fio e mobilidade** [E22]
    Comando: "Discuta a segurança do acesso remoto e wireless para servidores que atuam em campo."
    Por quê: "Acesso remoto e redes Wireless" e "Noções de mobilidade" constam do edital de 2022.

## E. Arquitetura e integração

21. **Arquitetura orientada a serviços (SOA), web services e integração entre sistemas** [E22]
    Comando: "Explique SOA e web services e como apoiam a integração de sistemas fazendários com outros órgãos."
    Por quê: "Arquitetura Orientada a Serviço (SOA). Web services. Portais corporativos" estão no Anexo I.

## F. Extensões plausíveis, não listadas no edital de 2022 (conferir no edital novo)

22. **LGPD e sigilo fiscal na administração tributária** [S]
    Comando: "Explique bases legais para tratar dados fiscais, o papel do encarregado, o sigilo fiscal e como responder a um incidente com dados de contribuintes."
    Por quê: o tema é natural no setor público e foi pedido pelo Gabriel, **mas LGPD não aparece no Anexo I de 2022 da área TI**. Verificar no edital novo.

23. **Nota fiscal eletrônica e documentos fiscais eletrônicos: arquitetura, assinatura digital e fiscalização por cruzamento de dados** [S]
    Comando: "Descreva o fluxo de autorização de um documento fiscal eletrônico, o papel da assinatura digital e o uso dos dados para fiscalizar."
    Por quê: é o núcleo da TI numa Secretaria da Fazenda e do Anexo II (atribuições), mas **o Anexo I de 2022 não lista** esse tópico para TI. Hipótese forte de relevância prática.

24. **Governo digital, transformação digital e inteligência artificial no serviço público: transparência e imparcialidade** [CNU][S]
    Comando: "Discuta riscos e salvaguardas do uso de IA e de dados na administração tributária."
    Por quê: o CNU 2024 inclui "governo eletrônico, Lei 14.129/2021" e "transparência e imparcialidade nos usos da inteligência artificial no serviço público" nos conhecimentos gerais. É sinal de tendência da Cesgranrio, não da Sefaz.

25. **Reforma tributária e sistemas: impacto de TI** [S]
    Comando: "Aponte impactos para os sistemas de arrecadação e fiscalização de uma mudança de regime tributário e de integração de documentos fiscais."
    Por quê: tema atual e relevante ao cargo, mas **especulativo** e com risco de cobrar legislação que o projeto marca como frágil (EC 132/2023). Dar prioridade baixa.

## Prioridade de estudo sugerida

1. Alta (evidência direta): itens 1 a 5, depois 8, 9, 13, 16, 17.
2. Média (edital 2022 sem discursiva observada): 10, 11, 12, 14, 15, 19, 20, 21.
3. Condicional (depende do edital novo): 22 a 25, e 6 e 7 que são extensões do BI.

## Observações

- Em 2022 a FGV trouxe **preâmbulo com referência bibliográfica** e itens com verbos de **identificar, apresentar e descrever**. Para treinar, prefira comandos curtos de 3 itens e respostas de cerca de 25 linhas.
- Na Cesgranrio (CNU) o comando traz **tópicos com quantidades fechadas** ("cite quatro", "dois aspectos"). Para treinar o estilo, inclua contagens nos comandos gerados.
- Um tema pode virar dois formatos: o mesmo tópico (ex.: PCN) em 25 linhas com 3 itens (estilo FGV) e em 35 a 40 linhas com 4 tópicos (estilo Cesgranrio).
