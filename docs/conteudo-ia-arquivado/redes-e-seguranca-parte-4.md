# Redes e Segurança, parte 4: fundamentos de segurança, VPN, firewalls e detecção de intrusão
*Texto de estudo elaborado para preparação, a conferir com a bibliografia. Não é o edital.*

Esta parte do tópico Redes e Segurança apresenta os conceitos fundamentais de segurança da informação (propriedades, terminologia e princípios de projeto) e, em seguida, as tecnologias de proteção de perímetro e de comunicação: VPN, firewalls, proxies, WAF, IDS, IPS e DMZ.

## Segurança da informação: o que é
Segurança da informação é o conjunto de práticas, políticas, processos e tecnologias que protegem a informação, em qualquer meio (digital, papel ou conversa), contra acesso, uso, alteração ou destruição indevidos. Ela não se limita à tecnologia: envolve pessoas, processos e ambiente físico. A segurança cibernética (cibersegurança) é o subconjunto voltado à proteção de sistemas, redes e dados digitais contra ataques pelo ciberespaço.

## Propriedades: CID e além
A tríade clássica é formada por três propriedades, conhecidas pela sigla CID (em inglês, CIA). A confidencialidade garante que a informação só seja acessível a quem está autorizado. A integridade garante que a informação não seja alterada de forma não autorizada ou acidental e se mantenha exata e completa. A disponibilidade garante que a informação e os sistemas estejam acessíveis a quem tem direito, quando necessário.

Outras duas propriedades são frequentemente associadas. A autenticidade garante que a origem ou o autor da informação, ou a identidade de quem acessa, seja de fato quem se declara. O não repúdio (também chamado irretratabilidade) impede que o autor de uma ação, como o envio de uma mensagem ou a assinatura de um documento, negue depois tê-la praticado; ele depende de evidência que possa ser verificada por terceiros, e por isso é obtido por assinatura digital, e não por simples senha compartilhada. Algumas normas e provas ainda citam a legalidade e a privacidade. Exemplos: criptografar um arquivo protege a confidencialidade; usar hash e assinatura digital protege a integridade; manter backups, redundância e proteção contra DDoS protege a disponibilidade.

## Terminologia
Ativo é qualquer coisa que tenha valor para a organização (informação, software, hardware, pessoas, instalações, reputação). Ameaça é uma causa potencial de um incidente indesejado, que pode causar dano a um ativo. Vulnerabilidade é uma fragilidade de um ativo ou controle que pode ser explorada por uma ameaça. Ataque é a tentativa concreta de explorar uma vulnerabilidade. Risco é a combinação da probabilidade de uma ameaça explorar uma vulnerabilidade com o impacto resultante. Incidente de segurança é um evento, ou uma série de eventos, que compromete a segurança. Controle (ou contramedida) é uma medida que trata o risco. Exploit é o código ou técnica que se aproveita de uma vulnerabilidade. Um zero-day é uma vulnerabilidade ainda desconhecida do fabricante ou sem correção disponível.

## Classificação dos controles
Quanto à natureza, os controles podem ser administrativos (políticas, normas, treinamento, contratos), técnicos ou lógicos (senhas, criptografia, firewalls, antivírus) e físicos (portas, catracas, câmeras, cofres). Quanto à função, o controle preventivo evita que o incidente ocorra (firewall, controle de acesso); o detectivo identifica a ocorrência (IDS, logs, câmeras, auditoria); o corretivo reduz o dano e restabelece a situação (restauração de backup, aplicação de correção); o dissuasivo desencoraja o atacante (avisos, câmeras visíveis); e o compensatório substitui um controle que não pode ser aplicado.

## Princípios de projeto
A defesa em profundidade combina várias camadas de controle independentes, de modo que a falha de uma não comprometa o conjunto. O princípio do menor privilégio dá a cada usuário e processo apenas as permissões necessárias à sua tarefa. A segregação de funções divide tarefas críticas entre pessoas diferentes, para que ninguém consiga sozinho cometer e esconder uma fraude. A política de negação por padrão (default deny) libera apenas o que é explicitamente permitido. A abordagem zero trust (confiança zero) parte do princípio de que nenhuma rede, usuário ou dispositivo é confiável por estar "dentro" do perímetro: cada acesso é verificado continuamente, com base em identidade, estado do dispositivo e contexto. A superfície de ataque é o conjunto de pontos pelos quais um atacante pode tentar entrar; reduzi-la (desativar serviços desnecessários, aplicar hardening e correções) é medida básica.

