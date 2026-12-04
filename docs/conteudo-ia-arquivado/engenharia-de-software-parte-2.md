# Engenharia de Software (parte 2)

*Texto de estudo elaborado para preparação, a conferir com a bibliografia. Não é o edital.*

Esta é a parte 2 do tópico Engenharia de Software e cobre projeto (coesão, acoplamento, SOLID, padrões GoF, arquitetura, REST) e qualidade (ISO/IEC 25010, métricas, revisões). Processos, requisitos e UML estão na parte 1 (`engenharia-de-software.md`). Testes, manutenção, versionamento, métodos ágeis, pontos de função e segurança estão na parte 3 (`engenharia-de-software-parte-3.md`).

## Coesão e acoplamento

Coesão mede o quanto as responsabilidades de um módulo (classe, função, componente) estão relacionadas entre si. Alta coesão é desejável: o módulo faz uma coisa bem definida. Da pior para a melhor, os tipos clássicos são coincidental (elementos sem relação), lógica (elementos de categoria parecida, escolhidos por um parâmetro), temporal (executados no mesmo momento), procedural, comunicacional (operam sobre os mesmos dados), sequencial (a saída de um é entrada do outro) e funcional (todos contribuem para uma única tarefa bem definida).

Acoplamento mede o grau de dependência entre módulos. Baixo acoplamento é desejável, pois mudanças em um módulo afetam pouco os outros. Do mais forte ao mais fraco: por conteúdo (um módulo acessa o interior do outro), comum (compartilham dados globais), de controle (um passa flag que controla a lógica do outro), por estampa (passam estruturas inteiras quando só parte é usada) e de dados (trocam apenas os dados necessários). A regra de ouro do projeto é alta coesão com baixo acoplamento. Ocultamento de informação (encapsulamento) é o princípio de esconder decisões de projeto atrás de uma interface estável.

## Princípios SOLID

SOLID é um conjunto de cinco princípios de projeto orientado a objetos popularizado por Robert C. Martin. S, Responsabilidade Única (Single Responsibility): uma classe deve ter um único motivo para mudar. O, Aberto e Fechado (Open/Closed): entidades devem estar abertas para extensão e fechadas para modificação, ou seja, novo comportamento deve ser acrescentado sem editar o código existente, normalmente via abstrações e polimorfismo. L, Substituição de Liskov: objetos de uma subclasse devem poder substituir objetos da superclasse sem quebrar o comportamento esperado do programa (um subtipo não pode exigir mais nem prometer menos que o supertipo). I, Segregação de Interfaces: é melhor ter várias interfaces específicas do que uma interface grande e genérica, para que ninguém dependa de métodos que não usa. D, Inversão de Dependência: módulos de alto nível não devem depender de módulos de baixo nível, ambos devem depender de abstrações, e abstrações não devem depender de detalhes.

Distinção que cai: inversão de dependência (princípio de projeto) não é o mesmo que injeção de dependência (técnica em que as dependências de um objeto são fornecidas de fora, por construtor ou método) nem que inversão de controle (o fluxo de controle é entregue a um framework ou contêiner). O exemplo clássico de violação de Liskov é um "Quadrado" que herda de "Retângulo" e altera largura e altura em conjunto, quebrando as expectativas de quem usa Retângulo.

## Padrões de projeto (GoF)

Padrão de projeto é uma solução reutilizável, descrita de forma abstrata, para um problema recorrente de projeto em um dado contexto. O catálogo clássico é o do livro "Design Patterns" (Gamma, Helm, Johnson e Vlissides, a "Gangue dos Quatro", GoF), com 23 padrões em três categorias. Criacionais (5), que tratam da criação de objetos: Abstract Factory, Builder, Factory Method, Prototype e Singleton. Estruturais (7), que tratam da composição de classes e objetos: Adapter, Bridge, Composite, Decorator, Facade, Flyweight e Proxy. Comportamentais (11), que tratam de responsabilidades e comunicação: Chain of Responsibility, Command, Interpreter, Iterator, Mediator, Memento, Observer, State, Strategy, Template Method e Visitor.

