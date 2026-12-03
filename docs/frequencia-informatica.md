# Frequência dos tópicos de Informática nas provas de TI

Gerado por análise manual questão a questão das provas do zip de referência (Analista 1). Os dados em formato de máquina estão em `docs/frequencia-informatica.json` (versão 1). Nada aqui prevê o edital de 2026-2027; é evidência do que a banca (principalmente a Cesgranrio) costuma cobrar em TI.

## Resumo

- Provas analisadas: **12** (1 FGV Sefaz-BA 2022 com 2 cadernos usados, mais 10 provas Cesgranrio). Questões de TI classificadas: **462**. Questões lidas e descartadas por não serem de TI: 23.
- Cesgranrio: 437 questões de TI em 10 provas; FGV: 25 questões em 2 provas (a Informática da Sefaz-BA 2022 com 20 itens mais 5 itens de Informática básica da prova de Administração Tributária).
- Cada pergunta recebeu um único tópico. Houve 17 casos de fronteira (seção 6). Sem as 4 provas de cargo da Transpetro (192 questões), sobram 270 questões e a ordem dos 5 primeiros é: Redes e segurança 61, Sistemas operacionais 31, Banco de dados 28, Engenharia de software 25, Linguagens e web 25.
- Ranking por total de questões: Redes e segurança (127), Banco de dados (53), Sistemas operacionais (42), Engenharia de software (39), Linguagens e web (29), Gestão de projetos (22), Business Intelligence (21), Orientação a objetos (21), Arquitetura e armazenamento (20), ERP e SAP (17).

## 1. Ranking dos tópicos

"Questões" é a contagem bruta. "Provas" é em quantas das 12 provas o tópico aparece. "Média por prova" é a fatia média do tópico dentro de cada prova (cada prova pesa igual, o que reduz o peso de provas longas como o IPEA, com 70 questões de TI; não corrige o viés das provas de cargo da Transpetro). "Edital 2022" indica se o tópico consta no Anexo I da Sefaz-BA 2022 (sim, parcial ou não).

| # | Tópico | Questões | % do total | Provas (de 12) | Média por prova | Cesgranrio | FGV | Edital 2022 |
|---|---|---|---|---|---|---|---|---|
| 1 | Redes e segurança (catálogo) | 127 | 27.5% | 11 | 26.9% | 124 | 3 | sim |
| 2 | Banco de dados (catálogo) | 53 | 11.5% | 10 | 13.1% | 49 | 4 | sim |
| 3 | Sistemas operacionais, virtualização e nuvem (novo) | 42 | 9.1% | 9 | 9.2% | 40 | 2 | sim |
| 4 | Engenharia de software (catálogo) | 39 | 8.4% | 7 | 7.5% | 37 | 2 | sim |
| 5 | Linguagens e tecnologias de programação e web (novo) | 29 | 6.3% | 6 | 4.6% | 29 | 0 | sim |
| 6 | Gestão de projetos (catálogo) | 22 | 4.8% | 8 | 6.3% | 18 | 4 | sim |
| 7 | Business Intelligence (catálogo) | 21 | 4.5% | 6 | 3.9% | 20 | 1 | sim |
| 8 | Orientação a objetos, UML e padrões de projeto (novo) | 21 | 4.5% | 6 | 3.8% | 21 | 0 | sim |
| 9 | Arquitetura de computadores, armazenamento e alta disponibilidade (novo) | 20 | 4.3% | 7 | 5.6% | 19 | 1 | parcial |
| 10 | Sistemas de informação, ERP e SAP (novo) | 17 | 3.7% | 2 | 2.9% | 17 | 0 | não |
| 11 | Governança de TI (catálogo) | 15 | 3.2% | 7 | 3.2% | 12 | 3 | sim |
| 12 | Lógica de programação e estruturas de dados (novo) | 13 | 2.8% | 5 | 2.7% | 13 | 0 | sim |
| 13 | Arquitetura de software, SOA, web services e GED (novo) | 12 | 2.6% | 5 | 2.3% | 11 | 1 | sim |
| 14 | Interação humano-computador, usabilidade e design (novo) | 8 | 1.7% | 3 | 1.5% | 8 | 0 | não |
| 15 | Inteligência artificial, ciência de dados e tecnologias emergentes (novo) | 7 | 1.5% | 3 | 1.3% | 7 | 0 | não |
| 16 | Processos e BPMN (catálogo) | 6 | 1.3% | 3 | 1.8% | 3 | 3 | sim |
| 17 | Legislação de TI e governo digital (novo) | 6 | 1.3% | 1 | 1.4% | 6 | 0 | não |
| 18 | Licitações (catálogo) | 3 | 0.6% | 1 | 0.4% | 3 | 0 | sim |
| 19 | Informática básica (arquivos, Office, sistema desktop) (novo) | 1 | 0.2% | 1 | 1.7% | 0 | 1 | não |

