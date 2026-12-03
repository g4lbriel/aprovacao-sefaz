# Banco de Dados (parte 2: SQL)

*Texto de estudo elaborado para preparação, a conferir com a bibliografia. Não é o edital.*

Esta é a parte 2 do tópico Banco de Dados e cobre a linguagem SQL. Os resultados das consultas abaixo foram executados e conferidos em SQLite, com a mesma lógica do padrão SQL. A parte 1 (`banco-de-dados.md`) cobre modelo relacional, entidade-relacionamento, normalização e álgebra relacional. A parte 3 (`banco-de-dados-parte-3.md`) cobre transações, recuperação, índices, otimização, NoSQL e SGBDs.

## Categorias da SQL

SQL (Structured Query Language) é a linguagem padrão, declarativa, dos bancos relacionais, normalizada pela ANSI e pela ISO (as edições se sucedem, como SQL-92, SQL:1999, SQL:2003 e posteriores). Os comandos se agrupam em sublinguagens. DDL (Data Definition Language) define a estrutura: CREATE, ALTER, DROP e, em geral, TRUNCATE. DML (Data Manipulation Language) altera os dados: INSERT, UPDATE, DELETE e MERGE. DQL (Data Query Language) consulta: SELECT. DCL (Data Control Language) controla permissões: GRANT e REVOKE. TCL (Transaction Control Language) controla transações: COMMIT, ROLLBACK e SAVEPOINT. Algumas fontes incluem o SELECT na DML, e a banca costuma aceitar as duas classificações se o enunciado não restringir. Dialetos variam (T-SQL no SQL Server, PL/SQL no Oracle, PL/pgSQL no PostgreSQL), então a prova costuma indicar o SGBD quando a sintaxe importa.

## DDL: criação e alteração de estruturas

CREATE TABLE define colunas, tipos e restrições. As restrições principais são PRIMARY KEY (identifica a linha, implica unicidade e não nulo), FOREIGN KEY ... REFERENCES (integridade referencial, com ações ON DELETE e ON UPDATE), UNIQUE (impede repetição, e permite nulos conforme o SGBD), NOT NULL, CHECK (condição lógica) e DEFAULT (valor padrão).

```sql
CREATE TABLE departamento (
  id   INTEGER PRIMARY KEY,
  nome VARCHAR(30) NOT NULL
);
CREATE TABLE funcionario (
  id      INTEGER PRIMARY KEY,
  nome    VARCHAR(50) NOT NULL,
  salario INTEGER CHECK (salario >= 0),
  dep_id  INTEGER REFERENCES departamento(id) ON DELETE SET NULL
);
```

ALTER TABLE altera a estrutura existente: ADD COLUMN, DROP COLUMN, ADD CONSTRAINT, ALTER COLUMN ou MODIFY (a sintaxe varia). DROP TABLE remove a tabela inteira, com dados e estrutura. TRUNCATE TABLE remove todas as linhas de uma vez, mantendo a estrutura, e normalmente é mais rápido, não dispara gatilhos de linha e em muitos SGBDs não pode ser desfeito com ROLLBACK da mesma forma (no PostgreSQL, por exemplo, é transacional). DELETE sem WHERE remove todas as linhas registrando cada uma. Resumo: DELETE remove linhas (com WHERE opcional, é DML), TRUNCATE esvazia a tabela, DROP elimina o objeto.

Nas ações referenciais com ON DELETE CASCADE, apagar o pai apaga os filhos. Exemplo verificado: tabela pai com ids 1 e 2, filho com (10, pai 1), (11, pai 1) e (12, pai 2), e neto com ON DELETE SET NULL referenciando (20, pai 1) e (21, pai 2). Após DELETE do pai 1, o filho fica só com (12, pai 2), e o neto passa a ter (20, nulo) e (21, pai 2). Inserir uma linha com chave estrangeira inexistente falha com erro de violação de integridade referencial.

