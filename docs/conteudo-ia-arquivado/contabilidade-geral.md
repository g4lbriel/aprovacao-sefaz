# Contabilidade Geral (parte 1: patrimônio, escrituração e demonstrações contábeis)
*Texto de estudo elaborado para preparação, a conferir com a bibliografia. Não é o edital.*

Este é o primeiro de dois arquivos de Contabilidade Geral. A parte 1 trata do patrimônio, da equação fundamental, dos regimes de competência e de caixa, do plano de contas, da escrituração, do balancete e das demonstrações contábeis. A parte 2 trata de estoques, depreciação, mercadorias e tributos sobre vendas, análise das demonstrações e noções de contabilidade pública. O texto reflete o conhecimento até meados de 2026, e alterações em normas (Lei nº 6.404/1976 e pronunciamentos do CPC) precisam ser conferidas. Todos os cálculos foram verificados por script.

## Patrimônio e equação fundamental
Patrimônio é o conjunto de bens, direitos e obrigações de uma entidade, avaliável em moeda. Os bens e direitos que a entidade controla e dos quais espera benefícios econômicos futuros formam o ativo (dinheiro, estoques, duplicatas a receber, veículos, edificações). As obrigações exigíveis, resultantes de eventos passados, formam o passivo (fornecedores, salários a pagar, empréstimos, tributos a recolher). A diferença entre o ativo e o passivo é o patrimônio líquido (PL), que representa o capital próprio, isto é, o direito residual dos sócios sobre os ativos depois de deduzidos os passivos.

A equação fundamental da contabilidade é: Ativo = Passivo + Patrimônio Líquido. Isolando o PL, tem-se PL = Ativo - Passivo. Exemplo: ativo de R$ 500.000,00 e passivo de R$ 300.000,00 produzem PL de R$ 200.000,00. Se o passivo supera o ativo, o PL é negativo, situação chamada de passivo a descoberto. O patrimônio líquido pode ser composto por capital social, reservas de capital, ajustes de avaliação patrimonial, reservas de lucros, ações em tesouraria (conta redutora) e prejuízos acumulados (conta redutora). A estrutura conceitual do CPC (CPC 00 (R2), alinhada à do IASB) define ativo, passivo, patrimônio líquido, receita e despesa, e fixa como características qualitativas fundamentais a relevância e a representação fidedigna, apoiadas pelas de melhoria: comparabilidade, verificabilidade, tempestividade e compreensibilidade. A continuidade é o pressuposto subjacente da elaboração das demonstrações.

## Regime de competência e regime de caixa
O regime de competência determina que as receitas e as despesas sejam reconhecidas no período em que ocorrem os fatos geradores, independentemente do recebimento ou do pagamento. O regime de caixa reconhece receitas e despesas somente quando o dinheiro é recebido ou pago. A contabilidade societária brasileira adota o regime de competência, conforme a Lei das Sociedades por Ações (Lei nº 6.404/1976) e o CPC 00.

Exemplo: uma empresa vende mercadorias a prazo em dezembro, por R$ 1.000,00, e recebe em janeiro. Pelo regime de competência, a receita pertence a dezembro. Pelo de caixa, a receita pertence a janeiro. Outro: a empresa deve salários de dezembro de R$ 400,00, pagos em janeiro. Em competência, a despesa de R$ 400,00 pertence a dezembro, e o resultado de dezembro é 1.000 - 400 = R$ 600,00 (conferido). Em caixa, nenhuma das duas entra no resultado de dezembro. Para ajustar o regime de caixa ao de competência existem as contas patrimoniais de ajuste: despesas pagas antecipadamente e receitas recebidas antecipadamente. Juros também seguem a competência: R$ 10.000,00 a 2% ao mês geram R$ 200,00 de despesa financeira por mês, mesmo pagos só no final.

## Plano de contas
O plano de contas é o conjunto organizado e padronizado das contas usadas para registrar os fatos contábeis, com código, nome e natureza de cada conta. As contas se dividem em patrimoniais (ativo, passivo e patrimônio líquido) e de resultado (receitas e despesas). Contas sintéticas agrupam saldos de várias contas (por exemplo, "Ativo Circulante") e não recebem lançamentos diretamente. Contas analíticas são as de menor nível, que recebem lançamentos (por exemplo, "Caixa" e "Banco conta movimento"). Contas retificadoras (ou redutoras) diminuem o saldo de outra conta: depreciação acumulada, perdas estimadas para créditos de liquidação duvidosa (PCLD), deduções da receita bruta e ações em tesouraria.

A natureza do saldo é devedora ou credora. Têm saldo normalmente devedor as contas de ativo e de despesas, e têm saldo normalmente credor as contas de passivo, de patrimônio líquido e de receitas. As retificadoras têm saldo contrário ao da conta que retificam. A conta "Caixa" não pode ter saldo credor, pois não se pode pagar mais do que se tem.

