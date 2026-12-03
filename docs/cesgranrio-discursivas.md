# Análise das provas discursivas e redações do material do Gabriel

Autor: Analista 3 (frente discursiva, redação, dissertativa e critérios de correção). Data da análise: 03/12/2026.

Convenções deste documento:
- **[PROVA]** é evidência lida nos arquivos do zip (texto extraído de PDF).
- **[EDITAL]** é evidência de edital, lida no zip ou baixada de fonte oficial (URL citada).
- **[WEB]** é informação de fonte pública fora do zip (URL e data de acesso citadas). Quando a fonte é blog ou curso, está dito.
- **[SUGESTÃO]** é opinião minha, sem evidência direta.
- Nada aqui reproduz prova inteira. Os enunciados estão parafraseados.

## 1. Resumo do que foi encontrado

1. **Dos cerca de 60 arquivos, só 12 têm parte discursiva ou de redação** (contando duas cópias duplicadas e o edital), e nenhum traz gabarito comentado ou espelho de correção dentro do zip. Só o edital da Sefaz-BA 2022 traz regras de avaliação da discursiva.
2. **O achado mais valioso está na própria Sefaz-BA 2022 (banca FGV).** O caderno de Agente de Tributos Estaduais, área Tecnologia da Informação, tem a discursiva real da área do Gabriel: uma questão sobre Business Intelligence (data warehouse de Kimball, modelagem multidimensional, OLAP), 25 linhas, 25 pontos. Pelo site da FGV foi possível baixar o **espelho de correção oficial** (publicado em 01/09/2022), que mostra como os 25 pontos foram distribuídos. Está resumido na seção 4.
3. **A Cesgranrio, no material, aparece em cinco documentos com discursiva:** BNDES 2012 (5 questões de Administração), EPE 2006 (redação sobre tema geral), CFC/Previc 2022 (2 dissertativas técnicas) e quatro provas do CNU 2024 (Blocos 1, 2, 6 e 7, manhã, uma dissertativa técnica de 35 a 40 linhas cada). Para os critérios da Cesgranrio há o edital do CNU 2024 (baixado do gov.br, ver seção 5).
4. **Não encontrei na Cesgranrio uma "redação com textos de apoio, informações de apoio e comando" corrigida em cinco blocos de 0 a 2.** O que existe: (a) redação com apoio curto e comando (EPE 2006), (b) dissertativas técnicas com texto/gráfico de apoio e tópicos obrigatórios (CNU 2024), (c) a redação do CNU 2024 Bloco 8 (nível intermediário), cujo edital lista **cinco critérios**, sem pesos publicados. O modelo de cinco blocos de 0 a 2 do Gabriel é compatível com isso, mas é uma construção (ver `docs/criterios-redacao-proposta.md`).
5. **Dois modelos de correção convivem na evidência.** FGV (Sefaz 2022): quase todos os pontos em **itens de conteúdo esperado** (lista de pontos que o aluno precisa citar, com crédito parcial). Cesgranrio (CNU 2024): **50% conhecimentos específicos e 50% uso do idioma** (ortografia, gramática, estrutura, coerência, coesão), com zero em conhecimento anulando a avaliação do idioma.
6. **A banca da Sefaz-BA 2026 não está confirmada em nenhum documento do zip.** O edital de 2022 foi da FGV. O CLAUDE.md do projeto assume Cesgranrio. Convém o corretor do site ser configurável entre os dois modelos.

## 2. Arquivos com discursiva ou redação (visão geral)

O detalhe de cada arquivo está em `docs/inventario-provas.md`. Resumo:

