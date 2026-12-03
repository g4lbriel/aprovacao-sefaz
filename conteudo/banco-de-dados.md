# Banco de Dados

*Texto de estudo elaborado para preparação, a conferir com a bibliografia. Não é o edital.*

Este arquivo é a parte 1 do tópico e cobre fundamentos, modelo relacional, modelagem entidade-relacionamento, normalização e álgebra relacional. A parte 2 (`banco-de-dados-parte-2.md`) cobre SQL, e a parte 3 (`banco-de-dados-parte-3.md`) cobre transações, recuperação, índices, otimização, NoSQL e SGBDs.

## Conceitos fundamentais

Banco de dados é uma coleção organizada de dados inter-relacionados, que representa aspectos do mundo real e é projetada para um propósito. Sistema Gerenciador de Banco de Dados (SGBD) é o software que permite definir, construir, manipular, proteger e compartilhar o banco de dados. Vantagens do uso de um SGBD em relação a arquivos tradicionais: redução de redundância e de inconsistência, compartilhamento de dados, controle de acesso e de segurança, integridade por restrições, backup e recuperação, controle de concorrência e independência de dados.

A arquitetura de três esquemas (ANSI/SPARC) separa o nível externo (visões de cada grupo de usuários), o nível conceitual (a estrutura lógica de todo o banco, independente de armazenamento) e o nível interno (estruturas físicas de armazenamento e caminhos de acesso). Independência lógica de dados é a capacidade de alterar o esquema conceitual sem alterar os esquemas externos ou os programas. Independência física de dados é a capacidade de alterar o esquema interno (por exemplo, criar um índice ou mudar a organização de arquivos) sem alterar o esquema conceitual. O dicionário de dados ou catálogo guarda os metadados, isto é, a descrição dos esquemas, tabelas, colunas, restrições e usuários. O Administrador de Banco de Dados (DBA) cuida de instalação, desempenho, segurança, backup e recuperação, e o Administrador de Dados cuida do planejamento e da governança dos dados da organização.

Os três níveis de modelagem são: modelo conceitual (independente de SGBD, descreve entidades e relacionamentos, por exemplo no diagrama entidade-relacionamento), modelo lógico (a estrutura em um modelo de dados específico, como o relacional, com tabelas, colunas e chaves) e modelo físico (detalhes de implementação em um SGBD: tipos de dados, índices, particionamento, armazenamento).

## Modelo relacional

O modelo relacional, proposto por E. F. Codd em 1970, representa os dados como relações, que na prática aparecem como tabelas. Termos: relação (tabela), tupla (linha ou registro), atributo (coluna ou campo), domínio (conjunto de valores permitidos para um atributo), grau (número de atributos da relação) e cardinalidade (número de tuplas). Esquema é a descrição da estrutura (nome da relação e seus atributos), e instância é o conjunto de tuplas presente em um dado momento. Pelas propriedades formais, uma relação é um conjunto de tuplas: não há tuplas duplicadas, a ordem das tuplas e a ordem dos atributos não importam e os valores dos atributos são atômicos. As implementações SQL relaxam algumas dessas propriedades (por exemplo, uma tabela SQL pode ter linhas duplicadas se não houver chave).

Valor nulo (NULL) representa informação ausente, desconhecida ou não aplicável, e não é zero nem cadeia vazia. Comparações com NULL resultam em desconhecido, o que faz a lógica de três valores (verdadeiro, falso, desconhecido) ser necessária em SQL.

## Chaves e restrições de integridade

Superchave é um conjunto de atributos que identifica unicamente cada tupla da relação (pode conter atributos desnecessários). Chave candidata é uma superchave mínima: se qualquer atributo for removido, ela deixa de identificar unicamente. Chave primária é a chave candidata escolhida pelo projetista para identificar as tuplas, e as demais candidatas são chaves alternativas. Chave composta é a que tem mais de um atributo. Chave estrangeira é um atributo (ou conjunto) de uma relação que referencia a chave primária (ou uma chave candidata) de outra relação, ou da mesma, e é o mecanismo que liga as tabelas. Chave substituta (surrogate key) é um identificador artificial, sem significado de negócio, normalmente sequencial, enquanto chave natural é formada por dados do negócio (por exemplo, o CPF).