## DML: inserir, atualizar e excluir

INSERT INTO tabela (colunas) VALUES (valores) insere linhas, e INSERT INTO ... SELECT insere o resultado de uma consulta. UPDATE tabela SET coluna = valor WHERE condição altera linhas, e sem WHERE altera todas. DELETE FROM tabela WHERE condição exclui linhas. MERGE (UPSERT) combina inserção e atualização conforme a existência de correspondência, e há variantes como INSERT ... ON CONFLICT (PostgreSQL) e ON DUPLICATE KEY UPDATE (MySQL).

Dados dos exemplos seguintes. Departamento: (1, Fiscalização), (2, TI), (3, Jurídico). Funcionario (id, nome, salario, dep_id): (1, Ana, 5000, 1), (2, Bruno, 7000, 1), (3, Carla, 6000, 2), (4, Diego, 8000, 2), (5, Elisa, 4000, nulo). O departamento Jurídico não tem funcionários, e a funcionária Elisa não tem departamento.

## SELECT: estrutura e ordem lógica

A ordem de escrita é SELECT, FROM, WHERE, GROUP BY, HAVING, ORDER BY. A ordem lógica de processamento é diferente: FROM (e junções), WHERE (filtra linhas), GROUP BY (agrupa), HAVING (filtra grupos), SELECT (calcula as expressões e apelidos), DISTINCT, ORDER BY e, por fim, a limitação de linhas (LIMIT, TOP ou FETCH FIRST). Por isso WHERE não pode usar funções agregadas nem, em geral, apelidos definidos no SELECT, enquanto ORDER BY pode usar apelidos.

Operadores: comparação (=, <>, <, >, <=, >=), lógicos (AND, OR, NOT, com AND avaliado antes de OR), BETWEEN (inclusivo nos dois extremos), IN (pertence a uma lista ou subconsulta), LIKE (padrão: % qualquer sequência de caracteres, _ exatamente um caractere) e IS NULL ou IS NOT NULL. Em uma tabela de produtos Caneta 2,50, Caderno 12, Lápis 1,50 e Cola 7, nome LIKE 'C%' devolve Caneta, Caderno e Cola, nome LIKE '_a%' devolve Caneta, Caderno e Lápis, e preço BETWEEN 2,5 AND 7 devolve Caneta e Cola, porque os extremos entram.

Tratamento de NULL: qualquer comparação com NULL (inclusive NULL = NULL) resulta em desconhecido, e o WHERE só mantém as linhas em que a condição é verdadeira. Por isso `WHERE dep_id = NULL` não devolve nenhuma linha, e o correto é `WHERE dep_id IS NULL`, que devolve Elisa. Também `WHERE dep_id <> 1` devolve apenas Carla e Diego, e Elisa fica de fora, pois a comparação dela é desconhecida. DISTINCT elimina linhas duplicadas, e trata NULLs como iguais entre si. ORDER BY ordena em ASC (padrão) ou DESC. Para limitar linhas existem LIMIT (PostgreSQL, MySQL, SQLite), TOP (SQL Server) e FETCH FIRST n ROWS ONLY (padrão SQL, Oracle recente). Exemplo: `ORDER BY salario DESC LIMIT 2` devolve Diego e Bruno.

Expressões úteis: CASE WHEN condição THEN valor ... ELSE valor END classifica linhas (com limites 7000 e 5000, `CASE WHEN salario >= 7000 THEN 'alta' WHEN salario >= 5000 THEN 'média' ELSE 'baixa' END` dá Ana média, Bruno alta, Carla média, Diego alta e Elisa baixa). COALESCE(a, b, ...) devolve o primeiro valor não nulo, e COALESCE(dep_id, 0) transforma o nulo de Elisa em 0.

## Funções agregadas, GROUP BY e HAVING

