// Estilo das questões da Cesgranrio: um objeto de configuração único, usado pelo prompt e pela validação.
// Base: docs/padrao-cesgranrio-ti.md e docs/padrao-cesgranrio-geral.md (provas de 2006 a 2024, 437 questões de TI e 342 de outras
// disciplinas). Os números abaixo são medidas dessas provas, arredondadas. Nada aqui foi calibrado com o edital de 2026, que ainda
// não saiu, e o texto do prompt ainda não foi avaliado com questões reais geradas pela OpenAI.
// Os exemplos foram escritos para este projeto (reescritos e parafraseados, nunca copiados de prova).

const ESTILO = {
  versao: 1,
  banca: 'Cesgranrio',

  // Limites numéricos que o servidor confere. O que não cabe aqui é descartado, não corrigido.
  limites: {
    alternativas: 5,
    enunciado_palavras: { tipico: [40, 80], min: 12, max: 130 }, // p10 a p90 da banca: 25 a 100; 10% curtos (15 a 25) e 10% longos (mais de 100)
    enunciado_caracteres_max: 900,
    alternativa_palavras_max: 40, // a banca fica entre 1 e 20; 32% das questões têm alternativas de até 3 palavras
    alternativa_caracteres_max: 260,
    porque_caracteres_max: 320,
    tema_caracteres_max: 80,
    pista_de_tamanho: { razao: 2.2, minimo_palavras: 12 }, // a certa com mais de 2,2 vezes a média dos distratores (e mais de 12 palavras) entrega a resposta
    negativas_por_lote: 1, // NÃO, EXCETO, INCORRETA: 3% das questões da Cesgranrio
    jaccard_max: 0.6, // similaridade de enunciado (palavras de 4 letras ou mais) acima da qual a questão é duplicata
    palavra_min: 4,
    quantidade_por_chamada: { padrao: 6, max: 6 },
  },

  // Palavras absolutas: só em distrator. Só 3% das respostas certas da banca contêm uma.
  absolutas: ['sempre', 'nunca', 'jamais', 'apenas', 'somente', 'so', 'exclusivamente', 'unicamente', 'todo', 'todos', 'toda', 'todas', 'nenhum', 'nenhuma'],

  // Lista fechada de pegadinhas. A chave é o que o servidor devolve e o app guarda; o rótulo aparece ao Gabriel.
  pegadinhas: {
    absoluta: { rotulo: 'Palavra absoluta', descricao: 'um distrator traz sempre, nunca, apenas, somente, exclusivamente, todos ou nenhum onde o assunto admite exceção' },
    vizinho: { rotulo: 'Conceito vizinho', descricao: 'o distrator é outro termo real da mesma família (outro ataque, outra camada, outro padrão), ou a definição de um conceito próximo' },
    quem: { rotulo: 'Trocou quem faz', descricao: 'a ação certa é atribuída ao sujeito, órgão, papel, camada ou componente errado' },
    inverteu: { rotulo: 'Inverteu requisito ou relação', descricao: 'causa e efeito, condição e consequência, entrada e saída ou requisito trocados de lugar' },
    numero: { rotulo: 'Trocou prazo ou número', descricao: 'número, prazo, percentual, porta, versão ou quantidade trocados por outro plausível' },
    nao_responde: { rotulo: 'Verdadeira, mas não responde', descricao: 'o distrator é uma afirmação correta, porém não atende ao que o comando pede' },
    sigla: { rotulo: 'Sigla ou versão trocada', descricao: 'siglas, normas, níveis ou versões parecidas confundidas entre si' },
    generaliza: { rotulo: 'Generalização indevida', descricao: 'o que vale para um caso é estendido a todos, ou o escopo da regra é ampliado ou reduzido' },
    excecao: { rotulo: 'Exceção esquecida', descricao: 'a regra aparece sem a ressalva que o texto traz, ou uma parte verdadeira esconde uma parte falsa' },
    norma: { rotulo: 'Contrariou a norma ou o padrão', descricao: 'a alternativa contraria o que a norma, o padrão ou a boa prática estabelece' },
  },

  // Formas de comando (a frase final do enunciado). Proporções aproximadas de um lote.
  comandos: [
    { forma: 'completar', proporcao: '70%', modelos: ['... é o(a)', '... é', 'Nesse contexto, ...', 'Considerando-se esse contexto, ... é', 'Esse ataque é conhecido como', 'Trata-se do(a)'] },
    { forma: 'pergunta', proporcao: '10%', modelos: ['Qual ... é ...?', 'Quais ... estão descritos ...?'] },
    { forma: 'afirmacao', proporcao: '10%', modelos: ['É correto afirmar que', 'Com base no texto, verifica-se que', 'De acordo com o material, ...'] },
    { forma: 'negativo', proporcao: 'no máximo 1 em cada lote', modelos: ['..., EXCETO', '... NÃO é', '... é INCORRETO afirmar que'] },
  ],

  regras: [
    'Cada questão tem enunciado e exatamente 5 alternativas (A a E), com uma única correta.',
    'O enunciado tem de 40 a 80 palavras na maior parte das questões. Faça cerca de 10% mais curtas (de 15 a 25 palavras, uma definição direta) e cerca de 10% mais longas (mais de 100 palavras, um cenário com mais dados). Nem telegráfico nem prolixo: cada frase do enunciado precisa servir à pergunta.',
    'Em cerca de metade das questões, abra com uma situação curta (um analista, uma equipe, a empresa, o órgão) em dois ou três períodos, só com o dado técnico que leva ao conceito. Nas demais, descreva o conceito diretamente.',
    'Termine o enunciado deixando a frase para ser completada pelas alternativas (por exemplo, "... é o(a)", "Esse ataque é conhecido como", "Considerando-se esse contexto, ... é"), ou com uma pergunta "Qual ...?". Evite "Assinale a opção correta" e evite listas "I, II, III" com "apenas I e III".',
    'Comando negativo (NÃO, EXCETO, INCORRETO) é raro: no máximo uma questão por lote, com a palavra em maiúsculas.',
    'As alternativas são paralelas: mesma estrutura gramatical e tamanho parecido (de 3 a 15 palavras na maioria; siglas e nomes podem ter 1 a 3). A correta não pode ser a única longa nem a única detalhada. Nenhuma alternativa depende da leitura de outra.',
    'Proibido: "todas as anteriores", "nenhuma das anteriores", "as alternativas A e B", letras ou numeração dentro do texto da alternativa.',
    'Palavra absoluta (sempre, nunca, apenas, somente, exclusivamente, todos, nenhum) só em distrator, e em no máximo duas alternativas. A alternativa correta nunca traz uma delas.',
    'Distratores plausíveis, de pelo menos dois tipos diferentes da lista de pegadinhas: termo vizinho da mesma família, definição de outro conceito, número ou sigla trocados, inversão de quem faz ou de requisito, alternativa verdadeira que não responde ao comando, generalização indevida, exceção esquecida. Escolha a pegadinha antes de escrever os distratores.',
    'Alternativas numéricas ou curtas e comparáveis vêm em ordem crescente ou decrescente; os valores errados são resultados de erros típicos, não números aleatórios.',
    'Cada questão testa uma ideia diferente do texto. Não faça questão que dependa de cálculo (itens de cálculo são gerados por outro meio) e não invente números, prazos, artigos ou nomes que não estejam nos trechos.',
    'Não use travessão (— ou –). Use vírgula.',
    'Não repita nem reformule as questões e os cartões listados em "já usados", nem repita ideia entre as questões do mesmo lote.',
  ],

  exemplos: [
    {
      forma: 'completar, conceito dentro de um cenário curto',
      enunciado: 'Um analista de dados modela o cadastro de clientes e o de pedidos de uma empresa em duas tabelas de um banco de dados relacional. Para que cada pedido registre a qual cliente pertence, a tabela de pedidos recebe uma coluna com o identificador do cliente. Nesse caso, essa coluna funciona como chave estrangeira, cuja função é',
      alternativas: [
        'identificar de forma única cada linha da própria tabela.',
        'referenciar a chave primária da outra tabela, garantindo a integridade referencial.',
        'definir a ordem física em que as linhas são gravadas no disco.',
        'impedir a repetição de valores em todas as colunas da tabela.',
        'guardar uma cópia de segurança dos dados da tabela relacionada.',
      ],
      correta: 1,
      truque: 'vizinho',
      porques: [
        'Errada. Essa é a função da chave primária, conceito vizinho da chave estrangeira.',
        'Correta. A chave estrangeira aponta para a chave primária de outra tabela e mantém a integridade referencial.',
        'Errada. A organização física dos dados não depende de chave estrangeira.',
        'Errada. A repetição de valores é controlada por restrições de unicidade, e "todas as colunas" é generalização indevida.',
        'Errada. Cópia de segurança é assunto de backup, não de modelagem relacional.',
      ],
    },
    {
      forma: 'denominação, alternativas curtas',
      enunciado: 'O servidor web de uma empresa deixou de atender usuários legítimos depois de receber um volume muito alto de pedidos de conexão TCP, enviados a partir de endereços de origem forjados, que iniciavam o handshake e nunca o concluíam. Esse tipo de ataque, que esgota os recursos de conexão do servidor, é conhecido como',
      alternativas: ['SQL Injection.', 'SYN Flood.', 'Cross-Site Scripting (XSS).', 'Man-in-the-Middle.', 'Phishing.'],
      correta: 1,
      truque: 'vizinho',
      porques: [
        'Errada. SQL Injection explora entradas mal tratadas para alterar consultas ao banco de dados.',
        'Correta. SYN Flood deixa conexões semiabertas e consome a tabela de conexões do servidor.',
        'Errada. XSS injeta scripts em páginas vistas por outros usuários.',
        'Errada. Man-in-the-Middle intercepta a comunicação entre duas partes.',
        'Errada. Phishing engana o usuário para obter dados, sem esgotar recursos do servidor.',
      ],
    },
    {
      forma: 'comando negativo (EXCETO), definição direta',
      enunciado: 'Na arquitetura TCP/IP, a camada de transporte reúne protocolos responsáveis pela comunicação entre processos executados em hosts diferentes. Cada um dos protocolos a seguir opera nessa camada, EXCETO o',
      alternativas: ['TCP.', 'UDP.', 'SCTP.', 'DCCP.', 'IP.'],
      correta: 4,
      truque: 'vizinho',
      porques: [
        'Não responde ao comando. O TCP é protocolo de transporte.',
        'Não responde ao comando. O UDP é protocolo de transporte.',
        'Não responde ao comando. O SCTP é protocolo de transporte.',
        'Não responde ao comando. O DCCP é protocolo de transporte.',
        'Correta. O IP opera na camada de rede (internet), e não na de transporte.',
      ],
    },
    {
      forma: 'alternativa verdadeira que não responde ao comando',
      enunciado: 'Uma equipe precisa garantir que um arquivo transmitido a um parceiro possa ter a integridade verificada na chegada, sem que o conteúdo precise permanecer em sigilo. Para esse fim, o mecanismo mais adequado é',
      alternativas: [
        'calcular o hash do arquivo e entregar o valor ao destinatário por um canal confiável, para comparação.',
        'cifrar o arquivo com um algoritmo de chave simétrica e enviar a chave ao destinatário.',
        'compactar o arquivo em formato ZIP protegido por senha antes do envio.',
        'enviar o arquivo por um protocolo que utilize a porta padrão do serviço.',
        'registrar o endereço IP do destinatário em um arquivo de log do servidor.',
      ],
      correta: 0,
      truque: 'nao_responde',
      porques: [
        'Correta. O hash permite detectar qualquer alteração, sem exigir sigilo do conteúdo.',
        'Errada. A cifragem protege a confidencialidade, mas por si só não verifica a integridade.',
        'Errada. A senha do ZIP protege o sigilo, que o enunciado diz não ser necessário.',
        'Errada. A porta padrão não tem relação com a verificação de integridade.',
        'Errada. O registro do endereço IP não permite verificar o conteúdo recebido.',
      ],
    },
    {
      forma: 'enunciado curto, alternativas numéricas em ordem crescente',
      enunciado: 'Um usuário digita no navegador o endereço de um site protegido por TLS, sem informar nenhuma porta. Nesse caso, a conexão é feita, por padrão, na porta TCP',
      alternativas: ['21.', '22.', '80.', '443.', '8080.'],
      correta: 3,
      truque: 'numero',
      porques: [
        'Errada. A porta 21 é a de controle do FTP.',
        'Errada. A porta 22 é a do SSH.',
        'Errada. A porta 80 é a do HTTP, sem TLS.',
        'Correta. A porta 443 é a padrão do HTTPS.',
        'Errada. A porta 8080 é usada com frequência em servidores alternativos, mas não é a padrão do HTTPS.',
      ],
    },
    {
      forma: 'conceito vizinho com absoluta em distrator',
      enunciado: 'Considerando-se as estratégias de cópia de segurança, o backup incremental, quando comparado ao backup completo, tem como característica',
      alternativas: [
        'copiar os dados alterados desde o último backup, de qualquer tipo, reduzindo o tempo de execução e o espaço utilizado.',
        'copiar sempre todos os arquivos, independentemente de terem sido alterados.',
        'copiar os dados alterados desde o último backup completo, mesmo que já tenham sido copiados antes.',
        'dispensar o backup completo, porque ele reúne todos os dados em um único conjunto.',
        'exigir a parada do sistema, pois só pode ser feito com o banco de dados desligado.',
      ],
      correta: 0,
      truque: 'vizinho',
      porques: [
        'Correta. O incremental copia só o que mudou desde a última cópia, completa ou incremental.',
        'Errada. Copiar todos os arquivos é o backup completo, e "sempre" é palavra absoluta.',
        'Errada. Essa é a definição do backup diferencial, conceito vizinho do incremental.',
        'Errada. O incremental depende de uma cópia completa de base para ser restaurado.',
        'Errada. Generalização indevida: o backup incremental não exige, por regra, a parada do sistema.',
      ],
    },
  ],
};

const CHAVES_PEGADINHAS = Object.keys(ESTILO.pegadinhas);

module.exports = { ESTILO, CHAVES_PEGADINHAS };
