# Gestão de processos de negócio (BPM) e BPMN 2.0 (parte 2)

*Texto de estudo elaborado para preparação, a conferir com a bibliografia. Não é o edital.*

Esta é a parte 2 do tópico de processos e BPMN, com gateways, piscinas e raias, fluxos, artefatos, boas práticas de modelagem, indicadores, melhoria e automação e a comparação entre BPMN, fluxograma e UML de atividades. A parte 1 trata de BPM, ciclo BPM, AS-IS e TO-BE, visão geral do BPMN, eventos e atividades.

## Gateways

Gateway é um losango que controla a divergência (split) e a convergência (join) do fluxo de sequência. Gateway exclusivo (XOR), representado por losango vazio ou com X, direciona o fluxo para exatamente um dos caminhos de saída, conforme condições avaliadas com os dados do processo; como convergência, espera apenas um fluxo de entrada. Gateway paralelo (AND), com sinal de mais, ativa todos os caminhos de saída ao mesmo tempo e, como convergência, aguarda a chegada de todos os fluxos de entrada (sincronização). Gateway inclusivo (OR), com um círculo, ativa um ou mais caminhos conforme as condições (pelo menos um deve ser verdadeiro ou haver caminho padrão) e, como convergência, aguarda os fluxos que foram ativados.

Gateway baseado em evento (event-based), com pentágono em círculo duplo, direciona o fluxo conforme o evento que ocorrer primeiro entre os eventos intermediários de captura (ou tarefas de recebimento) que o seguem; a decisão não depende de dados do processo, mas de um acontecimento externo, e o caminho não escolhido é descartado. É muito usado para esperar uma resposta ou o estouro de um prazo (mensagem ou temporizador). Gateway complexo, com asterisco, trata condições de ativação ou sincronização que as demais não cobrem. O fluxo padrão (default), com uma marca de traço diagonal, é o caminho seguido quando nenhuma condição das demais saídas é verdadeira.

Os erros clássicos aparecem em convergência: um gateway exclusivo que junta caminhos paralelos mantém o processo ativo duplicado, e um paralelo que junta caminhos exclusivos trava o processo à espera de um fluxo que nunca chegará. Por isso, divergência e convergência devem ser do mesmo tipo e usadas aos pares, e um mesmo gateway não deve fazer ao mesmo tempo split e join. Uma convenção é nomear o gateway de decisão com uma pergunta e rotular as saídas com as respostas (sim, não).

## Piscinas, raias e fluxos

Piscina (pool) representa um participante do processo, como uma organização, um sistema ou um papel, e contém o fluxo de seu processo. Raia (lane) é uma subdivisão da piscina que organiza as atividades por responsável, como um departamento, um cargo ou um papel. Uma piscina pode ser expandida (com seu processo detalhado) ou recolhida, sem detalhes, chamada de caixa preta. O fluxo de sequência liga elementos dentro de uma mesma piscina, nunca cruza a fronteira da piscina, mas pode atravessar raias. O fluxo de mensagem conecta elementos de piscinas diferentes e indica troca de mensagens entre participantes, e nunca liga dois elementos da mesma piscina. Para trocar informação dentro da mesma piscina entre raias, usa-se o fluxo de sequência.

Quanto à notação visual, o fluxo de sequência é uma linha contínua com seta fechada. O fluxo de mensagem é uma linha tracejada com círculo vazio na origem e seta aberta no destino. A associação é uma linha pontilhada, usada para ligar anotações e artefatos, e pode ter seta para indicar direção de dados. O fluxo de sequência condicional tem um pequeno losango na origem, e o fluxo padrão tem uma barra diagonal.

## Artefatos e dados

Artefatos fornecem informação adicional e não alteram o fluxo. A anotação de texto adiciona comentários. O grupo, retângulo tracejado de cantos arredondados, agrupa elementos visualmente para documentação ou análise, sem efeito na execução. Objeto de dados representa informação usada ou produzida, como um documento ou formulário; o repositório de dados (data store) representa um armazenamento persistente, como um banco de dados. A entrada e a saída de dados indicam os dados que uma atividade consome e produz. A mensagem, desenhada como um envelope, representa o conteúdo trocado em um fluxo de mensagem.

## Boas práticas de modelagem