## Escrituração e método das partidas dobradas
Escrituração é o registro ordenado dos fatos contábeis nos livros. No método das partidas dobradas, todo fato contábil gera ao menos um débito e ao menos um crédito de igual valor, de modo que a soma dos débitos é sempre igual à soma dos créditos. Debitar significa lançar na coluna da esquerda, e creditar, na da direita. A regra prática, para cada tipo de conta, é: débito aumenta o ativo e as despesas e diminui o passivo, o patrimônio líquido e as receitas; crédito aumenta o passivo, o patrimônio líquido e as receitas e diminui o ativo e as despesas. Os lançamentos de 1ª fórmula envolvem uma conta debitada e uma creditada. Os de 2ª, 3ª e 4ª fórmulas são compostos: um débito para vários créditos, vários débitos para um crédito, e vários débitos para vários créditos.

O livro Diário registra os fatos em ordem cronológica, com data, contas debitadas e creditadas, valor e histórico. O livro Razão agrupa os lançamentos por conta, permitindo conhecer o saldo de cada uma. O razonete é a representação gráfica em "T" de uma conta do Razão, com débitos à esquerda e créditos à direita. O Diário é livro obrigatório, e, para as empresas, a escrituração pode ser digital (no Brasil, pelo Sistema Público de Escrituração Digital, SPED) `[conferir na fonte]`.

Exemplo conferido por script, com cinco fatos: (1) os sócios integralizam R$ 100.000,00 de capital em dinheiro (débito em Caixa, crédito em Capital Social); (2) compra de mercadorias a prazo por R$ 30.000,00 (débito em Estoques, crédito em Fornecedores); (3) venda à vista por R$ 50.000,00, com custo de R$ 20.000,00 (débito em Caixa e crédito em Receita de Vendas, e débito em CMV e crédito em Estoques); (4) pagamento de R$ 10.000,00 a fornecedores (débito em Fornecedores, crédito em Caixa); (5) pagamento de salários de R$ 8.000,00 (débito em Despesa com Salários, crédito em Caixa). Saldos finais: Caixa devedor de R$ 132.000,00; Estoques devedor de R$ 10.000,00; Fornecedores credor de R$ 20.000,00; Capital Social credor de R$ 100.000,00; Receita credora de R$ 50.000,00; CMV devedor de R$ 20.000,00; Salários devedor de R$ 8.000,00.

## Balancete de verificação
O balancete de verificação é a relação de todas as contas do Razão com seus saldos (ou débitos e créditos acumulados) em determinada data, usada para verificar a igualdade entre os débitos e os créditos e para preparar as demonstrações. No exemplo acima, a soma dos saldos devedores é 132.000 + 10.000 + 20.000 + 8.000 = R$ 170.000,00 e a soma dos saldos credores é 20.000 + 100.000 + 50.000 = R$ 170.000,00, de modo que o balancete fecha. Um balancete que fecha não prova que os lançamentos estão corretos: erros de classificação (a conta errada com o valor certo) e lançamentos omitidos por completo não alteram a igualdade.

O resultado do período é obtido pela apuração das contas de resultado: 50.000 de receita menos 20.000 de CMV menos 8.000 de salários, ou lucro de R$ 22.000,00. Após o encerramento, o lucro aumenta o PL, que passa a ser 100.000 + 22.000 = R$ 122.000,00. O balanço fica: ativo de 132.000 + 10.000 = R$ 142.000,00, e passivo de R$ 20.000,00 mais PL de R$ 122.000,00 também somam R$ 142.000,00, confirmando a equação fundamental.

## Demonstrações contábeis: visão geral
A Lei nº 6.404/1976 (art. 176) exige que, ao fim de cada exercício social, a diretoria elabore, com base na escrituração, as demonstrações financeiras: balanço patrimonial, demonstração dos lucros ou prejuízos acumulados (que pode ser incluída na demonstração das mutações do patrimônio líquido), demonstração do resultado do exercício (DRE), demonstração dos fluxos de caixa (DFC) e, se companhia aberta, demonstração do valor adicionado (DVA). As notas explicativas fazem parte das demonstrações. O CPC 26 (R1), "Apresentação das Demonstrações Contábeis", prevê o conjunto: balanço patrimonial, demonstração do resultado e do resultado abrangente, demonstração das mutações do patrimônio líquido (DMPL), demonstração dos fluxos de caixa, DVA (quando aplicável) e notas explicativas. A DFC é regida pelo CPC 03 (R2) e a DVA pelo CPC 09 `[conferir na fonte]`.