Ordem pela média por prova (muda pouco o topo):

Redes e segurança 26.9%, Banco de dados 13.1%, Sistemas operacionais, virtualização e nuvem 9.2%, Engenharia de software 7.5%, Gestão de projetos 6.3%, Arquitetura de computadores, armazenamento e alta disponibilidade 5.6%, Linguagens e tecnologias de programação e web 4.6%, Business Intelligence 3.9%, Orientação a objetos, UML e padrões de projeto 3.8%, Governança de TI 3.2%.

## 2. Subtemas por tópico

Os subtemas originais da classificação (mais de 200 rótulos) foram agrupados em poucos grupos legíveis. A contagem é de questões.

### Redes e segurança (127)

Ataques e ameaças (DoS, web, phishing, malware, MITRE ATT&CK, OWASP) (29); Criptografia, PKI, TLS e IPsec (29); Redes: modelos, protocolos, endereçamento, roteamento, cabeamento e gerência (SNMP) (28); Controles de segurança (firewall, IDS, autenticação, acesso, desenvolvimento seguro) (21); Normas e gestão de segurança (ISO 27001/27002/27005, privacidade, LGPD, continuidade, incidentes) (20).

Maior tópico em todas as medidas, mas inflado pelas provas de cargo de segurança e infraestrutura da Transpetro (juntas 50 e 47 questões TI); sem as 4 provas da Transpetro continua em primeiro (61 de 270 questões, 23%).

### Banco de dados (53)

SQL e programação no SGBD (consultas, triggers, procedures) (12); Modelagem conceitual e ER (11); Modelo relacional (chaves, restrições, álgebra, normalização, DER para tabelas) (8); Transações, concorrência e bloqueios (6); Conceitos de SGBD (independência de dados, metadados, abstração) (4); Desempenho e otimizador de consultas (4); Administração, backup e alta disponibilidade de SGBD (4); NoSQL (4).

Presente em 10 das 12 provas. SQL e modelagem ER somam 21 das 53 questões.

### Sistemas operacionais, virtualização e nuvem (42)

Linux, scripts shell e servidores web (17); Windows e Windows Server (PowerShell, Active Directory) (13); Nuvem, contêineres, virtualização e serverless (8); Fundamentos de SO (processos, escalonamento, sistemas de arquivos) (4).

Tópico novo para o catálogo. O edital de 2022 lista Windows Server, RHEL, virtualização e Active Directory.

### Engenharia de software (39)

Testes de software (inclui TDD e mock) (12); Processos de software (Processo Unificado, análise estruturada, manutenção) (10); Métodos ágeis (Scrum, Kanban, XP, SAFe, programação em pares) (8); Requisitos (4); DevOps, controle de versão e refatoração (3); Análise de pontos de função (2).

Testes de software é o subtema mais frequente; o edital de 2022 lista testes e documentos de teste.

### Linguagens e tecnologias de programação e web (29)

Java (JVM, JDBC, build) (12); XML e JSON (4); Web (JavaScript, HTML, frameworks, protocolos, CMS) (4); Python (4); Desenvolvimento mobile (3); Outras linguagens e scripts (2).

Tópico novo. Só aparece em provas Cesgranrio e com peso grande no IPEA (16 das 29, cargo de desenvolvimento de sistemas); Banco da Amazônia tem 5 e Transpetro Infraestrutura 4. Na FGV 2022 não houve questão de linguagem em Informática.

### Gestão de projetos (22)

Ciclo de vida, estruturas e papéis no projeto (8); PMBOK: áreas, grupos de processos, qualidade, comunicações e riscos (8); Cronograma, escopo e estimativas (EAP, Gantt, PERT, folgas) (6).

A FGV 2022 cobrou PMBOK 6 (3 questões) e o edital lista PMBOK 5; versão a conferir no edital novo.

### Business Intelligence (21)