Boas práticas comuns de modelagem: dar um nome a cada elemento, com verbo no infinitivo mais objeto para atividades (Analisar solicitação) e substantivo mais particípio para eventos (Pedido recebido); usar um único evento de início (ou eventos de início justificados) e ao menos um evento de fim; manter o fluxo da esquerda para a direita e evitar cruzamento de linhas; usar subprocessos para controlar o nível de detalhe e manter cada diagrama legível, em torno de uma página; não misturar níveis de abstração no mesmo diagrama; rotular as saídas de gateways exclusivos; evitar gateways que sejam ao mesmo tempo de divisão e junção; identificar claramente o responsável por cada tarefa por meio de raias; e tratar exceções e falhas explicitamente com eventos de borda. A modelagem deve ser validada com quem executa o trabalho.

Para a modelagem de processos, o padrão BPMN define subclasses de conformidade para ferramentas: descritiva, analítica e executável comum, do conjunto mais simples de elementos ao mais completo, apto a execução em mecanismos de processo. Para análise e comunicação, o uso de um subconjunto pequeno de símbolos tende a ser melhor que o uso de todos os recursos do padrão. O nível do modelo deve corresponder ao público: um modelo gerencial é mais resumido, e um modelo técnico, mais detalhado.

## Indicadores de processo

Indicadores de desempenho de processo (KPI) permitem monitorar e comparar resultados. As dimensões clássicas são: eficácia (atingir o resultado esperado, com qualidade), eficiência (usar bem os recursos, com menos tempo e custo) e efetividade (impacto real do resultado sobre o objetivo estratégico). Outros indicadores: tempo de ciclo (tempo total desde o início até a conclusão, que soma tempo de processamento e de espera), tempo de processamento (tempo de trabalho efetivo), tempo de espera, throughput (vazão, número de instâncias concluídas por unidade de tempo), taxa de retrabalho, taxa de erros, custo por transação e satisfação do cliente. O cumprimento de SLA (acordo de nível de serviço) também é indicador comum. Um bom indicador deve ser mensurável, ligado a um objetivo e ter meta, responsável e frequência de medição.

Exemplo verificado. Se um pedido leva 2 horas de trabalho efetivo e 6 horas em espera entre áreas, o tempo de ciclo é 8 horas e a eficiência do ciclo do processo (tempo de processamento dividido pelo tempo de ciclo) é 2 / 8 = 25%, o que sinaliza grande potencial de melhoria por redução de esperas. Se 30 de 200 pedidos voltam para correção, a taxa de retrabalho é 30 / 200 = 15%. Pela Lei de Little, o tempo médio de ciclo é o trabalho em andamento dividido pelo throughput: com 30 pedidos em andamento e 10 concluídos por dia, o tempo médio é 3 dias.

## Melhoria e automação

Melhoria de processos pode ser incremental ou radical. A melhoria contínua (kaizen, ciclo PDCA, Lean e Seis Sigma com o ciclo DMAIC, definir, medir, analisar, melhorar e controlar) busca ganhos graduais e repetidos. A reengenharia (BPR, Business Process Reengineering, associada a Hammer e Champy) propõe repensar e redesenhar processos de forma radical para obter melhorias drásticas. Lean foca eliminar desperdícios (esperas, retrabalho, movimentação, excesso de processamento); Seis Sigma foca reduzir variabilidade e defeitos com métodos estatísticos. A simplificação, a eliminação de etapas sem valor, a padronização, a integração de sistemas e a automação são alavancas típicas do redesenho TO-BE.

Workflow é a automação do fluxo de trabalho entre pessoas, sistemas e regras, que roteia tarefas e documentos conforme regras definidas, controla prazos e registra o histórico. BPMS (Business Process Management System ou Suite) é a plataforma que apoia o ciclo BPM completo, da modelagem à execução e ao monitoramento, e inclui mecanismo de execução de processos, formulários, regras e painéis. RPA (Robotic Process Automation, automação robótica de processos) usa robôs de software que imitam as ações de uma pessoa na interface de sistemas já existentes, como clicar, copiar e colar dados e preencher formulários; é indicada para tarefas repetitivas, estruturadas, baseadas em regras e de alto volume, e não altera os sistemas subjacentes, o que a diferencia da integração por API. Automação não substitui a análise do processo: automatizar um processo ruim apenas acelera o problema. A mineração de processos (process mining) é a descoberta e a análise de processos a partir de logs de eventos.