## Balanço patrimonial
O balanço patrimonial apresenta a posição patrimonial e financeira em determinada data. Na Lei nº 6.404/1976 (art. 178), as contas são classificadas segundo os elementos do patrimônio e agrupadas de modo a facilitar a análise. No ativo, as contas são dispostas em ordem decrescente de grau de liquidez; no passivo, em ordem decrescente de grau de exigibilidade. O ativo se divide em circulante e não circulante (este composto por realizável a longo prazo, investimentos, imobilizado e intangível). O passivo se divide em circulante e não circulante. O patrimônio líquido se divide em capital social, reservas de capital, ajustes de avaliação patrimonial, reservas de lucros, ações em tesouraria e prejuízos acumulados. O grupo "ativo diferido" foi extinto pela Lei nº 11.941/2009.

São classificados como circulantes os ativos que se espera realizar, ou os passivos que se espera liquidar, no ciclo operacional ou, se este for menor, no prazo de até doze meses após a data do balanço (a regra do exercício social seguinte). Ativos e passivos que superam esse prazo são não circulantes.

## Demonstração do resultado do exercício (DRE)
A DRE apresenta, de forma vertical e resumida, as receitas, os custos e as despesas do período, apurando o resultado. A estrutura prevista na lei (art. 187) é, em linhas gerais: receita bruta das vendas e serviços; menos as deduções (devoluções, abatimentos, impostos sobre vendas); igual à receita líquida; menos o custo das mercadorias vendidas (CMV), dos produtos vendidos (CPV) ou dos serviços prestados (CSP); igual ao lucro bruto; menos as despesas operacionais (com vendas, gerais e administrativas, financeiras líquidas das receitas financeiras, outras despesas e receitas operacionais); igual ao lucro operacional; menos a provisão para o imposto de renda e a contribuição social sobre o lucro; menos as participações; igual ao lucro líquido do exercício.

Exemplo (conferido por script, com ICMS ilustrativo de 18%): receita bruta de R$ 100.000,00; ICMS sobre vendas de R$ 18.000,00; devoluções de R$ 2.000,00; receita líquida de R$ 80.000,00; CMV de R$ 48.000,00; lucro bruto de R$ 32.000,00; despesas operacionais de R$ 15.000,00; resultado operacional antes de imposto sobre o lucro de R$ 17.000,00. A DRE segue o regime de competência, e a apuração se dá em conta de resultado, não em caixa.

## DMPL, DFC, DVA e notas explicativas
A demonstração das mutações do patrimônio líquido (DMPL) mostra a evolução de cada conta do PL no período: aumentos de capital, reservas constituídas, lucro do período, dividendos distribuídos e ajustes. A demonstração dos lucros ou prejuízos acumulados é menos ampla e pode ser substituída pela DMPL. A demonstração dos fluxos de caixa (DFC) apresenta as entradas e saídas de caixa e equivalentes de caixa, classificadas em três atividades: operacionais, de investimento e de financiamento. Pode ser elaborada pelo método direto (mostra os recebimentos e pagamentos brutos) ou pelo método indireto (parte do lucro líquido e o ajusta por itens que não afetam o caixa e variações do capital circulante). O CPC 03 (R2) permite ambos os métodos, e incentiva o direto.

A demonstração do valor adicionado (DVA) mostra a riqueza gerada pela entidade e como foi distribuída: para pessoal, para governo (tributos), para financiadores (juros e aluguéis) e para os acionistas e retenções. É obrigatória para companhias abertas. As notas explicativas complementam as demonstrações com informações sobre as políticas contábeis, critérios de avaliação, composição de contas relevantes, contingências, partes relacionadas e eventos subsequentes, e fazem parte integrante das demonstrações. Os eventos subsequentes são tratados pelo CPC 24 `[conferir na fonte]`.

## Reservas e destinação do lucro
Reservas de capital são valores recebidos dos sócios que não transitaram pelo resultado, como o ágio na emissão de ações. Reservas de lucros são parcelas do lucro líquido retidas por determinação legal, estatutária ou assemblear: reserva legal, reservas estatutárias, reserva para contingências, reserva de incentivos fiscais, reserva de retenção de lucros e reserva de lucros a realizar. A reserva legal é constituída com cinco por cento do lucro líquido do exercício, até que atinja vinte por cento do capital social (Lei nº 6.404/1976, art. 193). Para uma empresa com capital social de R$ 500.000,00, o teto da reserva legal é R$ 100.000,00. Os dividendos obrigatórios são fixados no estatuto, e, se o estatuto for omisso, há regra supletiva na lei (art. 202) `[conferir na fonte]`.

Exemplo conferido por script: lucro líquido de R$ 100.000,00; reserva legal de 5%, ou R$ 5.000,00; base dos dividendos de R$ 95.000,00 (supondo que não haja outras reservas ou ajustes); dividendo de 25% da base (supondo que o estatuto fixe esse percentual), ou R$ 23.750,00; o restante, de R$ 71.250,00, pode ser retido ou destinado conforme assembleia. Havendo prejuízos acumulados, eles são absorvidos antes da destinação do lucro.

