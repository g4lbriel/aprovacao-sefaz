# Frequência das questões objetivas das outras disciplinas

Análise do Analista 2. Cobre as disciplinas que não são TI nem Informática: Língua Portuguesa, Direito (Constitucional, Administrativo, Tributário), Contabilidade, Estatística, Raciocínio Lógico, Matemática Financeira, Gestão Organizacional, Economia e Finanças Públicas e afins. A contagem em formato de máquina está em `docs/frequencia-outras-disciplinas.json`. O estilo das questões está em `docs/padrao-cesgranrio-geral.md`.

## Resumo

- 403 questões objetivas classificadas em disciplinas e tópicos do escopo, em 12 concursos (11 da Cesgranrio e 1 da FGV, a Sefaz-BA 2022). Outras 168 questões das mesmas provas ficaram fora do escopo (auditoria, logística, marketing e outras), listadas mais abaixo. Questões de Inglês e de Informática e TI nem foram classificadas por mim.
- O corpus é pequeno e enviesado. As provas do zip são de cargos de TI, Administração, Auditoria e do CNU 2024; quase não há prova de área fiscal. Por isso Direito Tributário (13 questões) e Direito Constitucional (9) estão **sub-representados** em relação ao que a Sefaz-BA cobra. Ver a seção de incertezas.
- Os números mostram o que apareceu nestas provas, não a probabilidade de aparecer na prova da Sefaz-BA 2026. Uma contagem de 1 ou 2 questões não é tendência.
- Leitura mais útil: ver os tópicos que aparecem em muitos concursos (coluna 'Concursos'), não os que têm muitas questões em um concurso só.

## Como contei

1. Extraí o texto de cada PDF por coluna (metade esquerda e direita da página) e separei as questões pela numeração em negrito. A extração em layout comum misturava as colunas.
2. Cada caderno foi comparado com os demais por semelhança de texto para achar partes repetidas. Contei uma vez: as 20 questões de conhecimentos gerais do CNU 2024 da manhã (iguais nos quatro blocos, contadas pelo caderno do bloco 7); as 20 questões básicas dos cadernos Transpetro 2023 (contadas pelo caderno de Administração); as 35 questões gerais da Sefaz-BA 2022 (iguais em Administração Tributária e TI); as 35 questões iniciais das provas 3 e 4 do IBGE 2013. Os arquivos `bloco_*` e `cesgranrio-2024-cnu-bloco-*` são as mesmas provas. Ver `docs/inventario-provas.md`.
3. Classifiquei cada questão à mão, lendo o enunciado, em disciplina e tópico. Usei o tópico do catálogo (`conteudo.js` e `conteudo/manifest.json`) quando ele existe e criei tópico novo quando não existe. Os casos duvidosos foram relidos; a lista está em 'Incertezas'.
4. 'Provas' ou 'Concursos' significa concursos distintos (12 no total), não cadernos. Um tópico com 10 questões em 1 concurso tem Concursos = 1.
5. Regra de escopo para cadernos de TI: contei só Língua Portuguesa, Raciocínio Lógico, Estatística e Gestão Organizacional (estratégia, estrutura, comportamento, qualidade, licitações e contratações, inclusive de TIC). PMBOK, ITIL, COBIT, BPMN e Scrum dentro de cadernos de TI ficam com o Analista 1. Nas provas que não são de TI e no CNU eu contei Gestão de projetos, Processos e BPMN e Governança, porque ali são tema de Administração.
6. Itens específicos de Administração Tributária da Sefaz-BA (ICMS-BA, Simples Nacional, IPVA, ITCMD, CONSEF) não entram. Inglês e Informática não foram classificados; auditoria, logística, marketing e similares estão em 'fora do escopo'.
7. Não confirmei cada resposta pelo gabarito. Usei o gabarito só quando o enunciado deixava dúvida sobre o tópico. Dois gabaritos do zip estão corrompidos e não foram lidos.

## Provas analisadas