| Arquivo | Banca / órgão / ano | Tipo | Tamanho e pontos |
|---|---|---|---|
| `tecnologia_da_informacao.txt` | FGV, Sefaz-BA, 2022, Agente de Tributos Estaduais, TI | técnica (BI) | 25 linhas, 25 pontos, mínimo 13 |
| `administracao_tributaria.txt` | FGV, Sefaz-BA, 2022, Agente de Tributos, Administração Tributária | técnica de caso (ICMS, DIFAL) | 25 linhas, 25 pontos |
| `edital_de_abertura_para_publicacao_22-02-25_0.txt` | SAEB/Sefaz-BA, edital 001/2022 | regras da discursiva | itens 9.4 e 11 |
| `bloco_2_tecnologia_dados_e_informacao_manha.txt` | Cesgranrio, CNU 2024, Bloco 2 | dissertativa técnica (dados, SGBD) | 35 a 40 linhas, 100 pontos |
| `bloco_1_infraestrutura_exatas_e_engenharia_manha.txt` (e `cesgranrio-2024-cnu-bloco-1-...-manha-prova.txt`) | Cesgranrio, CNU 2024, Bloco 1 | dissertativa técnica (Estatuto da Cidade) | 35 a 40 linhas, 100 pontos |
| `bloco_6_setores_economicos_e_regulacao_manha.txt` | Cesgranrio, CNU 2024, Bloco 6 | dissertativa técnica de caso (orçamento) | 35 a 40 linhas, 100 pontos |
| `bloco_7_gestao_governamental_e_administracao_publica_manha.txt` (e `cesgranrio-2024-cnu-bloco-7-...-manha-prova.txt`) | Cesgranrio, CNU 2024, Bloco 7 | dissertativa com dois textos de apoio (política pública) | 35 a 40 linhas, 100 pontos |
| `19.txt` | Cesgranrio, Prova 19, jan/2006, Técnico Nível Superior, TI (órgão EPE, deduzido do enunciado) | redação sobre tema geral | 25 a 30 linhas |
| `prova_dissertativa.txt` | Cesgranrio, BNDES, edital 01/2012, Profissional Básico, Administração, 2ª fase | 5 questões discursivas | 10 pontos cada |
| `cesgranrio-2022-cfc-auditor-independente-previc-prova.txt` | Cesgranrio, CFC (Exame para auditor independente na Previc), 02/09/2022 | 2 dissertativas técnicas | 15 a 30 linhas, 25 pontos cada |

Arquivos que **não** têm discursiva (confirmado por busca): provas objetivas do IPEA 2023/2024 (a Cesgranrio aplicou discursiva no IPEA, segundo blogs [WEB], mas os PDFs do zip são só objetivos), Banco da Amazônia 2024, Transpetro 2016 e 2023, Liquigás 2018, CHESF 2012, provas de 2013 (IBGE), `prova_objetiva.txt` (BNDES 2012, 1ª fase), blocos tarde do CNU 2024 e todos os gabaritos. As ocorrências de "redação" nessas provas são questões de português sobre redação oficial.

Dois PDFs corrompidos (gabaritos) não foram lidos; gabaritos são objetivos e estão fora desta frente.

## 3. Análise por documento

### 3.1 Sefaz-BA 2022, Agente de Tributos Estaduais, TI (FGV) [PROVA] [EDITAL]

- **Formato.** Uma questão discursiva ao final do caderno, depois de 70 objetivas. O caderno dá 25 linhas numeradas (rascunho) e a resposta definitiva vai à mão para a "folha de textos definitivos". Tempo total de 6 horas para tudo, com saída permitida a partir de 3 horas.
- **Tipo.** Técnica de conteúdo específico (edital 9.4: "uma questão discursiva versando sobre o conteúdo específico de acordo com a área escolhida").
- **Enunciado.** Um **preâmbulo** de 3 linhas definindo BI e citando DW, modelagem multidimensional e OLAP, com **referência bibliográfica adaptada** (Kimball e Ross, *The Data Warehouse Toolkit*, 3ª ed., 2013). Depois "Considerando o preâmbulo, responda aos itens a seguir" e **três itens numerados**:
  1. identificar os elementos centrais do modelo arquitetural de DW de Kimball;
  2. apresentar e descrever as características dos modelos multidimensionais suportados;
  3. apresentar três características do processamento OLAP.