## Provisões, passivos contingentes e ativos contingentes
Pelo CPC 25, provisão é um passivo de prazo ou de valor incertos. Ela deve ser reconhecida quando: a entidade tem uma obrigação presente (legal ou não formalizada) resultante de evento passado; é provável que seja necessária a saída de recursos para liquidá-la; e é possível fazer estimativa confiável do valor. Provável significa que há mais chance de ocorrer do que de não ocorrer. Exemplo: uma ação trabalhista com perda provável e valor estimável é registrada em Provisão para Contingências (débito em despesa, crédito no passivo).

Passivo contingente é uma obrigação possível, cuja existência depende de evento futuro incerto, ou uma obrigação presente cuja saída de recursos não é provável, ou cujo valor não pode ser estimado com confiabilidade. Não é reconhecido no balanço, mas é divulgado em nota explicativa, salvo se a possibilidade de saída for remota (caso em que nem se divulga). Ativo contingente é um ativo possível que depende de evento futuro incerto, não reconhecido no balanço, e divulgado em nota quando a entrada de benefícios é provável. Outro tipo de ajuste do ativo é a perda estimada para créditos de liquidação duvidosa: 2% sobre duplicatas a receber de R$ 50.000,00 resultam em R$ 1.000,00 de PCLD, e o valor líquido a receber é R$ 49.000,00 (conferido).

## O que a banca costuma cobrar
Em provas de cinco alternativas, os temas recorrentes são: classificação de contas como ativo, passivo, PL, receita e despesa; natureza do saldo (devedor ou credor); equação fundamental com cálculo do PL; regimes de competência e de caixa (identificar em que período a receita ou despesa é reconhecida); lançamentos em partidas dobradas; razonete e balancete; estrutura do balanço e da DRE e a ordem das contas; classificação em circulante e não circulante; classificação de fluxos de caixa na DFC; reservas (legal, de lucros); e provisão, passivo contingente e ativo contingente.

## Pegadinhas comuns
- Dizer que "débito é sempre aumento" ou "crédito é sempre diminuição". Depende do tipo da conta.
- Dizer que o balancete que fecha prova que não há erros de escrituração.
- Classificar "Fornecedores" como ativo, ou "Duplicatas a receber" como passivo.
- Esquecer que ações em tesouraria, depreciação acumulada e PCLD são contas redutoras.
- Confundir regime de competência (fato gerador) com o de caixa (pagamento e recebimento).
- Colocar a DVA como obrigatória para todas as empresas. A exigência da lei é para companhias abertas.
- Dizer que o passivo é ordenado por liquidez. É ordenado por exigibilidade.
- Considerar que a reserva legal é constituída com 20% do lucro. É 5%, até o limite de 20% do capital social.
- Reconhecer passivo contingente no balanço. Ele é apenas divulgado.

## Resumo para revisão
- Ativo = Passivo + PL. PL negativo é passivo a descoberto.
- Competência: reconhece pelo fato gerador. Caixa: reconhece pelo pagamento ou recebimento.
- Partidas dobradas: débito = crédito. Débito aumenta ativo e despesa; crédito aumenta passivo, PL e receita.
- Diário: ordem cronológica. Razão: por conta. Balancete: saldos para verificar a igualdade.
- Balanço: ativo por liquidez, passivo por exigibilidade; circulante em até 12 meses ou no ciclo operacional.
- DRE: receita bruta, deduções, receita líquida, CMV, lucro bruto, despesas, lucro operacional, lucro líquido.
- DFC: atividades operacionais, de investimento e de financiamento; métodos direto e indireto.
- Reserva legal: 5% do lucro líquido, até 20% do capital social.
- Provisão: provável e estimável. Passivo contingente: divulgado. Ativo contingente: divulgado quando provável.

## Para conferir
- Lei nº 6.404, de 15 de dezembro de 1976 (Lei das Sociedades por Ações), na redação atualizada, em especial o Capítulo XV.
- Comitê de Pronunciamentos Contábeis (CPC): CPC 00 (R2), CPC 03 (R2), CPC 09, CPC 24, CPC 25 e CPC 26 (R1).
- Iudícibus, Sérgio de et al. *Manual de Contabilidade Societária*. Atlas (FIPECAFI).
- Marion, José Carlos. *Contabilidade Básica*. Atlas.

Pontos marcados com `[conferir na fonte]`: escrituração digital (SPED); numeração e conteúdo dos pronunciamentos do CPC citados (CPC 03 (R2), CPC 09, CPC 24); regra supletiva dos dividendos obrigatórios.
