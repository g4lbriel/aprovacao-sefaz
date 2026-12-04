# Banco de Dados (parte 4)

*Texto de estudo elaborado para preparação, a conferir com a bibliografia. Não é o edital.*

Esta é a parte 4 do tópico Banco de Dados e cobre índices, processamento e otimização de consultas, bancos NoSQL e SGBDs de mercado com noções de administração. Fundamentos, modelo relacional, normalização e álgebra estão na parte 1 (`banco-de-dados.md`), SQL na parte 2 (`banco-de-dados-parte-2.md`), e transações, concorrência, recuperação e backup na parte 3 (`banco-de-dados-parte-3.md`).

## Índices

Índice é uma estrutura de dados auxiliar que acelera a localização de linhas, ao custo de espaço e de manutenção nas escritas. A estrutura mais comum é a árvore B+ (variante da árvore B): árvore balanceada, em que todas as folhas estão no mesmo nível, os nós têm muitas chaves (alto fator de ramificação) e a altura cresce de forma logarítmica. Na B+, os dados ou ponteiros ficam só nas folhas, e as folhas são ligadas em lista, o que favorece buscas por faixa (BETWEEN, ordenação). Exemplo de altura: com fator de ramificação 100, um milhão de chaves cabem em cerca de 3 níveis (100 elevado a 3 é 1.000.000), contra cerca de 20 passos de uma busca binária, e o acesso a disco é o que importa. A busca em árvore B+ é O(log n), e serve para igualdade, faixa e ordenação.

Índice hash aplica uma função de dispersão à chave e acessa o bloco diretamente, com custo próximo de constante para igualdade, mas não serve para faixas, ordenação nem prefixos. Índice bitmap mantém, para cada valor distinto de uma coluna, um mapa de bits com um bit por linha, e é eficiente em colunas de baixa cardinalidade (sexo, UF, situação) e em consultas com combinações AND, OR e NOT sobre várias colunas, típico de data warehouses de leitura intensiva, mas é ruim em tabelas com muitas escritas concorrentes. Outros: índice de texto completo e índice espacial (R-tree).

Classificações: índice agrupado (clustered) determina a ordem física das linhas e só pode haver um por tabela (no SQL Server, a chave primária costuma ser o agrupado, e no InnoDB a tabela é organizada pela chave primária). Índice não agrupado (secundário) é uma estrutura separada com ponteiros para as linhas, e pode haver vários. Índice denso tem uma entrada por linha, e esparso uma entrada por bloco. Índice composto cobre várias colunas e segue a regra do prefixo mais à esquerda: um índice em (a, b) ajuda filtros por a ou por a e b, mas não por b isoladamente. Índice de cobertura contém todas as colunas necessárias à consulta, que então nem acessa a tabela. Sargável é um predicado que o otimizador consegue resolver com índice: `WHERE data >= '2024-01-01' AND data < '2025-01-01'` usa índice, mas `WHERE YEAR(data) = 2024` aplica função sobre a coluna e tende a impedir o uso. Do mesmo modo, `LIKE 'abc%'` pode usar índice, e `LIKE '%abc'` em geral não. Indexar colunas de junção, filtro e ordenação ajuda, e indexar demais prejudica as escritas. Seletividade é a fração de linhas que o predicado devolve, e índices valem mais quando a seletividade é alta (poucas linhas).


## Processamento e otimização de consultas

Uma consulta passa por análise léxica, sintática e semântica, tradução para uma árvore de álgebra relacional, otimização (escolha de um plano de execução), geração do plano físico e execução. O otimizador baseado em custo estima o custo de planos alternativos (E/S de disco, CPU) usando estatísticas do catálogo (número de linhas, valores distintos, histogramas) e escolhe o de menor custo. O otimizador baseado em regras aplica heurísticas fixas. Heurísticas clássicas: aplicar seleções o mais cedo possível, aplicar projeções cedo, e juntar primeiro as tabelas menores ou mais seletivas, evitando produtos cartesianos.

Caminhos de acesso: varredura completa da tabela (full table scan) e varredura ou busca por índice (index scan e index seek). Algoritmos de junção: laço aninhado (nested loop, bom com uma tabela pequena e índice na outra), junção por ordenação e intercalação (sort-merge, bom quando as entradas já estão ordenadas) e junção por hash (hash join, bom em grandes entradas sem ordem e com igualdade). O plano de execução é visualizado com comandos como EXPLAIN (PostgreSQL, MySQL) ou o plano gráfico do SQL Server e do Oracle. Estatísticas desatualizadas levam a planos ruins, por isso devem ser atualizadas.

