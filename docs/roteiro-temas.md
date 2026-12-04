# Roteiro de temas para o zip de estudo (Sefaz-BA, Agente de Tributos Estaduais, área TI)

Este roteiro diz QUAIS pastas existem no zip, QUAIS arquivos cada pasta deve ter e O QUE cada arquivo precisa conter. Ele vai junto com o prompt de pesquisa (`prompt-pesquisa.md`). Os nomes das pastas abaixo são os nomes finais: o app lê a pasta de primeiro nível como disciplina e a de segundo nível como tópico.

## 0. Contexto da prova (para orientar a profundidade)

- Concurso: Sefaz-BA 2026-2027, cargo Agente de Tributos Estaduais, área Tecnologia da Informação, banca Cesgranrio. O edital ainda não foi publicado.
- Referência de conteúdo: o edital Sefaz-BA 2022 (banca FGV, mesma área: 70 questões, Informática 20, Gestão Organizacional 8, Raciocínio Lógico-Matemático 7, Língua Portuguesa 7, e 5 questões em cada uma de Direito Constitucional, Direito Administrativo, Direito Tributário, Contabilidade Geral e Estatística, mais 3 de Igualdade Racial e de Gênero). Acrescentam-se assuntos que a Cesgranrio costuma cobrar em provas de TI e de gestão (governança corporativa e riscos, planejamento estratégico, tomada de decisão, gestão de pessoas, arquitetura de computadores, programação e linguagens).
- A banca Cesgranrio faz questões de 5 alternativas, com enunciado de tamanho médio, muitas vezes terminado em frase a completar ("... é o(a)"), com distratores que usam pegadinhas conhecidas: palavra absoluta (sempre, nunca, apenas, somente), conceito vizinho, troca de quem faz, inversão de requisito, troca de prazo ou número, alternativa verdadeira que não responde à pergunta, sigla ou versão trocada, generalização indevida, exceção esquecida, contrariar a norma. O material de estudo precisa fornecer a matéria-prima para isso (ver "Seção Pegadinhas" no prompt).

## 1. Tamanho e prioridade (ondas de entrega)

Peso de prioridade (0 a 100) vem do estudo de frequência nas provas anteriores. Use-o para decidir a profundidade:

- Núcleo (entregar primeiro e mais profundo, 80 a 200 mil caracteres por tópico): Redes e segurança; Banco de dados; Sistemas operacionais, virtualização e nuvem; Programação, lógica e orientação a objetos; Gestão de projetos; Lógica proposicional e raciocínio; Língua Portuguesa; Direito Constitucional; Direito Administrativo; Direito Tributário; Contabilidade Geral; Estatística; Igualdade Racial e de Gênero; Comportamento organizacional; Licitações.
- Complementar (40 a 100 mil caracteres por tópico): Engenharia de software; Governança de TI; Linguagens e web; Arquitetura de software; Testes e qualidade de software; Business Intelligence; Processos e BPMN; Estrutura organizacional; Gestão da qualidade; Planejamento e estratégia; Contagem e probabilidade; Arquitetura de computadores.
- Fora do foco (20 a 40 mil caracteres, só o essencial): Governança corporativa e riscos; Tomada de decisão; Gestão de pessoas; Gestão de processos de trabalho.

Ondas: onda 1 = núcleo; onda 2 = complementares; onda 3 = fora do foco e opcionais. Se o volume exigir, pode-se entregar um zip por onda com a MESMA estrutura de nomes de pastas (o app importa de forma cumulativa e não duplica).

Tamanho de arquivo: cada arquivo .md entre 8 e 40 mil caracteres (um assunto coeso por arquivo). Evite arquivos gigantes e evite arquivos de poucas linhas.

## 2. Modelo do que TODO arquivo precisa ter

1. Título H1 com disciplina, tópico e assunto do arquivo.
2. Blocos de definição: cada conceito definido de forma literal e completa em uma ou duas frases autocontidas (sem "como vimos acima").
3. Listas fechadas e numeradas: classificações, fases, princípios, camadas, tipos, com o número exato de itens declarado ("são cinco os princípios: ...").
4. Comparações lado a lado: "X versus Y" em lista ou tabela curta, com o critério de diferença explícito.
5. Passo a passo e fluxos: processos descritos em etapas numeradas, com entradas e saídas quando existirem.
6. Números, prazos, siglas, versões e valores exatos, sempre com a norma ou a fonte da qual vêm.
7. Exceções e casos-limite: "regra geral" seguida de "exceção".
8. Seção "Pegadinhas e confusões comuns" ao fim de cada arquivo (5 a 15 itens, ver o prompt).
9. Exemplos resolvidos quando o assunto tem cálculo ou aplicação (passo a passo, resultado e conferência).
10. Para legislação: texto literal dos dispositivos que importam, com o número do artigo, do inciso e da alínea.
11. Sem imagens: descreva diagramas em texto. Sem travessão (use vírgula, dois-pontos ou ponto).

## 3. Estrutura de pastas e arquivos por disciplina e tópico

Convenção de nomes: `NN - Nome` em todas as pastas e arquivos (o app usa o número para ordenar e o tira do nome exibido). Disciplina = pasta de primeiro nível. Tópico = pasta de segundo nível. Arquivos ficam direto dentro da pasta do tópico (sem subpastas).

