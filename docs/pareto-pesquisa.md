# Pesquisa para o plano por prioridade (Pareto)

Consulta feita em 03/12/2026. Pesquisa curta, por busca na web. Notícias de cursinhos e portais de concurso não são fontes oficiais, e várias se contradizem em números. O que não foi confirmado está marcado como incerto.

## 1. O edital de 2026 já saiu?

Não. Em 30/11/2026, o portal Q Concursos ainda listava os editais como "a publicar", sem cronograma confirmado de inscrições e provas. Previsões anteriores de publicação (setembro, outubro e novembro de 2026) não se cumpriram.

Fontes:
- https://folha.qconcursos.com/n/concurso-sefaz-ba-2026-banca-contratada (notícia de 30/11/2026: edital "a publicar", sem cronograma; resumo da dispensa de licitação publicado no Diário Oficial em 28/11/2026). Consultada em 03/12/2026.
- https://concursos.estrategia.com/portal/concurso-sefaz-ba/ (matéria de 28/11/2026: edital esperado para novembro, contrato ainda a assinar). Consultada em 03/12/2026.

## 2. Qual é a banca?

Fundação Cesgranrio, pelas fontes consultadas. A escolha aparece em notícias de 22/09/2026 (informada por entidade sindical, segundo um portal) e a contratação por dispensa de licitação aparece em 27 e 28/11/2026, com vigência de 12 meses. Não foi encontrada a publicação oficial no Diário Oficial; a confirmação aqui vem de notícias. Vale conferir no Diário Oficial do Estado e no site da banca.

Fontes:
- https://folha.qconcursos.com/n/concurso-sefaz-ba-2026-banca-contratada (banca Cesgranrio, dispensa publicada em 28/11/2026). Consultada em 03/12/2026.
- https://concursos.estrategia.com/portal/concurso-sefaz-ba/ (Cesgranrio, "banca definida", linha do tempo com 22/09/2026). Consultada em 03/12/2026.
- Resultados de busca, não abertos um a um: https://www.direcaoconcursos.com.br/noticias/concurso-sefaz-ba-cesgranrio-banca, https://meusitejuridico.editorajuspodivm.com.br/2026/09/23/banca-definida-cesgranrio-sefaz-bahia-auditor-fiscal-e-agente-de-tributos-estaduais/. Consultados via busca em 03/12/2026.

## 3. Vagas e áreas

- Autorização publicada em março de 2026 com 187 vagas: 100 para Auditor Fiscal e 87 para Agente de Tributos Estaduais (antes eram 100 para o cargo de Agente). Algumas fontes ainda falam em 200 vagas, número que parece desatualizado. Incerto.
- Nenhuma fonte consultada informa se haverá a área de Tecnologia da Informação nem quantas vagas ela teria. A distribuição por área deve constar no edital. Isto é incerteza real: o plano assume que a área TI existe, como em 2022.
- Há cadastro reserva anunciado em quantidade que varia entre as fontes. Incerto.

Fontes: as mesmas da seção 2, mais https://www.estrategiaconcursos.com.br/blog/?p=97465 (título da matéria: edital previsto para setembro; 187 vagas), consultada via busca em 03/12/2026.

## 4. Concurso anterior da mesma carreira (2022)