## BPMN, fluxograma e UML de atividades

Fluxograma é uma representação genérica de sequência de passos, com símbolos simples (terminador, processo, decisão, documento), sem padrão formal obrigatório de semântica para eventos, mensagens e participantes; serve bem para procedimentos simples e documentação. BPMN é um padrão formal com semântica precisa para eventos, atividades, gateways, mensagens e piscinas, adequado a processos de negócio com múltiplos participantes e passível de execução. O diagrama de atividades da UML (Unified Modeling Language, também do OMG) modela o comportamento de sistemas de software, com ações, nós de decisão, bifurcação (fork), junção (join), partições (raias), fluxos de objetos e nós inicial e final, e é usado principalmente na engenharia de software. BPMN é voltado ao processo de negócio e a seus participantes, e a UML modela o sistema que o apoia. O BPMN tem eventos ricos e fluxo de mensagem entre participantes, que a UML não tem na mesma forma.

## O que a banca costuma cobrar

Em provas objetivas, costumam aparecer: identificação do símbolo (evento de início, intermediário e fim; tipos de gateway; piscina e raia); comportamento de cada gateway (exclusivo, paralelo, inclusivo e baseado em evento); quando usar fluxo de sequência e fluxo de mensagem; o que é AS-IS e TO-BE; as fases do ciclo BPM; classificação de processos em primários, de suporte e gerenciais; distinção entre BPMN, fluxograma e UML; e o que é RPA e workflow.

## Pegadinhas comuns

- Dizer que o fluxo de sequência pode cruzar piscinas: ele não cruza; para isso usa-se o fluxo de mensagem.
- Dizer que o fluxo de mensagem liga elementos da mesma piscina.
- Dizer que o gateway exclusivo ativa todos os caminhos: quem ativa todos é o paralelo.
- Dizer que o gateway inclusivo ativa exatamente um caminho: ele ativa um ou mais.
- Trocar AS-IS por TO-BE: AS-IS é o atual, TO-BE é o desejado.
- Dizer que o evento de início pode ser de lançamento ou que o de fim pode ser de captura.
- Confundir a raia (subdivisão da piscina) com a piscina (participante).
- Dizer que o gateway baseado em evento decide por dados do processo: a decisão é pelo evento que ocorrer primeiro.
- Dizer que RPA altera o código dos sistemas legados: o robô opera pela interface e não altera os sistemas.
- Dizer que BPM é apenas tecnologia ou apenas modelagem.

## Resumo para revisão

- BPM: gestão do trabalho de ponta a ponta, em ciclo contínuo; BPMS é a tecnologia de apoio.
- Processos primários, de suporte e gerenciais; hierarquia: macroprocesso, processo, subprocesso, atividade, tarefa.
- AS-IS: processo atual; TO-BE: processo futuro.
- BPMN 2.0: OMG, 2011; norma ISO/IEC 19510 (2013).
- Evento: início (borda fina), intermediário (borda dupla), fim (borda grossa).
- Gateways: exclusivo (um caminho), paralelo (todos), inclusivo (um ou mais), baseado em evento (o primeiro evento que ocorrer).
- Piscina: participante; raia: subdivisão; fluxo de sequência dentro da piscina; fluxo de mensagem entre piscinas.
- Tarefa é atômica; subprocesso é composto; atividade de chamada reutiliza processo global.
- Tempo de ciclo = processamento + espera; Lei de Little: tempo de ciclo = WIP / throughput.
- RPA imita ações humanas na interface; workflow roteia tarefas; BPMS cobre o ciclo completo.

## Para conferir

- OMG. *Business Process Model and Notation (BPMN)*, versão 2.0 (2011); ISO/IEC 19510:2013.
- ABPMP. *BPM CBOK: Guia para o Gerenciamento de Processos de Negócio, Corpo Comum de Conhecimento*.
- Dumas, Marlon; La Rosa, Marcello; Mendling, Jan; Reijers, Hajo. *Fundamentals of Business Process Management*.
- Silver, Bruce. *BPMN Method and Style*.
- Hammer, Michael; Champy, James. *Reengineering the Corporation*.
- Porter, Michael. *Competitive Advantage* (cadeia de valor).