### 01 - Informática

**01 - Redes e segurança** (peso 100, núcleo; 10 a 14 arquivos)
- 01 Modelos OSI e TCP/IP: camadas, funções, protocolos por camada, PDU, encapsulamento.
- 02 Endereçamento IPv4 e IPv6: classes, CIDR, máscara, sub-redes (como calcular), NAT, endereços privados, ICMP, transição IPv4 para IPv6.
- 03 Camada de enlace e redes locais: Ethernet, MAC, switches, VLAN, STP, 802.1Q, 802.3, topologias, cabeamento estruturado.
- 04 Redes sem fio e mobilidade: 802.11 (padrões a, b, g, n, ac, ax), segurança Wi-Fi (WEP, WPA, WPA2, WPA3), Bluetooth, redes celulares (3G, 4G, 5G) em noções, mobilidade IP.
- 05 Roteamento: estático e dinâmico, RIP, OSPF, BGP, métricas, distância administrativa, tabelas de roteamento.
- 06 Transporte e aplicação: TCP e UDP (handshake, controle de fluxo e congestionamento), DNS, DHCP, HTTP e HTTPS, SMTP, POP3, IMAP, FTP, SSH, SNMP, portas conhecidas.
- 07 Administração de redes e acesso remoto: gerência (FCAPS), SNMP e MIB, monitoramento, VPN (IPsec, SSL/TLS, L2TP, PPTP), acesso remoto, proxy, balanceamento de carga, QoS.
- 08 Fundamentos de segurança da informação: CID (confidencialidade, integridade, disponibilidade, autenticidade, não repúdio), ameaça, vulnerabilidade, risco, controles, autenticação e autorização (AAA), controle de acesso.
- 09 Criptografia e PKI: simétrica e assimétrica, algoritmos (AES, DES, RSA, ECC), hash (SHA, MD5), assinatura digital, certificado digital, ICP-Brasil, cadeia de certificação, TLS.
- 10 Malwares, ataques e crimes digitais: tipos de malware, engenharia social, phishing, DoS e DDoS, ataques a aplicações (SQL injection, XSS, CSRF), ataques de rede (spoofing, sniffing, MITM), OWASP Top 10, crimes digitais e legislação aplicável.
- 11 Proteção e defesa: firewall (tipos e arquiteturas, DMZ), IDS e IPS, antivírus, EDR, SIEM, hardening, gestão de vulnerabilidades, testes de invasão, segurança em nuvem.
- 12 Normas e gestão de segurança: ISO/IEC 27001 e 27002 (estrutura, controles por domínio, versões 2013 e 2022), ISO 27005 (riscos), 27701 em noções, PSI, classificação da informação, LGPD em noções (princípios, bases legais, direitos do titular, agentes, sanções).
- 13 Continuidade de negócio, backup e recuperação: PCN, BIA, RTO, RPO, DRP, plano de contingência, sites alternativos (hot, warm, cold), ISO 22301, tipos de backup (completo, incremental, diferencial), regra 3-2-1, restauração, RAID em noções.

**02 - Banco de dados** (peso 42, núcleo; 8 a 10 arquivos)
- 01 Conceitos: SGBD, arquitetura de três esquemas, independência de dados, dado, informação, transações, ACID, catálogo.
- 02 Modelagem conceitual: modelo entidade-relacionamento, cardinalidade, entidade fraca, generalização e especialização, notação, mapeamento ER para relacional.
- 03 Modelo relacional: chaves, restrições de integridade, álgebra relacional, normalização (1FN a 5FN e BCNF), dependências funcionais, desnormalização.
- 04 SQL: DDL, DML, DCL e TCL, junções, subconsultas, agregações, GROUP BY e HAVING, visões, índices, gatilhos, procedimentos, funções janela, comandos com exemplos escritos e resultado.
- 05 Transações e concorrência: isolamento, níveis, anomalias (leitura suja, não repetível, fantasma), bloqueios, 2PL, deadlock, recuperação (log, checkpoint).
- 06 Armazenamento e desempenho: índices (B-tree, hash, bitmap), planos de execução, otimização, particionamento, replicação, alta disponibilidade.
- 07 Bancos NoSQL e distribuídos: tipos (chave-valor, documento, coluna, grafo), CAP, BASE, consistência eventual, NewSQL.
- 08 Administração e segurança: backup de banco, usuários e privilégios, auditoria, criptografia de dados.