| Concurso | Banca | Ano | Questões no escopo | Fora do escopo |
|---|---|---|---|---|
| Sefaz-BA 2022 (FGV) | FGV | 2022 | 55 | 0 |
| Transpetro 2023 | Cesgranrio | 2023 | 47 | 21 |
| IBGE 2013 | Cesgranrio | 2013 | 25 | 0 |
| CHESF 2012 | Cesgranrio | 2012 | 36 | 4 |
| BNDES 2012 | Cesgranrio | 2012 | 45 | 15 |
| Prova 19 (EPE?) 2006 | Cesgranrio | 2006 | 10 | 0 |
| Transpetro 2016 | Cesgranrio | 2016 | 41 | 19 |
| Liquigás 2018 | Cesgranrio | 2018 | 34 | 16 |
| CFC/Previc 2022 | Cesgranrio | 2022 | 1 | 0 |
| Banco da Amazônia 2024 | Cesgranrio | 2024 | 5 | 0 |
| IPEA 2024 | Cesgranrio | 2024 | 12 | 0 |
| CNU 2024 | Cesgranrio | 2024 | 92 | 93 |
| **Total** | | | **403** | **168** |

Por arquivo (cada caderno contado, com as repetições já removidas):

| Arquivo | Questões no escopo |
|---|---|
| `administracao_tributaria` | 40 |
| `tecnologia_da_informacao` | 15 |
| `administracao` | 39 |
| `analise_de_sistema_processos_de_negocios` | 4 |
| `analise_de_sistema_infraestrutura` | 3 |
| `analise_de_sistema_financas_e_contabilidade` | 1 |
| `prova_3_analista_analise_de_sistemas_suporte_a_comunicacao_e_a_rede` | 25 |
| `prova_5_administracao` | 36 |
| `prova_objetiva` | 45 |
| `19` | 10 |
| `cesgranrio-2016-transpetro-auditor-junior-prova` | 41 |
| `cesgranrio-2018-liquigas-profissional-junior-auditoria-prova` | 34 |
| `cesgranrio-2022-cfc-auditor-independente-previc-prova` | 1 |
| `cesgranrio-2024-banco-da-amazonia-tecnico-cientifico-tecnologia-da-informacao-prova` | 5 |
| `cesgranrio-2024-ipea-tecnico-de-planejamento-e-pesquisa-desenvolvimento-de-sistemas-prova` | 4 |
| `cesgranrio-2024-ipea-tecnico-de-planejamento-e-pesquisa-politicas-publicas-e-desenvolvimento-prova` | 8 |
| `bloco_7_gestao_governamental_e_administracao_publica_manha (20 gerais comuns aos blocos da manhã)` | 16 |
| `bloco_7_gestao_governamental_e_administracao_publica_tarde` | 28 |
| `bloco_6_setores_economicos_e_regulacao_tarde` | 16 |
| `bloco_1_infraestrutura_exatas_e_engenharia_tarde` | 14 |
| `bloco_2_tecnologia_dados_e_informacao_tarde` | 18 |

## Ranking das disciplinas

| Disciplina | Questões | % do total | Concursos |
|---|---|---|---|
| Gestão Organizacional | 102 | 25% | 7 de 12 |
| Língua Portuguesa | 92 | 23% | 9 de 12 |
| Economia e Finanças Públicas | 40 | 10% | 5 de 12 |
| Raciocínio Lógico-Matemático | 36 | 9% | 6 de 12 |
| Direito Administrativo | 34 | 8% | 5 de 12 |
| Contabilidade Geral | 29 | 7% | 7 de 12 |
| Estatística | 25 | 6% | 6 de 12 |
| Direito Tributário | 13 | 3% | 4 de 12 |
| Matemática Financeira e Finanças | 12 | 3% | 5 de 12 |
| Noções de Igualdade Racial e direitos humanos | 11 | 3% | 3 de 12 |
| Direito Constitucional | 9 | 2% | 2 de 12 |

Gestão Organizacional lidera porque a maior parte do corpus é de provas de Administração e Auditoria. Língua Portuguesa é a disciplina mais regular: está em 9 concursos, com uma média de 10 questões onde aparece. Quase todo o resto depende de uma ou duas provas.