- **Verbos de comando:** identifique, apresente, descreva, apresente (três). Não há texto de apoio longo, nem "informações de apoio", nem limite mínimo explícito além das 25 linhas disponíveis.
- **Observação sobre o conteúdo.** O assunto é Kimball clássico (bottom-up, data marts, ETL, modelo estrela, OLAP). Está no Anexo I do edital, em "Business Intelligence (BI): Modelagem de Dados Multidimensional. Conceitos de Data Warehouse, ETL e OLAP. Conceitos de DataMart e Data Mining. Conceitos de Big Data".

### 3.2 Sefaz-BA 2022, Administração Tributária (FGV) [PROVA]

Questão de **caso** em 3 itens: situação hipotética de empresa optante do Simples Nacional autuada por diferencial de alíquota do ICMS, impugnação ao CONSEF. Itens: (1) em que consiste o DIFAL; (2) decisão do STF e seus argumentos; (3) recurso cabível, prazo e órgão. Rodapé com observação ("considerar a legislação tributária do Estado da Bahia, a legislação geral e a jurisprudência"). 25 linhas, 25 pontos. Serve de **modelo de estrutura** (caso curto + itens numerados), embora o conteúdo seja tributário, não de TI.

### 3.3 Sefaz-BA 2022, Administração e Finanças (espelho apenas)

O caderno não está no zip (só o gabarito objetivo). O espelho oficial mostra itens "definir primeira medida", "definir renúncia de receitas", "medidas alternativas", o que indica questão de responsabilidade fiscal (renúncia de receita). É inferência minha a partir do espelho. 25 pontos.

### 3.4 CNU 2024, blocos 1, 2, 6 e 7, prova da manhã (Cesgranrio) [PROVA] [EDITAL]

Aplicadas em 18/08/2024. A manhã tem 20 objetivas de conhecimentos gerais e **uma dissertativa por bloco**, em 2h30 no total, **comum a todos os cargos do bloco**. Vale 100 pontos e entra com peso 0,2 na nota final (20 de 100 pontos) segundo a tabela de notas do edital do Bloco 2 (capítulo 7) [EDITAL].

Todas pedem "texto dissertativo contínuo de 35 a 40 linhas" e terminam com "(Valor total: 100,0 pontos)". O enunciado combina **material de apoio + lista de tópicos obrigatórios**:

| Bloco | Apoio | Tópicos que o texto deve cobrir (paráfrase) |
|---|---|---|
| 2, Tecnologia, Dados e Informação | trecho do Censo Escolar (Inep) e um gráfico de matrículas por rede | adequação do gráfico ao objetivo; por que o eixo vertical começa em zero e o impacto de outro valor; por que não é obrigatório guardar a coluna de total num SGBD relacional; justificativa para talvez guardar; operação SQL que calcularia o total automaticamente a cada inserção |
| 1, Infraestrutura, Exatas e Engenharia | caso de órgão federal que vai produzir guia para municípios de até 40 mil habitantes | Estatuto da Cidade: direito de preempção (quatro áreas), operações urbanas consorciadas (dois itens do plano), estudo de impacto de vizinhança (aspectos e duas questões), plano diretor (finalidade, abrangência, prazo de revisão, quatro condições de obrigatoriedade) |
| 6, Setores Econômicos e Regulação | gráfico de série de orçamento discricionário e três contratos exemplificados | tratamento orçamentário e financeiro de cada contrato no encerramento do exercício, duas ações do ordenador de despesa que geram risco de responsabilização, medidas de mitigação |
| 7, Gestão Governamental e Administração Pública | **Texto 1** (notícia sobre letalidade prisional) e **Texto 2** (quatro gráficos do CNMP) | papel do agente penitenciário como burocrata de nível de rua; dois aspectos de cada dimensão (estrutural e individual) da implementação; contribuição do controle interno; contribuição do controle externo |

Padrões de comando: **"elabore um texto dissertativo contínuo de 35 a 40 linhas em que sejam abordados os seguintes aspectos"** (Bloco 2), "indique, com o adequado fundamento", "aponte, com o adequado fundamento", "aborde fundamentadamente", "cite quatro", "apresente", "caracterize", "analise". Contagens explícitas ("cite quatro áreas", "dois itens") são frequentes e funcionam como **itens verificáveis**, o que aproxima a Cesgranrio do estilo de lista de pontos esperados da FGV.