Data warehouse, ETL e modelagem multidimensional (9); Big data, governança e visualização de dados (5); OLAP (4); Mineração de dados (3).

Edital de 2022 e discursiva de 2022 (BI e DW). Frequência moderada nas provas Cesgranrio.

### Orientação a objetos, UML e padrões de projeto (21)

UML (11); Padrões de projeto e SOLID (5); Conceitos de OO (herança, polimorfismo, interfaces) (5).

Tópico novo; UML é o subtema dominante (11 de 21).

### Arquitetura de computadores, armazenamento e alta disponibilidade (20)

Cluster, sistemas distribuídos e disponibilidade (MTBF, MTTR) (8); Arquitetura de processador e memória (RISC, pipeline, NUMA, aritmética binária) (6); Armazenamento (RAID, NAS, SAN) (6).

Parcial: o edital de 2022 não lista arquitetura de computadores; aparece em RAID, cluster e alta disponibilidade, relacionados a Redes e Sistemas Operacionais.

### Sistemas de informação, ERP e SAP (17)

SAP (13); ERP e sistemas de informação (4).

Quase tudo da Transpetro SAP (16 de 17; cargo específico). Sem aderência ao edital de 2022. Não priorizar.

### Governança de TI (15)

COBIT (4); ITIL (4); Gestão de riscos de TI, SISP e governança em geral (3); MPS.BR e CMMI (2); BSC e indicadores de TI (2).

ITIL, COBIT, MPS.BR e CMMI são os itens do edital de 2022; BSC aparece nas provas Cesgranrio.

### Lógica de programação e estruturas de dados (13)

Estruturas de dados (pilha, lista, árvores AVL) (8); Algoritmos e lógica (ordenação, vetores, estruturas de controle, tipos) (5).

Tópico novo; o edital de 2022 lista lógica de programação e paradigmas.

### Arquitetura de software, SOA, web services e GED (12)

SOA e arquitetura orientada a eventos (5); Web services, REST e APIs (4); GED, portais corporativos e integração de dados (3).

Tópico novo; edital de 2022 lista GED, SOA, portais e web services.

### Interação humano-computador, usabilidade e design (8)

Usabilidade, design thinking e prototipação (8).

Fora do edital de 2022. Aparece em 3 provas Cesgranrio de 2023 e 2024 (Transpetro Processos 5, Banco da Amazônia 2, IPEA 1).

### Inteligência artificial, ciência de dados e tecnologias emergentes (7)

Aprendizado de máquina e tecnologias emergentes (7).

Fora do edital de 2022. Só provas Cesgranrio de 2023 e 2024 (IPEA 3, CNU 3, Transpetro Processos 1).

### Processos e BPMN (6)

BPMN (elementos e boas práticas) (3); Ciclo de vida do BPM e tipos de processos (2); Outras notações (EPC) (1).

Poucas questões nas provas Cesgranrio (3) e 3 na FGV 2022 (BPMN). Sinal fraco, mas está no edital de 2022.

### Legislação de TI e governo digital (6)

Governo digital e Marco Civil da Internet (6).

Só na prova do CNU 2024 (governo digital, Marco Civil). Fora do edital de 2022.

### Licitações (3)

Contratação de TIC e Lei 14.133 (3).

Contado só nas 3 questões de Licitações e contratação de TIC do IPEA 2024; as 8 de Gestão Organizacional da Sefaz 2022 ficam no arquivo md (não entram nos totais).

### Informática básica (arquivos, Office, sistema desktop) (1)

Informática básica (arquivos PDF) (1).

Uma única questão (Sefaz 2022, Administração Tributária, Informática básica).

## 3. Distribuição por prova

Colunas de tópico em ordem do ranking: RS = Redes e segurança, BD = Banco de dados, SO = Sistemas operacionais, virtualização e nuvem, ES = Engenharia de software, LING = Linguagens e tecnologias de programação e web, GP = Gestão de projetos, BI = Business Intelligence, OO = Orientação a objetos, UML e padrões de projeto, ARQ = Arquitetura de computadores, armazenamento e alta disponibilidade, ERP = Sistemas de informação, ERP e SAP, GOV = Governança de TI, PROG = Lógica de programação e estruturas de dados, SOA = Arquitetura de software, SOA, web services e GED, IHC = Interação humano-computador, usabilidade e design, IA = Inteligência artificial, ciência de dados e tecnologias emergentes, BPM = Processos e BPMN, LEG = Legislação de TI e governo digital, LIC = Licitações, BAS = Informática básica (arquivos, Office, sistema desktop).