Boas práticas de ajuste (tuning): criar índices adequados, evitar SELECT * quando não precisa de todas as colunas, evitar função sobre coluna indexada no filtro, preferir EXISTS ou junção a subconsultas ineficientes, filtrar cedo e usar paginação, atualizar estatísticas e usar particionamento. Particionamento horizontal divide as linhas de uma tabela em partes (por faixa de data, lista ou hash), e o vertical divide as colunas. Sharding é o particionamento horizontal distribuído em vários servidores. A desnormalização e o uso de cache também fazem parte do ajuste.


## Bancos NoSQL

NoSQL ("not only SQL") designa bancos de dados não relacionais, em geral criados para grande volume, variedade e escala horizontal, com esquema flexível ou ausente, e frequentemente com consistência mais relaxada. As quatro famílias principais. Chave-valor: cada item é um par chave e valor opaco, com acesso rápido pela chave, ideal para cache, sessões e carrinhos de compra (Redis, DynamoDB, Riak). Documento: armazena documentos autodescritivos semiestruturados, como JSON ou BSON, agrupados em coleções, com consulta por campos internos, bom para catálogos e conteúdo com esquema variável (MongoDB, CouchDB). Orientado a colunas (família de colunas, wide column): organiza os dados em famílias de colunas com chave de linha, otimizado para grande volume de escrita e dados esparsos distribuídos (Cassandra, HBase, inspirados no Bigtable do Google). Não confundir com bancos colunares analíticos, que armazenam cada coluna separada para acelerar agregações. Grafo: armazena nós, arestas e propriedades, e é ótimo para consultas sobre relacionamentos e caminhos, como redes sociais, recomendações e detecção de fraude (Neo4j, com a linguagem Cypher).

Teorema CAP, conjecturado por Eric Brewer (2000) e demonstrado por Gilbert e Lynch (2002): um sistema distribuído de dados não consegue garantir ao mesmo tempo Consistência (todas as leituras veem a escrita mais recente), Disponibilidade (toda requisição a um nó funcional recebe resposta) e Tolerância a partições (o sistema continua operando mesmo com perda de comunicação entre nós). Como partições de rede acontecem, a escolha prática é, durante uma partição, entre consistência (CP) e disponibilidade (AP). Sistemas CP recusam respostas para não divergir, e sistemas AP respondem com dados possivelmente defasados. A classificação de produtos (por exemplo, Cassandra e DynamoDB como AP em seu uso típico, HBase como CP) é aproximada e depende da configuração `[conferir na fonte]`. A afirmação "escolha dois de três" é uma simplificação, e na ausência de partições é possível ter consistência e disponibilidade. O modelo PACELC estende o CAP: se há partição, escolha entre disponibilidade e consistência, senão (else) escolha entre latência e consistência.

Consistência eventual é a garantia de que, se não houver novas atualizações, todas as réplicas convergem para o mesmo valor com o tempo, aceitando leituras temporariamente desatualizadas. BASE é o contraponto ao ACID: Basically Available (basicamente disponível), Soft state (estado leve, que pode mudar sem entrada) e Eventually consistent (eventualmente consistente). Em sistemas com quórum, com N réplicas, W confirmações na escrita e R réplicas lidas, a consistência forte é obtida quando R + W > N (por exemplo, N = 3, W = 2 e R = 2 dão 4, maior que 3, e as leituras sempre encontram ao menos uma réplica com a escrita mais recente). Replicação e sharding distribuem dados. Persistência poliglota é usar mais de um tipo de banco, cada um para o que faz melhor. NewSQL são bancos que unem escala horizontal e ACID com SQL. NoSQL não significa ausência de transações em todos os produtos, e muitos suportam ACID em escopo limitado. A escolha depende do caso de uso: dados relacionais com transações complexas favorecem o modelo relacional.


## SGBDs de mercado e noções de administração

