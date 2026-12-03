# Governança de TI (parte 3)

*Texto de estudo elaborado para preparação, a conferir com a bibliografia. Não é o edital.*

Esta é a parte 3 do tópico de governança de TI: continuidade de negócios e de serviços (BIA, RTO e RPO), gestão de serviços e de portfólio e noções das normas ISO/IEC 20000 e ISO/IEC 27001. A parte 1 trata de conceitos de governança, ISO/IEC 38500, BSC, PETI, PDTI e COBIT; a parte 2, de ITIL, níveis de serviço e gestão de riscos.

## Continuidade de negócios e de serviços

Continuidade de negócios é a capacidade de a organização continuar a entregar produtos e serviços em níveis aceitáveis após um incidente disruptivo. A norma ISO 22301 especifica requisitos para um sistema de gestão de continuidade de negócios. A continuidade de serviços de TI (ITSCM no ITIL v3) é a parte voltada aos serviços de TI, e é derivada das necessidades do negócio. Planos usuais: plano de continuidade de negócios (PCN), plano de continuidade operacional, plano de recuperação de desastres (PRD, DRP) e plano de gerenciamento de crises.

A análise de impacto nos negócios (BIA, Business Impact Analysis) identifica os processos críticos, os impactos de sua interrupção ao longo do tempo (financeiros, legais, de imagem) e os recursos de que dependem, e é a base para definir as prioridades e as metas de recuperação. Essas metas são: RTO (Recovery Time Objective), o tempo-alvo máximo para restaurar um serviço ou processo após a interrupção; RPO (Recovery Point Objective), o ponto no tempo até o qual os dados devem ser recuperáveis, ou seja, a perda máxima de dados aceitável medida em tempo; e MTPD (Maximum Tolerable Period of Disruption, também chamado MTD), o tempo máximo de interrupção que a organização suporta antes de danos inaceitáveis. O RTO deve ser menor que o MTPD. O RTO determina a arquitetura de recuperação (quão rápida deve ser), e o RPO determina a frequência de cópia ou replicação de dados.

Exemplo verificado. Um sistema tem RPO de 4 horas e RTO de 2 horas. Uma falha ocorre às 14h30, a última cópia válida é de 12h00, e o serviço volta às 17h00. A perda de dados é de 2,5 horas, menor que o RPO de 4 horas, então a meta de RPO foi atendida. A indisponibilidade é de 2,5 horas, maior que o RTO de 2 horas, então a meta de RTO não foi atendida. Um RPO próximo de zero exige replicação contínua ou síncrona, e não apenas backups noturnos.

O ITIL v3 descreve opções de recuperação em ordem crescente de velocidade e custo: não fazer nada, solução de contorno manual, acordo recíproco, recuperação gradual (cold standby, instalações com pouca infraestrutura pronta e recuperação mais lenta), recuperação intermediária (warm standby), recuperação rápida (hot standby, com infraestrutura pronta e recuperação em tempo curto) e recuperação imediata (espelhamento, com sistemas redundantes operando em paralelo). Os tipos de backup são completo (todos os dados), incremental (apenas o que mudou desde o último backup de qualquer tipo) e diferencial (o que mudou desde o último completo). Backups devem ser testados, pois um backup sem teste de restauração não garante a recuperação.

## Capacidade, disponibilidade e gestão financeira de serviços

O gerenciamento de capacidade (ITIL v3, Desenho de Serviço) garante que a capacidade de TI atenda às demandas atuais e futuras de forma econômica. Ele atua em três subprocessos: capacidade de negócio (traduz necessidades futuras do negócio em requisitos), capacidade de serviço (entende o desempenho dos serviços) e capacidade de componente (entende a utilização de cada componente de infraestrutura). O gerenciamento de disponibilidade garante que os serviços atendam às metas de disponibilidade acordadas. Seus indicadores clássicos são o MTBF (tempo médio entre falhas, que mede a confiabilidade), o MTRS ou MTTR (tempo médio para restaurar o serviço, que mede a facilidade de recuperação) e o MTBSI (tempo médio entre incidentes do sistema, que soma o tempo de operação e o de restauração). A confiabilidade se refere a quanto tempo o serviço opera sem falhar, a manutenibilidade, a quão rápido é restaurado, e a disponibilidade combina os dois efeitos.

Quando se usa a razão entre o tempo médio operando e o ciclo total, a disponibilidade é MTBF / (MTBF + MTTR). Exemplo verificado: com MTBF de 990 horas e MTTR de 10 horas, a disponibilidade é 990 / 1.000 = 99%. Reduzir o MTTR (melhor monitoramento, automação da recuperação, redundância) ou aumentar o MTBF (qualidade, manutenção preventiva) eleva a disponibilidade. O gerenciamento financeiro de serviços de TI cobre a contabilidade (conhecer os custos de prestar os serviços), o orçamento (planejar e controlar a receita e as despesas) e a cobrança ou tarifação (chargeback, repasse dos custos aos clientes, quando adotada). A TI como centro de custo, de serviço ou de lucro é uma decisão organizacional e afeta a forma de cobrança.

## Gestão de serviços e de portfólio