O Bloco 2 é o mais próximo da área do Gabriel: a dissertativa mistura **visualização de dados e banco de dados relacional**, não BI no sentido de DW. O gabarito comentado dessa questão não está no zip e não achei o padrão de resposta oficial na web (a busca devolveu só materiais de cursinho e um e-book de prova comentada, que não verifiquei).

### 3.5 EPE, Prova 19, janeiro de 2006, Técnico Nível Superior, TI (Cesgranrio) [PROVA]

O caderno cita a Fundação Cesgranrio e a Prova 19 de janeiro de 2006. O órgão não está na capa; deduzi **EPE (Empresa de Pesquisa Energética)** porque a redação pergunta o que o candidato, "como futuro funcionário da EPE", fará para contribuir. Estrutura da redação, que é o **único exemplo do material no formato "apoio curto + comando"**:

1. um parágrafo de apoio descrevendo a missão da EPE (com URL de fonte);
2. a pergunta-comando: de que modo efetivo você, como futuro funcionário, pretende contribuir profissionalmente para a melhoria da qualidade de vida da população;
3. instruções: texto dissertativo, em prosa, **mínimo de 25 e máximo de 30 linhas**, **dar título**, respeitar a norma culta, caneta azul ou preta.

Pontuação da redação e critérios não constam do caderno. É uma redação **institucional/profissional**, não um tema social amplo. Útil como modelo de forma, de 2006 (pode ter mudado).

### 3.6 CFC / Previc, 02/09/2022 (Cesgranrio) [PROVA]

Exame de qualificação técnica para auditor independente. 25 objetivas (2 pontos) e **2 dissertativas de 25 pontos cada** (total 100). Tempo de 4 horas. Cada questão usa "elabore um texto, de 15 a 30 linhas, de forma fundamentada, apresentando o que deve conter..., especificando as seguintes condições" seguido de **quatro marcadores** (Questão 26) ou "elabore um relatório... contendo: títulos dos parágrafos... principais conteúdos de cada parágrafo" (Questão 27). A 26 tem um trecho de notícia como apoio. A faixa pedida é de **15 a 30 linhas**, ampla. Sem critérios publicados no caderno.

### 3.7 BNDES 2012, Profissional Básico, Administração, 2ª fase (Cesgranrio) [PROVA]

Prova exclusivamente discursiva: **5 questões de 10 pontos**, 4 horas, saída só após 1 hora. Cada questão se divide em itens com **pontuação impressa por item**: Q1 (5+5), Q2 (4+6), Q3 (2+4+4, cálculo com Demonstração do Resultado), Q4 (5+5), Q5 (4+6). Verbos: conceitue, cite e explique, classifique, explique, apresente (número exato de itens, como "3 características", "5 curvas"), calcule e explique. Há citação de livro ou texto como apoio nas Q1, Q2 e Q5. O espaço de resposta é pautado e **não há limite de linhas declarado**. O valor por item informado ao candidato é o mais próximo, na Cesgranrio, de um espelho por item.

### 3.8 Edital do CNU 2024, Blocos 2 e 8 (baixados do gov.br) [EDITAL]

Fontes: <https://www.gov.br/gestao/pt-br/concursonacional/editais/edital_bloco2_versaoretificada09ago2024.pdf> e <https://www.gov.br/gestao/pt-br/concursonacional/editais/edital_bloco8_versaoretificada09ago2024.pdf>, lidos em 03/12/2026. Detalhes na seção 5.

## 4. O que o espelho oficial da Sefaz-BA 2022 mostra sobre a pontuação

Fonte: **Espelhos para as Provas Discursivas**, publicados pela FGV em 01/09/2022, <https://conhecimento.fgv.br/sites/default/files/concursos/saebba2022_espelhos_discursivas.pdf> (acessado em 03/12/2026) [WEB, oficial].

### 4.1 Tecnologia da Informação (a do Gabriel), 25 pontos

O espelho é uma **lista de itens com escala de crédito parcial**, sem nenhuma linha de pontuação para fluência, coerência ou gramática:

| Item do espelho | Máximo | Escala de crédito |
|---|---|---|
| A1 identificar as arquiteturas top-down e bottom-up | 2,5 | 0, 1, 2, 2,5 |
| A2 caracterizar a arquitetura de Kimball como bottom-up | 2,5 | 0, 1, 2, 2,5 |
| A3 explicar a necessidade de ferramentas ETL | 2,5 | 0, 1, 2, 2,5 |
| A4 apresentar o modelo estrela e citar que é usado (texto do espelho truncado) | 5,0 | 0 a 5, de 1 em 1 |
| B1 apresentar os modelos estrela e floco de neve | 5,0 | 0 a 5, de 1 em 1 |
| B2 apresentar as características do modelo | 2,5 | 0, 1, 2, 2,5 |
| C apresentar ao menos três características do processamento OLAP | 5,0 | 0 a 5, de 1 em 1 |
| **Total** | **25** | |

Leitura:
- Item 1 do enunciado (elementos centrais) vale 12,5, item 2 vale 7,5 e item 3 (OLAP) vale 5. Os pesos refletem o **volume de conteúdo esperado**, não a ordem das perguntas.
- O espelho cobra **além do literal da pergunta**: pede contrastar top-down e bottom-up e citar ETL, que o enunciado não pede explicitamente. É um padrão: **o espelho é mais amplo que o enunciado**. Quem responde só o que foi literalmente perguntado perde pontos. Vale como lição para o corretor do site: o aluno deve ser estimulado a antecipar conceitos adjacentes.
- O crédito parcial é grosseiro (degraus de 1 ponto ou 0,5). Um item de 5 pontos "apresentar ao menos três características" paga até 5 em passos de 1: [SUGESTÃO] provavelmente uma característica correta rende cerca de 1 a 2, e são necessárias quatro ou cinco para o máximo, ou a qualidade da descrição pesa. Não dá para saber pelo espelho.
- O edital diz que se considera "fluência e coerência da exposição" (item 11.5), mas o espelho **não tem item para isso**. [SUGESTÃO] Provavelmente a linguagem entra como filtro (nota zero se não articulado, abordagem incorreta) ou como critério de desempate dentro do degrau. Não há como confirmar. Isso fundamenta a recomendação de, no modo técnico, o corretor do site atribuir a maior parte da nota ao conteúdo.

### 4.2 Administração Tributária, 25 pontos [WEB, mesmo arquivo]

Item 1 (DIFAL): 0 a 5. Item 2 (decisão do STF): 0 a 4. Três argumentos do STF, de 0 a 2 cada (total 6). Recurso (voluntário, com dispositivo do Código Tributário do Estado da Bahia): 0 a 4. Prazo (10 dias da intimação): 0 a 3. Órgão (Câmaras do CONSEF): 0 a 3. Total 25. O espelho cita **artigos de lei específicos**, o que mostra que **citar o dispositivo certo vale pontos**. Isso apoia o critério de repertório normativo na proposta.

### 4.3 Administração e Finanças, 25 pontos [WEB]

Seis itens: duas medidas (5+5), renúncia de receitas (até 6), e três itens de 3 pontos (medida correta e duas alternativas). Total 25.

### 4.4 Resultado: severidade da correção na TI [WEB]