## VPN: conceito
VPN (Virtual Private Network, rede privada virtual) cria um canal protegido, em geral cifrado e autenticado, sobre uma rede pública ou não confiável, como a Internet. A técnica central é o tunelamento: os pacotes originais são encapsulados dentro de outros pacotes para atravessar a rede intermediária. Os dois cenários principais são o acesso remoto (remote access), em que um usuário isolado se conecta à rede da organização, e o site a site (site-to-site), que interliga duas redes inteiras por meio de gateways VPN. Uma VPN bem implementada provê confidencialidade, integridade e autenticação dos participantes.

## VPN com IPsec
O IPsec (Internet Protocol Security) é um conjunto de protocolos que protege o tráfego na camada de rede, para IPv4 e IPv6. Seus dois protocolos de segurança são o AH (Authentication Header, protocolo IP número 51), que oferece integridade e autenticação de origem, mas não confidencialidade; e o ESP (Encapsulating Security Payload, protocolo IP número 50), que oferece confidencialidade e, opcionalmente, integridade e autenticação. Na prática, o ESP é o mais usado.

O IPsec tem dois modos de operação. No modo transporte, somente a carga útil do pacote é protegida, e o cabeçalho IP original é mantido; é usado entre dois hosts. No modo túnel, o pacote IP original inteiro é protegido e encapsulado em um novo pacote com novo cabeçalho IP; é o modo típico das VPNs entre gateways. A associação de segurança (SA, Security Association) é o acordo unidirecional que define algoritmos e chaves de uma conexão. As SAs são negociadas pelo IKE (Internet Key Exchange, hoje na versão 2), que usa a porta UDP 500 e, quando há NAT no caminho, a porta UDP 4500 (NAT traversal).

## VPN com TLS e outras tecnologias
A VPN SSL/TLS (em geral chamada apenas de SSL VPN) usa o TLS, normalmente na porta TCP 443, e opera acima do transporte. Sua vantagem é atravessar facilmente firewalls e permitir acesso por navegador (sem cliente instalado) a aplicações específicas, enquanto a VPN IPsec costuma oferecer acesso de rede mais amplo, com cliente dedicado. O L2TP (Layer 2 Tunneling Protocol) só faz o túnel e não cifra; costuma ser combinado com o IPsec (L2TP/IPsec). O PPTP é considerado inseguro e obsoleto. O WireGuard é um protocolo moderno, mais simples e rápido, que usa UDP. O MPLS VPN, oferecido por operadoras, isola o tráfego de clientes na rede da operadora, mas o isolamento por si só não cifra os dados. O túnel de uma VPN também pode ser dividido (split tunneling): somente o tráfego destinado à rede corporativa passa pelo túnel, e o restante sai direto para a Internet.

## Firewall: conceito
Firewall é um dispositivo ou software que controla o tráfego entre redes de níveis de confiança diferentes, permitindo ou bloqueando-o de acordo com um conjunto de regras. As regras são avaliadas em ordem, em geral de cima para baixo, e a primeira que casa com o tráfego é aplicada. A boa prática é terminar com uma regra de negação implícita e liberar apenas o necessário. O firewall protege o perímetro, mas não protege contra ameaças que já estão dentro da rede, nem contra tráfego cifrado que ele não consegue inspecionar, nem contra falhas de aplicações liberadas.

## Tipos de firewall
O firewall de filtro de pacotes (packet filter, sem estado ou stateless) examina cada pacote isoladamente, nas camadas 3 e 4, usando endereços IP de origem e destino, protocolo e portas. É rápido e simples, mas não entende conexões: não sabe se um pacote é resposta de uma conexão iniciada por dentro. O firewall com inspeção de estado (stateful) mantém uma tabela de conexões e só libera os pacotes que pertencem a uma conexão válida; assim, basta permitir a saída de uma requisição para que a resposta correspondente entre, sem regra específica de entrada.