As funções agregadas COUNT, SUM, AVG, MIN e MAX resumem um conjunto de linhas em um valor. Elas ignoram NULL, com a exceção de COUNT(*), que conta linhas. Na tabela de funcionários, `SELECT COUNT(*), COUNT(dep_id), COUNT(DISTINCT dep_id) FROM funcionario` devolve 5, 4 e 2: COUNT(*) conta as cinco linhas, COUNT(dep_id) ignora o nulo de Elisa e COUNT(DISTINCT dep_id) conta os valores distintos 1 e 2. Para os valores 10, nulo e 20, SUM é 30, COUNT(coluna) é 2 e AVG é 15 (não 10), pois o nulo não entra na média.

GROUP BY forma grupos pelas colunas indicadas, e toda coluna do SELECT que não seja agregada deve aparecer no GROUP BY. O valor nulo forma um grupo próprio: `SELECT dep_id, COUNT(*) FROM funcionario GROUP BY dep_id` devolve (nulo, 1), (1, 2) e (2, 2). Com junção, `SELECT d.nome, COUNT(*), AVG(f.salario), SUM(f.salario) FROM funcionario f JOIN departamento d ON f.dep_id = d.id GROUP BY d.nome` devolve Fiscalização com 2, 6000 e 12000, e TI com 2, 7000 e 14000.

HAVING filtra grupos depois da agregação e pode usar agregadas, enquanto WHERE filtra linhas antes do agrupamento. `SELECT dep_id, AVG(salario) FROM funcionario GROUP BY dep_id HAVING AVG(salario) > 6500` devolve apenas (2, 7000). Já `WHERE salario > 4500 GROUP BY dep_id` descarta Elisa antes de agrupar e devolve (1, 2) e (2, 2) se contarmos as linhas. Máximos e mínimos por departamento: Fiscalização tem máximo 7000 e mínimo 5000, e TI tem máximo 8000 e mínimo 6000.

## Junções

A junção combina linhas de duas tabelas por uma condição. INNER JOIN devolve apenas as linhas com correspondência nas duas tabelas. `SELECT f.nome, d.nome FROM funcionario f INNER JOIN departamento d ON f.dep_id = d.id` devolve 4 linhas: Ana e Bruno em Fiscalização, Carla e Diego em TI. Elisa (sem departamento) e Jurídico (sem funcionários) ficam de fora.

LEFT JOIN (ou LEFT OUTER JOIN) devolve todas as linhas da tabela da esquerda e, quando não há correspondência, completa as colunas da direita com NULL. Com funcionario f LEFT JOIN departamento d, o resultado tem 5 linhas: as 4 acima mais (Elisa, nulo). RIGHT JOIN faz o espelho, devolve todas as linhas da direita: as 4 correspondências mais (nulo, Jurídico). FULL JOIN (FULL OUTER JOIN) devolve todas as linhas de ambos os lados: as 4 correspondências, (Elisa, nulo) e (nulo, Jurídico), 6 linhas. O MySQL não implementa FULL JOIN diretamente, e se simula com a união de um LEFT JOIN e um RIGHT JOIN. CROSS JOIN é o produto cartesiano, sem condição: 5 funcionários e 3 departamentos geram 15 linhas. Autojunção relaciona a tabela com ela mesma, usando apelidos: `FROM funcionario a JOIN funcionario b ON a.dep_id = b.dep_id AND a.id < b.id` devolve os pares (Ana, Bruno) e (Carla, Diego), e a condição a.id < b.id evita pares repetidos e pares de uma pessoa consigo mesma. NATURAL JOIN junta pelas colunas de mesmo nome, e USING (coluna) indica explicitamente a coluna comum.