Restrições de integridade garantem a consistência. Integridade de domínio: cada valor deve pertencer ao domínio do atributo (tipo, faixa, formato). Integridade de entidade: nenhum atributo da chave primária pode ser nulo, e a chave primária não se repete. Integridade referencial: um valor de chave estrangeira deve ser nulo (se permitido) ou igual a um valor existente na chave referenciada, então não se pode inserir uma linha filha com pai inexistente nem apagar um pai que ainda tem filhos, a menos que uma ação referencial seja definida. Integridade de chave (unicidade): valores de chave candidata não se repetem. Integridade semântica (regras de negócio): restrições específicas, como CHECK, gatilhos e asserções. As ações referenciais mais comuns na exclusão ou atualização do pai são RESTRICT ou NO ACTION (rejeita), CASCADE (propaga a exclusão ou atualização aos filhos), SET NULL (coloca nulo nas chaves estrangeiras dos filhos) e SET DEFAULT.

## Modelagem entidade-relacionamento

O modelo entidade-relacionamento (MER), proposto por Peter Chen em 1976, é o modelo conceitual mais usado. Entidade é um objeto ou conceito do mundo real sobre o qual se guardam dados (Cliente, Produto). Atributo é uma propriedade da entidade ou do relacionamento. Os atributos podem ser simples ou compostos (divisíveis em partes, como endereço), monovalorados ou multivalorados (vários valores, como telefones), derivados (calculados a partir de outros, como idade a partir da data de nascimento, normalmente não armazenados) e identificadores (chave). Relacionamento é a associação entre entidades (Cliente realiza Pedido). Grau do relacionamento é o número de entidades participantes: binário (dois), ternário (três), unário ou autorrelacionamento (a entidade se relaciona com ela mesma, como funcionário e gerente). Entidade fraca é aquela que não tem identificação própria suficiente e depende de uma entidade forte (dona) para existir e ser identificada. Sua chave é parcial (discriminador) combinada à chave da entidade dona, por meio de um relacionamento identificador (por exemplo, Dependente de Funcionário).