O firewall de aplicação, ou proxy (gateway de aplicação), atua na camada 7: intermedia a conexão, abrindo uma conexão com o cliente e outra com o servidor, e entende o protocolo da aplicação (HTTP, FTP, SMTP), podendo filtrar conteúdo e comandos. Oferece controle mais fino, com custo de desempenho maior. O firewall de nova geração (NGFW, Next-Generation Firewall) combina inspeção de estado com inspeção profunda de pacotes (DPI), identificação de aplicações independentemente da porta, identificação de usuários, prevenção de intrusão integrada e, em muitos casos, inspeção de tráfego TLS.

## Proxy, proxy reverso e WAF
Um proxy direto (forward proxy) atua em nome dos clientes internos ao acessar a Internet: pode autenticar usuários, filtrar sites, registrar acessos e guardar conteúdo em cache. O proxy reverso fica em frente aos servidores e recebe as requisições em nome deles, o que permite balancear carga, terminar conexões TLS e esconder a estrutura interna. O WAF (Web Application Firewall) é um firewall especializado em tráfego HTTP e HTTPS, que inspeciona as requisições à aplicação web para barrar ataques como SQL injection, XSS e outros da camada de aplicação. O WAF não substitui o firewall de rede, que trata das camadas 3 e 4, e não substitui a correção do código da aplicação.

## IDS e IPS
O IDS (Intrusion Detection System) monitora tráfego ou atividade de sistemas em busca de ataques e gera alertas, mas não bloqueia por si só. Por isso fica fora do caminho do tráfego, recebendo uma cópia (por porta espelhada, SPAN, ou por um dispositivo TAP). O IPS (Intrusion Prevention System) faz a mesma análise, mas fica em linha (inline) no caminho do tráfego e pode bloquear ou descartar o que considerar malicioso. Uma regra mnemônica: IDS detecta e alerta; IPS detecta e previne.

Quanto ao local, o NIDS (Network IDS) monitora o tráfego de um segmento de rede; o HIDS (Host IDS) monitora um equipamento específico, como logs, arquivos e processos. Quanto ao método de detecção, a detecção por assinatura compara a atividade com padrões de ataques conhecidos: é precisa para ameaças conhecidas, mas não detecta ataques inéditos e exige atualização. A detecção por anomalia (ou comportamental) compara a atividade com um perfil considerado normal e pode detectar ataques novos, ao custo de mais falsos positivos. Um falso positivo é um alerta sobre uma atividade legítima; um falso negativo é um ataque que passou sem ser detectado. Um IPS inline com falso positivo pode bloquear tráfego legítimo, o que afeta a disponibilidade.

## DMZ e arquiteturas de perímetro
A DMZ (zona desmilitarizada, ou sub-rede protegida, screened subnet) é uma rede intermediária entre a rede interna e a Internet, onde ficam os serviços que precisam ser acessados de fora (servidor web, e-mail, DNS público, proxy reverso). O objetivo é que, caso um servidor exposto seja comprometido, o atacante não tenha acesso direto à rede interna. As regras típicas são: a Internet pode acessar a DMZ apenas nas portas dos serviços publicados; a rede interna pode acessar a DMZ; a DMZ não pode iniciar conexões para a rede interna, ou só o faz de modo muito restrito.

Há duas formas clássicas de montar uma DMZ. Na arquitetura de firewall único com três interfaces (three-legged), um só firewall tem uma interface para a Internet, uma para a DMZ e uma para a rede interna. Na arquitetura de firewall duplo, um firewall externo separa a Internet da DMZ e um firewall interno separa a DMZ da rede interna, preferencialmente de fabricantes distintos; é mais segura, pois exige que o atacante supere dois equipamentos. Um bastion host é um servidor fortemente protegido e exposto à Internet, projetado para resistir a ataques. Um honeypot é um sistema isca, sem valor produtivo, criado para atrair e estudar atacantes.