## Edital Sefaz-BA 2022 (TI) contra o corpus

O edital de referência (FGV, mesma área TI) tem 70 questões. A coluna de peso vem de `docs/edital-sefaz-ba-2022.md` e do enunciado do trabalho; o edital 2026 da Cesgranrio ainda não saiu e pode ser outro.

| Disciplina no edital 2022 | Questões no edital | Questões no corpus | Observação |
|---|---|---|---|
| Língua Portuguesa | 7 | 92 | Corpus bom |
| Direito Constitucional | 5 | 9 | Corpus fraco: só CNU e Sefaz 2022 |
| Direito Administrativo | 5 | 34 | 10 delas são de transparência no CNU |
| Direito Tributário | 5 | 13 | Corpus fraco |
| Contabilidade Geral | 5 | 29 | Concentrada em provas de auditoria |
| Estatística | 5 | 25 | Razoável |
| Noções de Igualdade Racial (peso 2) | 3 | 11 | Mistura com direitos humanos de IPEA e CNU |
| Gestão Organizacional | 8 | 102 | Corpus bom |
| Matemática e Raciocínio Lógico (peso 3) | 7 | 36 | Mais lógica que matemática; 12 Mat. Financeira à parte |

## Tópicos mais frequentes no conjunto

Os 15 maiores, ordenados por número de concursos e depois por questões. Só tópicos com 3 ou mais concursos são tendência razoável.

| Tópico | Disciplina | Questões | Concursos |
|---|---|---|---|
| Interpretação e compreensão de texto | Língua Portuguesa | 24 | 8 |
| Morfologia: classes de palavras e verbos | Língua Portuguesa | 11 | 8 |
| Licitações e contratações públicas | Gestão Organizacional | 19 | 7 |
| Comportamento organizacional | Gestão Organizacional | 18 | 5 |
| Planejamento e estratégia competitiva | Gestão Organizacional | 16 | 5 |
| Coesão e coerência (conectivos e referenciação) | Língua Portuguesa | 11 | 5 |
| Estatística descritiva (média, mediana, moda, dispersão) | Estatística | 9 | 5 |
| Regência e crase | Língua Portuguesa | 7 | 5 |
| Sintaxe e posição dos termos | Língua Portuguesa | 6 | 5 |
| Pontuação | Língua Portuguesa | 6 | 5 |
| Contagem e probabilidade | Raciocínio Lógico-Matemático | 5 | 5 |
| Lógica proposicional | Raciocínio Lógico-Matemático | 9 | 4 |
| Concordância verbal e nominal | Língua Portuguesa | 7 | 4 |
| Problemas de lógica (associação e verdade/mentira) | Raciocínio Lógico-Matemático | 6 | 4 |
| Conjuntos e porcentagem | Raciocínio Lógico-Matemático | 6 | 4 |

## Disciplina por disciplina

### Gestão Organizacional

102 questões em 7 concursos.

| Tópico | Questões | Concursos | Onde |
|---|---|---|---|
| Licitações e contratações públicas | 19 | 7 | TRP16 6, SEFAZ22 4, IPEA24 3, CNU24 2, TRP23 2, BNDES12 1, CHESF12 1 |
| Comportamento organizacional | 18 | 5 | CNU24 5, TRP23 5, BNDES12 4, CHESF12 2, SEFAZ22 2 |
| Planejamento e estratégia competitiva | 16 | 5 | CNU24 7, TRP23 5, CHESF12 2, BNDES12 1, IPEA24 1 |
| Gestão de projetos | 11 | 3 | CNU24 7, TRP23 3, BNDES12 1 |
| Governança corporativa, riscos e controles | 7 | 3 | CNU24 3, BNDES12 2, TRP16 2 |
| Tomada de decisão | 7 | 3 | TRP23 5, CHESF12 1, CNU24 1 |
| Estrutura organizacional | 5 | 4 | CHESF12 2, CNU24 1, SEFAZ22 1, TRP23 1 |
| Gestão de pessoas | 5 | 3 | CNU24 2, TRP23 2, BNDES12 1 |
| Gestão da qualidade | 4 | 2 | CHESF12 3, SEFAZ22 1 |
| Processos e BPMN | 3 | 1 | CNU24 3 |
| Teorias da administração | 3 | 2 | CHESF12 2, BNDES12 1 |
| Gestão do conhecimento e mudança organizacional | 2 | 2 | BNDES12 1, TRP23 1 |
| Sistemas de informação gerenciais | 2 | 1 | TRP23 2 |

