# Gestão de processos de negócio (BPM) e BPMN 2.0

*Texto de estudo elaborado para preparação, a conferir com a bibliografia. Não é o edital.*

Este arquivo é a parte 1 do tópico de processos e BPMN: conceitos de BPM, ciclo BPM, mapeamento AS-IS e TO-BE, visão geral do BPMN 2.0, eventos e atividades. A parte 2 trata de gateways, piscinas e raias, fluxos, artefatos, boas práticas, indicadores, melhoria e automação e da comparação entre BPMN, fluxograma e UML.

## O que é BPM

Gestão de processos de negócio (BPM, Business Process Management) é uma disciplina gerencial que busca identificar, desenhar, executar, documentar, medir, monitorar e melhorar processos, com o objetivo de alcançar resultados alinhados à estratégia da organização. Processo de negócio é um conjunto de atividades inter-relacionadas, executadas em sequência lógica, que transforma entradas em saídas de valor para um cliente, interno ou externo. BPM não é o mesmo que tecnologia: o foco é a gestão do trabalho de ponta a ponta, e a tecnologia (como o BPMS) é um habilitador.

Os processos costumam ser classificados em três tipos. Processos primários (ou finalísticos) entregam diretamente valor ao cliente e estão ligados à missão da organização, como arrecadar um tributo ou atender um contribuinte. Processos de suporte (ou de apoio) sustentam os primários, como gestão de pessoas, compras e tecnologia da informação. Processos gerenciais (ou de gerenciamento) planejam, monitoram e controlam a organização, como planejamento estratégico e gestão de desempenho. Essa classificação é um tema frequente de prova.

A hierarquia de processos vai do geral ao específico: macroprocesso (grande conjunto de processos), processo, subprocesso, atividade e tarefa. A cadeia de valor é a representação dos macroprocessos que agregam valor ao produto ou serviço, em um nível alto e sem detalhar fluxos. O conceito vem de Michael Porter, que separa atividades primárias (logística, operações, marketing e vendas, serviços) de atividades de apoio (infraestrutura, gestão de pessoas, tecnologia, aquisição). Na prática de BPM, a cadeia de valor é o ponto de partida da arquitetura de processos, que organiza o inventário de processos da organização e suas relações.

## Ciclo BPM

O ciclo de vida de BPM é um ciclo contínuo de fases repetidas, pois o objetivo é a melhoria permanente. Os autores e guias divergem nos nomes e no número de fases, e a banca costuma aceitar variações, mas a ideia é a mesma. Uma formulação muito usada, associada ao CBOK da ABPMP (Association of Business Process Management Professionals), é: planejamento, análise, desenho, implementação, monitoramento e controle e refinamento (os nomes exatos variam entre as edições do guia). [conferir na fonte] Outra formulação comum é: modelagem (ou mapeamento), análise, desenho (redesenho), implementação, monitoramento e melhoria. Em qualquer versão, o ciclo começa por entender como o processo é, passa por desenhar como deve ser, implementa, mede e volta a analisar.

Em planejamento, definem-se objetivos, escopo, patrocinadores e prioridades. Em análise, entende-se o processo atual e seus problemas. No desenho, define-se o processo futuro. Na implementação, colocam-se em operação o novo processo, as mudanças de pessoas, sistemas e normas e o treinamento. No monitoramento e controle, medem-se indicadores e verifica-se a aderência. No refinamento, ajusta-se o processo e reinicia-se o ciclo. Gestão da mudança organizacional (comunicação, capacitação e patrocínio) é fator crítico para o sucesso, pois muitos projetos de processo falham por resistência, e não por falha técnica.

O dono do processo é o responsável por seu desempenho de ponta a ponta, com autoridade para propor mudanças. Um processo transversal (ou interfuncional) cruza áreas da organização, e é nele que mais aparecem esperas, retrabalho e perdas. A gestão por processos se contrapõe à visão funcional, centrada em departamentos, e busca eliminar barreiras entre áreas.

## Mapeamento, AS-IS e TO-BE