Os mais cobrados, em uma frase cada: Singleton garante uma única instância de uma classe com ponto global de acesso. Factory Method define uma interface para criar um objeto, deixando as subclasses decidirem qual classe instanciar. Abstract Factory cria famílias de objetos relacionados sem especificar suas classes concretas. Builder separa a construção de um objeto complexo de sua representação, permitindo construí-lo passo a passo. Prototype cria novos objetos copiando (clonando) uma instância existente. Adapter converte a interface de uma classe na interface que o cliente espera. Decorator acrescenta responsabilidades a um objeto dinamicamente, como alternativa flexível à herança. Facade oferece uma interface simplificada para um subsistema complexo. Proxy fornece um substituto que controla o acesso a outro objeto (remoto, virtual, de proteção). Composite compõe objetos em estruturas de árvore e trata objetos individuais e composições de maneira uniforme. Observer define uma dependência um-para-muitos em que, quando um objeto muda de estado, seus dependentes são notificados automaticamente. Strategy encapsula uma família de algoritmos intercambiáveis. State permite que um objeto altere seu comportamento quando seu estado interno muda. Template Method define o esqueleto de um algoritmo em uma superclasse, deixando passos para as subclasses. Command encapsula uma requisição como objeto, permitindo desfazer, enfileirar e registrar.

Iterator percorre uma coleção sem expor sua representação. Mediator centraliza a comunicação entre objetos. Chain of Responsibility passa a requisição por uma cadeia de tratadores. Memento captura e restaura o estado de um objeto sem violar o encapsulamento. Visitor separa um algoritmo da estrutura de objetos sobre a qual opera.

Pares confundidos: Strategy troca o algoritmo escolhido pelo cliente, State troca o comportamento conforme o estado interno do próprio objeto. Adapter adapta uma interface existente a outra, Facade simplifica o acesso a muitas classes, Decorator acrescenta comportamento mantendo a mesma interface, Proxy controla o acesso mantendo a mesma interface.

## Arquitetura em camadas, MVC, monolito e microsserviços

Arquitetura em camadas organiza o sistema em níveis em que cada camada usa apenas a camada imediatamente inferior (ou, nas camadas relaxadas, as inferiores). Um arranjo comum tem apresentação, lógica de negócio (domínio ou aplicação) e acesso a dados (persistência). Ganha-se separação de responsabilidades e facilidade de substituição de uma camada, ao custo de possível sobrecarga de desempenho e de mudanças que atravessam várias camadas. Camada (layer) é divisão lógica, nível (tier) é divisão física de implantação: uma arquitetura de três camadas lógicas pode rodar em um ou em três níveis físicos.

MVC (Model-View-Controller) separa o Modelo (dados e regras de negócio), a Visão (apresentação) e o Controlador (recebe a entrada do usuário e coordena modelo e visão). O objetivo é desacoplar a interface da lógica, permitindo várias visões sobre o mesmo modelo e testes isolados do modelo. Na web, o controlador recebe a requisição HTTP, aciona o modelo e escolhe a visão a renderizar.

Um monolito empacota toda a aplicação em uma unidade implantável única. Vantagens: simplicidade de desenvolvimento, de teste de ponta a ponta e de implantação inicial, chamadas locais sem latência de rede. Desvantagens: escalar exige replicar tudo, uma falha pode derrubar tudo, o código tende a crescer e a acoplar, e uma pequena mudança exige reimplantar o conjunto. Microsserviços decompõem a aplicação em serviços pequenos, independentes, organizados em torno de capacidades de negócio, cada um com seu processo, implantação e, idealmente, seu próprio banco de dados, comunicando-se por APIs (HTTP/REST, gRPC) ou mensageria. Vantagens: escalabilidade e implantação independentes, liberdade tecnológica por serviço, isolamento de falhas. Desvantagens: complexidade operacional e distribuída, latência e falhas de rede, consistência de dados eventual entre serviços, necessidade de observabilidade, descoberta de serviços, gateway de API e automação madura (DevOps). Microsserviços não são solução universal: para sistemas pequenos o monolito costuma ser mais adequado. Uma arquitetura orientada a serviços (SOA) usa serviços de granularidade maior e costuma envolver um barramento de serviços corporativo (ESB), enquanto microsserviços preferem "pontos de extremidade inteligentes e canais simples".

## APIs REST

