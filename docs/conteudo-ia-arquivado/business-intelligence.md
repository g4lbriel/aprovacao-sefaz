# Business Intelligence

*Texto de estudo elaborado para preparação, a conferir com a bibliografia. Não é o edital.*

Este arquivo é a parte 1 do tópico e cobre conceitos de BI, data warehouse, data mart, ODS, ETL e ELT e os fundamentos da modelagem dimensional (fatos, dimensões, granularidade e tipos de medida). A parte 2 (`business-intelligence-parte-2.md`) cobre esquemas estrela, floco de neve e constelação, dimensões lentamente mutáveis, OLAP, OLTP versus OLAP, data lake e lakehouse. A parte 3 (`business-intelligence-parte-3.md`) e a parte 4 (`business-intelligence-parte-4.md`) cobrem qualidade e governança, big data, LGPD, mineração de dados, aprendizado de máquina, visualização e KPIs.

## O que é Business Intelligence

Business Intelligence (BI) é o conjunto de processos, tecnologias e ferramentas que transforma dados brutos de várias fontes em informação e conhecimento úteis para apoiar decisões de negócio. O termo se popularizou no fim da década de 1980 e na de 1990, associado a Howard Dresner (Gartner). O BI olha em geral para o que já aconteceu e para o que está acontecendo, com relatórios, painéis (dashboards) e análise multidimensional. A arquitetura típica tem camadas: fontes de dados (sistemas transacionais, planilhas, arquivos, APIs), integração (ETL ou ELT), armazenamento analítico (data warehouse, data marts, data lake), camada semântica ou de metadados (cubos, modelos de negócio) e camada de apresentação (relatórios, dashboards, consultas ad hoc, análise exploratória).

Tipos de análise, em escala crescente de sofisticação: descritiva (o que aconteceu), diagnóstica (por que aconteceu), preditiva (o que provavelmente acontecerá, com estatística e aprendizado de máquina) e prescritiva (o que fazer, com otimização e simulação). Business Analytics é frequentemente usado como termo mais amplo, que inclui a análise preditiva e prescritiva, enquanto o BI clássico se concentra na descritiva. Quanto ao nível de decisão, o BI pode ser estratégico (alta direção, indicadores agregados e de longo prazo), tático (gerências, acompanhamento de metas) e operacional (decisões do dia a dia, com dados mais frescos). BI de autosserviço (self-service BI) permite que usuários de negócio criem as próprias análises sem depender da TI, o que exige dados confiáveis, governança e uma camada semântica bem definida.


## Data warehouse: definição e características

Data warehouse (DW, armazém de dados) é um repositório central de dados integrados, de várias fontes, organizado para consulta e análise e não para processamento transacional. Bill Inmon o definiu como uma coleção de dados orientada a assunto, integrada, não volátil e variante no tempo, que apoia a tomada de decisão da gerência. Cada característica tem sentido preciso. Orientado a assunto: os dados são organizados em torno dos grandes temas do negócio (clientes, vendas, arrecadação), e não em torno das aplicações que os geram. Integrado: dados de fontes distintas são padronizados quanto a nomes, formatos, codificações, unidades e chaves, de modo que "sexo" ou "moeda" tenham uma representação única. Não volátil: depois de carregados, os dados não são alterados nem apagados pelas operações do dia a dia, apenas acrescentados, e o acesso é principalmente de leitura. Variante no tempo (histórico): os dados representam instantes ou períodos, mantêm o histórico por longos prazos e toda informação tem uma dimensão de tempo associada.

Ralph Kimball definiu o DW de forma mais pragmática, como uma cópia dos dados transacionais estruturada especificamente para consulta e análise, e defende que o DW é a união dos data marts dimensionais da organização. Vale distinguir as duas abordagens clássicas. Na abordagem de Inmon (top-down, a Corporate Information Factory), constrói-se primeiro um data warehouse corporativo, normalizado (em geral na 3FN), e a partir dele derivam-se data marts dependentes. Na abordagem de Kimball (bottom-up, arquitetura de barramento do data warehouse), constroem-se data marts dimensionais, um por processo de negócio, integrados entre si por dimensões conformadas. A abordagem de Inmon tende a exigir mais tempo e investimento iniciais e dar maior consistência corporativa, e a de Kimball entrega valor mais rápido, com modelo mais amigável ao usuário. Existem também abordagens híbridas e o Data Vault (de Dan Linstedt), que modela o DW com hubs (chaves de negócio), links (relacionamentos) e satélites (atributos descritivos e histórico).