**03 - Sistemas operacionais, virtualização e nuvem** (peso 33, núcleo; 8 a 10 arquivos)
- 01 Conceitos de SO: processos, threads, escalonamento, memória (paginação, segmentação, memória virtual), sistemas de arquivos, E/S, deadlock.
- 02 Linux (inclusive Red Hat Enterprise Linux): estrutura de diretórios, permissões, comandos essenciais, usuários e grupos, processos, serviços (systemd), pacotes (rpm, yum e dnf), rede, SELinux, LVM, cron.
- 03 Windows Server: funções e recursos, administração, PowerShell, NTFS e permissões, DNS e DHCP no Windows, políticas de grupo, Hyper-V.
- 04 Active Directory: domínio, floresta, árvore, unidade organizacional, controladores de domínio, replicação, GPO, Kerberos e NTLM, LDAP, FSMO, relações de confiança, Azure AD (Entra ID) em noções.
- 05 Virtualização e contêineres: hipervisores tipo 1 e 2, VMware, KVM, Hyper-V, snapshots, migração, contêineres (Docker), orquestração (Kubernetes) em noções.
- 06 Computação em nuvem: NIST (características, modelos IaaS, PaaS, SaaS, implantação pública, privada, híbrida e comunitária), conceitos de elasticidade, multilocação, principais serviços de AWS, Azure e Google Cloud em noções, segurança e responsabilidade compartilhada, FinOps em noções.

**04 - Programação, lógica e orientação a objetos** (peso 27, núcleo; 6 a 8 arquivos)
- 01 Lógica de programação: algoritmos, estruturas de controle, variáveis e tipos, vetores, funções, recursão, pseudocódigo com exemplos e traço de execução.
- 02 Estruturas de dados e complexidade: pilha, fila, lista, árvore, grafo, hash, ordenação e busca, notação O.
- 03 Paradigmas de programação: estruturado, orientado a objetos, funcional, declarativo, concorrente.
- 04 Orientação a objetos: classe, objeto, encapsulamento, herança, polimorfismo, abstração, interface, acoplamento e coesão, composição, UML (diagramas de classe, caso de uso, sequência, atividade, estado, componentes).
- 05 Princípios e padrões de projeto: SOLID, GRASP em noções, padrões GoF (criacionais, estruturais, comportamentais) com a intenção de cada um.
- 06 Java, Python e C# em noções: tipos, coleções, exceções, tratamento de erros, leitura de trechos de código e saída esperada.

**05 - Linguagens e web** (peso 23, complementar; 4 a 6 arquivos)
- 01 HTML, CSS e JavaScript: semântica, DOM, eventos, seletores, fluxo assíncrono, ES6.
- 02 Web e protocolos: HTTP (métodos, códigos de status, cabeçalhos, cookies, sessão), REST, SOAP, JSON, XML, WebSocket, CORS.
- 03 Desenvolvimento web no servidor: MVC, frameworks, autenticação (OAuth 2.0, OpenID Connect, JWT), APIs.
- 04 Linguagens de programação em geral: compiladas e interpretadas, tipagem, escopo, passagem de parâmetros, paradigmas.

**06 - Arquitetura de software** (peso 10, complementar; 4 a 6 arquivos)
- 01 Conceitos: estilos arquiteturais (camadas, cliente-servidor, pipes e filtros, orientada a eventos), atributos de qualidade, visões, documentação.
- 02 SOA e web services: princípios de SOA, ESB, SOAP, WSDL, UDDI, REST, microsserviços, API gateway.
- 03 GED (gerenciamento eletrônico de documentos): conceitos, ciclo de vida do documento, assinatura digital, legislação de documento eletrônico, digitalização.
- 04 Portais corporativos e colaborativos: conceitos, tipos, portlets, intranet, extranet, gestão de conteúdo.

**07 - Engenharia de software** (peso 22, complementar; 6 a 8 arquivos)
- 01 Ciclo de vida e processos: cascata, incremental, espiral, prototipação, RUP, V-model.
- 02 Metodologias ágeis: manifesto ágil e princípios, Scrum (papéis, eventos, artefatos), XP, Kanban, Lean, SAFe em noções, DevOps, integração e entrega contínuas.
- 03 Requisitos: levantamento, funcionais e não funcionais, casos de uso, histórias de usuário, rastreabilidade.
- 04 Métricas e estimativas: Análise de Pontos de Função (regras de contagem, tipos de função, cálculo com exemplos resolvidos), COCOMO em noções, pontos por história.
- 05 Manutenção, configuração e reuso: gerência de configuração, versionamento, tipos de manutenção, refatoração.
- 06 Modelagem e projeto: UML aplicada, projeto de interface em noções, IHC (heurísticas de Nielsen) em noções.

**08 - Testes e qualidade de software** (peso 10, complementar; 3 a 4 arquivos)
- 01 Conceitos de teste: verificação e validação, níveis (unidade, integração, sistema, aceitação), tipos (funcional, não funcional, regressão), técnicas (caixa-preta, caixa-branca, análise de valor limite, partição de equivalência, cobertura).
- 02 Documentos de teste: plano de teste, caso de teste, procedimento, relatório (IEEE 829 em noções, ISO 29119 em noções), defeitos e ciclo de vida do defeito.
- 03 Qualidade de software: ISO 25010, MPS.BR em noções, CMMI em noções, métricas de qualidade, revisões e inspeções, TDD e BDD.