Licitações e contratações públicas é o tópico com mais concursos do grupo (7), mas a lei mudou em 2021 (Lei 8.666/1993 para a 14.133/2021). Não verifiquei, questão a questão, qual lei cada prova cita; confirme antes de estudar por elas. Comportamento organizacional (5 concursos) e planejamento e estratégia (5 concursos) vêm logo atrás. Gestão de projetos tem 11 questões, mas 7 são do CNU 2024. O catálogo coloca Gestão de projetos e Processos e BPMN em Informática; aqui eles aparecem como Gestão Organizacional porque as provas não-TI os cobram assim.

### Língua Portuguesa

92 questões em 9 concursos.

| Tópico | Questões | Concursos | Onde |
|---|---|---|---|
| Interpretação e compreensão de texto | 24 | 8 | IBGE13 5, BNDES12 4, P19 4, TRP23 4, BASA24 2, LIQ18 2, TRP16 2, CHESF12 1 |
| Coesão e coerência (conectivos e referenciação) | 11 | 5 | BNDES12 5, IBGE13 2, TRP23 2, CHESF12 1, TRP16 1 |
| Morfologia: classes de palavras e verbos | 11 | 8 | BNDES12 2, LIQ18 2, P19 2, CHESF12 1, IBGE13 1, SEFAZ22 1, TRP16 1, TRP23 1 |
| Concordância verbal e nominal | 7 | 4 | BNDES12 3, LIQ18 2, IBGE13 1, TRP16 1 |
| Regência e crase | 7 | 5 | BNDES12 2, LIQ18 2, BASA24 1, TRP16 1, TRP23 1 |
| Pontuação | 6 | 5 | IBGE13 2, BNDES12 1, CHESF12 1, TRP16 1, TRP23 1 |
| Sintaxe e posição dos termos | 6 | 5 | P19 2, BNDES12 1, IBGE13 1, SEFAZ22 1, TRP16 1 |
| Argumentação e raciocínio (falácias, posição do enunciador) | 4 | 1 | SEFAZ22 4 |
| Ortografia, acentuação e formação de palavras | 4 | 2 | BNDES12 2, IBGE13 2 |
| Colocação pronominal | 3 | 3 | BASA24 1, LIQ18 1, TRP16 1 |
| Semântica e vocabulário | 3 | 3 | IBGE13 1, LIQ18 1, TRP23 1 |
| Reescrita e equivalência de sentido | 2 | 2 | BASA24 1, P19 1 |
| Variação linguística e figuras de linguagem | 2 | 2 | CHESF12 1, TRP16 1 |
| Gêneros e tipologia textual | 1 | 1 | SEFAZ22 1 |
| Redação oficial | 1 | 1 | P19 1 |

Interpretação e compreensão de texto é o bloco dominante (24 de 92) e aparece em 8 concursos. Em segundo lugar vêm coesão e coerência (conectivos e referenciação) e morfologia com verbos, 11 cada. Regência, crase e concordância somam 14. A Sefaz-BA 2022 (FGV) tem 4 questões de argumentação e raciocínio (falácias, posição do enunciador) que as outras bancas quase não têm; é estilo FGV. Redação oficial aparece uma vez só (Prova 19). Gênero textual e semântica aparecem em 1 a 3 questões.

### Economia e Finanças Públicas

40 questões em 5 concursos.

