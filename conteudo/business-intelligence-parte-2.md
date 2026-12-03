# Business Intelligence (parte 2)

*Texto de estudo elaborado para preparação, a conferir com a bibliografia. Não é o edital.*

Esta é a parte 2 do tópico Business Intelligence e cobre esquemas estrela, floco de neve e constelação, dimensões lentamente mutáveis, OLAP, OLTP versus OLAP, data lake e lakehouse. Conceitos de BI, data warehouse, ETL e modelagem dimensional básica estão na parte 1 (`business-intelligence.md`).

## Esquemas estrela, floco de neve e constelação

No esquema estrela (star schema), uma tabela fato central se liga diretamente a dimensões desnormalizadas, formando o desenho de estrela. Tem poucas junções, é simples de entender e rápido para consultas, ao custo de alguma redundância nas dimensões. No esquema floco de neve (snowflake), as dimensões são normalizadas em várias tabelas hierarquicamente ligadas (por exemplo, produto, categoria e departamento em tabelas separadas), o que reduz a redundância e economiza espaço, mas aumenta o número de junções e a complexidade, e tende a ser menos eficiente para consulta. No esquema constelação de fatos (fact constellation ou galáxia), vários fatos compartilham dimensões, como vendas e estoque que usam as dimensões produto e tempo, e é a forma natural quando existem vários processos de negócio integrados por dimensões conformadas. Kimball em geral recomenda a estrela por simplicidade e desempenho.


## Dimensões lentamente mutáveis (SCD)

As dimensões lentamente mutáveis (Slowly Changing Dimensions) tratam atributos que mudam raramente ao longo do tempo, como a cidade de um cliente. Tipo 0: o valor original é mantido e nunca muda. Tipo 1: sobrescreve o valor antigo, sem histórico, simples, mas perde o passado e reescreve as análises históricas. Tipo 2: preserva o histórico inserindo uma nova linha para cada mudança, com nova chave substituta, datas de início e fim de vigência e/ou um indicador de linha corrente. Tipo 3: guarda apenas o valor anterior em uma coluna adicional (por exemplo, cidade_atual e cidade_anterior), com histórico limitado. Existem tipos adicionais, como o 4 (histórico em tabela separada ou minidimensão) e o 6 (híbrido que combina os tipos 1, 2 e 3).

Exemplo do tipo 2: o cliente C1, com chave natural C1, morava em Salvador de 2023-01-01 a 2024-06-30 e passou a morar em Feira de Santana em 2024-07-01. A dimensão passa a ter duas linhas: chave substituta 1, chave natural C1, cidade Salvador, vigência de 2023-01-01 a 2024-06-30, corrente = não; chave substituta 2, chave natural C1, cidade Feira de Santana, vigência a partir de 2024-07-01, corrente = sim. Os fatos anteriores a julho de 2024 continuam ligados à chave 1, e os posteriores à chave 2, então a análise histórica preserva a cidade em que o cliente morava na época. O tipo 2 é o mais usado para preservar a história com fidelidade.


## OLAP: conceitos, arquiteturas e operações

OLAP (Online Analytical Processing, processamento analítico online), termo associado a E. F. Codd (1993), é o conjunto de técnicas para análise interativa e multidimensional de grandes volumes de dados. O dado é visto como um cubo: eixos são as dimensões (tempo, região, produto), os valores nas células são as medidas (valor vendido), e as dimensões têm hierarquias com níveis (ano, trimestre, mês) e membros. A linguagem típica de consulta a cubos multidimensionais é o MDX. O OLAP se sustenta em agregações pré-calculadas para respostas rápidas.

Arquiteturas. ROLAP (OLAP relacional): os dados ficam em um banco relacional, em esquema estrela ou floco de neve, e as operações viram consultas SQL. Escala para grandes volumes e detalhes, mas costuma ser mais lento nas agregações. MOLAP (OLAP multidimensional): os dados são carregados em estruturas multidimensionais proprietárias (cubos, matrizes) com agregações pré-calculadas, o que dá resposta muito rápida, mas limita o volume e sofre com dados esparsos (muitas células vazias) e com o tempo de carga e atualização do cubo. HOLAP (OLAP híbrido): mantém os dados detalhados no banco relacional e os agregados em estrutura multidimensional, combinando escala e velocidade.

Operações OLAP sobre um cubo de vendas. Dados de exemplo (verificados por script): (2024, T1, Norte, Caneta, 100), (2024, T1, Sul, Caneta, 150), (2024, T2, Norte, Caneta, 120), (2024, T2, Sul, Lápis, 80), (2025, T1, Norte, Lápis, 90) e (2025, T1, Sul, Caneta, 200). Roll-up (consolidação, subir na hierarquia ou eliminar uma dimensão, reduzindo o detalhe): do nível trimestre para o nível ano, o total de 2024 é 450 e o de 2025 é 290, e o total geral é 740. Drill-down (detalhar, descer na hierarquia, aumentando o detalhe): do total de 2024 (450) para os trimestres, T1 tem 250 e T2 tem 200. Slice (fatia): fixa um único valor de uma dimensão e reduz o cubo em uma dimensão, por exemplo ano = 2024, que deixa quatro linhas, e a soma por região dentro dessa fatia é Norte 220 e Sul 230. Dice (cubo menor): seleciona valores em duas ou mais dimensões, por exemplo ano = 2024, região = Norte e produto = Caneta, que deixa as duas linhas de 100 e 120. Pivot (rotação): troca o posicionamento dos eixos, por exemplo regiões em colunas e anos em linhas, sem mudar os dados. Drill-across consulta mais de um fato com dimensões conformadas, e drill-through vai do dado agregado ao registro detalhado na fonte.


