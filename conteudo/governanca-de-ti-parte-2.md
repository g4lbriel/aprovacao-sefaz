# Governança de TI (parte 2)

*Texto de estudo elaborado para preparação, a conferir com a bibliografia. Não é o edital.*

Esta é a parte 2 do tópico de governança de TI, que tem três partes: ITIL (v3 e ITIL 4), incidentes, problemas, mudanças e níveis de serviço (SLA, OLA e UC) e gestão de riscos de TI. A parte 1 trata de conceitos de governança, ISO/IEC 38500, alinhamento, BSC, PETI, PDTI e COBIT. A parte 3 trata de continuidade (BIA, RTO e RPO), gestão de serviços e de portfólio e noções das normas ISO/IEC 20000 e 27001.

## ITIL: o que é e versões

ITIL (Information Technology Infrastructure Library) é um conjunto de boas práticas para o gerenciamento de serviços de TI (ITSM, IT Service Management), originado no Reino Unido. Serviço é um meio de entregar valor ao cliente, facilitando os resultados que o cliente deseja alcançar, sem que ele tenha de gerenciar custos e riscos específicos. A versão 3 foi publicada em 2007 e atualizada em 2011, e organiza o conhecimento em um ciclo de vida do serviço. O ITIL 4 foi publicado em 2019 e reorganiza as práticas em torno de um sistema de valor de serviço. As provas ainda cobram as duas versões, e a versão deve ser verificada no enunciado.

## ITIL v3: ciclo de vida do serviço

O ciclo de vida do ITIL v3 tem cinco estágios, cada um um volume. Estratégia de Serviço define a visão e a estratégia, e inclui os processos de gerenciamento da estratégia, de portfólio de serviços, financeiro, de demanda e (na edição 2011) de relacionamento com o negócio. Desenho de Serviço projeta serviços novos ou alterados, e inclui gerenciamento do catálogo de serviços, de nível de serviço, de capacidade, de disponibilidade, de continuidade de serviços de TI, de segurança da informação e de fornecedores. Transição de Serviço leva as mudanças ao ambiente de produção, com gerenciamento de mudanças, de ativos de serviço e configuração, de liberação e implantação, validação e teste, avaliação de mudança e gerenciamento do conhecimento. Operação de Serviço mantém o serviço no dia a dia, com gerenciamento de eventos, incidentes, requisições, acesso e problemas, mais as funções central de serviços, gerenciamento técnico, de operações de TI e de aplicações. Melhoria Contínua de Serviço mantém o ciclo de aprimoramento, com o processo de melhoria em sete passos.

Distinção importante: função é uma unidade organizacional com papéis e responsabilidades (como a central de serviços); processo é um conjunto estruturado de atividades para atingir um objetivo (como o gerenciamento de incidentes). A central de serviços (service desk) é a função de ponto único de contato entre usuários e a TI. Na Operação de Serviço, o ponto único de contato recebe incidentes e requisições. Serviço tem utilidade (utility, adequação ao propósito, o que o serviço faz) e garantia (warranty, adequação ao uso, como ele é entregue em termos de disponibilidade, capacidade, continuidade e segurança). O valor para o cliente é a combinação das duas.

## Incidentes, problemas, mudanças e requisições

Evento é qualquer ocorrência detectável relevante para o gerenciamento de um serviço. Incidente é uma interrupção não planejada de um serviço ou uma redução de sua qualidade. O gerenciamento de incidentes busca restaurar a operação normal o mais rápido possível, minimizando o impacto no negócio, e não necessariamente descobre a causa. A prioridade de um incidente resulta da combinação entre impacto (efeito sobre o negócio) e urgência (rapidez com que se precisa de solução). O escalonamento pode ser funcional (para um grupo de maior especialização técnica) ou hierárquico (para níveis de gestão). Os níveis de suporte (1º, 2º, 3º nível) distinguem a primeira linha (central de serviços) das equipes especializadas e dos fornecedores. Uma solução de contorno (workaround) restaura o serviço sem eliminar a causa.

Problema é a causa raiz, desconhecida ou conhecida, de um ou mais incidentes. O gerenciamento de problemas busca encontrar a causa raiz e evitar a recorrência, e tem natureza reativa (após incidentes) e proativa (antes que ocorram). Quando a causa raiz de um problema é conhecida e há solução de contorno, ele é um erro conhecido (known error), registrado em um banco de dados de erros conhecidos. Em resumo: incidente trata o sintoma e a restauração do serviço; problema trata a causa. Uma pegadinha usual é afirmar que o gerenciamento de incidentes procura a causa raiz.

