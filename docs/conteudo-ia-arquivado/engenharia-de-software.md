# Engenharia de Software

*Texto de estudo elaborado para preparação, a conferir com a bibliografia. Não é o edital.*

Este arquivo é a parte 1 do tópico e cobre processos de software, requisitos e UML. A parte 2 (`engenharia-de-software-parte-2.md`) cobre projeto e qualidade, e a parte 3 (`engenharia-de-software-parte-3.md`) cobre testes, manutenção, versionamento, métodos ágeis, pontos de função e segurança.

## O que é engenharia de software

Engenharia de Software é a aplicação de uma abordagem sistemática, disciplinada e quantificável ao desenvolvimento, à operação e à manutenção de software. O foco está em todos os aspectos da produção, e não apenas na escrita do código: especificação, projeto, construção, verificação, evolução e gestão. Um processo de software é o conjunto de atividades, ações e tarefas organizadas para produzir um produto de software. As atividades genéricas presentes em quase todo processo são comunicação e levantamento, planejamento, modelagem (análise e projeto), construção (codificação e testes) e implantação.

Ciclo de vida é a sequência de fases pelas quais o software passa, da concepção à desativação.

## Modelo em cascata

O modelo em cascata (também chamado ciclo de vida clássico ou sequencial linear) organiza o trabalho em fases que se sucedem: levantamento e análise de requisitos, projeto, implementação, testes, implantação e manutenção. Cada fase só começa quando a anterior termina e é aprovada, e ao final de cada fase produz-se documentação que serve de entrada para a seguinte. É adequado a requisitos estáveis e bem compreendidos, mas rígido: o cliente só vê o software funcionando no final, os erros de requisitos são descobertos tarde e mudanças são caras.

O modelo V é uma variação do cascata em que cada fase de especificação do lado esquerdo tem uma fase de teste correspondente no lado direito: requisitos se relacionam ao teste de aceitação, projeto de arquitetura ao teste de sistema ou integração, projeto detalhado ao teste de unidade. A ideia central do modelo V é que o planejamento dos testes começa junto com cada especificação.

## Modelos incrementais, evolutivos e prototipação

No modelo incremental, o sistema é construído em partes (incrementos). Cada incremento entrega uma parcela funcional utilizável, e o conjunto dos incrementos forma o produto final. Os requisitos mais importantes tendem a ser entregues primeiro, o que permite feedback antecedente e reduz o risco de entregar tudo no fim. No modelo iterativo, o mesmo conjunto de atividades é repetido sobre uma versão do sistema que é refinada a cada volta. Na prática os dois conceitos se combinam (desenvolvimento iterativo e incremental).

Prototipação é a construção de uma versão parcial ou simulada do sistema para esclarecer requisitos e validar a interface com o usuário. O protótipo descartável (throwaway) serve apenas para descobrir e validar requisitos e é jogado fora depois. O protótipo evolutivo vira a base do sistema final e é refinado progressivamente. O risco clássico da prototipação é o cliente querer "aproveitar" um protótipo mal construído como produto final.

## Modelo espiral

O modelo espiral, proposto por Barry Boehm em 1986, é dirigido por riscos. O projeto percorre ciclos (voltas na espiral), e em cada volta executa-se, em linhas gerais, quatro tipos de atividade: determinar objetivos, alternativas e restrições; avaliar alternativas e identificar e resolver riscos (inclusive com protótipos); desenvolver e verificar o produto da volta; planejar a volta seguinte. O que distingue o espiral dos demais é a análise explícita de riscos em cada ciclo. É indicado para projetos grandes, caros e com muita incerteza, e seu custo é a sobrecarga de gestão e a necessidade de competência em análise de riscos.

## RUP (Rational Unified Process)

O RUP é um processo iterativo e incremental, orientado a casos de uso, centrado na arquitetura e dirigido por riscos, associado à UML. Ele tem duas dimensões. Na dimensão do tempo existem quatro fases: Concepção (Inception), em que se define o escopo e o caso de negócio; Elaboração (Elaboration), em que se estabelece a arquitetura base e se mitigam os principais riscos; Construção (Construction), em que o produto é desenvolvido até a versão operacional; e Transição (Transition), em que o produto é entregue à comunidade de usuários. Na dimensão da disciplina existem as disciplinas (modelagem de negócio, requisitos, análise e projeto, implementação, teste, implantação, e as de apoio: gerência de configuração e mudanças, gerência de projeto e ambiente). Cada fase contém uma ou mais iterações, e cada iteração percorre as disciplinas em intensidades diferentes: requisitos pesam mais na concepção e na elaboração, implementação pesa mais na construção.