Resultado definitivo da discursiva, Portaria SRH/SAEB nº 192, de 20/09/2022 (<https://conhecimento.fgv.br/sites/default/files/concursos/resultado_definitivo_prova_discursiva_doe_de_21.09.2022.pdf>, acessado em 03/12/2026). A lista traz só **habilitados** (nota igual ou superior a 13). Para a área TI aparecem **3 candidatos na ampla concorrência (notas 14, 15 e 20)** e 1 candidato negro (nota 20), nenhum PcD. O edital permitia corrigir até 20 provas de ampla concorrência, 5 de negros e 5 de PcD. Não sei quantas foram efetivamente corrigidas, mas é um sinal de que a correção na TI foi rigorosa: a maior nota foi 20 de 25. Na área Administração e Finanças os habilitados têm notas de 13 a 25 e muitos entre 21 e 25, ou seja, a rigidez variou por área. Os nomes dos candidatos não são reproduzidos.

## 5. Critérios de avaliação declarados

### 5.1 Sefaz-BA 2022, edital 001/2022 (FGV) [EDITAL]

- 11.5: "será considerado o grau de conhecimento sobre o tema demonstrado pelo candidato, bem como a fluência e a coerência da exposição".
- 11.6, **nota zero** se: (a) abordagem incorreta do conteúdo solicitado; (b) texto não articulado verbalmente (só desenhos, números, palavras soltas ou versos) ou fragmento escrito fora do local; (c) escrita a lápis, em parte ou no todo; (d) em branco; (e) letra ilegível.
- 11.10 e 11.11: nota de 0 a 25; **habilitado com 13 ou mais** (52%). Menos de 13 elimina (11.12).
- 11.12 c e 11.7: eliminado quem se identifica na folha de textos definitivos.
- 11.2: só são corrigidas as discursivas dos mais bem classificados nas objetivas (limite de 5 vezes as vagas, no máximo 20 para ampla concorrência na TI, pela tabela do item 11.2).
- 4ª retificação (04/04/2022, <https://conhecimento.fgv.br/sites/default/files/concursos/retificacao_do_edital_de_abertura_de_inscricoes_peso_pontuacao_doe_de_06.04.2022.pdf>): objetivas valem até 175 pontos. A discursiva, 25 de 200, pesa **12,5%** da nota total.
- Não há regra de penalidade por número de linhas, nem de mínimo de linhas, nem de cópia. O edital tampouco fala de ortografia ou gramática como critério separado.

### 5.2 CNU 2024, edital 02/2024, Bloco 2 (Cesgranrio) [EDITAL, oficial]

Itens 7.1.2.6 a 7.1.2.9 do edital, versão retificada de 09/08/2024:

- Uma questão dissertativa por bloco, **100 pontos**, caráter eliminatório e classificatório; **nota zero na discursiva elimina**.
- O número de linhas esperado é "explicitado no enunciado".
- **Avaliação:** (a) **Conhecimentos específicos, 50%** do valor: "capacidade de lidar com os conceitos, as técnicas e as atividades próprias das áreas... aferindo a compreensão, o conhecimento, o desenvolvimento e a adequação desses conceitos, a conexão e a pertinência ao assunto abordado e o atendimento aos tópicos solicitados"; (b) **uso do idioma, 50%**: "proficiência na instrumentalização de conhecimentos ortográficos, gramaticais adequados à norma-padrão e textuais (introdução, desenvolvimento, conclusão, observando-se coerência e coesão)".
- **Dependência:** "Caso a questão receba nota zero quanto aos Conhecimentos Específicos, não será avaliada quanto ao uso do idioma."
- **Nota zero** se: resposta a lápis; **número de linhas inferior ao mínimo estabelecido** ou **fuga ao tema**; letra ilegível ou texto não articulado em português (desenhos, números, palavras soltas, versos). Fragmento escrito fora do local é desconsiderado.
- Eliminação se o texto for assinado ou tiver qualquer sinal de identificação.
- Correção apenas dos classificados até nove vezes as vagas (mínimo de 10 provas).
- Não há regra de desconto por linhas **excedentes**, nem penalidade explícita por cópia do apoio, no edital.

### 5.3 CNU 2024, Bloco 8, redação de nível intermediário (Cesgranrio) [EDITAL, oficial]

Fonte: edital do Bloco 8, <https://www.gov.br/gestao/pt-br/concursonacional/editais/edital_bloco8_versaoretificada09ago2024.pdf>, itens 7.1.2.6 e 7.1.2.8, lido em 03/12/2026. Cinco critérios, **sem pesos**:

1. adequação ao tema proposto;
2. adequação ao tipo de texto solicitado;
3. emprego apropriado de mecanismos de coesão (referenciação, sequenciação e demarcação das partes do texto);
4. capacidade de selecionar, organizar e relacionar de forma coerente argumentos pertinentes ao tema;
5. pleno domínio da modalidade escrita da norma-padrão (adequação vocabular, ortografia, morfologia, sintaxe de concordância, de regência e de colocação).

Nota zero se: fugir ao tipo dissertativo-argumentativo em prosa; fugir ao tema; texto não articulado em português; assinatura ou sinal de identificação; lápis. A redação vale 100 pontos (peso 0,2). Cada um dos cinco critérios do edital lembra uma "competência" do Enem, mas **o edital não informa pesos nem faixas por critério**.

### 5.4 IPEA 2024 (Cesgranrio) [WEB, blog, não verificado no edital]

Blog de cursinho (<https://voceconcursado.com.br/blog/discursiva-ipea-cesgranrio/>, acessado em 03/12/2026) afirma 50% conteúdo e 50% gramática, duas questões de 100 pontos, mínimo de 50%. É coerente com o CNU, mas não conferi no edital do IPEA. Baixa confiança.

### 5.5 FGV, critério por estrutura e por erro [WEB]

Em outro concurso da FGV (PSS/MINC, edital de 13/05/2024), o comunicado de critérios de correção da discursiva (<https://conhecimento.fgv.br/sites/default/files/concursos/comunicado-criterios-de-correcao-prova-discursiv.pdf>, arquivo datado de 23/08/2024) usa 30 pontos: **estrutura textual global** 18 (abordagem do tema 9, progressão textual 9) e **correção gramatical** 12 (seleção vocabular 8 com dedução de 0,5 por erro, norma culta 4 com 0,2 por erro). Não é da Sefaz-BA e não prova que a Sefaz usaria isso, mas mostra o **estilo FGV de descontar por erro contado** e de separar abordagem do tema de progressão textual.

## 6. Cesgranrio e FGV em comparação

| Aspecto | FGV Sefaz-BA 2022 (TI) | Cesgranrio CNU 2024 | Cesgranrio outros (EPE 2006, CFC 2022, BNDES 2012) |
|---|---|---|---|
| Quantas | 1 questão | 1 questão por bloco | 5 (BNDES), 2 (CFC), 1 redação (EPE) |
| Tamanho | 25 linhas disponíveis | 35 a 40 linhas, mínimo obrigatório | 25 a 30 (EPE), 15 a 30 (CFC), sem limite (BNDES) |
| Apoio | preâmbulo curto com referência | texto, notícia e/ou gráficos | parágrafo curto (EPE), notícia (CFC), citação (BNDES) |
| Comando | "responda aos itens" com 3 itens numerados | "elabore texto dissertativo contínuo... abordando os aspectos" + tópicos | item a, b com valor impresso (BNDES), marcadores (CFC) |
| Pontuação | 25, mínimo 13 | 100 (peso 0,2), zero elimina | 10 por questão, 25 por questão |
| Critério de língua | "fluência e coerência" sem item no espelho | 50% uso do idioma | não declarado no caderno |
| Penalidade por linhas | não declarada | abaixo do mínimo: zero | não declarada |

## 7. O que é mais útil como referência para a área TI da Sefaz-BA

Em ordem de utilidade:

1. **Sefaz-BA 2022 TI (BI) e o espelho:** a única discursiva real da prova e da área. Mostra formato, tamanho (25 linhas), estilo do comando (preâmbulo + itens) e distribuição de pontos. É também a evidência de que o tema de 2022 foi **BI/DW**. Alta relevância.
2. **CNU 2024 Bloco 2:** é Cesgranrio e de TI/dados, com apoio gráfico e tópicos obrigatórios. É o melhor molde caso a banca de 2026 seja a Cesgranrio. Alta relevância.
3. **Edital do CNU, Bloco 2 (7.1.2.8):** é a descrição oficial mais clara que a Cesgranrio dá do que corrige. Alta relevância para o corretor.
4. **CNU Bloco 7 e Bloco 6:** mostram o formato "apoio longo + tópicos" e **temas de gestão pública, controle interno, riscos e responsabilização**, que podem aparecer em governança de TI e contratações. Média relevância.
5. **Sefaz-BA 2022 Administração Tributária:** modelo de caso curto com itens. Baixa relevância temática, média para forma.
6. **CFC/Previc 2022:** modelo de dissertativa com marcadores e relatório estruturado. Baixa relevância temática.
7. **BNDES 2012 e EPE 2006:** referência de forma (pontuação por item, redação institucional). Baixa relevância; 2006 e 2012 são antigos.

### Temas que costumam aparecer (somente com base nas provas disponíveis)

- TI da Sefaz 2022: **Business Intelligence, DW de Kimball, modelagem multidimensional, OLAP**. Um único dado: não permite inferir recorrência.
- CNU 2024 Bloco 2: **visualização de dados** (adequação do gráfico, eixo, escala) e **modelagem relacional** (atributo derivado, normalização, SQL automatizado).
- CNU 2024 em geral: **casos práticos** de gestão pública (orçamento, controle, política pública, estatuto legal) com exigência de **fundamentação normativa** e de **quantidades fechadas** ("cite quatro").
- Não encontrei na Sefaz-BA 2022 discursiva de TI sobre segurança, LGPD, governança ou contratações. Esses temas estão no edital (ou em editais de CNU) e são plausíveis, mas **são hipóteses**. Ver `docs/temas-discursivas-ti.md`.

## 8. Limites e o que não foi encontrado

- Nenhum espelho, padrão de resposta ou correção comentada de **dissertativa da Cesgranrio** no zip. Também não achei o padrão oficial do CNU 2024 na web (busca de 03/12/2026).
- Nenhuma discursiva do IPEA no zip. Os dados do IPEA vêm só de blog.
- Os pesos dos cinco critérios da redação do Bloco 8 do CNU não são publicados no edital.
- O espelho da Sefaz-BA 2022 TI tem um item com descrição truncada (A4). O significado exato de "citar que é usado" é provavelmente "o modelo estrela é usado nos data marts", mas é inferência.
- Não há evidência de penalidade por **cópia dos textos de apoio**, por **linhas excedentes** nem por **ausência de título** em nenhuma das bancas. O CLAUDE.md já adota penalidade por cópia na redação do site; é convenção do app, não regra de banca.
- A discursiva de 2022 da TI foi feita por FGV. Se a banca de 2026 for outra, o formato pode mudar.
- A pasta traz só um ano (2022) de Sefaz. Duas edições de TI reais não existem na amostra.

## 9. Fontes consultadas na web (acesso em 03/12/2026)

- FGV, página do concurso Sefaz/SAEB 2022: <https://conhecimento.fgv.br/concursos/saebba22>
- FGV, espelhos das discursivas Sefaz/SAEB 2022 (01/09/2022): <https://conhecimento.fgv.br/sites/default/files/concursos/saebba2022_espelhos_discursivas.pdf>
- FGV, resultado definitivo da discursiva (21/09/2022): <https://conhecimento.fgv.br/sites/default/files/concursos/resultado_definitivo_prova_discursiva_doe_de_21.09.2022.pdf>
- FGV, 4ª retificação do edital (04/04/2022): <https://conhecimento.fgv.br/sites/default/files/concursos/retificacao_do_edital_de_abertura_de_inscricoes_peso_pontuacao_doe_de_06.04.2022.pdf>
- FGV, comunicado de critérios da discursiva PSS/MINC 2024: <https://conhecimento.fgv.br/sites/default/files/concursos/comunicado-criterios-de-correcao-prova-discursiv.pdf>
- MGI, CNU 2024, edital do Bloco 2 (retificado em 09/08/2024): <https://www.gov.br/gestao/pt-br/concursonacional/editais/edital_bloco2_versaoretificada09ago2024.pdf>
- MGI, CNU 2024, edital do Bloco 8 (retificado em 09/08/2024): <https://www.gov.br/gestao/pt-br/concursonacional/editais/edital_bloco8_versaoretificada09ago2024.pdf>
- Blogs de cursinho, só como indício: <https://voceconcursado.com.br/blog/discursiva-cnu-nivel-superior/>, <https://voceconcursado.com.br/blog/redacao-cnu-bloco-8/>, <https://voceconcursado.com.br/blog/discursiva-ipea-cesgranrio/>