REST (Representational State Transfer) é um estilo arquitetural definido por Roy Fielding em sua tese de doutorado (2000), e não um protocolo nem uma norma. Suas restrições são: cliente-servidor, sem estado (stateless: cada requisição carrega toda a informação necessária, o servidor não guarda sessão do cliente entre requisições), cacheável, interface uniforme (identificação de recursos por URI, manipulação por representações, mensagens autodescritivas e hipermídia como motor do estado da aplicação, HATEOAS), sistema em camadas e código sob demanda (opcional). Uma API que respeita essas restrições é dita RESTful.

Recursos são identificados por URIs (por exemplo, /contribuintes/123) e manipulados por métodos HTTP. GET lê, é seguro (não altera estado) e idempotente. POST cria ou executa uma ação e não é idempotente. PUT substitui o recurso por completo e é idempotente. PATCH altera parcialmente e não é garantidamente idempotente. DELETE remove e é idempotente. HEAD e OPTIONS são seguros. Idempotente significa que repetir a operação várias vezes tem o mesmo efeito de executá-la uma vez. Códigos de status: 200 OK, 201 Created, 204 No Content, 301 redirecionamento permanente, 400 requisição inválida, 401 não autenticado, 403 proibido (autenticado, sem permissão), 404 não encontrado, 409 conflito, 500 erro interno do servidor, 503 serviço indisponível. Formatos usuais: JSON, e também XML. O modelo de maturidade de Richardson tem níveis de 0 a 3: nível 0 (um único endpoint, HTTP como túnel), nível 1 (recursos), nível 2 (verbos HTTP e códigos de status) e nível 3 (hipermídia, HATEOAS).

## Qualidade de software: ISO/IEC 25010 e métricas

A norma ISO/IEC 25010 (SQuaRE) define o modelo de qualidade do produto de software. Na edição de 2011, são oito características: adequação funcional (completude, corretude, pertinência funcional), eficiência de desempenho (comportamento no tempo, utilização de recursos, capacidade), compatibilidade (coexistência, interoperabilidade), usabilidade (reconhecimento de adequação, apreensibilidade, operabilidade, proteção contra erro do usuário, estética da interface, acessibilidade), confiabilidade (maturidade, disponibilidade, tolerância a falhas, recuperabilidade), segurança (confidencialidade, integridade, não repúdio, responsabilização, autenticidade), manutenibilidade (modularidade, reusabilidade, analisabilidade, modificabilidade, testabilidade) e portabilidade (adaptabilidade, instalabilidade, substituibilidade). A norma tem ainda o modelo de qualidade em uso. A edição de 2023 revisou o modelo: acrescentou a característica segurança operacional (safety), renomeou usabilidade para capacidade de interação e portabilidade para flexibilidade, entre outros ajustes `[conferir na fonte]`. Provas costumam usar a lista de 2011, que substituiu a ISO/IEC 9126 (que tinha seis características: funcionalidade, confiabilidade, usabilidade, eficiência, manutenibilidade e portabilidade).

Métricas: LOC (linhas de código) é medida de tamanho, simples e pouco confiável para comparar linguagens. A complexidade ciclomática de McCabe mede o número de caminhos linearmente independentes no grafo de controle e se calcula por V(G) = E - N + 2P (arestas, nós, componentes conectados), ou, para um único componente, número de decisões binárias mais 1. Exemplo verificado: um grafo com 11 arestas, 9 nós e 1 componente tem V(G) = 11 - 9 + 2 = 4, o que equivale a 3 decisões mais 1, e indica no mínimo 4 casos de teste para cobrir os caminhos independentes. Métricas orientadas a objetos de Chidamber e Kemerer: WMC (métodos ponderados por classe), DIT (profundidade da árvore de herança), NOC (número de filhos), CBO (acoplamento entre classes), RFC (resposta para uma classe) e LCOM (falta de coesão dos métodos). Valores altos de CBO e LCOM e de complexidade ciclomática sugerem código difícil de manter e testar.

## Verificação, validação, revisões e maturidade

Verificação responde "estamos construindo o produto corretamente?", conferindo se o produto atende à sua especificação. Validação responde "estamos construindo o produto correto?", conferindo se o produto atende à necessidade real do usuário. Garantia da qualidade foca o processo e as atividades preventivas, controle da qualidade foca o produto e a detecção de defeitos (por exemplo, testes).