Mapeamento (ou modelagem) de processos é a representação gráfica e documentada de como o trabalho é feito. O modelo AS-IS (como é) retrata o processo atual, com suas falhas, gargalos, retrabalhos, esperas e controles, e é a base do diagnóstico. O modelo TO-BE (como será) retrata o processo desejado, após melhorias e automações. A passagem AS-IS para TO-BE exige análise de causas, definição de melhorias, simulação quando possível e plano de implantação. Um AS-IS sem validação com quem executa o trabalho tende a registrar o processo idealizado e não o real.

Técnicas de levantamento: entrevistas, observação direta, oficinas (workshops) com os envolvidos, análise de documentos e normas, e mineração de processos (process mining), que reconstrói o processo real a partir de registros (logs) de sistemas. Na análise, usam-se ferramentas como diagrama de Ishikawa, Pareto, análise de valor agregado (distinguir atividades que agregam valor, as necessárias sem agregar valor e as desperdícios), análise de gargalos e cálculo do tempo de ciclo. O SIPOC (Fornecedores, Entradas, Processo, Saídas, Clientes) é uma visão de alto nível usada para delimitar o escopo de um processo, popular em Seis Sigma.

## BPMN 2.0: visão geral

BPMN (Business Process Model and Notation) é uma notação gráfica padronizada para modelar processos de negócio. É mantida pelo OMG (Object Management Group). A versão 2.0, de 2011, é a de referência; foi adotada como norma ISO/IEC 19510 (edição de 2013). A versão 2.0 acrescentou a semântica de execução, um formato de intercâmbio em XML e diagramas de colaboração, coreografia e conversação. O objetivo é que a mesma notação seja compreensível por analistas de negócio, que desenham o processo, e por desenvolvedores, que o implementam.

Os elementos básicos do BPMN são agrupados em cinco categorias: objetos de fluxo (eventos, atividades e gateways), dados (objetos de dados, entradas, saídas e repositórios de dados), objetos de conexão (fluxo de sequência, fluxo de mensagem e associação), raias (piscinas e raias) e artefatos (grupo e anotação de texto). Um diagrama BPMN pode ser de processo, de colaboração, de coreografia ou de conversação. Processo é o fluxo de atividades de uma organização, privado (interno, não necessariamente executável) ou público (mostra apenas as interações com outros participantes). Colaboração mostra duas ou mais piscinas e as mensagens entre elas.

## Eventos

Evento é algo que acontece durante o processo e afeta o seu fluxo. Os eventos são representados por círculos e se classificam, quanto à posição, em início, intermediário e fim. O evento de início tem borda fina e inicia o processo; só pode capturar (esperar) um gatilho. O evento intermediário tem borda dupla e ocorre entre o início e o fim. O evento de fim tem borda grossa e encerra um ramo do fluxo; só pode lançar um resultado.

Quanto ao comportamento, há eventos de captura (catching), que aguardam um gatilho e são desenhados com ícone vazio, e eventos de lançamento (throwing), que produzem um gatilho e têm ícone preenchido. Início é sempre de captura; fim é sempre de lançamento; intermediário pode ser de um ou do outro. O evento de início sem marcador (sem tipo) indica início não especificado, e o fim sem marcador indica fim simples.

Os principais tipos de evento (gatilhos) são: mensagem (envelope; recebimento ou envio de uma mensagem entre participantes), temporizador (relógio; uma data ou um tempo; é sempre de captura), condicional (uma condição de negócio se torna verdadeira; captura), sinal (difusão geral, sem destinatário específico; pode ser capturado por qualquer processo), erro (falha nomeada; em fim, lança um erro; como evento anexado à borda de uma atividade, captura o erro), escalonamento (escalonamento para um nível superior, sem a gravidade do erro), cancelamento (usado em transações), compensação (desfazer ações já concluídas), link (conexão entre partes de um mesmo processo, como conectores), múltiplo (um entre vários gatilhos) e múltiplo paralelo (todos os gatilhos são necessários). O evento de fim terminate (círculo preto cheio) encerra imediatamente todas as instâncias do processo, enquanto o fim simples encerra apenas o seu ramo.