| Tópico | Questões | Concursos | Onde |
|---|---|---|---|
| Orçamento público (PPA, LDO, LOA, execução) | 20 | 3 | CNU24 13, LIQ18 6, IPEA24 1 |
| Política econômica e macroeconomia | 10 | 2 | BNDES12 5, TRP16 5 |
| Responsabilidade fiscal (LRF) | 5 | 3 | CNU24 3, BNDES12 1, IPEA24 1 |
| Microeconomia | 3 | 1 | TRP16 3 |
| Funções econômicas do Estado | 2 | 1 | CNU24 2 |

Orçamento público tem 20 questões, 13 do CNU 2024, 6 da Liquigás 2018 e 1 do IPEA. Macroeconomia (10) vem só de BNDES 2012 e Transpetro 2016. Responsabilidade fiscal (LRF) tem 5 questões em 3 concursos. Microeconomia tem 3 questões de um só concurso. Economia mais geral do CNU (14 questões de micro, macro, comércio) foi mandada para 'fora do escopo', porque a Sefaz-BA 2022 TI não tem Economia; reveja se o edital 2026 incluir.

### Raciocínio Lógico-Matemático

36 questões em 6 concursos.

| Tópico | Questões | Concursos | Onde |
|---|---|---|---|
| Lógica proposicional | 9 | 4 | TRP23 5, SEFAZ22 2, CHESF12 1, IBGE13 1 |
| Conjuntos e porcentagem | 6 | 4 | CHESF12 2, CNU24 2, IBGE13 1, SEFAZ22 1 |
| Problemas de lógica (associação e verdade/mentira) | 6 | 4 | IBGE13 2, TRP23 2, CHESF12 1, SEFAZ22 1 |
| Contagem e probabilidade | 5 | 5 | BNDES12 1, CHESF12 1, CNU24 1, IBGE13 1, SEFAZ22 1 |
| Proporcionalidade e regra de três | 3 | 2 | CNU24 2, SEFAZ22 1 |
| Geometria plana (perímetro e área) | 2 | 1 | SEFAZ22 2 |
| Sequências e padrões | 2 | 2 | IBGE13 1, SEFAZ22 1 |
| Funções e equações | 1 | 1 | CNU24 1 |
| Problemas de lógica e paridade | 1 | 1 | SEFAZ22 1 |
| Proporção e razão em problemas | 1 | 1 | SEFAZ22 1 |

Lógica proposicional (9) e problemas de lógica com verdade e mentira ou associação (6) são o centro. Conjuntos e porcentagem (6) e contagem e probabilidade (5) completam. Cálculo pesado é raro. Funções, geometria e sequências aparecem de 1 a 2 vezes, a maior parte na Sefaz-BA 2022 (FGV).

### Direito Administrativo

34 questões em 5 concursos.

| Tópico | Questões | Concursos | Onde |
|---|---|---|---|
| Transparência, acesso à informação e governo digital | 10 | 1 | CNU24 10 |
| Controle da Administração | 7 | 2 | LIQ18 6, SEFAZ22 1 |
| Agentes públicos | 4 | 3 | CHESF12 2, CNU24 1, SEFAZ22 1 |
| Improbidade administrativa e anticorrupção | 4 | 3 | CHESF12 2, LIQ18 1, SEFAZ22 1 |
| Serviços públicos, concessão e licitação | 3 | 2 | CNU24 2, SEFAZ22 1 |
| Atos administrativos | 2 | 1 | CHESF12 2 |
| Administração indireta e estatais | 1 | 1 | SEFAZ22 1 |
| Administração indireta, estatais e consórcios | 1 | 1 | CNU24 1 |
| Organização administrativa (DL 200/1967) | 1 | 1 | CNU24 1 |
| Poderes e princípios da Administração | 1 | 1 | BNDES12 1 |

Corpus enviesado: 10 de 34 questões são de transparência, Lei de Acesso à Informação e governo digital, e todas vêm do CNU 2024. Controle da Administração (7) vem da Liquigás 2018 em 6 casos. Agentes públicos, improbidade e anticorrupção têm 4 cada. Licitação como assunto de Direito Administrativo foi contada em Gestão Organizacional quando era sobre a lei de licitações; aqui só ficou serviços públicos e concessão. Atos administrativos e poderes e princípios têm 1 a 2 questões, o que subestima o peso real: nenhum caderno aqui é de carreira jurídica.