Cardinalidade máxima diz quantas ocorrências de uma entidade podem se associar a uma ocorrência da outra: um para um (1:1), um para muitos (1:N) e muitos para muitos (N:M). Cardinalidade mínima (ou participação) indica se a participação é opcional (mínimo 0, participação parcial) ou obrigatória (mínimo 1, participação total). Exemplo: um Departamento tem de 1 a N Funcionários, e um Funcionário pertence a exatamente 1 Departamento (cardinalidade 1:N com participação total do lado do funcionário). Notações usuais: Chen (retângulos para entidades, losangos para relacionamentos, elipses para atributos), pé de galinha (crow's foot, comum em ferramentas) e diagrama de classes da UML.

Generalização e especialização (modelo entidade-relacionamento estendido) organizam entidades em hierarquias, com herança de atributos: Pessoa especializa-se em PessoaFísica e PessoaJurídica. A especialização é total (toda instância da superclasse pertence a alguma subclasse) ou parcial, e disjunta (a instância pertence a no máximo uma subclasse) ou sobreposta (pode pertencer a mais de uma).

## Mapeamento do modelo conceitual para o relacional

Regras usuais do mapeamento: toda entidade forte vira uma tabela, e seus atributos simples viram colunas. Atributo composto vira as colunas de seus componentes. Atributo multivalorado vira uma tabela própria, com chave estrangeira para a entidade e, normalmente, chave composta formada por ela mais o valor. Atributo derivado em geral não é armazenado. Relacionamento 1:N: a chave primária do lado 1 vai como chave estrangeira na tabela do lado N. Relacionamento N:M: vira uma tabela associativa (junção) cuja chave primária é composta pelas chaves das duas entidades, mais os atributos do próprio relacionamento. Relacionamento 1:1: a chave estrangeira vai para uma das tabelas (de preferência a de participação total), ou as duas entidades são fundidas em uma só tabela. Entidade fraca vira tabela cuja chave primária combina a chave da dona com o discriminador. Hierarquia de generalização tem três estratégias: uma tabela única para toda a hierarquia, uma tabela por subclasse concreta ou uma tabela para a superclasse mais uma tabela para cada subclasse, ligadas pela chave primária.

## Dependências funcionais e anomalias

Dependência funcional (DF) X → Y significa que o valor de X determina unicamente o valor de Y: duas tuplas com o mesmo X têm necessariamente o mesmo Y. Dependência funcional total em uma chave composta significa que o atributo depende da chave inteira, e dependência parcial significa que depende só de parte dela. Dependência transitiva ocorre quando X → Y e Y → Z, com Y não determinando X, então X → Z de forma indireta. Os axiomas de Armstrong para inferir DFs são reflexividade (se Y está contido em X, então X → Y), aumento (se X → Y, então XZ → YZ) e transitividade (se X → Y e Y → Z, então X → Z), que são corretos e completos. Regras derivadas: união (X → Y e X → Z implicam X → YZ), decomposição (X → YZ implica X → Y e X → Z) e pseudotransitividade.

O fecho de um conjunto de atributos X em relação a um conjunto F de DFs, escrito X+, é o conjunto de todos os atributos determinados por X. É usado para achar chaves. Exemplo (verificado por script): relação R(A, B, C, D, E) com DFs A → B, B → C e CD → E. O fecho de A é {A, B, C}, o fecho de CD é {C, D, E} e o fecho de AD é {A, B, C, D, E}, portanto AD é uma superchave. Como A+ e D+ não cobrem todos os atributos, AD é mínima e é a única chave candidata de R.

Anomalias são problemas causados por redundância em tabelas mal projetadas. Anomalia de inserção: não conseguir registrar um fato sem outro (cadastrar um departamento sem ter um funcionário). Anomalia de atualização: alterar um dado repetido em uma linha e esquecer as outras, criando inconsistência. Anomalia de remoção: perder um fato ao apagar outro, como perder os dados do departamento ao apagar seu último funcionário.

## Normalização: 1FN, 2FN, 3FN e FNBC

Normalização é o processo de decompor relações para reduzir redundância e anomalias, com base nas dependências funcionais. Cada forma normal inclui as anteriores.

Primeira Forma Normal (1FN): todos os atributos são atômicos, sem atributos multivalorados nem grupos repetitivos. Exemplo de violação: Pedido(num_pedido, cliente, telefones), com uma célula guardando "9111, 9222". Correção: uma linha por telefone, ou uma tabela separada Telefone(num_pedido, telefone).

Segunda Forma Normal (2FN): está na 1FN e todo atributo não chave depende da chave primária inteira, sem dependência parcial. Só pode ser violada quando a chave é composta. Exemplo de violação: ItemPedido(num_pedido, cod_produto, descricao_produto, quantidade), com chave (num_pedido, cod_produto). O atributo descricao_produto depende apenas de cod_produto. Correção: ItemPedido(num_pedido, cod_produto, quantidade) e Produto(cod_produto, descricao_produto).

Terceira Forma Normal (3FN): está na 2FN e nenhum atributo não chave depende transitivamente da chave, isto é, não chave não determina não chave. Exemplo de violação: Funcionario(matricula, nome, cod_depto, nome_depto), com matricula → cod_depto e cod_depto → nome_depto. Correção: Funcionario(matricula, nome, cod_depto) e Departamento(cod_depto, nome_depto). Formulação equivalente: para toda DF não trivial X → A, X é superchave ou A é atributo primo (pertence a alguma chave candidata).

Forma Normal de Boyce-Codd (FNBC ou BCNF): para toda DF não trivial X → Y, X é uma superchave. É mais rígida que a 3FN. Toda relação em FNBC está em 3FN, mas não o contrário, e a diferença só aparece com múltiplas chaves candidatas sobrepostas. Exemplo clássico (verificado): Ensino(aluno, disciplina, professor), com DFs (aluno, disciplina) → professor e professor → disciplina (cada professor leciona uma só disciplina). As chaves candidatas são (aluno, disciplina) e (aluno, professor), então todos os atributos são primos e a relação está em 3FN, mas professor → disciplina viola a FNBC, pois professor não é superchave. Decomposição: ProfessorDisciplina(professor, disciplina) e AlunoProfessor(aluno, professor). A decomposição em FNBC é sem perda de informação, mas pode perder a preservação de dependências: a DF (aluno, disciplina) → professor deixa de poder ser verificada em uma única tabela.

Quarta Forma Normal (4FN): está na FNBC e não tem dependências multivaloradas não triviais, exceto as determinadas por superchave. Dependência multivalorada X →→ Y ocorre quando X determina um conjunto de valores de Y independentemente dos demais atributos, como um funcionário com várias habilidades e vários dependentes na mesma tabela. Quinta Forma Normal (5FN): elimina dependências de junção que não decorrem das chaves candidatas. Propriedades desejáveis de uma decomposição: junção sem perdas (a junção natural das tabelas resultantes reconstrói exatamente a original, sem tuplas espúrias) e preservação de dependências. Para qualquer relação existe decomposição em 3FN sem perdas e com preservação de dependências, mas isso nem sempre é possível para a FNBC. Desnormalização é a introdução deliberada de redundância para ganhar desempenho de leitura, comum em data warehouses, e exige controle para evitar inconsistência.

## Álgebra relacional

A álgebra relacional é uma linguagem procedural formal cujas operações recebem relações e produzem relações. Operações unárias: seleção σ (escolhe as tuplas que satisfazem uma condição, é um filtro de linhas, não altera o grau), projeção π (escolhe colunas e elimina duplicatas resultantes, o que pode reduzir a cardinalidade) e renomeação ρ. Operações de conjunto exigem relações compatíveis para união (mesmo grau e domínios compatíveis): união R ∪ S, interseção R ∩ S e diferença R menos S. Produto cartesiano R × S combina cada tupla de R com cada tupla de S, com grau igual à soma dos graus e cardinalidade igual ao produto das cardinalidades (5 funcionários e 3 departamentos geram 15 tuplas). Operações primitivas (suficientes para expressar as demais): seleção, projeção, união, diferença, produto cartesiano e renomeação. Interseção, junção e divisão são derivadas.

Junção (join) é o produto cartesiano seguido de uma seleção. A junção theta (θ) usa uma condição qualquer de comparação, a equijunção usa apenas igualdade, e a junção natural R ⋈ S usa igualdade em todos os atributos de mesmo nome e mantém uma única cópia deles. Junções externas (esquerda, direita e completa) preservam as tuplas sem correspondência, completando com nulos. Semijunção devolve as tuplas de R que têm correspondência em S, com os atributos de R. Divisão R ÷ S devolve os valores dos atributos de R que se associam a todas as tuplas de S, e responde a perguntas do tipo "todos os".

Exemplo: Funcionario(id, nome, salario, dep_id) com Ana 5000, Bruno 7000, Carla 6000, Diego 8000 e Elisa 4000. A expressão π nome (σ salario > 6000 (Funcionario)) devolve Bruno e Diego (Carla tem exatamente 6000 e fica de fora). Exemplo de divisão (verificado): Cursou(aluno, curso) tem Ana em BD, SO e RE, Bia em BD e SO, Caio em BD, SO, RE e ES, e Curso(c) tem BD, SO e RE. Então Cursou ÷ Curso devolve Ana e Caio, que fizeram todos os cursos de Curso. Bia não aparece porque não fez RE, e a disciplina extra de Caio (ES) não atrapalha.

Existe também o cálculo relacional, de tupla ou de domínio, linguagem declarativa em que se descreve o que se quer, sem dizer como. O teorema de Codd estabelece que a álgebra relacional e o cálculo relacional seguros têm o mesmo poder de expressão. Uma linguagem é dita relacionalmente completa se expressa tudo o que a álgebra expressa, e SQL é relacionalmente completa e vai além, com agregação e ordenação. O operador de agregação (γ) e o agrupamento fazem parte da álgebra estendida. A otimização de consultas usa equivalências algébricas, como empurrar seleções para perto das tabelas antes das junções.

## O que a banca costuma cobrar

Esta parte costuma aparecer em itens que pedem para distinguir chave primária, candidata, alternativa e estrangeira; reconhecer a integridade violada em um exemplo de inserção ou exclusão; derivar cardinalidades a partir de um enunciado; converter um diagrama entidade-relacionamento em tabelas (principalmente N:M virando tabela associativa); identificar em qual forma normal uma tabela está e qual dependência causa a violação; escolher o resultado de uma expressão de álgebra relacional; e reconhecer qual operador (seleção, projeção, junção, divisão) responde a uma pergunta.

## Pegadinhas comuns

Confundir seleção (filtra linhas) com projeção (filtra colunas). Dizer que a projeção mantém duplicatas (na álgebra pura elimina). Dizer que a 2FN trata de dependência transitiva (isso é 3FN) ou que a 3FN trata de dependência parcial (isso é 2FN). Afirmar que 2FN pode ser violada em tabela com chave simples: com chave simples ela está automaticamente na 2FN se estiver na 1FN. Afirmar que FNBC e 3FN são sempre equivalentes. Dizer que a chave estrangeira não pode se repetir nem ser nula (ela pode se repetir e, se permitido, ser nula, mas deve referenciar chave primária ou candidata existente). Dizer que chave primária pode ter valor nulo. Afirmar que o produto cartesiano exige união compatível (a união, a interseção e a diferença exigem). Dizer que a cardinalidade de uma relação é o número de colunas (isso é grau). Confundir relacionamento N:M com tabela sem chave. Palavras absolutas como "sempre" e "nunca" costumam indicar item errado.

## Resumo para revisão

- SGBD: define, constrói, manipula, protege e compartilha dados. Três esquemas: externo, conceitual, interno. Independência lógica e física.
- Relação tem grau (colunas) e cardinalidade (linhas). Tuplas não se repetem e a ordem não importa no modelo formal.
- Chaves: superchave, candidata (mínima), primária, alternativa, estrangeira, composta, substituta.
- Integridades: de domínio, de entidade, referencial, de chave e semântica. Ações referenciais: RESTRICT, CASCADE, SET NULL.
- MER: entidade, atributo, relacionamento, entidade fraca. Cardinalidades 1:1, 1:N, N:M e participação total ou parcial.
- Mapeamento: N:M vira tabela associativa, 1:N leva a chave do lado 1 ao lado N, multivalorado vira tabela.
- 1FN: atômico. 2FN: sem dependência parcial. 3FN: sem dependência transitiva. FNBC: todo determinante é superchave.
- 4FN: dependência multivalorada. 5FN: dependência de junção.
- Armstrong: reflexividade, aumento, transitividade. Fecho X+ serve para achar chaves.
- Álgebra: σ, π, ρ, ∪, ∩, diferença, ×, junções e divisão. Primitivas: σ, π, ∪, diferença, × e ρ.
- Divisão responde às perguntas do tipo "todos os".

## Para conferir

- Silberschatz, A.; Korth, H.; Sudarshan, S. Sistema de Banco de Dados (Elsevier).
- Elmasri, R.; Navathe, S. Sistemas de Banco de Dados (Pearson).
- Date, C. J. Introdução a Sistemas de Bancos de Dados (Elsevier).
- Heuser, C. A. Projeto de Banco de Dados (Bookman, Série Livros Didáticos Informática UFRGS).
- Codd, E. F. "A Relational Model of Data for Large Shared Data Banks", Communications of the ACM, 1970.
- Chen, P. "The Entity-Relationship Model: Toward a Unified View of Data", ACM TODS, 1976.
- DAMA International. DAMA-DMBOK (2ª edição).

Pontos marcados com `[conferir na fonte]`: nenhum nesta parte.