Mudança é a adição, modificação ou remoção de qualquer coisa que possa ter efeito sobre os serviços de TI. O gerenciamento de mudanças controla o ciclo de vida das mudanças para que sejam feitas com mínima interrupção, e começa com a requisição de mudança (RFC, Request for Change). No ITIL v3, as mudanças são padrão (pré-autorizada, de baixo risco e procedimento conhecido), normal (avaliada e autorizada conforme o processo) e emergencial (para reparar falha grave com urgência). O CAB (Change Advisory Board) é o comitê que assessora a avaliação e a priorização das mudanças, e o CAB de emergência (ECAB) atua nas emergenciais. Requisição de serviço é um pedido de um usuário por algo previsto e normalmente de baixo risco, como a troca de senha ou o fornecimento de um acessório, tratada em geral por um fluxo padronizado e sem passar pelo processo de mudança.

O gerenciamento de configuração e de ativos mantém o banco de dados de gerenciamento de configuração (BDGC ou CMDB), que armazena itens de configuração (IC) e seus relacionamentos. O gerenciamento de liberação e implantação planeja, agenda e controla a movimentação de liberações para os ambientes de teste e produção. O gerenciamento do conhecimento mantém o sistema de gerenciamento do conhecimento do serviço (SKMS).

## Nível de serviço: SLA, OLA e UC

O gerenciamento de nível de serviço (SLM) negocia, acorda e monitora os níveis de serviço entre o provedor de TI e o cliente. O catálogo de serviços lista os serviços ativos, com informações como descrição, responsáveis e níveis, e costuma ter uma visão para o negócio e outra técnica. Os três instrumentos são os que mais caem em prova. O SLA (Service Level Agreement, acordo de nível de serviço) é o acordo entre o provedor de serviço de TI e o cliente, que define os serviços, os níveis alvo e as responsabilidades. O OLA (Operational Level Agreement, acordo de nível operacional) é o acordo entre o provedor de TI e outra parte da mesma organização (por exemplo, uma área interna de redes) que presta suporte à entrega do serviço. O UC (Underpinning Contract, contrato de apoio) é o contrato entre o provedor de TI e um fornecedor externo que também apoia a entrega do serviço. Em resumo: SLA é com o cliente, OLA é interno, UC é com terceiros.

Os requisitos de nível de serviço (SLR) são as necessidades do cliente, ainda em negociação, e o SLA é o resultado acordado. Metas dos acordos devem ser mensuráveis, e os relatórios, periódicos. Exemplo de disponibilidade: disponibilidade (%) = (tempo de serviço acordado menos tempo de indisponibilidade) / tempo de serviço acordado x 100. Um serviço 24x7 em um mês de 30 dias tem 720 horas acordadas; com 5 horas de indisponibilidade, a disponibilidade é (720 - 5) / 720 = 99,31%. Para um SLA de 99,9% em 30 dias corridos, a indisponibilidade máxima tolerada é 0,1% de 43.200 minutos, ou seja, 43,2 minutos; para 99% são 7,2 horas; para 99,99% são cerca de 4,3 minutos. Conferido por script.

## ITIL 4

O ITIL 4, publicado em 2019, reorganiza o ITIL em torno do sistema de valor de serviço (SVS, Service Value System), que descreve como todos os componentes e atividades da organização trabalham juntos para criar valor, a partir de uma oportunidade ou demanda. Os componentes do SVS são: princípios orientadores, governança, cadeia de valor de serviço, práticas e melhoria contínua. Uma ideia central é a cocriação de valor entre provedor e consumidor, em vez de o provedor entregar valor de forma unilateral.

Os sete princípios orientadores são: focar no valor, começar de onde você está, progredir iterativamente com feedback, colaborar e promover a visibilidade, pensar e trabalhar de forma holística, manter simples e prático, e otimizar e automatizar. As quatro dimensões do gerenciamento de serviços, que devem ser consideradas em todo serviço, são: organizações e pessoas; informação e tecnologia; parceiros e fornecedores; e fluxos de valor e processos. A cadeia de valor de serviço tem seis atividades: planejar, melhorar, engajar, desenhar e fazer a transição, obter ou construir, e entregar e suportar. A cadeia é flexível: os fluxos de valor combinam as atividades em sequências diferentes, conforme o serviço.

