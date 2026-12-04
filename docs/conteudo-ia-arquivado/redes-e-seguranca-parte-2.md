# Redes e Segurança, parte 2: protocolos de transporte e de aplicação
*Texto de estudo elaborado para preparação, a conferir com a bibliografia. Não é o edital.*

Esta parte do tópico Redes e Segurança trata dos protocolos de transporte (TCP e UDP) e dos principais protocolos de aplicação e de suporte da pilha TCP/IP. Os números de porta citados são os registrados pela IANA (Internet Assigned Numbers Authority) e são os valores clássicos cobrados em prova.

## Portas e a camada de transporte
A camada de transporte identifica os processos que se comunicam por meio de números de porta, de 16 bits (de 0 a 65.535). A combinação de endereço IP e porta forma um socket. As portas se dividem em três faixas: as portas bem conhecidas (well-known), de 0 a 1023, associadas a serviços padronizados; as portas registradas, de 1024 a 49151; e as portas dinâmicas ou efêmeras, de 49152 a 65535, escolhidas pelo sistema para o lado cliente de uma conexão. O servidor escuta em uma porta fixa e o cliente usa uma porta efêmera de origem.

## TCP
TCP significa Transmission Control Protocol. É um protocolo orientado a conexão, confiável e que entrega os dados em ordem. Esses serviços são obtidos por números de sequência e de confirmação (ACK), retransmissão de segmentos perdidos, verificação de erros por checksum, controle de fluxo e controle de congestionamento. O TCP transporta um fluxo contínuo de bytes (byte stream) e o divide em segmentos. O cabeçalho TCP tem no mínimo 20 bytes e contém portas de origem e destino, número de sequência, número de confirmação, flags (SYN, ACK, FIN, RST, PSH, URG), tamanho de janela e checksum.

O controle de fluxo impede que o transmissor sobrecarregue o receptor: o receptor informa, no campo de janela, quantos dados ainda consegue receber, e o transmissor respeita esse limite (janela deslizante). O controle de congestionamento, por sua vez, reduz a taxa de envio quando a rede está sobrecarregada; seus mecanismos clássicos incluem partida lenta (slow start) e prevenção de congestionamento. Atenção: fluxo protege o receptor; congestionamento protege a rede.

## Estabelecimento da conexão TCP (three-way handshake)
A conexão TCP é aberta por um handshake de três vias. No primeiro passo, o cliente envia um segmento com a flag SYN e seu número de sequência inicial. No segundo passo, o servidor responde com um segmento SYN+ACK, confirmando o número do cliente e informando o seu próprio. No terceiro passo, o cliente envia um segmento ACK, e a conexão passa ao estado estabelecido. Somente depois disso fluem os dados da aplicação.

O encerramento normal usa segmentos com a flag FIN: cada lado encerra o seu sentido de envio, o que em geral resulta em uma troca de quatro segmentos (FIN, ACK, FIN, ACK). A flag RST encerra abruptamente uma conexão ou rejeita uma tentativa inválida. O ataque conhecido como SYN flood explora o handshake: o atacante envia muitos SYN sem concluir a conexão, enchendo a tabela de conexões semiabertas do servidor.

## UDP
UDP significa User Datagram Protocol. É um protocolo sem conexão e sem garantia de entrega, de ordem ou de proteção contra duplicação. Seu cabeçalho tem apenas 8 bytes (portas de origem e destino, tamanho e checksum). Por ser leve e não ter handshake nem retransmissão, é adequado a aplicações que valorizam baixa latência ou que toleram perdas: consultas DNS, voz e vídeo em tempo real, jogos, transmissão multimídia e protocolos de gerência como o SNMP. Quando uma aplicação sobre UDP precisa de confiabilidade, ela mesma a implementa.

## Comparação TCP e UDP
TCP é orientado a conexão; UDP é sem conexão. TCP é confiável (confirmações e retransmissão); UDP não é. TCP garante ordem; UDP não. TCP tem controle de fluxo e de congestionamento; UDP não tem. TCP tem cabeçalho de no mínimo 20 bytes; UDP tem 8 bytes. TCP suporta apenas comunicação ponto a ponto (unicast); UDP também suporta broadcast e multicast. Ambos têm checksum e usam portas. Nenhum dos dois cifra os dados por si só.