As fases do RUP não são as disciplinas, e a arquitetura é estabilizada na Elaboração, não na Construção.

## DevOps, integração contínua e entrega contínua

DevOps é um conjunto de práticas e uma cultura que aproxima desenvolvimento (Dev) e operações (Ops), com o objetivo de encurtar o ciclo entre uma alteração de código e sua operação em produção, com qualidade e confiabilidade. Os pilares usuais são colaboração, automação, medição e compartilhamento de responsabilidade. Infraestrutura como código (IaC) descreve servidores e redes em arquivos versionados, reprodutíveis e revisáveis.

Integração contínua (CI) é a prática em que os desenvolvedores integram seu trabalho ao repositório compartilhado com frequência (várias vezes ao dia), e cada integração dispara automaticamente a compilação e a execução de testes. Entrega contínua (continuous delivery) estende a CI: todo código que passa pelo pipeline fica em estado de poder ser implantado em produção, mas a decisão de publicar continua sendo humana (um acionamento manual). Implantação contínua (continuous deployment) vai um passo além: toda mudança que passa em todas as etapas automatizadas é publicada em produção sem aprovação manual. A sigla CD, portanto, é ambígua, e a banca pode explorar a diferença entre delivery (pronto para implantar) e deployment (implanta automaticamente). Um pipeline típico tem build, testes automatizados, análise estática, empacotamento e implantação em homologação e produção.

## Requisitos: tipos e níveis

Requisito é uma condição ou capacidade que o sistema precisa atender para satisfazer uma necessidade de um interessado (stakeholder). Requisitos funcionais descrevem o que o sistema deve fazer: funções, serviços e comportamentos (por exemplo, "o sistema deve emitir a guia de recolhimento do imposto"). Requisitos não funcionais descrevem restrições e propriedades de qualidade sobre como o sistema opera: desempenho, segurança, usabilidade, disponibilidade, portabilidade, manutenibilidade, conformidade legal. Um bom requisito não funcional é mensurável (por exemplo, "90% das consultas devem responder em até 2 segundos com 500 usuários simultâneos"). Há ainda requisitos de domínio (derivam de regras da área de aplicação) e restrições de projeto ou de negócio.

Também se distinguem requisitos de usuário (escritos em linguagem natural, em alto nível, para o cliente) e requisitos de sistema (mais detalhados, técnicos, descrevem o comportamento esperado do sistema). Um documento de especificação de requisitos de software (ERS ou SRS) reúne esses requisitos. A norma ISO/IEC/IEEE 29148 trata de processos e produtos de engenharia de requisitos e sucedeu a antiga IEEE 830. Atributos de um bom requisito: completo, correto, não ambíguo, consistente, verificável (testável), modificável, rastreável e priorizado.

## Engenharia de requisitos: atividades

A engenharia de requisitos inclui, em sequência lógica (com iteração), a elicitação (descobrir e obter requisitos dos interessados), a análise e negociação (resolver conflitos, priorizar, detectar omissões), a especificação (documentar), a validação (verificar se os requisitos refletem o que o cliente realmente quer) e a gerência de requisitos (controlar mudanças e rastrear). Validação confere se o requisito é o desejado pelo cliente (o "produto certo"), e verificação confere se o requisito está bem escrito e consistente.

Técnicas de elicitação: entrevistas (estruturadas e abertas), questionários, observação e etnografia (observar o trabalho real no ambiente), oficinas e JAD (Joint Application Development), brainstorming, análise de documentos, prototipação, cenários e casos de uso, análise de sistemas existentes. A etnografia é especialmente útil para revelar requisitos implícitos que os usuários não verbalizam. Técnicas de validação: revisões e inspeções de requisitos, prototipação, geração antecipada de casos de teste a partir dos requisitos e análise de consistência.

## Rastreabilidade e gerência de mudanças

Rastreabilidade de requisitos é a capacidade de seguir a vida de um requisito em ambos os sentidos: para trás (até a origem, o interessado ou a regra de negócio) e para frente (até o projeto, o código e os testes). A matriz de rastreabilidade relaciona requisitos a elementos de outros artefatos. Sua principal utilidade é a análise de impacto: ao mudar um requisito, saber o que mais será afetado. A gerência de mudanças exige um processo formal: solicitar a mudança, analisar impacto, aprovar ou rejeitar, implementar e atualizar a baseline. Baseline é uma versão aprovada e congelada de um artefato, que só muda por meio de controle formal de mudanças.

## Casos de uso e histórias de usuário