### Contabilidade Geral

29 questões em 7 concursos.

| Tópico | Questões | Concursos | Onde |
|---|---|---|---|
| Análise das demonstrações contábeis (índices) | 5 | 3 | LIQ18 3, BNDES12 1, CHESF12 1 |
| Demonstrações contábeis (estrutura e regime de competência) | 5 | 4 | LIQ18 2, CFC22 1, CHESF12 1, TRP16 1 |
| Ativo imobilizado (CPC 27) | 3 | 2 | SEFAZ22 2, CNU24 1 |
| Demonstração dos fluxos de caixa (CPC 03) | 3 | 1 | TRP16 3 |
| Contabilidade Pública (setor público) | 2 | 1 | CNU24 2 |
| Estoques e custo das mercadorias vendidas | 2 | 2 | LIQ18 1, TRP16 1 |
| Investimentos, combinações de negócios e consolidação | 2 | 1 | TRP16 2 |
| Patrimônio líquido, reservas e destinação do resultado | 2 | 2 | LIQ18 1, TRP16 1 |
| Ajuste a valor presente (CPC 12) | 1 | 1 | SEFAZ22 1 |
| Correção monetária e inflação | 1 | 1 | TRP16 1 |
| Patrimônio e balanço patrimonial (conceitos) | 1 | 1 | LIQ18 1 |
| Provisões, passivos e ativos contingentes (CPC 25) | 1 | 1 | SEFAZ22 1 |
| Receita de contrato com cliente (CPC 47) | 1 | 1 | SEFAZ22 1 |

Análise das demonstrações contábeis (índices) e estrutura das demonstrações com regime de competência têm 5 questões cada. Fluxos de caixa (CPC 03) têm 3, todas da Transpetro 2016. Ativo imobilizado (CPC 27) tem 3. As outras ficaram com 1 ou 2 questões. A maior parte do material vem de provas de auditoria. Contabilidade Pública (setor público) tem 2 questões do CNU 2024.

### Estatística

25 questões em 6 concursos.

| Tópico | Questões | Concursos | Onde |
|---|---|---|---|
| Estatística descritiva (média, mediana, moda, dispersão) | 9 | 5 | CNU24 4, CHESF12 2, BNDES12 1, IBGE13 1, SEFAZ22 1 |
| Amostragem e estimadores | 6 | 3 | CNU24 4, IBGE13 1, SEFAZ22 1 |
| Intervalos de confiança e inferência | 3 | 3 | CNU24 1, IBGE13 1, SEFAZ22 1 |
| Distribuição normal | 2 | 2 | IBGE13 1, SEFAZ22 1 |
| Testes de hipóteses | 2 | 1 | CNU24 2 |
| Variáveis aleatórias e esperança | 2 | 2 | IPEA24 1, SEFAZ22 1 |
| Distribuições discretas (binomial) | 1 | 1 | SEFAZ22 1 |

Estatística descritiva (média, mediana, moda e dispersão) lidera com 9 em 5 concursos. Amostragem e estimadores (6, 4 do CNU), intervalos de confiança (3) e testes de hipóteses (2, todas do CNU) vêm depois. Distribuições (normal, binomial) e esperança aparecem pouco.

### Direito Tributário

13 questões em 4 concursos.

| Tópico | Questões | Concursos | Onde |
|---|---|---|---|
| Impostos em espécie e base de cálculo | 6 | 3 | TRP16 3, SEFAZ22 2, CHESF12 1 |
| Princípios constitucionais tributários | 2 | 2 | LIQ18 1, SEFAZ22 1 |
| Administração tributária, fiscalização e dívida ativa | 1 | 1 | LIQ18 1 |
| Crédito tributário e lançamento | 1 | 1 | LIQ18 1 |
| Espécies tributárias (contribuições, taxas) e partilha | 1 | 1 | TRP16 1 |
| Interpretação e integração da legislação tributária | 1 | 1 | SEFAZ22 1 |
| Obrigação tributária e fato gerador | 1 | 1 | SEFAZ22 1 |

