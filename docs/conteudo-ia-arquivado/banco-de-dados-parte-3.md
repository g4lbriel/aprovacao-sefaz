# Banco de Dados (parte 3)

*Texto de estudo elaborado para preparação, a conferir com a bibliografia. Não é o edital.*

Esta é a parte 3 do tópico Banco de Dados e cobre transações, níveis de isolamento, controle de concorrência, recuperação e backup. Fundamentos, modelo relacional, normalização e álgebra estão na parte 1 (`banco-de-dados.md`), SQL está na parte 2 (`banco-de-dados-parte-2.md`), e índices, otimização, NoSQL e SGBDs estão na parte 4 (`banco-de-dados-parte-4.md`).

## Transações e propriedades ACID

Transação é uma unidade lógica de trabalho: uma sequência de operações de leitura e escrita que leva o banco de um estado consistente a outro. As propriedades ACID são as garantias esperadas. Atomicidade: a transação é executada por inteiro ou não é executada, sem efeitos parciais (tudo ou nada), e o gerenciador de recuperação a garante com a operação de desfazer (undo). Consistência: a transação preserva as restrições de integridade, levando o banco de um estado válido a outro válido, e depende das restrições declaradas e da correção do programa. Isolamento: transações concorrentes não interferem umas nas outras, de modo que o resultado seja equivalente a alguma execução serial, e o controle de concorrência o garante. Durabilidade: depois do commit, os efeitos persistem mesmo diante de falhas, e o gerenciador de recuperação a garante com o log e a operação de refazer (redo).

Estados de uma transação: ativa (executando), parcialmente confirmada (última operação executada), confirmada (committed, efeitos permanentes), em falha e abortada (rolled back, efeitos desfeitos). Uma transação abortada pode ser reiniciada ou descartada. COMMIT confirma e ROLLBACK desfaz. O exemplo clássico é a transferência bancária: debitar a conta A e creditar a conta B formam uma só transação, pois se o crédito falhar o débito deve ser desfeito (atomicidade).


## Níveis de isolamento e anomalias

Quando as transações rodam em paralelo, podem ocorrer anomalias. Leitura suja (dirty read): a transação lê um dado alterado por outra transação ainda não confirmada, e se a outra desfizer, a leitura foi de um valor que nunca existiu. Leitura não repetível (non-repeatable read): a transação lê a mesma linha duas vezes e obtém valores diferentes, pois outra transação confirmou uma alteração entre as leituras. Leitura fantasma (phantom read): a transação repete uma consulta por condição (por exemplo, salário acima de 5000) e obtém linhas novas ou a menos, pois outra transação inseriu ou excluiu linhas que satisfazem a condição. Atualização perdida (lost update): duas transações leem o mesmo valor e ambas o alteram, e a segunda escrita sobrescreve a primeira.

O padrão SQL define quatro níveis, do mais fraco ao mais forte. READ UNCOMMITTED: permite leitura suja, não repetível e fantasma. READ COMMITTED: evita leitura suja, mas permite não repetível e fantasma. REPEATABLE READ: evita suja e não repetível, mas permite fantasma. SERIALIZABLE: evita as três, e o resultado equivale a uma execução serial. Quanto maior o isolamento, menor a concorrência e o desempenho, e é um compromisso entre consistência e desempenho. As implementações diferem do padrão: por exemplo, o nível padrão (default) é READ COMMITTED no PostgreSQL, no Oracle e no SQL Server, e REPEATABLE READ no MySQL com InnoDB `[conferir na fonte]`. No PostgreSQL, READ UNCOMMITTED se comporta como READ COMMITTED, e REPEATABLE READ é isolamento de snapshot, que também evita fantasmas. Em provas, vale a tabela do padrão, salvo se o enunciado citar um SGBD.


## Bloqueios, 2PL, deadlock e serialização

O controle de concorrência pessimista usa bloqueios (locks). Bloqueio compartilhado (S, de leitura) permite vários leitores simultâneos. Bloqueio exclusivo (X, de escrita) permite um único detentor. Compatibilidade: S com S é compatível, e S com X, X com S e X com X são incompatíveis. A granularidade pode ser de linha, página, tabela ou banco, e granularidade fina dá mais concorrência, mas mais sobrecarga de gestão de bloqueios. Bloqueios de intenção (IS, IX) sinalizam em níveis superiores que há bloqueios em níveis inferiores.