**09 - Gestão de projetos** (peso 26, núcleo; 6 a 8 arquivos)
- 01 Conceitos: projeto, programa, portfólio, ciclo de vida, partes interessadas, escritório de projetos (PMO), estruturas organizacionais.
- 02 PMBOK: grupos de processos e áreas de conhecimento (declare a versão adotada e as diferenças entre a 5ª, a 6ª e a 7ª edições, incluindo a contagem de processos em cada uma), entradas, ferramentas e saídas dos principais processos.
- 03 Escopo, cronograma e custos: EAP, caminho crítico, PERT, folgas, compressão (crashing e fast tracking), EVM (VP, VA, CR, IDP, IDC, EPT, ENT com fórmulas e exemplos resolvidos).
- 04 Riscos, qualidade, comunicações e aquisições: gestão de riscos (identificação, análise qualitativa e quantitativa, respostas), qualidade, comunicação (cálculo de canais), contratos.
- 05 Métricas de projeto, iterações e abordagens ágeis em projetos: planejamento e avaliação de iterações, burndown, velocidade, abordagem híbrida, GUIA ágil do PMI em noções.
- 06 Outras referências: PRINCE2 e ISO 21500 em noções.

**10 - Governança de TI** (peso 12, complementar; 5 a 7 arquivos)
- 01 Conceitos de governança e gestão de TI, alinhamento estratégico, governança corporativa e governança de TI, ISO/IEC 38500.
- 02 ITIL (v4, com as diferenças para a v3): sistema de valor de serviço, quatro dimensões, cadeia de valor, práticas, princípios orientadores, melhoria contínua.
- 03 COBIT (edições 5 e 2019, com as diferenças): princípios, habilitadores, modelo de referência de processos, domínios, níveis de capacidade, objetivos de governança e de gestão.
- 04 MPS.BR e CMMI v2.0: níveis, áreas de prática, avaliação.
- 05 Gestão de serviços e ISO/IEC 20000, gestão de riscos de TI, SLA, ANS, gestão de incidentes, problemas e mudanças, gestão de ativos de TI.
- 06 Contratação e gestão de TI no setor público: IN SGD/ME nº 94/2022 (contratação de soluções de TI), PDTIC, EGD, planejamento da contratação (ETP, termo de referência), conforme vigente.

**11 - Business Intelligence** (peso 17, complementar; 4 a 5 arquivos)
- 01 Data warehouse: conceitos, arquitetura (Inmon e Kimball), data mart, ODS, camadas.
- 02 Modelagem multidimensional: fatos, dimensões, esquema estrela, floco de neve, granularidade, dimensões de variação lenta (SCD tipos 1, 2 e 3).
- 03 ETL e ELT: extração, transformação, carga, qualidade de dados, CDC.
- 04 OLAP e mineração de dados: operações OLAP (drill-down, roll-up, slice, dice, pivot), ROLAP, MOLAP, HOLAP, tarefas de mineração (classificação, regressão, agrupamento, associação), CRISP-DM.
- 05 Big Data e analítica: 5 Vs, Hadoop e Spark em noções, data lake e lakehouse, aprendizado de máquina e IA em noções.

**12 - Processos e BPMN** (peso 5, complementar; 3 a 4 arquivos)
- 01 Gestão de processos de negócio: BPM, ciclo de vida do BPM, cadeia de valor, hierarquia de processos, CBOK em noções.
- 02 BPMN 2.0: elementos (eventos, atividades, gateways, fluxos, piscinas e raias, artefatos), com regras de uso de cada gateway, descritos em texto.
- 03 Análise e melhoria de processos: AS-IS e TO-BE, indicadores, Lean, Six Sigma, SIPOC, PDCA, automação (RPA, BPMS).

**13 - Arquitetura de computadores** (complementar; 4 a 5 arquivos)
- 01 Processador: ciclo de instrução, registradores, pipeline, RISC e CISC, arquitetura de Von Neumann, desempenho (CPI, MIPS, Lei de Amdahl).
- 02 Memória: hierarquia, cache (mapeamento, políticas), memória principal, memória secundária, endereçamento.
- 03 Entrada e saída e barramentos: DMA, interrupções, interfaces (SATA, NVMe, USB, PCIe), armazenamento (HDD, SSD), RAID (níveis, capacidade útil e tolerância a falhas com cálculos).
- 04 Representação de dados: bases numéricas e conversões, complemento de dois, ponto flutuante IEEE 754, códigos, portas lógicas e álgebra booleana básica.

### 02 - Gestão Organizacional

**01 - Comportamento organizacional** (peso 29, núcleo; 5 a 7 arquivos)
- 01 A organização como sistema social e o indivíduo e o grupo nas organizações.
- 02 Cultura e clima organizacional (Schein, Hofstede, instrumentos de medição).
- 03 Motivação (Maslow, Herzberg, McClelland, Vroom, Adams, Alderfer, McGregor com a teoria X e Y) e liderança (teorias de traços, comportamentais, situacionais, transformacional, transacional, liderança de serviço).
- 04 Gestão de conflitos e negociação: tipos, níveis, estilos (Thomas-Kilmann), técnicas.
- 05 Processo de mudança organizacional: Lewin, Kotter, resistência, desenvolvimento organizacional.
- 06 Trabalho em equipe: grupos e equipes, estágios de Tuckman, papéis de Belbin, comunicação, tomada de decisão em grupo.