## Segmentação e controles complementares de rede
A segmentação divide a rede em zonas (por VLAN, sub-redes e firewalls internos) para limitar o movimento lateral de um atacante que já entrou. A microssegmentação refina esse isolamento até o nível de cada carga de trabalho. Os controles de acesso à rede (NAC, Network Access Control) verificam a identidade e a conformidade do dispositivo antes de liberar a conexão, em geral com o padrão IEEE 802.1X. O hardening consiste em reduzir a superfície de ataque de um sistema, desativando serviços desnecessários, removendo contas padrão e aplicando configurações seguras. A gestão de vulnerabilidades e de correções (patch management) identifica e corrige falhas conhecidas. O SIEM (Security Information and Event Management) centraliza e correlaciona logs de vários sistemas para detectar incidentes, e o SOC (Security Operations Center) é a equipe que opera esse monitoramento.

## O que a banca costuma cobrar
Provas com cinco alternativas costumam cobrar: a associação de cada propriedade (confidencialidade, integridade, disponibilidade, autenticidade, não repúdio) a um exemplo ou a uma tecnologia; a diferença entre ameaça, vulnerabilidade e risco; a diferença entre firewall stateless, stateful, proxy e NGFW; a diferença entre IDS e IPS; a função da DMZ e da arquitetura de firewall duplo; as diferenças entre IPsec (AH e ESP, modos transporte e túnel) e VPN TLS; e a função do WAF. É comum a questão descrever um cenário e pedir qual propriedade foi violada.

## Pegadinhas comuns
Dizer que o IDS bloqueia ataques automaticamente (quem bloqueia é o IPS, ou um IDS integrado a outra ferramenta). Afirmar que o AH fornece confidencialidade. Afirmar que o filtro de pacotes mantém estado de conexões. Dizer que a assinatura digital garante confidencialidade. Confundir autenticidade (identidade do autor) com integridade (conteúdo não alterado). Dizer que o firewall protege contra qualquer ameaça interna. Afirmar que a DMZ fica dentro da rede interna. Dizer que o modo transporte do IPsec encapsula todo o pacote original, quando isso é característica do modo túnel. Dizer que o WAF atua nas camadas 3 e 4. Confundir risco com ameaça: o risco inclui a probabilidade e o impacto. Dizer que a detecção por assinatura encontra ataques inéditos. Afirmar que um ataque que torna um serviço indisponível viola a confidencialidade.

## Resumo para revisão
- CID: confidencialidade, integridade, disponibilidade. Autenticidade confirma a identidade. Não repúdio impede a negação de autoria e usa assinatura digital.
- Risco depende de ameaça, vulnerabilidade, probabilidade e impacto.
- Controles: preventivo, detectivo, corretivo, dissuasivo, compensatório; físicos, técnicos e administrativos.
- Menor privilégio, defesa em profundidade, segregação de funções, negação por padrão, zero trust.
- VPN: túnel cifrado e autenticado; acesso remoto ou site a site. IPsec: AH (integridade e autenticação, sem sigilo), ESP (sigilo), modos transporte e túnel, IKE em UDP 500.
- Firewall: filtro de pacotes (camadas 3 e 4, sem estado), stateful (tabela de conexões), proxy (camada 7), NGFW (DPI, aplicações, IPS).
- WAF protege aplicações web. IDS detecta e alerta (fora de linha); IPS bloqueia (em linha).
- DMZ: rede intermediária para serviços públicos. Firewall duplo é mais seguro que o de três interfaces.

## Para conferir
- STALLINGS, William. Criptografia e Segurança de Redes: princípios e práticas. Pearson.
- NAKAMURA, Emilio T.; GEUS, Paulo L. de. Segurança de Redes em Ambientes Cooperativos. Novatec.
- ABNT NBR ISO/IEC 27001 e 27002, para a terminologia de segurança da informação.
- NIST SP 800-41 (Guidelines on Firewalls and Firewall Policy) e NIST SP 800-77 (Guide to IPsec VPNs), conferindo a revisão vigente de cada uma.
- NIST SP 800-207 (Zero Trust Architecture).
- RFC 4301 (arquitetura do IPsec), RFC 4302 (AH), RFC 4303 (ESP) e RFC 7296 (IKEv2), publicadas pelo IETF.
- Pontos marcados: revisão vigente das publicações NIST SP 800-41 e NIST SP 800-77 [conferir na fonte].