## Data mart, ODS e área de estágio

Data mart é um subconjunto do DW, ou um repositório analítico menor, voltado a uma área, departamento ou assunto específico (finanças, fiscalização). Pode ser dependente (alimentado a partir do DW corporativo), independente (alimentado diretamente das fontes, sem DW, com risco de silos e inconsistência) ou híbrido. O ODS (Operational Data Store) é um repositório integrado de dados operacionais correntes, com pouca história, atualizado com frequência e voltado a relatórios operacionais, diferente do DW por ser volátil e atual. A área de estágio (staging area) é o espaço intermediário em que os dados extraídos das fontes ficam temporariamente antes da transformação e da carga, sem acesso para usuários finais. O repositório de metadados descreve os dados (origem, regras de transformação, significado, linhagem), e metadados técnicos, de negócio e operacionais têm papéis diferentes.


## ETL e ELT

ETL (Extract, Transform, Load: extrair, transformar, carregar) é o processo que alimenta o DW. Na extração, os dados são obtidos das fontes, de forma completa (full) ou incremental, esta última com captura de dados alterados (CDC, Change Data Capture) por leitura do log do banco, por gatilhos, por colunas de data de modificação ou por comparação entre cargas. Na transformação, os dados são limpos (nulos, duplicatas, erros), padronizados, validados, enriquecidos e reorganizados: conversão de tipos e de unidades, aplicação de regras de negócio, cálculo de campos derivados, deduplicação, geração e busca de chaves substitutas (surrogate keys), tratamento de dimensões lentamente mutáveis e agregação. Na carga, os dados são gravados no destino, em carga inicial (histórica, volumosa) e cargas incrementais periódicas, e, em geral, as dimensões são carregadas antes das tabelas fato para que as chaves substitutas existam.

ELT (Extract, Load, Transform) inverte a ordem: os dados brutos são carregados primeiro no destino (data lake ou DW em nuvem) e transformados lá dentro, aproveitando o poder de processamento do próprio destino, geralmente massivamente paralelo. ETL transforma em um servidor intermediário e carrega só dados já tratados, o que favorece controle e conformidade antes da carga e reduz o volume gravado. ELT preserva os dados brutos para reprocessamento, é mais flexível e escala melhor com grandes volumes e dados semiestruturados, e combina com a lógica schema-on-read dos data lakes. As cargas podem ser em lote (batch) ou quase em tempo real (streaming), e a orquestração dos pipelines agenda e monitora as etapas e suas dependências.


## Modelagem dimensional

A modelagem dimensional, de Ralph Kimball, organiza os dados para consulta analítica fácil e rápida, e se baseia em fatos e dimensões. Fato é a medição de um evento ou processo de negócio, normalmente numérica (valor de uma venda, quantidade arrecadada). Dimensão é o contexto descritivo pelo qual se analisa o fato: quem, o quê, onde, quando, como (cliente, produto, local, tempo). Tabela fato guarda as medidas (métricas) e as chaves estrangeiras para as dimensões, e a chave primária costuma ser composta por essas chaves. É geralmente a maior tabela, com milhões ou bilhões de linhas, estreita e crescendo continuamente. Tabela dimensão guarda atributos descritivos textuais, em geral desnormalizados, com uma chave substituta própria, e é menor, mais larga, com hierarquias (por exemplo, dia, mês, trimestre, ano; ou município, região, estado).

Granularidade (grain) é o nível de detalhe de uma linha da tabela fato, e deve ser declarada antes de tudo: por exemplo, "uma linha por item de nota fiscal" ou "uma linha por contribuinte por mês". Granularidade fina permite consultas mais detalhadas e mais flexibilidade, ao custo de volume maior, e todas as medidas e dimensões da tabela devem ser compatíveis com o grão. Os quatro passos de Kimball: escolher o processo de negócio, declarar a granularidade, identificar as dimensões e identificar os fatos.