Só 13 questões em 4 concursos. Impostos em espécie e base de cálculo (6) lidera, com 3 da Transpetro 2016. Princípios constitucionais tributários (2). O resto tem 1 questão cada: crédito, obrigação e fato gerador, interpretação, administração tributária e dívida ativa, espécies de tributo e partilha. A amostra é pequena demais para ordenar tópicos. Para a Sefaz-BA, o melhor guia é o edital.

### Matemática Financeira e Finanças

12 questões em 5 concursos.

| Tópico | Questões | Concursos | Onde |
|---|---|---|---|
| Juros e taxas (simples, composto, real) | 5 | 3 | BNDES12 2, TRP16 2, CNU24 1 |
| Administração financeira (risco e retorno) | 4 | 2 | CHESF12 2, TRP23 2 |
| Análise de investimentos (VPL, TIR) | 2 | 2 | BNDES12 1, TRP23 1 |
| Juros e amortização | 1 | 1 | TRP23 1 |

12 questões em 5 concursos. Juros e taxas (5), risco e retorno (4), análise de investimentos (2) e amortização (1).

### Noções de Igualdade Racial e direitos humanos

11 questões em 3 concursos.

| Tópico | Questões | Concursos | Onde |
|---|---|---|---|
| Povos indígenas, diversidade e direitos humanos | 4 | 2 | CNU24 2, IPEA24 2 |
| Gênero e desigualdades | 3 | 1 | IPEA24 3 |
| Crime de tortura (Lei 9.455/1997) | 1 | 1 | SEFAZ22 1 |
| Estatuto da Igualdade Racial | 1 | 1 | SEFAZ22 1 |
| Estatuto da Pessoa Idosa e discriminação | 1 | 1 | CNU24 1 |
| Violência doméstica (Lei Maria da Penha) | 1 | 1 | SEFAZ22 1 |

11 questões em 3 concursos: IPEA 2024 (povos indígenas, gênero), CNU 2024 e Sefaz-BA 2022 (Estatuto da Igualdade Racial, Lei Maria da Penha, tortura). Pelo edital da Sefaz-BA o tema é Noções de Igualdade Racial e vale peso 2, então o corpus cobre pouco o Estatuto e as políticas de promoção.

### Direito Constitucional

9 questões em 2 concursos.

| Tópico | Questões | Concursos | Onde |
|---|---|---|---|
| Organização dos Poderes e separação dos Poderes | 3 | 1 | CNU24 3 |
| Direitos e garantias fundamentais | 2 | 2 | CNU24 1, SEFAZ22 1 |
| Direitos políticos e nacionalidade | 2 | 1 | SEFAZ22 2 |
| Ordem social (família e seguridade) | 1 | 1 | SEFAZ22 1 |
| Organização do Estado e repartição de competências | 1 | 1 | SEFAZ22 1 |

Só 9 questões em 2 concursos (CNU 2024 e Sefaz-BA 2022). Separação dos Poderes, direitos fundamentais, direitos políticos e nacionalidade. Não dá para tirar um ranking disso.

## Fora do escopo

Questões das mesmas provas que não entram nas disciplinas acima. Estão contadas para que o total das provas feche.

| Assunto | Questões | Onde |
|---|---|---|
| Outros conhecimentos específicos do cargo | 38 | CNU24 38 |
| Auditoria e controle interno | 30 | LIQ18 15, TRP16 14, CHESF12 1 |
| Logística e operações | 18 | TRP23 8, CNU24 6, TRP16 4 |
| LGPD, arquivologia e comunicação pública | 17 | CNU24 17 |
| Economia (micro, macro, comércio, desenvolvimento) | 14 | CNU24 14 |
| Políticas públicas | 11 | CNU24 11 |
| Marketing | 8 | TRP23 8 |
| Sustentabilidade e responsabilidade social | 7 | TRP23 4, BNDES12 3 |
| Marketing, logística e operações | 5 | BNDES12 5 |
| Direito empresarial | 4 | BNDES12 4 |
| Custos e ponto de equilíbrio | 4 | BNDES12 1, CHESF12 1, TRP16 1, TRP23 1 |
| Ética e tecnologia (inteligência artificial) | 3 | CNU24 3 |
| Orçamento empresarial | 2 | CHESF12 2 |
| Propriedade industrial e inovação | 2 | CNU24 2 |
| Ética e normas do BNDES | 1 | BNDES12 1 |
| Mercado financeiro e de capitais | 1 | BNDES12 1 |
| Atualidades e conhecimentos gerais | 1 | CNU24 1 |
| Saúde pública (SUS) | 1 | CNU24 1 |
| Seguridade social | 1 | LIQ18 1 |