Revisões são técnicas estáticas, pois examinam artefatos sem executá-los. A inspeção (Fagan) é a mais formal: papéis definidos (moderador, autor, leitor, inspetores, registrador), critérios de entrada e saída, coleta de métricas. O walkthrough é conduzido pelo autor, menos formal, voltado a obter compreensão e opiniões. A revisão por pares e a revisão de código (code review) são práticas leves em que colegas examinam as mudanças. Análise estática automatizada (linters, SAST) também é técnica estática. Teste é técnica dinâmica, pois executa o software.

Modelos de maturidade avaliam capacidade de processos. O CMMI (versão 1.3, representação por estágios) tem cinco níveis: 1 Inicial, 2 Gerenciado, 3 Definido, 4 Gerenciado Quantitativamente e 5 Em Otimização. A versão 2.0 reorganizou o modelo em práticas e níveis de capacidade e maturidade, então a prova deve indicar qual versão adota. No Brasil existe o MPS.BR (hoje Programa MPS), voltado a empresas de menor porte, com níveis de G (o mais baixo) a A (o mais alto).

## O que a banca costuma cobrar

Nesta parte, as provas objetivas costumam pedir: reconhecer o princípio SOLID violado em um trecho descrito, identificar o padrão GoF a partir do problema (Observer, Strategy, Decorator, Facade, Adapter, Singleton e Factory são os mais frequentes), distinguir camada de nível, comparar monolito e microsserviços em um cenário, reconhecer características de uma API REST e a idempotência dos métodos HTTP, listar características da ISO/IEC 25010, calcular complexidade ciclomática e diferenciar verificação de validação.

## Pegadinhas comuns

Dizer que inversão de dependência é o mesmo que injeção de dependência. Trocar Strategy por State, ou Adapter por Facade. Afirmar que Singleton é um padrão estrutural (é criacional). Afirmar que microsserviços sempre são melhores que monolito ou que compartilham obrigatoriamente um mesmo banco. Afirmar que REST exige JSON, que POST é idempotente ou que PUT não é idempotente. Confundir 401 (não autenticado) com 403 (autenticado sem permissão). Dizer que alto acoplamento e baixa coesão são desejáveis. Trocar verificação por validação. Afirmar que a ISO 25010 tem seis características (são as da antiga ISO 9126). Dizer que a UML define a modelagem de processos de negócio por si só. Palavras absolutas como "sempre", "nunca", "apenas" e "somente" em afirmações sobre arquitetura costumam indicar alternativa errada.

## Resumo para revisão

- Alta coesão e baixo acoplamento. Acoplamento por conteúdo é o pior, de dados é o melhor. Coesão funcional é a melhor, coincidental a pior.
- SOLID: SRP, OCP, LSP, ISP, DIP. DIP não é o mesmo que injeção de dependência.
- GoF: 23 padrões, 5 criacionais, 7 estruturais, 11 comportamentais.
- Camada é divisão lógica, nível (tier) é divisão física. MVC separa Modelo, Visão e Controlador.
- Monolito é simples de implantar e acoplado, microsserviços são independentes e complexos de operar.
- REST: stateless, interface uniforme, cache, camadas. GET, PUT e DELETE são idempotentes, POST não.
- ISO/IEC 25010 (2011): 8 características. A edição de 2023 trouxe mudanças.
- V(G) = E - N + 2P, ou número de decisões mais 1.
- Verificação: construir corretamente. Validação: construir o produto certo.
- Inspeção é a revisão mais formal, walkthrough é conduzido pelo autor.
- CMMI 1.3 tem 5 níveis: Inicial, Gerenciado, Definido, Gerenciado Quantitativamente, Em Otimização.

## Para conferir

- Gamma, E.; Helm, R.; Johnson, R.; Vlissides, J. Padrões de Projeto: soluções reutilizáveis de software orientado a objetos (Bookman).
- Martin, R. C. Arquitetura Limpa (Alta Books) e Código Limpo (Alta Books).
- Fielding, R. Architectural Styles and the Design of Network-based Software Architectures, tese de doutorado, UC Irvine, 2000.
- ISO/IEC 25010, Systems and software Quality Requirements and Evaluation (SQuaRE), System and software quality models.
- McCabe, T. "A Complexity Measure", IEEE Transactions on Software Engineering, 1976.
- Chidamber, S.; Kemerer, C. "A Metrics Suite for Object Oriented Design", IEEE TSE, 1994.
- Sommerville, I. Engenharia de Software (Pearson).

Pontos marcados com `[conferir na fonte]`: detalhes da edição de 2023 da ISO/IEC 25010.