Tipos de medida quanto à aditividade. Medida aditiva pode ser somada em todas as dimensões, como valor vendido ou quantidade. Medida semiaditiva pode ser somada em algumas dimensões, mas não ao longo do tempo, como saldo de conta ou estoque. Exemplo: duas contas, A com saldo 100 em janeiro e 150 em fevereiro, B com 200 e 180. Somando as contas em cada mês, obtém-se 300 em janeiro e 330 em fevereiro, o que é válido. Somar também os meses daria 630, o que não tem sentido, e ao longo do tempo usa-se média (315 neste caso), último valor ou mínimo e máximo. Medida não aditiva não pode ser somada em nenhuma dimensão, como razões, percentuais e preços unitários, e o correto é guardar os componentes (numerador e denominador) e calcular a razão depois da agregação.

Tipos de tabela fato: transacional (uma linha por evento, a mais comum), snapshot periódico (uma linha por entidade e por período, como o saldo no fim de cada mês), snapshot acumulado (uma linha por ciclo de vida de um processo, atualizada conforme avança nas etapas, como um pedido que passa por aprovado, enviado e entregue) e fato sem fato (factless fact table, registra a ocorrência de um evento ou uma cobertura sem medida numérica, como a presença de um aluno em uma aula).

Tipos de dimensão: conformada (compartilhada com o mesmo significado entre vários fatos e data marts, a base da integração em Kimball), degenerada (um identificador, como o número da nota fiscal, que fica na tabela fato sem tabela dimensão própria), lixo (junk, agrupa indicadores e flags de baixa cardinalidade em uma só dimensão), papel múltiplo (role-playing, a mesma dimensão usada em papéis diferentes, como data do pedido e data da entrega) e dimensão tempo (quase sempre presente e pré-carregada, com atributos como dia da semana, feriado e trimestre fiscal).


## O que a banca costuma cobrar

Em provas objetivas, esta parte costuma pedir: o significado de BI e a distinção entre análise descritiva, preditiva e prescritiva, as quatro características do DW de Inmon, a diferença entre DW e data mart, a diferença entre as abordagens de Inmon e de Kimball, ETL versus ELT, definição de fato, dimensão e granularidade, e classificação de uma medida como aditiva, semiaditiva ou não aditiva.

## Pegadinhas comuns

Dizer que o DW é volátil ou que guarda apenas dados atuais. Dizer que o data mart independente é alimentado pelo DW (o dependente é que é). Dizer que a abordagem de Kimball é top-down. Dizer que a abordagem de Inmon usa dimensões conformadas como base (isso é Kimball). Dizer que o ODS guarda muito histórico. Dizer que saldo bancário é medida aditiva em todas as dimensões (é semiaditiva). Dizer que preço unitário ou percentual podem ser somados (são não aditivos). Dizer que ETL e ELT diferem só pelo nome (a ordem e o local da transformação mudam). Dizer que a granularidade se escolhe depois de criar as dimensões (é declarada antes). Dizer que a dimensão degenerada tem tabela própria (fica na tabela fato).

## Resumo para revisão

- BI: transforma dados em informação para decisão. Análise descritiva, diagnóstica, preditiva e prescritiva.
- DW (Inmon): orientado a assunto, integrado, não volátil, variante no tempo.
- Inmon: top-down, DW corporativo normalizado. Kimball: bottom-up, data marts dimensionais com dimensões conformadas.
- Data mart: subconjunto por assunto. ODS: dados operacionais correntes. Staging: área intermediária.
- ETL transforma antes de carregar, ELT carrega primeiro e transforma no destino. CDC captura só o que mudou.
- Fato: medida do evento. Dimensão: contexto. Granularidade: o que uma linha representa, declarada primeiro.
- Aditiva: soma em tudo. Semiaditiva: não soma no tempo. Não aditiva: razões e preços.
- Tipos de fato: transacional, snapshot periódico, snapshot acumulado, sem fato.
- Dimensões: conformada, degenerada, lixo, papel múltiplo, tempo.

## Para conferir

- Kimball, R.; Ross, M. The Data Warehouse Toolkit: The Definitive Guide to Dimensional Modeling (Wiley, 3ª edição).
- Inmon, W. H. Building the Data Warehouse (Wiley).
- Kimball, R.; Caserta, J. The Data Warehouse ETL Toolkit (Wiley).
- Linstedt, D.; Olschimke, M. Building a Scalable Data Warehouse with Data Vault 2.0 (Morgan Kaufmann).
- DAMA International. DAMA-DMBOK (2ª edição).

Pontos marcados com `[conferir na fonte]`: nenhum nesta parte.