Um caso de uso descreve uma interação entre um ator (quem ou o que interage com o sistema, humano ou outro sistema) e o sistema para atingir um objetivo observável e de valor para o ator. Um caso de uso tem nome (verbo mais objeto), atores, pré-condições, fluxo principal (cenário de sucesso), fluxos alternativos e de exceção e pós-condições. Entre casos de uso existem três relações: inclusão (<<include>>), em que o caso base sempre executa o comportamento do caso incluído, que costuma representar reuso (por exemplo, "Autenticar" incluído em várias operações); extensão (<<extend>>), em que o caso extensor adiciona comportamento opcional ou condicional ao caso base, em um ponto de extensão; e generalização, em que um caso específico herda e especializa um caso geral. A seta tracejada do include sai do caso base em direção ao incluído, e a do extend sai do caso extensor em direção ao caso base. A fronteira do sistema é o retângulo que contém os casos de uso, e os atores ficam fora dela.

Uma história de usuário (user story) é uma descrição curta, do ponto de vista do usuário, de uma funcionalidade de valor, normalmente no formato "Como (papel), quero (objetivo), para (benefício)". O modelo dos três C de Ron Jeffries descreve a história como Card (o cartão), Conversation (a conversa que detalha) e Confirmation (os critérios de aceitação). O acrônimo INVEST resume os atributos de uma boa história: Independent, Negotiable, Valuable, Estimable, Small, Testable. Critérios de aceitação definem as condições para considerar a história atendida e frequentemente são escritos no estilo Dado (contexto), Quando (ação), Então (resultado). A história é deliberadamente leve e depende de conversa, enquanto o caso de uso é mais formal e detalhado. Épico é uma história grande demais para uma iteração, que será decomposta.

## UML: visão geral

UML (Unified Modeling Language) é uma linguagem gráfica padronizada para especificar, visualizar, construir e documentar artefatos de sistemas, mantida pelo OMG (Object Management Group). Ela não é um processo nem um método, e sim uma notação. A UML 2.x define 14 diagramas, divididos em duas famílias. Diagramas estruturais (7), que mostram a estrutura estática: classes, objetos, componentes, estrutura composta, implantação, pacotes e perfis. Diagramas comportamentais (7), que mostram o comportamento dinâmico: casos de uso, atividades, máquina de estados, e os quatro diagramas de interação (sequência, comunicação, visão geral de interação e temporização). A UML 1.x tinha 9 diagramas, portanto a UML 2 tem 14.

## UML: diagramas estruturais

Diagrama de classes: mostra classes (nome, atributos, operações), interfaces e as relações entre elas. É o diagrama mais cobrado. Visibilidade: + público, - privado, # protegido, ~ pacote. Relações: associação (ligação estrutural entre classes, com multiplicidade como 1, 0..1, 0..*, 1..*); agregação (todo e parte em que a parte pode existir sem o todo, losango vazio no lado do todo); composição (todo e parte com dependência de ciclo de vida, a parte não existe sem o todo, losango preenchido no lado do todo); generalização (herança, seta com triângulo vazio apontando para a superclasse); realização (classe implementa interface, linha tracejada com triângulo vazio); dependência (uso temporário, seta tracejada aberta). Classe abstrata tem nome em itálico e não pode ser instanciada. Classe de associação é uma classe ligada a uma associação para guardar atributos da própria relação.

Diagrama de objetos: um retrato de instâncias e de seus valores em um instante, útil para ilustrar um exemplo de configuração do diagrama de classes. Diagrama de componentes: módulos substituíveis do sistema, com interfaces fornecidas e requeridas. Diagrama de implantação (deployment): nós físicos ou de execução (servidores, dispositivos) e a alocação dos artefatos sobre eles. Diagrama de pacotes: agrupamento de elementos e dependências entre pacotes. Diagrama de estrutura composta: estrutura interna de uma classe ou componente (partes, portas e conectores). Diagrama de perfis: mecanismo para estender a UML para um domínio específico (estereótipos e restrições).

## UML: diagramas comportamentais

Diagrama de casos de uso: funcionalidades vistas pelos atores, em nível de requisitos. Diagrama de atividades: fluxo de trabalho ou de algoritmo, com ações, decisões, bifurcações e junções (paralelismo, fork e join), raias (swimlanes) para responsáveis, nó inicial e nós finais. É o diagrama mais próximo de um fluxograma. Diagrama de máquina de estados: os estados de um objeto ao longo da vida e as transições provocadas por eventos, com guardas e ações, por exemplo o ciclo de um pedido (criado, pago, enviado, cancelado).