O protocolo de bloqueio em duas fases (2PL) divide a transação em fase de crescimento (só adquire bloqueios) e fase de encolhimento (só libera, e não pode adquirir mais depois da primeira liberação). O 2PL garante escalonamentos serializáveis por conflito, mas não evita deadlock. O 2PL estrito mantém os bloqueios exclusivos até o commit ou rollback, o que evita aborto em cascata, e o rigoroso mantém todos os bloqueios até o fim.

Escalonamento (schedule) é a ordem de intercalação das operações de várias transações. É serial quando as transações executam uma depois da outra, e serializável quando equivale a algum escalonamento serial. Duas operações estão em conflito se são de transações diferentes, acessam o mesmo item e ao menos uma é escrita. Um escalonamento é serializável por conflito se seu grafo de precedência (um nó por transação, uma aresta Ti para Tj quando uma operação de Ti em conflito precede a de Tj) não tem ciclos. Exemplo verificado: r1(X), w2(X), w1(X) gera a aresta T1 para T2 (r1 antes de w2) e a aresta T2 para T1 (w2 antes de w1), um ciclo, então não é serializável por conflito. Já o escalonamento em que T1 executa r1(A) w1(A) e T2 depois r2(A) w2(A), com o mesmo para B, só gera arestas de T1 para T2 e é serializável, equivalente à ordem serial T1, T2.

Deadlock (impasse) ocorre quando duas ou mais transações esperam, em ciclo, por bloqueios umas das outras: T1 bloqueia A e pede B, enquanto T2 bloqueia B e pede A, e nenhuma avança. As estratégias são detecção (grafo de espera, wait-for graph, em que um ciclo indica deadlock, e o SGBD escolhe uma transação vítima e a aborta), prevenção (ordenar os recursos, ou usar timestamps com os esquemas wait-die e wound-wait) e timeout (abortar quem espera demais). Starvation (inanição) é quando uma transação espera indefinidamente, e livelock é quando as transações mudam de estado sem progredir.

Alternativas aos bloqueios: o controle por timestamp ordena as operações pelo carimbo de tempo das transações. O controle otimista executa sem bloquear e valida no momento do commit, e é bom quando os conflitos são raros. O MVCC (controle de concorrência multiversão) mantém várias versões de cada item, de modo que leitores veem um instantâneo consistente e não bloqueiam escritores, nem o contrário, e é usado por PostgreSQL, Oracle e MySQL InnoDB. Isolamento de snapshot evita muitas anomalias, mas ainda admite uma, o write skew.


## Recuperação e backup

Tipos de falha: falha de transação (erro lógico, violação de restrição, deadlock), falha de sistema (queda de energia ou travamento, que perde o conteúdo da memória mas não do disco) e falha de mídia (perda do disco). O log (diário) registra sequencialmente as operações: início da transação, cada alteração com valor antigo e novo, e o commit. A regra do WAL (write-ahead logging) exige gravar o registro de log em armazenamento estável antes de gravar a página de dados alterada, e gravar o log de commit antes de confirmar ao cliente. O checkpoint força a gravação em disco do estado em memória e registra um ponto no log, reduzindo o trabalho de recuperação depois de uma falha.

Na recuperação depois de uma falha de sistema, as transações confirmadas cujos efeitos podem não ter chegado ao disco são refeitas (redo), e as não confirmadas cujos efeitos podem ter chegado são desfeitas (undo). As políticas de gerenciamento de buffer definem a necessidade de undo e redo. Steal permite gravar em disco páginas de transações não confirmadas, o que exige undo, e no-steal não permite. Force obriga gravar as páginas em disco no commit, e no-force não, o que exige redo. O ARIES, algoritmo usado em muitos SGBDs, usa steal e no-force com WAL, e a recuperação tem três fases: análise, refazer (redo) e desfazer (undo). Atualização adiada guarda as alterações no log até o commit (não precisa de undo), e atualização imediata altera o banco antes do commit (precisa de undo). Paginação sombra (shadow paging) mantém duas tabelas de páginas e dispensa o log.