Gerenciamento de portfólio de serviços (ITIL v3, estratégia de serviço) gerencia o conjunto de todos os serviços do provedor, em três faixas: o pipeline (serviços em análise ou desenvolvimento), o catálogo de serviços (serviços ativos, disponíveis para os clientes) e os serviços aposentados (retirados). O portfólio apoia decisões de investimento ao mostrar valor, custo e risco de cada serviço. O catálogo é, portanto, um subconjunto do portfólio, e a visão do cliente costuma ser do catálogo. No ITIL 4, o gerenciamento de portfólio e o gerenciamento do catálogo de serviços são práticas que sustentam essas decisões.

Gerenciamento de portfólio de projetos de TI seleciona, prioriza, equilibra e acompanha o conjunto de projetos e programas de acordo com a estratégia, o valor esperado, o risco e a capacidade de recursos. A seleção usa critérios como alinhamento estratégico, retorno, risco, dependências e disponibilidade de pessoal. O PMO costuma apoiar a consolidação do portfólio. O Val IT, incorporado ao COBIT 5, trata do valor dos investimentos de TI. Portfólio de TI (ativos e investimentos) não é o mesmo que portfólio de serviços, e a banca pode confundir os termos.

## Noções de ISO/IEC 20000 e ISO/IEC 27001

A ISO/IEC 20000-1 especifica requisitos para um sistema de gestão de serviços (SMS, Service Management System) de um provedor de serviços, em edições de 2005, 2011 e 2018. É certificável: uma organização pode ser auditada e certificada, o que não ocorre com o ITIL, que é um conjunto de práticas e não uma norma certificável para organizações (as certificações do ITIL são de pessoas). A ISO/IEC 20000 é compatível com o ITIL, mas é um padrão de requisitos (o que fazer), enquanto o ITIL traz orientação de como fazer. A edição de 2018 segue a estrutura de alto nível comum às normas de sistemas de gestão da ISO, com cláusulas de contexto, liderança, planejamento, apoio, operação, avaliação de desempenho e melhoria.

A ISO/IEC 27001 especifica requisitos para um sistema de gestão de segurança da informação (SGSI), com foco em confidencialidade, integridade e disponibilidade da informação. Também é certificável. Exige a análise e o tratamento de riscos de segurança, a definição de controles e a declaração de aplicabilidade, que justifica os controles do anexo A incluídos e excluídos. A ISO/IEC 27002 é o guia de práticas para os controles de segurança, e a ISO/IEC 27005 trata da gestão de riscos de segurança. A edição de 2013 da 27001 tem anexo com 114 controles em 14 domínios; a edição de 2022 reorganizou os controles em 93, em quatro temas (organizacionais, de pessoas, físicos e tecnológicos). A banca costuma cobrar o objetivo e a natureza das normas, e não o detalhamento dos controles. [conferir na fonte]

## O que a banca costuma cobrar

Costumam aparecer: BIA, RTO e RPO, com interpretação de cenário; diferença entre PCN e plano de recuperação de desastres; tipos de site de contingência (cold, warm e hot) e de backup; diferença entre portfólio de serviços e catálogo de serviços; diferença entre ITIL, COBIT e as normas ISO; e o fato de o ITIL não ser certificável para organizações, mas a ISO/IEC 20000 e a ISO/IEC 27001 serem.

## Pegadinhas comuns

- Dizer que o RPO mede tempo de recuperação do serviço: isso é o RTO; o RPO mede a perda de dados em tempo.
- Dizer que o RTO pode ser maior que o MTPD: o RTO deve ser menor.
- Dizer que o backup incremental copia tudo o que mudou desde o último completo: isso é o diferencial.
- Dizer que o catálogo de serviços é maior que o portfólio: o catálogo é uma parte do portfólio.
- Dizer que a ISO/IEC 27001 trata de serviços de TI: ela trata de segurança da informação; serviços são da ISO/IEC 20000.
- Dizer que o ITIL é certificável para organizações: as certificações do ITIL são de pessoas.
- Confundir requisitos (norma ISO: o que fazer) com orientação de boas práticas (ITIL: como fazer).

## Resumo para revisão

- BIA define prioridades; RTO: tempo de restauração; RPO: perda máxima de dados em tempo; RTO menor que MTPD.
- Opções de recuperação: cold, warm, hot e espelhamento; backups completo, incremental e diferencial.
- Portfólio de serviços: pipeline, catálogo e aposentados.
- Portfólio de projetos é selecionado por alinhamento, valor, risco e recursos.
- ISO/IEC 20000: gestão de serviços; ISO/IEC 27001: segurança da informação; ambas certificáveis.

## Para conferir

- ISO 22301, *Security and resilience, Business continuity management systems, Requirements*.
- ISO/IEC 20000-1:2018, *Information technology, Service management, Service management system requirements*.
- ISO/IEC 27001 (edições de 2013 e 2022) e ISO/IEC 27002.
- AXELOS. *ITIL Service Design* (v3, edição 2011), sobre continuidade de serviços de TI.
- Quantidade de controles do anexo da ISO/IEC 27001 em cada edição. [conferir na fonte]