Diagrama de sequência: interação entre objetos ao longo do tempo, com linhas de vida verticais e mensagens horizontais ordenadas de cima para baixo. Enfatiza a ordem temporal das mensagens. Diagrama de comunicação (chamado de colaboração na UML 1.x): mostra os mesmos tipos de interação, mas enfatiza os relacionamentos estruturais entre os objetos, e a ordem das mensagens é indicada por números. Sequência e comunicação são semanticamente equivalentes em boa parte dos casos. Diagrama de visão geral de interação: mistura um diagrama de atividades com fragmentos de interação. Diagrama de temporização: mudanças de estado em função do tempo, com ênfase em restrições temporais. Em um diagrama de sequência, fragmentos combinados como alt (alternativa), opt (opcional), loop (repetição) e par (paralelo) modelam lógica de controle.

## O que a banca costuma cobrar

Em provas objetivas de cinco alternativas, esta parte aparece principalmente em itens que pedem para identificar qual modelo de processo se encaixa em um cenário (requisitos estáveis versus alto risco versus entrega incremental), diferenciar requisito funcional de não funcional em exemplos, associar cada diagrama UML à sua finalidade, interpretar relações do diagrama de classes (agregação versus composição, include versus extend), diferenciar entrega contínua de implantação contínua e reconhecer fases do RUP.

## Pegadinhas comuns

Trocar include por extend: o include é obrigatório e reutilizável, o extend é opcional e condicional. Trocar agregação por composição: composição implica que a parte morre com o todo. Dizer que o cascata permite voltar livremente às fases anteriores sem custo: a ideia do modelo é a progressão sequencial. Afirmar que o espiral é igual ao incremental: o espiral é guiado por análise de riscos. Dizer que a UML é uma metodologia ou um processo: é uma linguagem de modelagem. Afirmar que requisito não funcional não precisa ser testado ou medido: um requisito não funcional bem escrito é verificável. Confundir validação (produto certo) com verificação (produto corretamente feito). Afirmar que o diagrama de sequência não mostra ordem: ele mostra justamente a ordem temporal. Afirmar que a implantação contínua exige aprovação manual: é a entrega contínua que mantém o passo manual.

## Resumo para revisão

- Cascata: fases sequenciais, bom com requisitos estáveis, feedback tardio.
- Incremental e iterativo: entregas parciais, feedback precoce. Espiral (Boehm, 1986): dirigido por riscos.
- Protótipo descartável serve a requisitos, evolutivo vira o produto.
- RUP: iterativo, orientado a casos de uso, centrado na arquitetura. Fases: Concepção, Elaboração, Construção, Transição.
- CI integra e testa com frequência. Entrega contínua mantém aprovação manual. Implantação contínua publica sozinha.
- Requisito funcional: o que o sistema faz. Não funcional: como e com que qualidade, de forma mensurável.
- Elicitação: entrevista, questionário, etnografia, JAD, brainstorming, protótipo, análise de documentos.
- Rastreabilidade: do requisito à origem e ao teste, para análise de impacto. Baseline: versão aprovada e congelada.
- Include sempre ocorre, extend é opcional. Generalização é herança entre casos de uso ou entre atores.
- História de usuário: papel, objetivo e benefício; INVEST; critérios de aceitação.
- UML 2.x: 14 diagramas, 7 estruturais e 7 comportamentais.
- Composição: losango cheio, ciclo de vida atrelado. Agregação: losango vazio. Herança: triângulo vazio.
- Sequência enfatiza o tempo, comunicação enfatiza a estrutura, atividades modelam fluxo, máquina de estados modela o ciclo de vida de um objeto.

## Para conferir

- Sommerville, I. Engenharia de Software (Pearson), capítulos sobre processos de software e engenharia de requisitos.
- Pressman, R.; Maxim, B. Engenharia de Software: uma abordagem profissional (McGraw-Hill).
- Boehm, B. "A Spiral Model of Software Development and Enhancement", IEEE Computer, 1988 (o modelo foi apresentado em 1986).
- Booch, G.; Rumbaugh, J.; Jacobson, I. UML: guia do usuário (Elsevier).
- OMG. Unified Modeling Language (UML) Specification, versão 2.x.
- ISO/IEC/IEEE 29148, Systems and software engineering, Life cycle processes, Requirements engineering.
- Kruchten, P. The Rational Unified Process: An Introduction (Addison-Wesley).
- Humble, J.; Farley, D. Continuous Delivery (Addison-Wesley).

Pontos marcados com `[conferir na fonte]`: nenhum nesta parte.