Principais SGBDs relacionais: Oracle Database (comercial, PL/SQL), Microsoft SQL Server (comercial, T-SQL), IBM Db2 (comercial), PostgreSQL (código aberto, objeto-relacional, MVCC, extensível, PL/pgSQL), MySQL e MariaDB (código aberto, o MySQL tem motor InnoDB transacional como padrão) e SQLite (embarcado, sem servidor, um arquivo). Na nuvem há serviços gerenciados como Amazon RDS e Aurora, Azure SQL e Cloud SQL, que automatizam backup, patches e alta disponibilidade. Diferenças de dialeto importam: limitação de linhas (LIMIT, TOP, FETCH FIRST), concatenação (|| ou CONCAT ou +), junções externas completas e o tratamento da cadeia vazia (no Oracle, a cadeia vazia é tratada como NULL).

Tarefas do administrador de banco de dados (DBA): instalar e configurar o SGBD, criar usuários e papéis com privilégio mínimo, definir e testar backup e recuperação, monitorar o desempenho e a capacidade, ajustar consultas e índices, aplicar atualizações e correções, configurar alta disponibilidade e replicação, auditar acessos, proteger os dados com criptografia em repouso e em trânsito, e mascarar dados sensíveis em ambientes de teste. Conceitos de arquitetura: instância (processos e memória) e banco (arquivos), esquema (conjunto de objetos de um dono), tablespace (agrupamento lógico de armazenamento) e catálogo (metadados).


## O que a banca costuma cobrar

Em provas objetivas, esta parte costuma pedir: escolher o tipo de índice para um cenário (B+ para faixa, hash para igualdade, bitmap para baixa cardinalidade), reconhecer consultas que impedem o uso de índice, diferenciar índice agrupado de não agrupado, interpretar um plano de execução em nível conceitual, associar tipos de NoSQL a exemplos de produto e de uso, interpretar o teorema CAP, a consistência eventual e o BASE, e identificar tarefas do DBA.

## Pegadinhas comuns

Dizer que índice hash serve para consulta por faixa. Dizer que um índice sempre melhora o desempenho (ele piora as escritas). Dizer que pode haver vários índices agrupados na mesma tabela. Dizer que função aplicada sobre a coluna indexada continua usando o índice normalmente. Dizer que NoSQL nunca tem esquema ou nunca garante ACID. Dizer que o CAP permite obter as três propriedades durante uma partição. Dizer que consistência eventual significa nunca consistente. Confundir banco colunar analítico com banco NoSQL de família de colunas. Dizer que sharding é o mesmo que replicação (sharding divide os dados, replicação copia). Palavras como "sempre", "nunca" e "somente" costumam sinalizar item incorreto.

## Resumo para revisão

- B+: igualdade, faixa e ordenação. Hash: só igualdade. Bitmap: baixa cardinalidade, bom em leitura intensiva.
- Agrupado: define a ordem física, um por tabela. Composto: prefixo mais à esquerda. Sargável: sem função sobre a coluna.
- Otimização: custo com estatísticas, seleção cedo, nested loop, merge e hash join. EXPLAIN mostra o plano.
- Particionamento divide uma tabela, sharding distribui em servidores, replicação copia.
- NoSQL: chave-valor, documento, família de colunas, grafo.
- CAP: C, A e P. Na partição, escolhe-se C ou A. BASE e consistência eventual. Quórum: R + W > N.
- SGBDs: Oracle, SQL Server, Db2, PostgreSQL, MySQL e MariaDB, SQLite. DBA: segurança, backup, desempenho, disponibilidade.

## Para conferir

- Silberschatz, A.; Korth, H.; Sudarshan, S. Sistema de Banco de Dados (Elsevier), capítulos sobre indexação e processamento de consultas.
- Garcia-Molina, H.; Ullman, J.; Widom, J. Database Systems: The Complete Book (Pearson).
- Gilbert, S.; Lynch, N. "Brewer's Conjecture and the Feasibility of Consistent, Available, Partition-Tolerant Web Services", ACM SIGACT News, 2002.
- Sadalage, P.; Fowler, M. NoSQL Essencial (Novatec).
- Kleppmann, M. Designing Data-Intensive Applications (O'Reilly).
- Documentação oficial dos SGBDs, para sintaxe e comportamento específicos.

Pontos marcados com `[conferir na fonte]`: a classificação CP ou AP de cada produto, que depende da versão e da configuração.