O grupo 'Outros conhecimentos específicos do cargo' (38, CNU 2024) são questões da tarde, de conhecimentos específicos dos cargos de cada bloco, que não são a área do Gabriel; não as classifiquei por tópico. Auditoria e controle interno (30, Transpetro 2016 e Liquigás 2018) não faz parte do edital de TI. Economia do CNU (14) e Políticas públicas (11) ficaram fora pelo mesmo motivo de escopo, mas podem entrar se o edital 2026 incluir.

## Incertezas e limites

- **Amostra.** 12 concursos e 403 questões; cada tópico tem de 1 a 24 questões. Diferença de 1 ou 2 questões entre tópicos não significa nada.
- **Viés do corpus.** Cadernos de TI, Administração, Auditoria e CNU. Quase nenhuma prova fiscal da Cesgranrio. Direito Tributário, Direito Constitucional e Contabilidade Pública estão sub-representados; para essas disciplinas o edital manda mais do que a frequência.
- **Concursos grandes pesam como um só.** Orçamento público tem 20 questões e Transparência tem 10, mas quase todas do CNU 2024. Usei a coluna 'Concursos' como medida de regularidade.
- **Banca diferente.** A Sefaz-BA 2022 é FGV. Entrou na contagem de frequência (é o edital mais próximo da área), mas não no padrão de estilo Cesgranrio. Ver `docs/padrao-cesgranrio-geral.md`, onde as duas bancas aparecem separadas.
- **Questões anuladas.** Pelo gabarito, a Sefaz-BA 2022 anulou questões gerais (Q9 e Q20) e a Q50 da TI. Contei as questões mesmo assim, porque o tema vale como frequência.
- **Classificações limítrofes.** CNU bloco 7 tarde Q16 (governo eletrônico) foi para Direito Administrativo, transparência e governo digital. CHESF 2012 Q40 foi para Direito Tributário. Transpetro 2016 Q42 (CIDE) foi para espécies tributárias. Liquigás Q44 a Q50 (TCU e controle) foram para Controle da Administração, perto de auditoria. IPEA Políticas Públicas, questões de gênero e violência, foram para Igualdade e direitos humanos. Economia micro e macro só foi contada dos cadernos BNDES 2012 e Transpetro 2016, pois o edital da Sefaz-BA 2022 TI não tem Economia.
- **Extração.** Alguns enunciados saíram truncados, com ruído de marca d'água ou sem alternativas (figuras). Classifiquei pelo enunciado. O caderno IPEA de Desenvolvimento de Sistemas teve 69 questões detectadas, e BNDES 2012 teve duas sem a alternativa E (Q64 e Q67).
- **Textos-base.** Nas provas de Português da Cesgranrio, os textos-base ficam fora do bloco da questão que extraí; contei só pelo comando e pelas alternativas.
- **Gabaritos.** Os dois PDFs corrompidos (gabarito_bndes_03_mar_2013 e gabarito_definitivo) não foram lidos. Os gabaritos da CHESF 2012 cobrem só as provas de técnico, não a prova de Administração; as respostas dela não foram conferidas.
- **Cadernos que faltam.** Os cadernos de Administração e Finanças da Sefaz-BA 2022 e todos os de outras áreas estão fora do zip.
- **Distribuição de letras do gabarito.** Não calculei.