**02 - Estrutura organizacional** (peso 10, complementar; 4 a 5 arquivos)
- 01 Tipos de estrutura: funcional, divisional, matricial, por projetos, em rede, em equipes, organizações mecanicistas e orgânicas.
- 02 Departamentalização (critérios com exemplos), amplitude de controle, cadeia de comando, formalização.
- 03 Centralização, descentralização, desconcentração, delegação (condições, vantagens e riscos).
- 04 Impacto do ambiente nas organizações: ambiente geral e de tarefa, teoria contingencial, Burns e Stalker, Lawrence e Lorsch, Thompson, análise PESTEL.
- 05 Teorias da administração em visão geral (clássica, científica, relações humanas, burocracia de Weber, sistêmica, contingencial) em formato de quadro comparativo.

**03 - Licitações** (peso 29, núcleo; 6 a 8 arquivos)
- 01 Lei nº 14.133/2021: princípios, definições, agentes públicos, fase preparatória, modalidades (pregão, concorrência, concurso, leilão, diálogo competitivo), critérios de julgamento, texto literal dos artigos mais cobrados.
- 02 Contratação direta: dispensa e inexigibilidade (hipóteses, limites de valor vigentes, processo).
- 03 Contratos administrativos na Lei nº 14.133/2021: cláusulas, garantias, duração, alteração, sanções, nulidade; tabelas de prazos e percentuais.
- 04 Legislação anterior em noções comparativas: Lei nº 8.666/1993, Lei nº 10.520/2002 (pregão), Lei nº 12.462/2011 (RDC), com o que foi revogado e quando (verifique datas).
- 05 Legislação da Bahia: Lei estadual nº 9.433/2005 e Lei nº 12.949/2014 (verifique se continuam vigentes e o que mudou com a Lei nº 14.133/2021).
- 06 Regulamentos estaduais de gestão e contratação de TI: Decreto estadual nº 15.404/2014 e Resoluções CONQUALI nº 001/2018 e nº 002/2018 (se o texto não for localizável, registre no relatório).
- 07 Sistema de Registro de Preços, pregão eletrônico, atas, e IN e decretos regulamentadores federais em noções.

**04 - Gestão da qualidade** (peso 8, complementar; 3 a 4 arquivos)
- 01 Eficiência, eficácia e efetividade (definições literais e exemplos).
- 02 Gestão da qualidade: Deming, Juran, Crosby, Ishikawa, TQM, ISO 9001 (princípios e requisitos em noções), PDCA, ferramentas da qualidade (7 ferramentas), Seis Sigma, Lean.
- 03 Excelência na administração pública: GESPÚBLICA, Programa Nacional de Gestão Pública e Desburocratização, modelo de excelência em gestão pública, carta de serviços ao usuário, ênfase no cliente.

**05 - Planejamento e estratégia** (complementar; 3 a 4 arquivos)
- 01 Planejamento: níveis (estratégico, tático, operacional), etapas, missão, visão, valores, objetivos e metas.
- 02 Análise estratégica: SWOT, cinco forças de Porter, BCG, matriz GE, cadeia de valor, vantagens competitivas, estratégias genéricas.
- 03 Balanced Scorecard (quatro perspectivas, mapa estratégico), OKR, indicadores, gestão por resultados, gestão de portfólio.

**06 - Governança corporativa e riscos** (fora do foco; 2 a 3 arquivos)
- 01 Governança corporativa: princípios (transparência, equidade, prestação de contas, responsabilidade corporativa), IBGC, papel do conselho, no setor público (Decreto nº 9.203/2017 em noções).
- 02 Gestão de riscos e controles internos: COSO ERM, ISO 31000, três linhas, compliance, integridade, Lei nº 12.846/2013 em noções.

**07 - Tomada de decisão** (fora do foco; 1 a 2 arquivos)
- 01 Modelos de decisão (racional, racionalidade limitada, intuitivo, político), decisões programadas e não programadas, árvore de decisão, viés cognitivo, ferramentas de apoio à decisão.

**08 - Gestão de pessoas** (fora do foco; 2 a 3 arquivos)
- 01 Funções de RH: recrutamento, seleção, treinamento, desempenho, remuneração, desenvolvimento.
- 02 Gestão por competências, avaliação de desempenho (360 graus, escalas), gestão de pessoas no setor público (noções).

**09 - Gestão de processos de trabalho** (fora do foco; 1 a 2 arquivos)
- 01 Mapeamento e gestão de processos de trabalho: fluxograma, mapa de processo, análise, redesenho, indicadores de processo, normalização, organização e métodos.

### 03 - Raciocínio Lógico-Matemático

**01 - Lógica proposicional e raciocínio** (peso 34, núcleo; 8 a 10 arquivos)
- 01 Proposições, conectivos, tabelas-verdade, tautologia, contradição, contingência.
- 02 Equivalências lógicas, negação de proposições compostas (leis de De Morgan), contrapositiva, recíproca e inversa.
- 03 Quantificadores e predicados: universal e existencial, negação de quantificadores, diagramas.
- 04 Argumentos válidos: regras de inferência, modus ponens, modus tollens, silogismos, falácias.
- 05 Problemas de verdade e mentira, de ordenação e de associação (quadros lógicos), com muitos exemplos resolvidos passo a passo.
- 06 Sequências, padrões, raciocínio matemático e verbal, orientação espacial e temporal, compreensão de estruturas lógicas.
- 07 Lista de questões-modelo resolvidas no estilo Cesgranrio, cada uma com a resolução comentada.