## HTTP e HTTPS
HTTP (HyperText Transfer Protocol) é o protocolo de aplicação da web, do tipo requisição e resposta, que por padrão usa a porta 80 sobre TCP. É um protocolo sem estado (stateless): cada requisição é independente, e por isso aplicações usam cookies, sessões e tokens para manter o contexto. Os métodos principais são GET (obtém um recurso), POST (envia dados para processamento), PUT (substitui ou cria um recurso), PATCH (altera parcialmente), DELETE (remove), HEAD (obtém só os cabeçalhos) e OPTIONS (consulta as opções suportadas).

Os códigos de status se agrupam por classe: 1xx informativos; 2xx sucesso (200 OK, 201 Created); 3xx redirecionamento (301 movido permanentemente, 302 encontrado temporariamente, 304 não modificado); 4xx erro do cliente (400 requisição inválida, 401 não autenticado, 403 proibido, 404 não encontrado); 5xx erro do servidor (500 erro interno, 502 gateway inválido, 503 serviço indisponível). A diferença clássica: 401 indica falta de autenticação válida, e 403 indica que o servidor entendeu o pedido, mas recusa autorizá-lo.

HTTPS é o HTTP transportado dentro de uma sessão TLS, normalmente na porta 443. Ele fornece confidencialidade, integridade e autenticação do servidor (por meio do certificado digital). Não confunda: HTTPS não torna um site confiável nem seguro quanto ao conteúdo; apenas protege o canal e confirma a identidade do servidor. Quanto às versões, o HTTP/1.1 usa conexões persistentes sobre TCP; o HTTP/2 usa formato binário e multiplexa várias requisições em uma só conexão TCP; o HTTP/3 usa o protocolo QUIC, que roda sobre UDP.

## DNS
DNS (Domain Name System) traduz nomes de domínio em endereços IP e faz o caminho inverso. Usa a porta 53, em geral com UDP nas consultas comuns e TCP em transferências de zona e em respostas grandes. O espaço de nomes é hierárquico: raiz, domínios de primeiro nível (como .br e .com), domínios de segundo nível e assim por diante. A base é distribuída entre servidores autoritativos, que guardam os dados oficiais de uma zona, e resolvedores (recursivos), que consultam outros servidores em nome do cliente e guardam as respostas em cache pelo tempo indicado pelo TTL.

Principais tipos de registro: A (nome para endereço IPv4), AAAA (nome para endereço IPv6), CNAME (apelido que aponta para outro nome), MX (servidor de e-mail do domínio, com prioridade), NS (servidor de nomes autoritativo da zona), PTR (resolução reversa, de endereço para nome), SOA (início de autoridade, com dados administrativos da zona) e TXT (texto livre, usado, por exemplo, em SPF, DKIM e DMARC). Na consulta recursiva, o servidor consultado assume a tarefa de obter a resposta completa; na iterativa, ele devolve a melhor resposta que tem, geralmente uma referência a outro servidor.

O DNS clássico não autentica as respostas, o que permite o envenenamento de cache (DNS spoofing ou cache poisoning). O DNSSEC adiciona assinaturas digitais aos registros, garantindo autenticidade da origem e integridade dos dados do DNS, mas não oferece confidencialidade. Já o DNS sobre HTTPS (DoH) e o DNS sobre TLS (DoT) cifram a consulta entre o cliente e o resolvedor.

## DHCP
DHCP (Dynamic Host Configuration Protocol) atribui automaticamente configurações de rede a um host: endereço IP, máscara, gateway padrão, servidores DNS e tempo de concessão (lease). Usa UDP, com a porta 67 no servidor e a 68 no cliente. O processo básico tem quatro mensagens, conhecido pela sigla DORA: Discover (o cliente procura servidores, em broadcast), Offer (o servidor oferece uma configuração), Request (o cliente solicita a oferta escolhida) e Acknowledge (o servidor confirma). Como o Discover é um broadcast, que roteadores não repassam, um agente de retransmissão (DHCP relay) permite que um único servidor atenda várias sub-redes. O servidor pode entregar endereços de um intervalo dinâmico ou reservas fixas associadas ao endereço MAC.

## ARP
ARP (Address Resolution Protocol) descobre o endereço MAC (camada 2) correspondente a um endereço IPv4 (camada 3) dentro da mesma rede local. O host envia uma requisição ARP em broadcast perguntando quem possui determinado IP; o dono responde em unicast com seu MAC, e o resultado fica na tabela (cache) ARP. Para falar com um destino fora da rede local, o host resolve o MAC do gateway padrão. O ARP não tem autenticação, o que viabiliza o ARP spoofing (ou envenenamento de cache ARP), usado em ataques de homem no meio. Em IPv6, o equivalente é o NDP.