| Prova | Banca | TI | RS | BD | SO | ES | LING | GP | BI | OO | ARQ | ERP | GOV | PROG | SOA | IHC | IA | BPM | LEG | LIC | BAS |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| Sefaz-BA 2022 TI (FGV) | FGV | 20 | 2 | 3 | 2 | 2 |  | 3 | 1 |  |  |  | 3 |  | 1 |  |  | 3 |  |  |  |
| Sefaz-BA 2022 Adm. Tributária (só Informática básica) | FGV | 5 | 1 | 1 |  |  |  | 1 |  |  | 1 |  |  |  |  |  |  |  |  |  | 1 |
| Prova 19 (2006) | Cesgranrio | 30 | 3 | 7 | 3 | 4 | 1 | 2 |  | 3 | 2 |  |  | 4 | 1 |  |  |  |  |  |  |
| Transpetro 2023 Infraestrutura | Cesgranrio | 47 | 13 | 9 | 7 |  | 4 | 3 |  | 1 | 6 |  | 2 | 2 |  |  |  |  |  |  |  |
| Transpetro 2023 Processos | Cesgranrio | 45 | 8 | 14 |  | 6 |  | 5 | 3 | 1 |  |  | 2 |  |  | 5 | 1 |  |  |  |  |
| Transpetro 2023 Segurança | Cesgranrio | 50 | 45 |  | 4 |  |  |  |  |  | 1 |  |  |  |  |  |  |  |  |  |  |
| Transpetro 2023 SAP | Cesgranrio | 50 |  | 2 |  | 8 |  | 6 | 10 | 5 |  | 16 | 1 |  |  |  |  | 2 |  |  |  |
| IBGE 2013 Rede | Cesgranrio | 35 | 27 |  | 7 |  |  |  |  |  | 1 |  |  |  |  |  |  |  |  |  |  |
| IBGE 2013 Suporte operacional | Cesgranrio | 35 | 9 | 7 | 10 |  | 1 |  |  |  | 7 |  |  |  | 1 |  |  |  |  |  |  |
| Banco da Amazônia 2024 TI | Cesgranrio | 40 | 8 | 6 | 2 | 5 | 5 |  | 1 | 5 |  |  | 1 | 2 | 3 | 2 |  |  |  |  |  |
| IPEA 2024 Desenv. de sistemas | Cesgranrio | 70 | 5 | 1 | 4 | 11 | 16 | 1 | 3 | 6 | 2 |  | 5 | 3 | 6 | 1 | 3 |  |  | 3 |  |
| CNU 2024 Bloco 2 tarde | Cesgranrio | 35 | 6 | 3 | 3 | 3 | 2 | 1 | 3 |  |  | 1 | 1 | 2 |  |  | 3 | 1 | 6 |  |  |

## 4. O que a Sefaz-BA 2022 (FGV) cobrou em Informática

Esta é a única prova do conjunto com a mesma estrutura do cargo-alvo (20 itens de Informática, área TI). Distribuição das 20 questões (Q36 a Q55): Banco de dados 3, Gestão de projetos 3, Processos e BPMN 3, Governança de TI 3, Engenharia de software 2, Redes e segurança 2, Sistemas operacionais 2, Business Intelligence 1, Arquitetura de software e portais 1. Ficaram sem questão: programação, orientação a objetos, linguagens, testes, GED, backup e Active Directory.

Detalhe (tema cobrado): BD (conceitos de SGBD, otimizador, restrições do modelo relacional); GP (PMBOK 6: ciclos de vida, qualidade, três questões); BPM (ciclo de vida do BPM, elementos de BPMN); GOV (MPS.BR, CMMI, COBIT 5 Risk, esta última anulada); ES (processo de software, programação em pares); SOA (portais B2B); RS (phishing, SNMP); BI (OLAP); SO (Windows Server 2016, RHEL).

Leitura (interpretação): a FGV espalhou as 20 questões por quase todos os blocos do edital, com no máximo 3 por bloco. Já as provas Cesgranrio concentram em Redes e segurança, Banco de dados e Sistemas operacionais. Se o concurso novo for da Cesgranrio, a distribuição mais parecida é a das provas Cesgranrio; se o edital repetir os 12 blocos de 2022, vale cobrir todos. A discursiva de 2022 caiu em BI (arquitetura de DW de Kimball e OLAP), tópico que na objetiva da FGV teve só 1 questão.