Tipos de backup: completo (full), que copia tudo; diferencial, que copia o que mudou desde o último backup completo; e incremental, que copia o que mudou desde o último backup de qualquer tipo. Para restaurar com diferencial, usa-se o último completo mais o último diferencial. Para restaurar com incremental, usa-se o completo mais todos os incrementais em sequência. Exemplo: backup completo no domingo e incrementais de segunda a quarta, para restaurar a quarta-feira são necessários o completo e três incrementais (4 conjuntos), enquanto com diferenciais bastariam o completo e o diferencial de quarta (2 conjuntos). O backup incremental é rápido de fazer e mais lento de restaurar, o diferencial cresce a cada dia. Backup a quente (hot, online) é feito com o banco em operação, a frio (cold, offline) com o banco parado, e o morno fica entre os dois. Backup lógico exporta objetos e dados em formato de comandos ou texto (dump), e físico copia os arquivos do banco. A recuperação até um ponto no tempo (PITR) restaura um backup completo e reaplica os logs arquivados até o momento desejado.

Métricas de continuidade: RPO (Recovery Point Objective) é a quantidade máxima tolerável de perda de dados, medida em tempo, e define a frequência dos backups ou da replicação. RTO (Recovery Time Objective) é o tempo máximo tolerável para restaurar o serviço. Replicação mantém cópias em outros servidores: síncrona (o commit só confirma depois de gravar na réplica, sem perda, mais latência) ou assíncrona (menos latência, mas pode perder as últimas transações). Arquiteturas: primário e réplicas (master-slave), multimestre, standby a quente com failover automático e cluster. Replicação não substitui o backup, pois uma exclusão errada é replicada. A regra 3-2-1 recomenda três cópias, em duas mídias, com uma fora do local, e backups devem ter restauração testada.


## O que a banca costuma cobrar

Em provas objetivas, esta parte costuma pedir: o significado de cada letra do ACID e qual mecanismo garante cada propriedade, a anomalia associada a cada nível de isolamento (tabela do padrão), identificar um deadlock em um cenário e como tratá-lo, aplicar o 2PL, decidir se um escalonamento é serializável pelo grafo de precedência, o papel do log e do checkpoint na recuperação, diferenciar backup completo, diferencial e incremental, e interpretar RPO e RTO.

## Pegadinhas comuns

Dizer que REPEATABLE READ evita leitura fantasma segundo o padrão (não evita, só o SERIALIZABLE). Trocar leitura não repetível (mesma linha, valor muda) por fantasma (novas linhas no conjunto). Dizer que o 2PL elimina deadlocks. Dizer que durabilidade é garantida pelo controle de concorrência (é pelo log e pela recuperação). Dizer que o backup diferencial copia desde o último backup de qualquer tipo (isso é incremental). Dizer que a replicação dispensa o backup. Confundir RPO (perda de dados tolerada) com RTO (tempo de recuperação tolerado). Dizer que a consistência do ACID é garantida só pelo SGBD, sem depender das restrições e dos programas. Palavras como "sempre", "nunca" e "somente" costumam sinalizar item incorreto.

## Resumo para revisão

- ACID: atomicidade (tudo ou nada, undo), consistência (restrições), isolamento (concorrência), durabilidade (log, redo).
- Anomalias: leitura suja, não repetível, fantasma. Padrão: READ UNCOMMITTED permite as 3, READ COMMITTED permite 2, REPEATABLE READ permite fantasma, SERIALIZABLE nenhuma.
- Bloqueio S compartilhado, X exclusivo. 2PL: crescimento e encolhimento, serializável, mas com deadlock possível.
- Serializável por conflito: grafo de precedência sem ciclo. Deadlock: ciclo de espera, detectar e abortar uma vítima.
- MVCC: leitores não bloqueiam escritores.
- WAL: log antes dos dados. Checkpoint reduz o trabalho de recuperação. Redo refaz confirmadas, undo desfaz não confirmadas. ARIES: análise, redo, undo.
- Backup completo, diferencial (desde o último completo) e incremental (desde o último de qualquer tipo).
- RPO é a perda tolerada, RTO é o tempo tolerado. Replicação não substitui backup.

## Para conferir

- Silberschatz, A.; Korth, H.; Sudarshan, S. Sistema de Banco de Dados (Elsevier), capítulos sobre transações, concorrência e recuperação.
- Elmasri, R.; Navathe, S. Sistemas de Banco de Dados (Pearson).
- Garcia-Molina, H.; Ullman, J.; Widom, J. Database Systems: The Complete Book (Pearson).
- Mohan, C. et al. "ARIES: A Transaction Recovery Method Supporting Fine-Granularity Locking", ACM TODS, 1992.
- Documentação oficial dos SGBDs, para os níveis de isolamento de cada produto.

Pontos marcados com `[conferir na fonte]`: nível de isolamento padrão e comportamento dos níveis em cada SGBD.