- Edital Sefaz-BA 2022, banca FGV, Agente de Tributos Estaduais. Prova em 05/06/2022. 49 vagas no total, sendo 5 para Tecnologia da Informação, cerca de 14.987 inscritos (segundo os portais acima). Prova objetiva de 70 questões, com uma discursiva depois.
- Para a área TI: Informática 20 questões, Gestão Organizacional 8, Matemática e Raciocínio Lógico 7, todas com peso 3. Os conhecimentos gerais têm peso 2: Língua Portuguesa 7, Direito Constitucional 5, Direito Administrativo 5, Direito Tributário 5, Contabilidade Geral 5, Estatística 5, Noções de Igualdade Racial 3. Fonte primária: o próprio edital 2022 (item 10.1 e Anexo I), que está no repositório de trabalho do Gabriel. Dali vêm os pontos por disciplina usados em `prioridade.json` (fato, não estimativa).
- A prova do cargo de TI de 2022 está publicada pela FGV (https://conhecimento.fgv.br/concursos/saebba22), mas esta pesquisa não abriu o caderno para contar questões por assunto. Esse levantamento ficou com os analistas das provas.

Fontes:
- https://conhecimento.fgv.br/concursos/saebba22 (página do concurso na FGV, lista os cadernos). Consultada via busca em 03/12/2026.
- https://concursos.estrategia.com/portal/concurso-sefaz-ba/ (49 vagas, 5 em TI, 14.987 inscritos, 70 questões). Consultada em 03/12/2026.

## 5. O que pesou nas provas de TI das Sefaz e de bancas parecidas

Resultado fraco. Não existe, nas fontes encontradas, um levantamento de incidência por assunto para provas de TI da Cesgranrio, nem para a prova de TI da Sefaz-BA de 2022. O que apareceu:

- Um estudo do portal Estratégia sobre as provas de informática das Sefaz da FGV em 2022 (SEFAZ-AM e SEFAZ-BA, cargos de administração e finanças e de administração tributária, que tinham "Informática básica", não o cargo de TI) aponta três temas como os mais frequentes: Business Intelligence, edição de textos, planilhas e apresentações, e Banco de Dados. O texto acessível não trazia a contagem de questões. O cargo de TI de Agente de Tributos da Bahia foi excluído dessa análise. Fonte: https://concursos.estrategia.com/portal/tecnologia-da-informacao-temas-quentes-da-fgv-para-area-fiscal/amp/, consultada em 03/12/2026.
- Em buscas gerais, banco de dados relacionais aparece como tema recorrente em provas de TI de várias bancas, e a análise de uma prova do Cebraspe diz que alguns assuntos não são cobrados e outros são cobrados em excesso. São observações qualitativas, de bancas diferentes da Cesgranrio. Não entram como número no plano.
- Para a Cesgranrio, a busca não trouxe análise de incidência. A única base sólida disponível é a das provas da própria banca que o Gabriel enviou, que três analistas estão classificando para gerar `docs/frequencia-informatica.json` e `docs/frequencia-outras-disciplinas.json`.

## 5b. Frequência nas provas enviadas pelo Gabriel (levantamento dos analistas)

`docs/frequencia-informatica.json` (462 questões de TI em 12 provas: Sefaz-BA TI 2022 da FGV e 11 provas da Cesgranrio de 2006 a 2024) e `docs/frequencia-outras-disciplinas.json` (403 questões de 21 provas ou cadernos). Maiores em TI: Redes e segurança 127, Banco de dados 53, Sistemas operacionais, virtualização e nuvem 42 (sem tópico no catálogo), Engenharia de software 39, Linguagens e web 29 (sem tópico), Gestão de projetos 22. Só uma prova tem a estrutura do cargo-alvo (Sefaz TI 2022, que espalhou as 20 questões por quase todos os blocos, no máximo 3 por bloco), então a confiança dos pesos é no máximo média. Essas contagens são fato dos arquivos dos analistas, não desta pesquisa na web.

## 6. Como isso entra no plano

- Os pontos por disciplina são fato (edital 2022). O reparto entre os tópicos de cada disciplina parte do número de blocos do Anexo I que cada tópico cobre (estimativa, confiança baixa) e é corrigido pela frequência observada nas provas da Cesgranrio quando esses arquivos existirem. A fórmula está em `docs/prioridade-formato.md`.
- Tudo é provisório até sair o edital de 2026. Em especial: a área TI pode não existir, a lista de disciplinas e os pesos podem mudar, e a legislação cobrada também (por exemplo, o edital de 2022 cita a Lei 8.666/1993, hoje substituída em grande parte pela Lei 14.133/2021).
- Nenhuma chance de cair foi calculada. O plano usa só relevância relativa estimada.