Um evento intermediário pode ser anexado à borda de uma atividade (evento de borda, boundary event). Se for interruptivo (borda dupla contínua), a atividade é interrompida quando o evento ocorre e o fluxo segue pela saída do evento. Se for não interruptivo (borda dupla tracejada), a atividade continua e um fluxo paralelo é iniciado. Um uso clássico é o temporizador na borda de uma tarefa para tratar um prazo vencido. Um evento intermediário solto no fluxo de sequência, como um temporizador ou uma mensagem, faz o fluxo aguardar até a ocorrência (captura) ou emite o gatilho (lançamento).

## Atividades

Atividade é trabalho realizado na organização, representado por um retângulo com cantos arredondados. Há dois tipos principais. Tarefa (task) é uma atividade atômica, que não se subdivide no nível de modelagem adotado. Subprocesso é uma atividade composta, que contém um fluxo interno; quando recolhido, mostra o marcador de mais (+) na base. O subprocesso embutido faz parte do processo pai e compartilha seus dados; o subprocesso de evento é disparado por um evento e fica dentro do pai; a transação agrupa atividades que devem ser concluídas ou desfeitas em conjunto. A atividade de chamada (call activity), com borda grossa, invoca um processo ou tarefa global reutilizável, definido fora do processo que a chama.

As tarefas têm tipos que indicam como são executadas, com um ícone no canto superior esquerdo: de usuário (pessoa usando um sistema), manual (sem apoio de sistema), de serviço (executada por um sistema ou serviço automatizado), de script (executada pelo mecanismo de processo), de regra de negócio (invoca uma regra ou decisão), de envio (envia mensagem) e de recebimento (aguarda mensagem). Marcadores de comportamento indicam repetição: loop (seta circular), múltiplas instâncias paralelas (três linhas verticais), múltiplas instâncias sequenciais (três linhas horizontais), compensação e ad hoc (til, sem sequência definida).

## O que a banca costuma cobrar

Nesta parte, costumam aparecer: classificação de processos em primários, de suporte e gerenciais; as fases do ciclo BPM; a diferença entre AS-IS e TO-BE; a identificação dos eventos de início, intermediário e fim pelo tipo de borda; quais eventos são de captura e quais são de lançamento; a diferença entre tarefa e subprocesso; e o comportamento do evento de borda interruptivo e do não interruptivo.

## Pegadinhas comuns

- Trocar AS-IS por TO-BE: AS-IS é o atual, TO-BE é o desejado.
- Dizer que o evento de início pode ser de lançamento ou que o de fim pode ser de captura: o início só captura e o fim só lança.
- Dizer que o evento terminate encerra só o seu ramo: ele encerra todo o processo.
- Dizer que BPM é apenas tecnologia ou apenas modelagem.
- Confundir tarefa (atômica) com subprocesso (composto, com marcador de mais) e com atividade de chamada (borda grossa, reutiliza processo global).
- Dizer que o evento de borda não interruptivo para a atividade: quem a interrompe é o interruptivo.

## Resumo para revisão

- BPM: gestão do trabalho de ponta a ponta, em ciclo contínuo; BPMS é a tecnologia de apoio.
- Processos primários, de suporte e gerenciais; hierarquia: macroprocesso, processo, subprocesso, atividade, tarefa.
- AS-IS: processo atual; TO-BE: processo futuro.
- BPMN 2.0: OMG, 2011; norma ISO/IEC 19510 (2013).
- Evento: início (borda fina), intermediário (borda dupla), fim (borda grossa).
- Tarefa é atômica; subprocesso é composto; atividade de chamada reutiliza processo global.

## Para conferir

- OMG. *Business Process Model and Notation (BPMN)*, versão 2.0 (2011); ISO/IEC 19510:2013.
- ABPMP. *BPM CBOK: Guia para o Gerenciamento de Processos de Negócio, Corpo Comum de Conhecimento*. Os nomes exatos das fases do ciclo BPM devem ser conferidos na edição usada. [conferir na fonte]
- Dumas, Marlon; La Rosa, Marcello; Mendling, Jan; Reijers, Hajo. *Fundamentals of Business Process Management*.
- Porter, Michael. *Competitive Advantage* (cadeia de valor).