## ICMP
ICMP (Internet Control Message Protocol) é um protocolo da camada de rede (número 1 no campo de protocolo do IPv4) usado para mensagens de controle e diagnóstico. Ele não usa portas. O comando ping envia mensagens Echo Request e espera Echo Reply. O comando traceroute (tracert no Windows) explora o TTL: envia pacotes com TTL crescente e recebe de cada roteador intermediário a mensagem "Time Exceeded", revelando o caminho. Outras mensagens relevantes: Destination Unreachable (destino inalcançável) e Redirect. Bloquear todo o ICMP em um firewall pode quebrar mecanismos legítimos, como a descoberta do tamanho máximo de pacote.

## Protocolos de correio eletrônico
O SMTP (Simple Mail Transfer Protocol) envia e transfere mensagens entre servidores, e do cliente para o servidor de saída; usa a porta 25 na transferência entre servidores, a 587 na submissão de mensagens por usuários autenticados e a 465 na variante com TLS implícito. O SMTP é um protocolo de envio (push); ele não serve para o usuário ler a caixa de entrada. Para recuperar mensagens existem dois protocolos.

O POP3 (Post Office Protocol versão 3) usa a porta 110 (995 com TLS). Em seu uso típico, baixa as mensagens para o dispositivo do usuário e as remove do servidor, o que dificulta o acesso por vários dispositivos. O IMAP (Internet Message Access Protocol) usa a porta 143 (993 com TLS) e mantém as mensagens no servidor, sincronizando o estado (lidas, pastas, marcadores) entre vários dispositivos. Por isso, o IMAP é preferido quando o usuário acessa o mesmo e-mail em vários aparelhos. O formato MIME permite anexos e conteúdo não textual em mensagens de e-mail.

Três mecanismos de autenticação de domínio de e-mail são cobrados em nível conceitual. O SPF (Sender Policy Framework) publica no DNS quais servidores podem enviar e-mail em nome do domínio. O DKIM (DomainKeys Identified Mail) assina digitalmente as mensagens enviadas, e o receptor valida a assinatura com uma chave pública publicada no DNS. O DMARC define a política que o domínio solicita ao receptor aplicar quando SPF e DKIM falham (nenhuma ação, quarentena ou rejeição) e especifica relatórios.

## FTP, SFTP e FTPS
O FTP (File Transfer Protocol) transfere arquivos e usa duas conexões TCP: uma de controle, na porta 21, e outra de dados, tradicionalmente na porta 20 no modo ativo. No modo passivo, o cliente também inicia a conexão de dados, em uma porta indicada pelo servidor, o que facilita a travessia de firewalls e NAT. O FTP clássico transmite usuário, senha e dados em texto claro. O FTPS é o FTP protegido por TLS. O SFTP, apesar do nome, é um protocolo diferente, que roda sobre o SSH (porta 22) e não é "FTP com SSL". O TFTP é uma versão simplificada, sem autenticação, que usa UDP na porta 69.

## SSH e Telnet
O SSH (Secure Shell) fornece acesso remoto seguro a terminais, usa a porta 22 sobre TCP e cifra toda a sessão, inclusive a autenticação. Pode autenticar por senha ou por par de chaves pública e privada, e permite tunelamento de outros protocolos (encaminhamento de portas) e a transferência segura de arquivos (SCP e SFTP). O Telnet (porta 23) oferece acesso remoto a terminais, mas trafega tudo em texto claro, e por isso foi substituído pelo SSH. O acesso remoto à área de trabalho do Windows (RDP) usa a porta 3389.

## SNMP
O SNMP (Simple Network Management Protocol) é usado na gerência de dispositivos de rede. Seus componentes são o gerente (estação de gerenciamento), os agentes (executados nos equipamentos gerenciados) e a MIB (Management Information Base), uma base hierárquica de objetos identificados por OID. Usa UDP: porta 161 para as consultas e comandos do gerente ao agente, e porta 162 para as notificações enviadas pelo agente (traps). As operações básicas incluem Get (ler um objeto), Set (alterar) e as notificações assíncronas (Trap e Inform). O SNMPv1 e o SNMPv2c autenticam com uma "community string" enviada em texto claro; apenas o SNMPv3 oferece autenticação e criptografia robustas.

## NTP
O NTP (Network Time Protocol) sincroniza o relógio dos equipamentos com fontes de tempo hierarquizadas em níveis chamados stratum (o stratum 0 são os relógios de referência, como GPS e relógios atômicos). Usa UDP, porta 123. A sincronização é essencial em segurança e auditoria: logs de sistemas diferentes só podem ser correlacionados com confiabilidade se os relógios estiverem acertados, e o protocolo Kerberos, por exemplo, tolera apenas pequenas diferenças de horário.