Dois detalhes que a banca explora. Primeiro, em junção externa a posição do filtro importa. Com `funcionario f LEFT JOIN departamento d ON f.dep_id = d.id AND d.nome = 'TI'`, as 5 funcionárias continuam no resultado, e só Carla e Diego mostram o departamento TI, os demais com nulo. Já se o filtro d.nome = 'TI' for colocado no WHERE, as linhas com nulo são eliminadas e sobram apenas Carla e Diego, o que na prática transforma a junção externa em interna. Segundo, para achar linhas sem correspondência usa-se LEFT JOIN com WHERE na chave da direita IS NULL: `FROM funcionario f LEFT JOIN departamento d ON f.dep_id = d.id WHERE d.id IS NULL` devolve Elisa, e o mesmo padrão com departamento à esquerda devolve Jurídico.

Contar com junção externa exige cuidado: `SELECT d.nome, COUNT(f.id) FROM departamento d LEFT JOIN funcionario f ON f.dep_id = d.id GROUP BY d.nome` devolve Fiscalização 2, Jurídico 0 e TI 2, enquanto COUNT(*) no lugar de COUNT(f.id) devolveria Jurídico 1, pois a linha com nulos existe e é contada.

## Subconsultas

Subconsulta é um SELECT dentro de outro comando. A subconsulta escalar devolve um único valor e pode ser comparada com operadores simples: `WHERE salario > (SELECT AVG(salario) FROM funcionario)` compara com a média geral, 6000, e devolve Bruno e Diego. A subconsulta de lista pode usar IN, ANY (ou SOME) e ALL: `salario > ALL (subconsulta)` exige superar todos os valores, e `> ANY` exige superar ao menos um. IN com subconsulta: `WHERE id IN (SELECT dep_id FROM funcionario)` aplicado a departamento devolve Fiscalização e TI.

EXISTS testa se a subconsulta devolve alguma linha e normalmente é correlacionada, isto é, referencia a consulta externa. `SELECT nome FROM departamento d WHERE NOT EXISTS (SELECT 1 FROM funcionario f WHERE f.dep_id = d.id)` devolve Jurídico. Um exemplo de subconsulta correlacionada com agregação: `SELECT nome, salario FROM funcionario f WHERE salario > (SELECT AVG(salario) FROM funcionario g WHERE g.dep_id = f.dep_id)` devolve Bruno (7000, acima da média 6000 de Fiscalização) e Diego (8000, acima da média 7000 de TI), e não devolve Elisa, pois a média do departamento nulo não existe.

Armadilha clássica do NOT IN com NULL: `SELECT nome FROM departamento WHERE id NOT IN (SELECT dep_id FROM funcionario)` devolve zero linhas, porque a lista contém o nulo de Elisa e a comparação com nulo resulta em desconhecido. Para obter Jurídico é preciso filtrar o nulo na subconsulta (WHERE dep_id IS NOT NULL) ou usar NOT EXISTS. Subconsultas também aparecem no FROM (tabela derivada, com apelido obrigatório em vários SGBDs) e em expressões WITH (CTE, Common Table Expression), que dão nome a uma consulta auxiliar e permitem recursão.

## Operações de conjunto

UNION, INTERSECT e EXCEPT (MINUS no Oracle) combinam resultados de dois SELECTs com o mesmo número de colunas e tipos compatíveis. UNION junta e elimina duplicatas, UNION ALL junta sem eliminar duplicatas (mais rápida), INTERSECT devolve as linhas comuns e EXCEPT devolve as do primeiro resultado que não estão no segundo. Com os ids de departamento (1, 2, 3) e os dep_id de funcionário (1, 1, 2, 2, nulo): `SELECT dep_id FROM funcionario UNION SELECT id FROM departamento` devolve 4 linhas (nulo, 1, 2, 3), e com UNION ALL devolve 8 linhas, o total de 5 mais 3. `SELECT id FROM departamento INTERSECT SELECT dep_id FROM funcionario` devolve 1 e 2, e `SELECT id FROM departamento EXCEPT SELECT dep_id FROM funcionario` devolve 3. O ORDER BY, quando usado, vem uma única vez, ao final.

## Funções de janela e views