**02 - Matemática e conjuntos** (peso 28, núcleo; 6 a 8 arquivos)
- 01 Conjuntos e operações, diagramas de Venn, cardinalidade, problemas com dois e três conjuntos.
- 02 Números inteiros, racionais e reais: operações, MMC e MDC, frações, potências e raízes, notação científica.
- 03 Razão, proporção, regra de três simples e composta, proporcionalidade direta e inversa, divisão proporcional.
- 04 Porcentagem, juros simples e compostos, desconto, acréscimos sucessivos, aplicações.
- 05 Medidas de comprimento, área, volume, massa, tempo e conversão de unidades.
- 06 Geometria básica: ângulos, triângulos, polígonos, circunferência, perímetro, área, volume, Pitágoras, semelhança.
- 07 Leitura de dados em gráficos e tabelas, interpretação, cálculo de variações percentuais.
- 08 Noções de estatística aplicadas ao raciocínio: média, mediana, moda, desvio padrão (remeter à disciplina de Estatística).

**03 - Contagem e probabilidade** (peso 16, complementar; 3 a 4 arquivos)
- 01 Princípio fundamental da contagem, permutação, arranjo, combinação, permutação com repetição, circular.
- 02 Probabilidade: espaço amostral, eventos, probabilidade condicional, independência, teorema de Bayes, distribuição binomial em noções.
- 03 Problemas resolvidos de contagem e probabilidade no estilo da banca.

### 04 - Língua Portuguesa (peso 80, núcleo)

**01 - Interpretação e organização de textos** (4 a 5 arquivos): gêneros textuais, tipologias, ideias principais e secundárias, inferência, ambiguidade, ironia, relação entre textos, figuras de linguagem, linguagem e sentido, estratégias de leitura com muitos exemplos curtos e comentados.
**02 - Semântica e vocabulário** (2 a 3 arquivos): sentido e emprego dos vocábulos, campos semânticos, sinonímia, antonímia, polissemia, denotação e conotação, tempos e modos verbais e seus valores.
**03 - Morfologia** (3 a 4 arquivos): classes gramaticais, formação de palavras, flexão de nomes e verbos, verbos irregulares, pronomes.
**04 - Sintaxe** (3 a 4 arquivos): frase, oração e período, termos da oração, coordenação e subordinação, orações reduzidas, vozes verbais, função sintática do "que" e do "se".
**05 - Concordância e regência** (3 a 4 arquivos): concordância nominal e verbal (casos especiais), transitividade e regência de nomes e verbos (lista dos verbos mais cobrados), colocação pronominal.
**06 - Crase, pontuação, ortografia e acentuação** (3 a 4 arquivos): regras de crase com os casos facultativos e proibidos, vírgula, ponto e vírgula, dois-pontos, travessão, aspas, ortografia (Acordo Ortográfico de 1990), acentuação gráfica, hífen, uso de por que, porque, porquê, por quê.
**07 - Coesão, coerência e reescrita de frases** (3 a 4 arquivos): conectivos e relações lógicas, referenciação, substituição, deslocamento, paralelismo, variação linguística, norma culta e níveis de formalidade, redação oficial (Manual de Redação da Presidência da República em noções).

### 05 - Direito Constitucional (peso 57, núcleo)

**01 - Princípios e direitos fundamentais** (4 a 5 arquivos): CF/88 preâmbulo, princípios fundamentais (arts. 1º a 4º), direitos e deveres individuais e coletivos (art. 5º, texto literal dos incisos, com jurisprudência consolidada em súmulas vinculantes e teses em noções), direitos sociais (arts. 6º a 11), nacionalidade (arts. 12 e 13), direitos políticos (arts. 14 a 16), partidos políticos (art. 17).
**02 - Remédios constitucionais e controle** (2 a 3 arquivos): habeas corpus, habeas data, mandado de segurança individual e coletivo, mandado de injunção, ação popular, ação civil pública em noções, com legitimidade, cabimento e prazos; controle de constitucionalidade em noções (ADI, ADC, ADPF).
**03 - Organização do Estado** (3 a 4 arquivos): federação, União, Estados, DF, Municípios, competências (exclusivas, privativas, comuns, concorrentes), bens, intervenção federal e estadual, repartição de competências tributárias remetendo ao Direito Tributário.
**04 - Administração pública e servidores** (3 a 4 arquivos): arts. 37 a 41 (texto literal), princípios (LIMPE), concursos, estabilidade, acumulação de cargos, remuneração, regime previdenciário dos servidores.
**05 - Poderes e funções essenciais** (3 a 4 arquivos): Poder Executivo, formas e sistemas de governo, Legislativo e processo legislativo em noções, Judiciário em noções, Ministério Público, Advocacia Pública, Defensoria.
**06 - Defesa do Estado e segurança pública** (2 arquivos): estado de defesa, estado de sítio, Forças Armadas, segurança pública (art. 144).
**07 - Ordem social** (2 a 3 arquivos): seguridade social, saúde, previdência, assistência, meio ambiente, família, criança, adolescente, jovem e idoso (arts. 193 a 232 em noções, com os pontos mais cobrados).
**08 - Constituição do Estado da Bahia em noções** (1 arquivo, só se o edital citar; marque como opcional).