O ITIL 4 substituiu os processos do ITIL v3 por 34 práticas, divididas em práticas de gerenciamento geral (14), de gerenciamento de serviços (17) e de gerenciamento técnico (3). Prática é um conjunto de recursos organizacionais projetado para executar o trabalho ou atingir um objetivo, e considera as quatro dimensões. Entre as práticas de maior destaque estão: gerenciamento de incidentes, gerenciamento de problemas, habilitação de mudanças (change enablement, que sucede o gerenciamento de mudanças), gerenciamento de nível de serviço, central de serviço (service desk), gerenciamento de requisições de serviço, monitoramento e gerenciamento de eventos, gerenciamento de liberação, gerenciamento de configuração de serviço, gerenciamento de ativos de TI, melhoria contínua e gerenciamento de portfólio. Na habilitação de mudanças, o ITIL 4 prevê autoridades de mudança (change authority) e os tipos de mudança padrão, normal e emergencial, e enfatiza o equilíbrio entre velocidade e controle em vez de comitês pesados.

## Gestão de riscos de TI

Risco, na norma ISO 31000, é o efeito da incerteza sobre os objetivos. A ISO 31000 (edição de 2018) define princípios, uma estrutura e um processo de gestão de riscos. O processo tem as etapas: comunicação e consulta; escopo, contexto e critérios; avaliação de riscos (identificação, análise e avaliação); tratamento de riscos; e monitoramento e análise crítica, com registro e relato ao longo de todo o processo. O nível de risco costuma ser estimado como o produto da probabilidade pelo impacto. Exemplo: probabilidade 3 em uma escala de 1 a 5 e impacto 4 resultam em nível 12 de um máximo de 25.

As opções de tratamento incluem evitar o risco (não iniciar ou descontinuar a atividade), mitigar ou reduzir (diminuir probabilidade ou impacto com controles), transferir ou compartilhar (como seguro ou terceirização) e aceitar ou reter (conscientemente, dentro do apetite ao risco). O risco residual é o que permanece após o tratamento. Apetite ao risco é a quantidade e o tipo de risco que a organização está disposta a buscar ou manter; tolerância ao risco é a variação aceitável em torno desse nível. O COBIT 5 incorporou o Risk IT, e o COBIT 2019 trata o risco em áreas de foco e em objetivos de gestão específicos. Riscos de TI incluem falhas de sistema, ataques cibernéticos, perda de dados, dependência de fornecedores e não conformidade regulatória.

## O que a banca costuma cobrar

Costumam aparecer: diferença entre incidente, problema, erro conhecido, mudança e requisição; os cinco estágios do ciclo de vida do ITIL v3 e os processos de cada um; SLA, OLA e UC; os elementos do SVS, as quatro dimensões, os sete princípios orientadores e as seis atividades da cadeia de valor do ITIL 4; cálculo de disponibilidade; e as etapas e opções de tratamento da gestão de riscos.

## Pegadinhas comuns

- Dizer que o gerenciamento de incidentes busca a causa raiz: ele busca restaurar o serviço; a causa é do gerenciamento de problemas.
- Trocar SLA, OLA e UC: SLA com o cliente, OLA com área interna, UC com fornecedor externo.
- Dizer que todo pedido de usuário é mudança: o comum, de baixo risco, é requisição de serviço.
- Afirmar que o ITIL 4 mantém os cinco estágios do ciclo de vida do v3 como estrutura: o ITIL 4 se organiza em SVS, cadeia de valor e práticas.
- Dizer que o ITIL 4 tem cinco princípios ou que se organiza em processos como o v3: são 7 princípios orientadores e 34 práticas.
- Dizer que o COBIT detalha como executar os processos de ITSM, ou que o ITIL é o framework de governança: o COBIT trata de governança e gestão, e o ITIL de gerenciamento de serviços.
- Dizer que transferir um risco o elimina: o risco permanece, e o impacto é compartilhado.

## Resumo para revisão

- ITIL v3: Estratégia, Desenho, Transição, Operação e Melhoria Contínua de Serviço.
- ITIL 4: SVS, 7 princípios, 4 dimensões, cadeia de valor com 6 atividades, 34 práticas.
- Incidente: interrupção; problema: causa; erro conhecido: causa conhecida com solução de contorno.
- Mudança: padrão, normal, emergencial; CAB avalia mudanças.
- SLA: cliente; OLA: interno; UC: fornecedor externo.
- Disponibilidade = (tempo acordado - indisponibilidade) / tempo acordado.
- ISO 31000: processo de gestão de riscos; tratamento: evitar, mitigar, transferir, aceitar.

## Para conferir

- AXELOS. *ITIL Service Strategy, Service Design, Service Transition, Service Operation e Continual Service Improvement* (v3, edição 2011).
- AXELOS. *ITIL Foundation: ITIL 4 Edition* (2019).
- ISO 31000:2018, *Risk management, Guidelines*.
- Contagem e agrupamento exato das práticas do ITIL 4 (34 práticas em três grupos). [conferir na fonte]