## Outros protocolos úteis
LDAP (Lightweight Directory Access Protocol): acesso a serviços de diretório, porta 389, ou 636 com TLS (LDAPS). SMB (Server Message Block): compartilhamento de arquivos e impressoras do Windows, porta 445. Syslog: envio de registros de eventos, em geral UDP na porta 514. RADIUS: autenticação, autorização e contabilização de acesso à rede, abordado na parte 5. Telnet, FTP, HTTP, POP3 e IMAP em suas versões sem TLS, além do SNMP nas versões 1 e 2c, trafegam informações sensíveis em texto claro.

## Tabela de portas essenciais
HTTP 80 (TCP). HTTPS 443 (TCP, e UDP no caso do HTTP/3). DNS 53 (UDP e TCP). DHCP 67 e 68 (UDP). SMTP 25, 587 e 465 (TCP). POP3 110 e 995. IMAP 143 e 993. FTP 21 (controle) e 20 (dados no modo ativo). SSH e SFTP 22. Telnet 23. TFTP 69 (UDP). SNMP 161 e 162 (UDP). NTP 123 (UDP). LDAP 389 e LDAPS 636. SMB 445. RDP 3389.

## O que a banca costuma cobrar
Provas com cinco alternativas costumam cobrar: o número da porta de um serviço; a diferença entre TCP e UDP e a escolha do protocolo adequado a um cenário (streaming de voz e DNS em UDP, transferência de arquivos em TCP); as etapas do handshake de três vias; a diferença entre POP3 e IMAP; o papel dos registros DNS (MX, CNAME, PTR); as quatro mensagens do DHCP; e a identificação de protocolos que transmitem dados em texto claro. Também aparecem perguntas sobre qual protocolo resolve endereço IP em MAC (ARP) e qual está por trás do ping (ICMP).

## Pegadinhas comuns
Dizer que o UDP é "mais seguro" por não ter conexão, quando ele apenas não oferece confiabilidade. Afirmar que o SMTP é usado para o usuário receber mensagens. Dizer que o POP3 sincroniza as pastas entre dispositivos. Trocar SYN+ACK por ACK no segundo passo do handshake. Afirmar que o DNS usa exclusivamente UDP, ou exclusivamente TCP. Confundir SFTP (SSH) com FTPS (FTP sobre TLS). Dizer que o HTTPS garante que o site é legítimo no sentido de ausência de fraude. Afirmar que o DHCP usa TCP. Dizer que o ICMP usa portas TCP. Afirmar que o SNMP sempre cifra as mensagens. Dizer que o DNSSEC cifra as consultas.

## Resumo para revisão
- TCP: orientado a conexão, confiável, ordenado, com controle de fluxo e congestionamento. UDP: sem conexão, leve, cabeçalho de 8 bytes.
- Handshake: SYN, SYN+ACK, ACK.
- HTTP porta 80, HTTPS porta 443 (HTTP sobre TLS). HTTP é sem estado.
- DNS porta 53, registros A, AAAA, CNAME, MX, NS, PTR, SOA, TXT. DNSSEC dá autenticidade e integridade, sem sigilo.
- DHCP: DORA, UDP 67 e 68.
- ARP: IPv4 para MAC, broadcast. ICMP: ping e traceroute, sem portas.
- SMTP envia; POP3 baixa; IMAP sincroniza e mantém no servidor.
- FTP usa portas 21 e 20, em texto claro. SSH porta 22, cifrado. Telnet porta 23, texto claro.
- SNMP portas 161 e 162 (UDP); somente a versão 3 tem segurança forte. NTP porta 123 (UDP).
- SPF, DKIM e DMARC protegem a origem do e-mail.

## Para conferir
- TANENBAUM, Andrew S.; WETHERALL, David. Redes de Computadores. Pearson.
- KUROSE, James F.; ROSS, Keith W. Redes de Computadores e a Internet: uma abordagem top-down. Pearson.
- Registro de nomes de serviço e números de porta da IANA (Service Name and Transport Protocol Port Number Registry).
- RFC 9293 (Transmission Control Protocol), RFC 768 (User Datagram Protocol), RFC 9110 (HTTP Semantics), RFC 1034 e 1035 (DNS), RFC 2131 (DHCP) e RFC 5321 (SMTP), publicadas pelo IETF.
- Nenhum ponto marcado com [conferir na fonte] nesta parte.
