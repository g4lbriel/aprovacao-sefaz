// Amostra real: os 8 trechos de "01 - Modelos OSI e TCP-IP.md" (tópico Redes e segurança), como o importador os cortou.
const A = '499cf0af-46a0-4fe0-9470-700c3cfb128b', ARQ = '01 - Modelos OSI e TCP-IP.md';
const T = [
`# Informática, Redes e Segurança: Modelos OSI e TCP/IP

## Resumo do que este arquivo cobre

Este arquivo apresenta a arquitetura em camadas das redes de computadores segundo os modelos de referência OSI (Open Systems Interconnection, norma ISO/IEC 7498-1) e TCP/IP (Transmission Control Protocol / Internet Protocol, RFC 1122). São detalhadas as funções de cada camada, os protocolos associados, as Unidades de Dados de Protocolo (PDU), o processo de encapsulamento e desencapsulamento, além das diferenças entre os dois modelos frequentemente cobradas pela banca Cesgranrio.

## Modelo de Referência OSI (ISO/IEC 7498-1)

O modelo OSI (Open Systems Interconnection), padronizado pela ISO (International Organization for Standardization) na norma ISO/IEC 7498-1, é um modelo conceitual de arquitetura de redes composto por exatamente 7 camadas hierárquicas, numeradas de baixo para cima da camada 1 à camada 7. Cada camada presta serviços à camada imediatamente superior e utiliza os serviços da camada imediatamente inferior. A comunicação lógica ocorre entre camadas pares (mesmo nível) de sistemas distintos, enquanto a comunicação física ocorre apenas na camada 1.

São sete as camadas do modelo OSI, da inferior (camada 1) para a superior (camada 7):`,
`1. **Camada 1: Física (Physical Layer)**. É responsável pela transmissão e recepção de fluxos de bits brutos (0 e 1) através do meio físico (cabo de cobre, fibra óptica ou ondas de rádio). Define características mecânicas, elétricas, funcionais e procedimentais da interface física, como níveis de tensão, modulação, taxa de transmissão de bits, topologia física, conectores e modo de transmissão (simplex, half-duplex ou full-duplex). Não interpreta o significado dos bits. Equipamentos típicos: repetidores, hubs (concentradores), cabos, placas de rede (nível físico) e transceptores.
2. **Camada 2: Enlace de Dados (Data Link Layer)**. É responsável pela transferência confiável de quadros (frames) entre dois nós diretamente conectados no mesmo enlace físico (comunicação nó a nó ou hop-to-hop). Realiza o enquadramento (delimitação de início e fim do quadro), o endereçamento físico por endereço MAC (Media Access Control), o controle de acesso ao meio (MAC), a detecção e eventual correção de erros no enlace (como CRC, Cyclic Redundancy Check) e o controle de fluxo local. Divide-se em duas subcamadas segundo o padrão IEEE 802: LLC (Logical Link Control, subcamada superior, definida no IEEE 802.2, que faz interface com a camada de rede e multiplexa protocolos) e MAC (Media Access Control, subcamada inferior, que controla o acesso ao meio compartilhado e trata o endereço físico de 48 bits). Equipamentos típicos: switches (comutadores) de camada 2 e bridges (pontes).
3. **Camada 3: Rede (Network Layer)**. É responsável pelo endereçamento lógico global e pelo roteamento de pacotes (packet) da origem até o destino final através de múltiplas redes intermediárias (comunicação fim a fim entre hosts, ou host-to-host). Determina a melhor rota entre redes distintas, realiza a fragmentação e remontagem de pacotes quando necessário (conforme o MTU, Maximum Transmission Unit) e gerencia o congestionamento na sub-rede. Equipamentos típicos: roteadores e switches de camada 3.
4. **Camada 4: Transporte (Transport Layer)**. É responsável pela comunicação lógica fim a fim entre processos de aplicação em execução em hosts diferentes (comunicação processo a processo). Garante (no caso de serviços orientados a conexão) ou não (no caso de serviços não orientados a conexão) a entrega ordenada, íntegra e sem duplicações dos dados.`,
`Executa segmentação e remontagem de mensagens da camada de aplicação, multiplexação e demultiplexação por meio de números de porta, controle de fluxo fim a fim e controle de congestionamento.
5. **Camada 5: Sessão (Session Layer)**. É responsável por estabelecer, gerenciar, sincronizar e encerrar sessões de comunicação (diálogos) entre aplicações em sistemas finais. Controla o modo de diálogo (quem transmite em cada momento, half-duplex ou full-duplex lógico) e insere pontos de verificação (checkpoints) para permitir a retomada de transferências longas após falhas sem reiniciar do zero.
6. **Camada 6: Apresentação (Presentation Layer)**. É responsável pela sintaxe e pela semântica das informações transmitidas, garantindo que os dados enviados por uma aplicação em um sistema possam ser compreendidos pela aplicação no sistema receptor. Realiza tradução de formatos e codificações de caracteres (ASCII, UTF-8, EBCDIC), conversão de representação numérica (little-endian para big-endian), compressão de dados e criptografia/descriptografia em nível de formato.
7. **Camada 7: Aplicação (Application Layer)**. É a camada mais próxima do usuário final e fornece interface e serviços de rede diretamente aos aplicativos do usuário (navegadores, clientes de correio eletrônico, sistemas de transferência de arquivos). Não é o aplicativo em si (como o navegador), mas o conjunto de protocolos que os aplicativos utilizam para acessar a rede (HTTP, SMTP, DNS, FTP).

### Classificação das camadas OSI

As camadas do modelo OSI costumam ser agrupadas em dois conjuntos quanto à sua responsabilidade:

- **Camadas inferiores (1, 2 e 3: Física, Enlace e Rede)**: voltadas ao transporte e encaminhamento dos dados pela infraestrutura de rede (suporte à rede), presentes também nos equipamentos intermediários (roteadores operam até a camada 3; switches L2 até a camada 2; hubs apenas na camada 1).
- **Camadas superiores (5, 6 e 7: Sessão, Apresentação e Aplicação)**: voltadas à lógica das aplicações e aos dados do usuário, implementadas exclusivamente nos sistemas finais (hosts).
- **Camada intermediária (4: Transporte)**: faz a ponte entre as camadas orientadas à rede (1 a 3) e as camadas orientadas à aplicação (5 a 7), sendo implementada nos sistemas finais (hosts).

## Arquitetura TCP/IP (RFC 1122)`,
`A arquitetura TCP/IP (também chamada de pilha de protocolos da Internet), definida formalmente nas RFCs 1122 e 1123 (IETF), foi desenvolvida antes da formalização completa do modelo OSI e consolidou-se como o padrão prático da Internet. Diferentemente do modelo OSI (que possui 7 camadas e nasceu como modelo teórico de referência antes dos protocolos), o modelo TCP/IP nasceu dos protocolos já em uso e possui 4 camadas na especificação clássica (RFC 1122) ou 5 camadas na abordagem híbrida didática muito usada em livros como Tanenbaum e Kurose.

São quatro as camadas do modelo TCP/IP clássico (RFC 1122), de baixo para cima:

1. **Camada de Acesso à Rede (ou Enlace / Interface de Rede)**: engloba as funções das camadas Física (1) e de Enlace (2) do modelo OSI. Trata do meio físico, da sinalização e da entrega de quadros no enlace local (Ethernet, Wi-Fi IEEE 802.11, PPP). Na abordagem didática de 5 camadas, esta camada é dividida em Camada Física e Camada de Enlace.
2. **Camada de Internet (ou Inter-redes)**: equivale à Camada de Rede (3) do modelo OSI. Realiza o endereçamento lógico (IPv4 e IPv6) e o roteamento de pacotes entre redes distintas. Opera fundamentalmente de forma não orientada a conexão (melhor esforço ou best effort). Principais protocolos: IP (IPv4 e IPv6), ICMP, ICMPv6, ARP (resolução de IP para MAC em IPv4, atuando na fronteira entre enlace e rede), IGMP, IPsec (AH e ESP) e protocolos de roteamento como OSPF e RIP (embora BGP rode sobre TCP e OSPF rode diretamente sobre IP).
3. **Camada de Transporte**: equivale à Camada de Transporte (4) do modelo OSI. Provê comunicação processo a processo entre hosts. Seus dois protocolos principais são o TCP (Transmission Control Protocol, orientado a conexão, confiável, com controle de fluxo e congestionamento) e o UDP (User Datagram Protocol, não orientado a conexão, sem garantia de entrega, leve e de baixa latência). Também inclui o SCTP e o QUIC (este último sobre UDP).
4. **Camada de Aplicação**: engloba as funções das camadas de Sessão (5), Apresentação (6) e Aplicação (7) do modelo OSI. Contém todos os protocolos de alto nível utilizados pelos programas de usuário: HTTP, HTTPS, DNS, DHCP, SMTP, POP3, IMAP, FTP, SSH, Telnet, SNMP, NTP, LDAP.

## Unidades de Dados de Protocolo (PDU) e Encapsulamento`,
`A Unidade de Dados de Protocolo (PDU, Protocol Data Unit) é o nome dado ao bloco de informações estruturado e manipulado em cada camada do modelo de rede. Quando uma camada recebe dados da camada superior, ela os trata como SDU (Service Data Unit, Unidade de Dados de Serviço), acrescenta seu próprio cabeçalho (PCI, Protocol Control Information) e, no caso da camada de enlace, também um rodapé (trailer com FCS/CRC), formando a PDU daquela camada.

As PDUs correspondentes às camadas do modelo OSI e TCP/IP são:

- **Camadas 5, 6 e 7 (Sessão, Apresentação e Aplicação)**: **Dados** (Data) ou **Mensagem** (Message).
- **Camada 4 (Transporte)**: **Segmento** (Segment) no TCP; **Datagrama** (Datagram) no UDP.
- **Camada 3 (Rede / Internet)**: **Pacote** (Packet) ou **Datagrama IP** (IP Datagram).
- **Camada 2 (Enlace de Dados)**: **Quadro** (Frame).
- **Camada 1 (Física)**: **Bit** (Bit) ou fluxo de bits.

### Processo de encapsulamento e desencapsulamento

O **encapsulamento** ocorre no host transmissor, no sentido descendente (da camada de Aplicação até a camada Física): cada camada recebe os dados da camada superior e adiciona seu cabeçalho (e trailer na camada de enlace). O **desencapsulamento** ocorre no host receptor, no sentido ascendente (da camada Física até a camada de Aplicação): cada camada lê e remove o cabeçalho adicionado por sua camada par no transmissor, entregando o conteúdo útil (payload) à camada imediatamente superior.

Em equipamentos intermediários, o desencapsulamento é parcial: um **switch de camada 2** desencapsula até a camada de Enlace (lê o cabeçalho MAC de destino) e reencapsula o quadro sem alterar endereços IP; um **roteador (camada 3)** desencapsula até a camada de Rede (lê o cabeçalho IP de destino, decrementa o TTL e recalcula o checksum) e reencapsula o pacote em um novo quadro de enlace para o próximo salto (next hop), alterando os endereços MAC de origem e destino a cada enlace atravessado, enquanto os endereços IP de origem e destino permanecem inalterados (salvo quando há NAT).

## Comparação: Modelo OSI versus Modelo TCP/IP`,
`1. **Número de camadas**: o modelo OSI possui 7 camadas; o modelo TCP/IP clássico (RFC 1122) possui 4 camadas (e a versão híbrida didática possui 5 camadas).
2. **Origem e abordagem**: no modelo OSI, a arquitetura conceitual foi definida antes da implementação dos protocolos; no modelo TCP/IP, os protocolos surgiram primeiro e o modelo foi abstraído depois para descrevê-los.
3. **Camadas de Sessão e Apresentação**: existem explicitamente no modelo OSI (camadas 5 e 6), mas não existem como camadas separadas no modelo TCP/IP, cujas funções ficam a cargo da camada de Aplicação (ou da própria aplicação).
4. **Camadas Física e de Enlace**: são separadas no modelo OSI (camadas 1 e 2), mas unificadas na camada de Acesso à Rede (ou Interface de Rede) no modelo TCP/IP clássico de 4 camadas.
5. **Confiabilidade na camada de Rede**: o modelo OSI previa serviços orientados a conexão e não orientados a conexão na camada de Rede; o modelo TCP/IP opera exclusivamente no modo não orientado a conexão na camada de Internet (IP), deixando a confiabilidade a cargo do TCP na camada de Transporte.
6. **Separação entre serviço, interface e protocolo**: o modelo OSI distingue rigorosamente serviço (o que a camada faz), interface (como a camada superior acessa) e protocolo (como a camada implementa), tornando-o mais genérico; o modelo TCP/IP não faz essa distinção com o mesmo rigor, sendo fortemente acoplado aos seus protocolos.

## Pegadinhas e confusões comuns`,
`1. **Troca de PDU entre TCP e UDP**: na camada de transporte, a PDU do TCP denomina-se segmento, enquanto a PDU do UDP denomina-se datagrama (e na camada de rede, pacote ou datagrama IP); a banca costuma trocar "segmento" com "quadro" ou "pacote".
2. **Quantidade de camadas do TCP/IP**: o modelo TCP/IP oficial da RFC 1122 possui 4 camadas (Acesso à Rede, Internet, Transporte e Aplicação), e não 5 ou 7; alguns autores didáticos adotam 5 camadas ao separar Física e Enlace, mas a referência normativa clássica é 4.
3. **Sessão e Apresentação no TCP/IP**: o modelo TCP/IP não possui camadas dedicadas de Sessão nem de Apresentação; quando uma questão afirma que a camada de Apresentação do TCP/IP realiza criptografia, a afirmação está errada porque essas funções pertencem à camada de Aplicação no TCP/IP.
4. **Endereço IP versus endereço MAC durante o roteamento**: ao atravessar roteadores (sem NAT), os endereços IP de origem e destino permanecem os mesmos do início ao fim da comunicação, enquanto os endereços MAC de origem e destino mudam a cada enlace (salto a salto).
5. **Camada do protocolo ICMP**: o ICMP (Internet Control Message Protocol), utilizado por ferramentas como ping e traceroute, é um protocolo da camada de Rede (Internet), encapsulado diretamente em pacotes IP, e não um protocolo da camada de Transporte ou Aplicação.
6. **Camada do protocolo ARP**: o ARP (Address Resolution Protocol) atua na resolução de endereços IPv4 (camada 3) para endereços MAC (camada 2), sendo classificado na fronteira entre as camadas de Enlace e Rede (não pertence à camada de Transporte nem à de Aplicação).
7. **Subcamadas do Enlace (IEEE 802)**: a camada de Enlace divide-se em LLC (802.2, subcamada superior) e MAC (subcamada inferior); a banca costuma inverter qual é a superior e qual é a inferior, ou atribuir o endereçamento físico de 48 bits à subcamada LLC em vez da MAC.
8. **Equipamentos e suas camadas**: hub (repetidor multiporta) opera na camada 1 (Física); switch convencional e bridge operam na camada 2 (Enlace); roteador opera na camada 3 (Rede); gateway de aplicação e firewall proxy operam até a camada 7 (Aplicação).
9. **Criptografia e compressão no modelo OSI**: no modelo OSI, a criptografia de formato e a compressão de dados pertencem à camada 6 (Apresentação), e não à camada 5 (Sessão) ou à camada 7 (Aplicação), embora protocolos reais da pilha TCP/IP como o TLS operem na camada de Aplicação (ou entre Transporte e Aplicação).
10.`,
`**Palavra absoluta sobre comunicação entre camadas**: no modelo OSI, uma camada presta serviços apenas à camada imediatamente superior e utiliza apenas a imediatamente inferior (princípio da modularidade estrita); afirmar que a camada de Aplicação se comunica diretamente com a camada de Rede no modelo OSI puro é incorreto.
11. **Encapsulamento com rodapé (trailer)**: todas as camadas adicionam cabeçalho na transmissão, mas apenas a camada de Enlace (camada 2) adiciona rotineiramente um rodapé (trailer) contendo o FCS (Frame Check Sequence) para detecção de erros.
12. **Protocolo OSPF versus BGP quanto à camada de transporte**: o OSPF opera diretamente sobre o protocolo IP (protocolo IP número 89), sem usar TCP ou UDP, enquanto o BGP utiliza TCP (porta 179) e o RIP utiliza UDP (porta 520).

## Pontos para memorizar

- O modelo OSI (ISO/IEC 7498-1) possui 7 camadas: Física (1), Enlace (2), Rede (3), Transporte (4), Sessão (5), Apresentação (6) e Aplicação (7).
- O modelo TCP/IP clássico (RFC 1122) possui 4 camadas: Acesso à Rede, Internet, Transporte e Aplicação.
- As PDUs são: Bits (Física), Quadro/Frame (Enlace), Pacote/Datagrama IP (Rede), Segmento (Transporte TCP) ou Datagrama (Transporte UDP) e Dados/Mensagem (Aplicação).
- A camada de Enlace divide-se em duas subcamadas: LLC (superior, IEEE 802.2) e MAC (inferior, controle de acesso ao meio e endereço físico de 48 bits).
- Apenas a camada de Enlace adiciona um trailer (rodapé) com FCS para detecção de erros ao encapsular dados.
- No roteamento sem NAT, os endereços IP de origem e destino mantêm-se constantes fim a fim, enquanto os endereços MAC de origem e destino são trocados a cada salto.
- A camada 5 (Sessão) gerencia diálogos e pontos de sincronização (checkpoints); a camada 6 (Apresentação) trata sintaxe, codificação, compressão e criptografia.
- Hub opera na camada 1, switch L2 e bridge na camada 2, e roteador na camada 3.`,
];
module.exports = { ARQ, A, trechos: T.map((texto, n) => ({ id: A + ':' + n, arquivo: ARQ, pagina: null, texto })) };