## OLTP versus OLAP

OLTP (Online Transaction Processing) sustenta as operações do dia a dia, como registrar uma venda, emitir uma nota ou fazer um pagamento. OLAP sustenta a análise. As diferenças típicas: o OLTP lida com transações curtas de leitura e escrita, muitas e simultâneas, com poucos registros por operação, em modelo normalizado, com dados atuais e detalhados, e prioriza a integridade e o tempo de resposta por transação (vazão de transações), com muitos usuários operacionais. O OLAP lida com consultas complexas e pesadas, em geral de leitura, que varrem muitos registros e agregam, em modelo dimensional desnormalizado, com dados históricos, integrados e frequentemente resumidos, atualizados em cargas periódicas, com menos usuários (analistas e gestores), e prioriza o tempo de resposta analítico. Executar análises pesadas diretamente no banco OLTP degrada o desempenho operacional, e é uma das razões de existir o DW.


## Data lake, lakehouse e data warehouse

Data lake é um repositório que armazena grandes volumes de dados em seu formato original (estruturados, semiestruturados como JSON e XML, e não estruturados como textos, imagens e logs), em armazenamento de baixo custo, em geral de objetos (Amazon S3, Azure Data Lake Storage, HDFS). A lógica é schema-on-read: a estrutura é aplicada apenas na leitura, quando o dado é consumido, diferente do DW, que usa schema-on-write, com estrutura definida antes da carga. Favorece ciência de dados, aprendizado de máquina e exploração. O risco é virar um "pântano de dados" (data swamp), com dados sem catálogo, sem qualidade e sem governança, inutilizáveis. Uma organização comum em camadas é a arquitetura medalhão: bronze (dados brutos), prata (dados limpos e conformados) e ouro (dados prontos para consumo analítico).

Lakehouse combina o armazenamento barato e aberto do data lake com os recursos de gerenciamento e de desempenho de um DW: transações ACID, imposição e evolução de esquema, versionamento (time travel), governança e consultas SQL rápidas sobre o mesmo repositório, sem duplicar os dados entre lake e DW. Isso é feito por formatos de tabela abertos sobre arquivos colunares, como Delta Lake, Apache Iceberg e Apache Hudi, geralmente sobre arquivos Parquet. Em resumo, o DW é mais estruturado, curado e voltado a BI, o data lake é flexível e barato, voltado a dados brutos, ciência de dados e exploração, e o lakehouse busca unir os dois, atendendo BI e aprendizado de máquina em uma única plataforma. Data mesh (Zhamak Dehghani) é um paradigma organizacional distinto, que descentraliza a propriedade dos dados por domínios de negócio, trata dados como produto, com plataforma de autosserviço e governança federada.


## O que a banca costuma cobrar

Em provas objetivas, esta parte costuma pedir: reconhecer estrela, floco de neve e constelação, o tipo de SCD adequado a um cenário, associar cada operação OLAP (roll-up, drill-down, slice, dice, pivot) a uma descrição, ROLAP versus MOLAP versus HOLAP, comparar OLTP e OLAP, e comparar DW, data lake e lakehouse.

## Pegadinhas comuns

Trocar roll-up (agregar, subir) por drill-down (detalhar, descer). Trocar slice (um valor em uma dimensão) por dice (valores em várias dimensões). Dizer que dimensões na estrela são normalizadas (isso é floco de neve). Dizer que o esquema floco de neve é sempre mais rápido (costuma ter mais junções). Dizer que SCD tipo 1 preserva histórico (é o tipo 2). Dizer que SCD tipo 3 guarda todo o histórico (guarda só o valor anterior). Dizer que o data lake exige esquema antes da carga (é schema-on-read). Dizer que MOLAP usa SQL sobre tabelas relacionais (isso é ROLAP). Dizer que OLTP é para análise histórica. Dizer que o lakehouse não oferece transações. Palavras como "sempre" e "nunca" costumam indicar item incorreto.

## Resumo para revisão

- Estrela: dimensões desnormalizadas. Floco de neve: dimensões normalizadas. Constelação: vários fatos compartilhando dimensões.
- SCD 0 mantém, 1 sobrescreve, 2 cria nova linha com histórico, 3 guarda o valor anterior em coluna.
- ROLAP: relacional, MOLAP: cubo multidimensional, HOLAP: híbrido.
- Roll-up agrega, drill-down detalha, slice fixa uma dimensão, dice seleciona várias, pivot gira os eixos.
- OLTP: transações do dia a dia, normalizado. OLAP: análise, dimensional e histórico.
- Data lake: bruto, schema-on-read. DW: curado, schema-on-write. Lakehouse: une os dois, com ACID sobre o lake.
- Arquitetura medalhão: bronze (bruto), prata (limpo), ouro (consumo).

## Para conferir

- Kimball, R.; Ross, M. The Data Warehouse Toolkit (Wiley, 3ª edição).
- Codd, E. F.; Codd, S. B.; Salley, C. T. "Providing OLAP to User-Analysts: An IT Mandate", 1993.
- Armbrust, M. et al. "Lakehouse: A New Generation of Open Platforms that Unify Data Warehousing and Advanced Analytics", CIDR, 2021.
- Dehghani, Z. Data Mesh (O'Reilly).
- Documentação dos formatos Delta Lake, Apache Iceberg e Apache Hudi.

Pontos marcados com `[conferir na fonte]`: nenhum nesta parte.