### 06 - Direito Administrativo (peso 57, núcleo)

**01 - Conceitos, fontes e princípios** (2 a 3 arquivos): conceito, regime jurídico administrativo, supremacia e indisponibilidade do interesse público, princípios expressos (LIMPE) e implícitos, Lei nº 9.784/1999 em noções (processo administrativo federal), LINDB em noções.
**02 - Organização administrativa** (3 arquivos): centralização, descentralização, concentração e desconcentração, administração direta e indireta (autarquias, fundações, empresas públicas, sociedades de economia mista), entidades paraestatais, terceiro setor, agências.
**03 - Agentes públicos** (4 arquivos): espécies, cargo, emprego e função, provimento, vacância, remoção, redistribuição, direitos, deveres, regime disciplinar, responsabilidades civil, penal e administrativa (Lei nº 8.112/1990 em noções e a lei estadual do Estatuto dos Servidores da Bahia, a Lei estadual nº 6.677/1994, se o edital a citar).
**04 - Poderes administrativos e ato administrativo** (4 arquivos): poderes (vinculado, discricionário, hierárquico, disciplinar, regulamentar, polícia), uso e abuso do poder, ato administrativo (requisitos ou elementos, atributos, classificação, espécies, extinção, vícios, convalidação, teoria dos motivos determinantes).
**05 - Serviços públicos e delegação** (3 arquivos): conceito, princípios, classificação, concessão, permissão, autorização, Lei nº 8.987/1995, parcerias público-privadas (Lei nº 11.079/2004) em noções.
**06 - Controle e responsabilização** (3 arquivos): controle administrativo, legislativo, judicial, tribunais de contas, responsabilidade civil do Estado (teorias, art. 37 §6º, ação regressiva), prescrição.
**07 - Improbidade administrativa** (2 arquivos): Lei nº 8.429/1992 com as alterações da Lei nº 14.230/2021, atos de improbidade, sanções, prescrição, ação.
**08 - Bens públicos e intervenção do Estado na propriedade** (3 arquivos): classificação, afetação e desafetação, regime jurídico, uso privativo; desapropriação (Decreto-Lei nº 3.365/1941), servidão, requisição, ocupação temporária, limitação administrativa, tombamento.

### 07 - Direito Tributário (peso 57, núcleo)

**01 - Sistema Tributário Nacional e princípios** (3 arquivos): CF arts. 145 a 162 (texto literal dos dispositivos principais), espécies tributárias, princípios (legalidade, anterioridade anual e nonagesimal, irretroatividade, isonomia, capacidade contributiva, vedação ao confisco, liberdade de tráfego, uniformidade), imunidades e isenções, súmulas vinculantes e do STF em noções.
**02 - CTN: normas gerais, legislação tributária e interpretação** (3 arquivos): Lei nº 5.172/1966, artigos 1º a 15 e 96 a 112, vigência e aplicação da legislação, interpretação e integração, texto literal.
**03 - Obrigação tributária** (3 arquivos): fato gerador, sujeição ativa e passiva, solidariedade, capacidade tributária, domicílio, responsabilidade tributária (sucessores, terceiros, infrações), CTN arts. 113 a 138, com exemplos.
**04 - Crédito tributário** (4 arquivos): constituição e lançamento (modalidades), suspensão (moratória, depósito, reclamações e recursos, liminares, parcelamento), extinção (pagamento, compensação, transação, remissão, prescrição e decadência, conversão de depósito, decisão administrativa e judicial), exclusão (isenção, anistia), garantias e privilégios, administração tributária, dívida ativa, certidões, CTN arts. 139 a 218.
**05 - Competências tributárias** (4 arquivos): tributos da União (II, IE, IR, IPI, IOF, ITR, contribuições), dos Estados e DF (ICMS, IPVA, ITCMD), dos Municípios (IPTU, ITBI, ISS, COSIP), taxas, contribuição de melhoria, empréstimos compulsórios, repartição das receitas tributárias (arts. 157 a 162).
**06 - ICMS** (3 arquivos): Lei Complementar nº 87/1996 (Lei Kandir), fato gerador, base de cálculo, não cumulatividade, substituição tributária, alíquotas, convênios CONFAZ, e noções do ICMS na Bahia (Lei estadual nº 7.014/1996 e RICMS-BA, apenas em noções e com fonte).
**07 - Reforma tributária** (3 arquivos): Emenda Constitucional nº 132/2023, Lei Complementar nº 214/2025 e normas seguintes: IBS, CBS, Imposto Seletivo, Comitê Gestor, regras de transição, não cumulatividade ampla, cashback, seletividade; datas e prazos exatos de transição (verifique tudo em fonte oficial).

### 08 - Contabilidade Geral (peso 57, núcleo)