Gestão Organizacional na Sefaz 2022 (8 itens, não entram no JSON): cultura organizacional (1), estrutura matricial (1), motivação (1), gestão da qualidade (PDCA, Ishikawa, 5W2H) (1), Lei 8.666 margem de preferência (1), pregão Lei 10.520 (1), Lei 14.133 contratação integrada (1), Decreto estadual 15.404/2014 plano de aquisição de TIC (1). Ou seja, 4 de 8 foram de licitação e contratação de TIC.

Matemática e Raciocínio Lógico na Sefaz 2022 (7 itens, Q64 a Q70): geometria, lógica, desvio padrão, conjuntos, sequência, contagem.

## 5. Como contei

1. **Extração**: `pdftotext` de cada PDF; para provas em duas colunas, recortei cada página em duas colunas e extraí separadamente. PDFs truncados foram recuperados descomprimindo os fluxos à mão.
2. **Separação em questões**: script que localiza o número isolado de cada questão e separa enunciado e alternativas. Conferi que todas as provas ficaram com a numeração completa (Transpetro Segurança, por exemplo, tem a questão 26 antes da 24 no texto, tratado).
3. **Recorte das provas**: contei só as questões de Conhecimentos Específicos de TI. Faixas: Sefaz TI Q36 a Q55 (a Informática; as 8 de Gestão Organizacional e as 7 de Matemática e RL ficaram de fora do JSON); Sefaz Administração Tributária Q61 a Q65 (Informática básica); Prova 19 Q21 a Q50; Transpetro Q21 a Q70 em cada uma das 4 provas; IBGE Q36 a Q70; Banco da Amazônia Q31 a Q70; IPEA Q1 a Q70; CNU Bloco 2 Q1 a Q50. Conhecimentos gerais e português ficaram fora.
4. **Classificação**: li cada questão e atribuí um tópico (catálogo do app ou tópico novo) e um subtema. A classificação é minha, manual; não usei palavras-chave automáticas. Questões de lógica, raciocínio e economia dentro de provas de TI (23) foram marcadas como não TI e excluídas: Transpetro Infraestrutura 3, Transpetro Processos 5, CNU 15 (itens de conhecimentos gerais do bloco, fora de TI).
5. **Subtemas**: agrupei os rótulos finos em grupos legíveis por regras; a contagem por grupo está na seção 2.

### Deduplicação

- Cadernos repetidos de uma mesma prova contam uma vez. Por conteúdo: `bloco_2_tecnologia_dados_e_informacao_tarde` é idêntico ao `cesgranrio-2024-cnu-bloco-2-...-tarde-prova` (contado uma vez). Os demais `bloco_N_*` repetem os `cesgranrio-2024-cnu-bloco-N-*-prova` (98 a 99% de texto igual).
- Procurei questões iguais entre provas diferentes (comparação de trechos de texto): nenhuma duplicada foi encontrada, então nenhuma questão foi contada duas vezes.
- Bloco 2 manhã e tarde do CNU: só a tarde tem questões de TI classificadas aqui; a manhã repete os conhecimentos gerais e a dissertativa (sem questões de TI objetivas aproveitadas). A diferença de 88% de similaridade entre as duas deve-se aos conhecimentos gerais comuns.
- Gabaritos repetidos (Transpetro, CNU, IBGE, IPEA) estão listados em `docs/inventario-provas.md`; não afetam a contagem.

### Provas que não entraram

Não analisei como TI: CNU Blocos 1, 6 e 7, IPEA Políticas Públicas e Desenvolvimento (Prova 18), Transpetro Administração, CHESF 2012 (Administração e nível médio), BNDES 2012 (Administração), auditoria (Transpetro 2016, Liquigás 2018, CFC/Previc 2022) e Sefaz Administração e Finanças (caderno ausente do zip). Alguns deles têm questões de informática básica (CHESF Administração Q11 a Q15, por exemplo), mas não são de TI do cargo-alvo.

## 6. O que não pude classificar com certeza

Foram 17 questões de fronteira. Escolhi um tópico e anotei o outro possível:

- IPEA 2024 Desenv. de sistemas, Q57: protocolo de intercâmbio de recursos entre páginas (tipo CORS/RPC), enunciado ambíguo.
- IPEA 2024 Desenv. de sistemas, Q53: healthchecks, arquitetura distribuída; poderia ir para SO/contêineres.
- Transpetro 2023 Segurança, Q68: BitLocker no Windows, entre segurança e administração do SO.
- Transpetro 2023 Segurança, Q69: firewall do Windows via PowerShell, entre segurança e administração do SO.
- Transpetro 2023 Segurança, Q64: chmod no ext3, entre segurança e administração do SO.
- Transpetro 2023 SAP, Q36: BSC aplicado a TI, entre governança e gestão estratégica.
- Transpetro 2023 SAP, Q40: enunciado cortado na extração, módulo SAP presumido.
- Transpetro 2023 Processos, Q58: MVP/produto, poderia ser gestão de projetos.
- Transpetro 2023 Processos, Q30: técnica de criatividade, poderia ser requisitos.
- Transpetro 2023 Processos, Q60: economia da inovação, tratada como fora de TI.
- CNU 2024 Bloco 2 tarde, Q34: sistema de apoio à decisão, poderia ser BI.
- CNU 2024 Bloco 2 tarde, Q1: gestão de riscos geral, tratada como fora de TI.
- Banco da Amazônia 2024 TI, Q54: JSON, a banca o colocou em Arquitetura; poderia ser Linguagens.
- Banco da Amazônia 2024 TI, Q57: DevOps, sem tópico próprio no catálogo; colocada em Engenharia de software.
- IBGE 2013 Suporte operacional, Q38: cálculo de disponibilidade, poderia ser Governança de TI (ITIL).
- Transpetro 2023 Infraestrutura, Q55: replicação em SGBD, poderia ser Arquitetura/alta disponibilidade.
- Transpetro 2023 Infraestrutura, Q25: DER para tabelas (Banco de dados), enunciado com figura.

Cada uma dessas trocas move 1 questão entre tópicos vizinhos; não conferi o efeito de todas juntas no ranking, mas com diferenças de 5 ou mais questões entre posições vizinhas no topo, a ordem dos 5 primeiros dificilmente mudaria.

## 7. Limites e cuidados

- **Amostra pequena e heterogênea**: 12 provas, de bancas, anos e cargos diferentes (2006, 2013, 2022, 2023, 2024). Quatro provas são de cargos específicos da Transpetro (infraestrutura, segurança, processos, SAP) e puxam os totais para Redes e segurança e ERP.
- **Só uma prova do cargo-alvo** (Sefaz TI 2022, FGV). Não há prova da Cesgranrio para Agente de Tributos TI da Bahia no zip.
- **Não é probabilidade**: frequência passada não garante cobrança futura. O edital novo pode listar outros blocos.
- **Subtemas** são rótulos meus; a mesma questão poderia receber rótulo vizinho.
- **Anulações e erros de gabarito** não entraram: contei a questão mesmo se o gabarito definitivo a anulou (Sefaz Q50, COBIT 5 Risk).
- O PDF `gabarito_definitivo.pdf` está corrompido e não foi usado. O gabarito do Banco da Amazônia, IPEA, CNU, IBGE e Transpetro foi usado só para o estudo de estilo.

## 8. Sugestão de uso para o planejador (interpretação)

- Prioridade alta (aparecem em muitas provas, em volume): Redes e segurança, Banco de dados, Sistemas operacionais, Engenharia de software.
- Prioridade média: Linguagens e programação (inclui estruturas de dados e orientação a objetos), Gestão de projetos, Business Intelligence, Arquitetura e armazenamento, Governança de TI, Arquitetura de software e SOA.
- Prioridade baixa pelo conjunto, mas presentes no edital de 2022: Processos e BPMN (poucas questões mas há tópico no catálogo e a FGV cobrou 3).
- Sem aderência ao edital de 2022 e dependentes de cargo: ERP e SAP, IHC, IA, legislação de TI. Estudar só se o edital novo listar.
- Tópicos novos sugeridos para o catálogo (ainda sem `topico_id`): Sistemas operacionais, virtualização e nuvem; Arquitetura de computadores, armazenamento e alta disponibilidade; Lógica de programação e estruturas de dados; Orientação a objetos, UML e padrões de projeto; Linguagens e tecnologias de programação e web; Arquitetura de software, SOA, web services e GED.