Funções de janela calculam sobre um conjunto de linhas relacionadas sem colapsá-las em grupos, com OVER (PARTITION BY ... ORDER BY ...). Exemplos: ROW_NUMBER, RANK, DENSE_RANK, LAG, LEAD e agregadas com OVER. `RANK() OVER (PARTITION BY dep_id ORDER BY salario DESC)` devolve rank 1 para Bruno e Diego e rank 2 para Ana e Carla. A diferença para GROUP BY é que a janela mantém todas as linhas.

View é uma consulta nomeada e armazenada, que se comporta como uma tabela virtual. Serve para simplificar consultas, restringir o acesso a colunas e linhas (segurança) e oferecer independência lógica. `CREATE VIEW v_ti AS SELECT f.nome, f.salario FROM funcionario f JOIN departamento d ON d.id = f.dep_id WHERE d.nome = 'TI'` faz com que `SELECT * FROM v_ti` devolva Carla (6000) e Diego (8000). Uma view simples (sobre uma tabela, sem agregação nem DISTINCT) costuma ser atualizável, mas as que têm junções, agregações ou DISTINCT em geral não são. WITH CHECK OPTION impede alterações via view que façam a linha sair do filtro da view. View materializada armazena fisicamente o resultado e precisa ser atualizada (refresh), trocando espaço por desempenho.

## Índices, gatilhos e procedures

Índice é uma estrutura auxiliar que acelera buscas por uma ou mais colunas, ao custo de espaço e de lentidão em inserções, atualizações e exclusões, pois o índice também precisa ser mantido. `CREATE INDEX idx_func_dep ON funcionario (dep_id)`. Chaves primárias e restrições UNIQUE normalmente criam índices automaticamente. O assunto é detalhado na parte 3.

Gatilho (trigger) é um bloco de código associado a uma tabela que o SGBD executa automaticamente em resposta a INSERT, UPDATE ou DELETE, em momento BEFORE ou AFTER, por linha (FOR EACH ROW) ou por comando. Dentro dele, as pseudolinhas NEW e OLD dão acesso aos valores novos e antigos (OLD no UPDATE e DELETE, NEW no INSERT e UPDATE, com sintaxe que varia por SGBD, como inserted e deleted no SQL Server). Usos: auditoria, regras complexas e manutenção de dados derivados. Exemplo verificado: um gatilho AFTER UPDATE OF salario que grava em auditoria (id, salário antigo, salário novo), depois de `UPDATE funcionario SET salario = salario * 2 WHERE id = 1`, registra (1, 5000, 10000). Desvantagens: lógica escondida, difícil de depurar e impacto no desempenho.

Stored procedure (procedimento armazenado) é um conjunto de comandos SQL e lógica procedural guardado e executado no servidor, com parâmetros de entrada e saída, chamado por CALL ou EXEC. Vantagens: menos tráfego de rede, reuso, controle de acesso (permitir executar a procedure sem acesso direto às tabelas) e plano de execução reaproveitável. Função (function) definida pelo usuário devolve um valor e pode ser usada dentro de expressões e consultas, enquanto a procedure em geral é chamada à parte e pode devolver vários resultados. Cursor percorre linha a linha o resultado de uma consulta dentro de código procedural, e costuma ser mais lento que operações baseadas em conjunto.

## DCL e TCL

GRANT concede privilégios (SELECT, INSERT, UPDATE, DELETE, EXECUTE, entre outros) a usuários ou papéis (roles), por exemplo `GRANT SELECT ON funcionario TO analista`. REVOKE retira privilégios. WITH GRANT OPTION permite repassar o privilégio recebido. Papéis simplificam a administração agrupando permissões. TCL: COMMIT confirma a transação, ROLLBACK a desfaz, SAVEPOINT marca um ponto intermediário, e ROLLBACK TO SAVEPOINT desfaz apenas até ele. Em muitos SGBDs, comandos DDL fazem commit implícito (Oracle e MySQL, por exemplo), mas isso varia (PostgreSQL permite DDL transacional).