**01 - Fundamentos e patrimônio** (3 arquivos): conceito, objetivos, finalidades, campo de aplicação, usuários, princípios (postulados e convenções) e Estrutura Conceitual, patrimônio (bens, direitos, obrigações, patrimônio líquido, equação fundamental, situação líquida, representação gráfica).
**02 - Atos, fatos, contas e plano de contas** (3 arquivos): atos e fatos administrativos (permutativos, modificativos, mistos), contas (débito, crédito, saldo, natureza), plano de contas, método das partidas dobradas.
**03 - Escrituração e regimes** (3 arquivos): lançamentos e fórmulas, livros (Diário e Razão), regimes de caixa e de competência, balancete de verificação.
**04 - Operações diversas** (5 arquivos): juros, descontos, tributos sobre compras e vendas, aluguéis, variação cambial e monetária, folha de pagamento, compras e vendas de mercadorias, estoques (PEPS, custo médio), provisões, depreciação, amortização e exaustão, baixa de bens, com lançamentos contábeis resolvidos.
**05 - Demonstrações contábeis** (4 arquivos): balanço patrimonial (estrutura do ativo e do passivo), DRE, DMPL, DFC, DVA em noções, notas explicativas, análise das demonstrações com índices (liquidez, endividamento, rentabilidade) e exemplos resolvidos.
**06 - Lei nº 6.404/1976 e pronunciamentos do CPC** (3 arquivos): texto literal dos artigos mais cobrados, CPC 00 (estrutura conceitual), CPC 26, CPC 27, CPC 16 e outros mais cobrados em noções.
**07 - NBC TSP Estrutura Conceitual** (2 arquivos): objetivos da informação contábil no setor público, características qualitativas, elementos das demonstrações, reconhecimento, mensuração, notas.

### 09 - Estatística (peso 57, núcleo)

**01 - Estatística descritiva** (5 arquivos): variáveis quantitativas e qualitativas, escalas, séries, tabelas, distribuição de frequências (absoluta, relativa, acumulada), gráficos, medidas de posição (média, moda, mediana, quartis, percentis), medidas de dispersão (amplitude, variância, desvio padrão, coeficiente de variação, amplitude interquartil), assimetria e curtose, boxplot e valores atípicos, com exemplos resolvidos.
**02 - Correlação e regressão** (3 arquivos): diagrama de dispersão, correlação (Pearson), regressão linear simples (estimativa dos coeficientes, interpretação, R²), exemplos resolvidos.
**03 - Probabilidade e distribuições** (4 arquivos): probabilidade, variáveis aleatórias, esperança e variância, distribuições binomial, Poisson, normal (padronização e uso da tabela), exemplos resolvidos.
**04 - Inferência estatística** (4 arquivos): estimação pontual e por intervalo, intervalo de confiança, testes de hipóteses (erros tipo I e II, nível de significância, valor-p), testes para médias e proporções, qui-quadrado em noções para dados categorizados, exemplos resolvidos.
**05 - Amostragem, análise multivariada e séries temporais** (3 arquivos): técnicas de amostragem, tamanho de amostra, análise multivariada em noções, séries temporais (componentes, médias móveis).

### 10 - Noções de Igualdade Racial e de Gênero (peso 34, núcleo)

**01 - Igualdade racial** (4 a 5 arquivos): CF arts. 1º, 3º, 4º e 5º (texto literal), Constituição do Estado da Bahia Capítulo XXIII "Do Negro", Lei nº 12.288/2010 (Estatuto da Igualdade Racial, texto literal dos artigos principais), Lei nº 7.716/1989 e Lei nº 9.459/1997 (crimes de preconceito), Lei nº 7.437/1985 (Lei Caó), Lei estadual nº 10.549/2006 alterada pela Lei estadual nº 12.212/2011, Lei nº 10.678/2003 alterada pela Lei nº 13.341/2016, Decreto nº 65.810/1969 (Convenção sobre a eliminação de todas as formas de discriminação racial), Código Penal art. 140, Lei nº 2.889/1956 (genocídio), Lei nº 9.455/1997 (tortura).
**02 - Igualdade de gênero** (2 a 3 arquivos): Lei nº 11.340/2006 (Lei Maria da Penha, texto literal e atualizações), Decreto nº 4.377/2002 (Convenção sobre a eliminação de todas as formas de discriminação contra a mulher), feminicídio, medidas protetivas, Lei nº 14.994/2024 em noções, Lei nº 12.015/2009 em noções.

### Opcionais (só na onda 3, em pastas próprias)

Entregar só se sobrar espaço e com identificação clara, dentro da disciplina `01 - Informática`:
- `14 - Legislação de TI e proteção de dados`: LGPD (Lei nº 13.709/2018 em profundidade), Marco Civil da Internet, Lei de Acesso à Informação, Estratégia de Governo Digital, Lei nº 14.063/2020 (assinaturas eletrônicas), Lei nº 12.737/2012 (Carolina Dieckmann) e Lei nº 14.155/2021.
- `15 - Inteligência artificial e ciência de dados`: aprendizado supervisionado e não supervisionado, redes neurais, avaliação de modelos, IA generativa em noções, ética em IA.
- `16 - ERP e sistemas de informação`: tipos de sistemas de informação, ERP, CRM, SCM, SAP em noções, integração de sistemas.
- `17 - Interação humano-computador`: heurísticas de Nielsen, acessibilidade (WCAG, eMAG), usabilidade.