## O que a banca costuma cobrar

Em provas objetivas, SQL é a parte mais cobrada de banco de dados. Os itens costumam trazer duas ou três tabelas pequenas e uma consulta, pedindo o resultado exato (número de linhas, valores devolvidos), com atenção a NULL, tipos de junção, GROUP BY com HAVING, subconsultas com IN, EXISTS e NOT IN, e UNION contra UNION ALL. Também aparecem itens de identificação da sublinguagem de um comando (DDL, DML, DCL, TCL), de diferenciação entre DELETE, TRUNCATE e DROP, de função de uma view, de um gatilho ou de uma procedure, e de erro de sintaxe, como usar função agregada no WHERE.

## Pegadinhas comuns

Usar `= NULL` em vez de IS NULL. Esquecer que COUNT(coluna) ignora nulos e COUNT(*) não. Esquecer que AVG ignora nulos. Colocar filtro da tabela da direita no WHERE de um LEFT JOIN e achar que continua externa. Usar NOT IN com subconsulta que pode devolver nulo. Dizer que WHERE filtra grupos (é o HAVING). Dizer que UNION preserva duplicatas (é o UNION ALL). Trocar a ordem das cláusulas, por exemplo escrever WHERE depois de GROUP BY. Dizer que DELETE e TRUNCATE são equivalentes. Dizer que uma view guarda dados (só a materializada guarda). Dizer que BETWEEN exclui os extremos. Dizer que LIKE '_a%' é igual a LIKE '%a%'. Dizer que todo SGBD aceita FULL JOIN ou LIMIT.

## Resumo para revisão

- DDL: CREATE, ALTER, DROP, TRUNCATE. DML: INSERT, UPDATE, DELETE, MERGE. DQL: SELECT. DCL: GRANT, REVOKE. TCL: COMMIT, ROLLBACK, SAVEPOINT.
- Ordem lógica: FROM, WHERE, GROUP BY, HAVING, SELECT, DISTINCT, ORDER BY, LIMIT.
- NULL: comparação com NULL é desconhecida, use IS NULL. Agregadas ignoram NULL, exceto COUNT(*).
- WHERE filtra linhas, HAVING filtra grupos.
- INNER: só correspondências. LEFT: tudo da esquerda. RIGHT: tudo da direita. FULL: tudo dos dois lados. CROSS: produto cartesiano.
- Linhas sem correspondência: LEFT JOIN com chave da direita IS NULL.
- NOT IN com nulo na lista não devolve nada. NOT EXISTS é seguro.
- UNION elimina duplicatas, UNION ALL não. INTERSECT: comuns. EXCEPT (MINUS): só do primeiro.
- View é tabela virtual, materializada guarda dados. Trigger é automático por evento. Procedure é chamada explicitamente, function devolve valor.
- DELETE remove linhas, TRUNCATE esvazia a tabela, DROP remove o objeto.
- Índice acelera leitura e custa na escrita.

## Para conferir

- Silberschatz, A.; Korth, H.; Sudarshan, S. Sistema de Banco de Dados (Elsevier), capítulos sobre SQL.
- Elmasri, R.; Navathe, S. Sistemas de Banco de Dados (Pearson), capítulos sobre SQL.
- Date, C. J. SQL e Teoria Relacional (Novatec).
- ISO/IEC 9075, Database languages, SQL (a família do padrão SQL).
- Documentação oficial do SQLite, PostgreSQL, MySQL, Oracle e SQL Server, para diferenças de dialeto.

Pontos marcados com `[conferir na fonte]`: nenhum nesta parte, mas a sintaxe de gatilhos, procedures, TRUNCATE transacional, FULL JOIN e limitação de linhas varia por SGBD e deve ser conferida no manual do produto cobrado.
