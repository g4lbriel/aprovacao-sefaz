# Redes e Segurança, parte 1: modelos de camadas, endereçamento IPv4 e IPv6
*Texto de estudo elaborado para preparação, a conferir com a bibliografia. Não é o edital.*

Este texto é a primeira de sete partes do tópico Redes e Segurança. A parte 1 trata dos modelos de referência em camadas e do endereçamento IP. A parte 2 trata dos protocolos de aplicação e de transporte. A parte 3 trata de roteamento, comutação e redes sem fio. A parte 4 trata de VPN, firewalls e conceitos básicos de segurança. A parte 5 trata de ameaças, ataques, autenticação e controle de acesso. A parte 6 trata de criptografia, certificação digital e TLS. A parte 7 trata de gestão de riscos, normas ISO, LGPD, resposta a incidentes, backup e continuidade.

## Por que existem modelos em camadas
Um modelo em camadas divide a comunicação entre computadores em partes menores, cada uma com uma função bem definida e uma interface com as camadas vizinhas. Cada camada presta serviço à camada de cima e usa o serviço da camada de baixo. A vantagem é a modularidade: é possível trocar a tecnologia de uma camada (por exemplo, passar de cabo para Wi-Fi) sem alterar as demais. Dois modelos aparecem em prova: o modelo de referência OSI e o modelo (ou arquitetura) TCP/IP.

## O modelo OSI
OSI significa Open Systems Interconnection (Interconexão de Sistemas Abertos). É um modelo de referência da ISO com sete camadas, numeradas de baixo para cima. É um modelo conceitual, usado para ensino e para classificar protocolos, e não a pilha que a Internet realmente usa.

A camada 1 é a Física: transmite bits brutos pelo meio (cabos, fibra, rádio), define níveis de sinal, conectores e taxas. Equipamentos típicos: hub, repetidor, cabos. A camada 2 é a de Enlace de Dados: organiza os bits em quadros (frames), faz o endereçamento físico (endereço MAC), detecta erros (campo FCS, com CRC) e controla o acesso ao meio. Equipamentos típicos: switch e ponte. Exemplos: Ethernet (IEEE 802.3), Wi-Fi (IEEE 802.11), PPP.

A camada 3 é a de Rede: faz o endereçamento lógico (endereço IP), o roteamento e a entrega de pacotes entre redes diferentes. Equipamento típico: roteador. Protocolos: IP, ICMP, protocolos de roteamento e IPsec (que atua nesta camada). A camada 4 é a de Transporte: oferece comunicação fim a fim entre processos, identificados por portas; trata de segmentação, multiplexação e, no TCP, de confiabilidade, controle de fluxo e controle de congestionamento. Protocolos: TCP e UDP.

A camada 5 é a de Sessão: controla o diálogo entre aplicações, com abertura, manutenção, encerramento e pontos de sincronização. A camada 6 é a de Apresentação: trata da representação dos dados, da conversão de formatos e códigos, da compressão e, conceitualmente, da criptografia. A camada 7 é a de Aplicação: oferece ao usuário e aos programas os serviços de rede, como web, e-mail e transferência de arquivos. Na prática, protocolos como HTTP, SMTP e DNS são classificados na camada 7 do OSI.

Para memorizar as camadas de cima para baixo: Aplicação, Apresentação, Sessão, Transporte, Rede, Enlace, Física. A unidade de dados de cada camada é chamada PDU (Protocol Data Unit): dados na aplicação, segmento (TCP) ou datagrama (UDP) no transporte, pacote (ou datagrama IP) na rede, quadro no enlace e bits na física.

## O modelo TCP/IP
A arquitetura TCP/IP é a pilha efetivamente usada na Internet. Na versão de quatro camadas, que é a mais cobrada, as camadas são: Aplicação, Transporte, Internet (também chamada Inter-redes ou Rede) e Acesso à Rede (também chamada Interface de Rede, Enlace ou Host-Rede). A camada de Aplicação do TCP/IP reúne o que, no OSI, são as camadas 5, 6 e 7. A camada de Acesso à Rede reúne as camadas 1 e 2 do OSI. Já a camada de Transporte equivale à camada 4, e a camada de Internet equivale à camada 3.

Alguns livros-texto apresentam o TCP/IP com cinco camadas, separando a Física do Enlace. Quando a questão não especifica, a versão de quatro camadas é a mais segura; se a questão disser cinco camadas, a divisão é Aplicação, Transporte, Rede, Enlace e Física.

Encapsulamento é o processo pelo qual cada camada, ao enviar, acrescenta seu próprio cabeçalho (e, no enlace, também uma cauda) aos dados recebidos da camada superior. No destino ocorre o desencapsulamento, em que cada camada remove o cabeçalho correspondente. Exemplo: o navegador gera uma requisição HTTP; o TCP a encapsula em um segmento com portas de origem e destino; o IP a encapsula em um pacote com endereços IP de origem e destino; o Ethernet a encapsula em um quadro com endereços MAC e FCS.

## Camadas e equipamentos
Um hub (concentrador) opera na camada 1 e apenas repete o sinal por todas as portas, formando um único domínio de colisão. Um switch (comutador) comum opera na camada 2 e encaminha quadros com base no endereço MAC; cada porta é um domínio de colisão separado. Um switch de camada 3 acrescenta funções de roteamento. Um roteador opera na camada 3 e encaminha pacotes com base no endereço IP; cada interface do roteador pertence a um domínio de broadcast diferente. O termo gateway é usado em vários sentidos: pode designar o roteador que dá saída a uma rede (gateway padrão) ou um dispositivo que converte protocolos entre redes diferentes, inclusive até a camada 7.

## Endereçamento IPv4: estrutura
O endereço IPv4 tem 32 bits, escritos em quatro octetos separados por pontos, cada um de 0 a 255 (notação decimal pontilhada). O total de endereços possíveis é 2 elevado a 32, ou 4.294.967.296. Um endereço tem duas partes: a parte de rede, que identifica a rede, e a parte de host, que identifica o dispositivo dentro dela. A máscara de sub-rede indica quais bits pertencem à rede (bits 1) e quais pertencem ao host (bits 0). A notação CIDR (Classless Inter-Domain Routing) escreve a máscara como prefixo: 192.168.10.0/24 significa que os 24 primeiros bits são de rede, o que equivale à máscara 255.255.255.0.

## Classes de endereço (classful)
No esquema original, o primeiro octeto definia a classe e a máscara padrão. A classe A vai de 1.0.0.0 a 126.255.255.255, com máscara padrão /8 (255.0.0.0): são 126 redes e 16.777.214 hosts por rede. A classe B vai de 128.0.0.0 a 191.255.255.255, com máscara /16 (255.255.0.0): são 16.384 redes e 65.534 hosts por rede. A classe C vai de 192.0.0.0 a 223.255.255.255, com máscara /24 (255.255.255.0): são 2.097.152 redes e 254 hosts por rede.

A classe D vai de 224.0.0.0 a 239.255.255.255 e é reservada ao multicast, sem divisão em rede e host. A classe E vai de 240.0.0.0 a 255.255.255.255 e é reservada para uso experimental ou futuro. O bloco 127.0.0.0/8 (classe A) é reservado ao loopback, usado para testar a pilha local; o endereço 127.0.0.1 é o mais conhecido. O esquema por classes foi substituído pelo CIDR no início da década de 1990, que permite prefixos de qualquer tamanho; mesmo assim, as classes continuam sendo cobradas em prova como referência histórica e para a máscara padrão.

## Endereços especiais e privados
Os endereços privados (RFC 1918) não são roteados na Internet pública e podem ser reutilizados em redes internas. São três blocos: 10.0.0.0/8 (de 10.0.0.0 a 10.255.255.255), 172.16.0.0/12 (de 172.16.0.0 a 172.31.255.255) e 192.168.0.0/16 (de 192.168.0.0 a 192.168.255.255). Atenção: o bloco intermediário termina em 172.31, de modo que 172.32.0.1 é um endereço público. Para acessar a Internet, um host com endereço privado depende de NAT.

Outros endereços reservados: 0.0.0.0 (endereço não especificado ou "esta rede"); 169.254.0.0/16 (endereços link-local, atribuídos automaticamente quando um host não obtém endereço por DHCP, mecanismo conhecido como APIPA no Windows); 255.255.255.255 (broadcast limitado, restrito à rede local); 100.64.0.0/10 (espaço compartilhado usado por provedores em CGNAT, que não é um bloco privado da RFC 1918); e os blocos 192.0.2.0/24, 198.51.100.0/24 e 203.0.113.0/24, reservados para documentação.

## Endereços de rede, de broadcast e hosts úteis
Em cada sub-rede, o primeiro endereço (todos os bits de host em 0) identifica a rede e o último (todos os bits de host em 1) é o endereço de broadcast direcionado. Nenhum dos dois pode ser atribuído a um host. Portanto, com h bits de host, o número de hosts úteis é 2^h - 2. O número de bits de host é 32 menos o prefixo.

Exemplo resolvido 1: o host 192.168.10.77/26. O prefixo /26 deixa 6 bits de host, logo cada bloco tem 64 endereços, e 62 hosts úteis (2^6 - 2). A máscara é 255.255.255.192. Os blocos de 64 no último octeto começam em 0, 64, 128 e 192; o valor 77 cai no bloco que começa em 64. Rede: 192.168.10.64. Broadcast: 192.168.10.127. Faixa de hosts: de 192.168.10.65 a 192.168.10.126.

Exemplo resolvido 2: o host 172.16.45.9/20. O prefixo /20 deixa 12 bits de host, o que dá 4.094 hosts úteis. A máscara é 255.255.240.0 (o terceiro octeto tem 4 bits de rede, 11110000, que vale 240). O salto no terceiro octeto é 16 (256 menos 240). O valor 45 está no bloco que começa em 32. Rede: 172.16.32.0. Broadcast: 172.16.47.255. Faixa de hosts: de 172.16.32.1 a 172.16.47.254.

Exemplo resolvido 3: o host 200.10.5.130/27. O prefixo /27 deixa 5 bits de host: 32 endereços por bloco e 30 hosts úteis. A máscara é 255.255.255.224. Os blocos começam em 0, 32, 64, 96, 128, 160, 192 e 224; o valor 130 cai no bloco de 128. Rede: 200.10.5.128. Broadcast: 200.10.5.159. Faixa de hosts: de 200.10.5.129 a 200.10.5.158.

## Tabela de prefixos mais cobrados
O prefixo /24 tem máscara 255.255.255.0 e 254 hosts úteis. O /25 tem 255.255.255.128 e 126 hosts. O /26 tem 255.255.255.192 e 62 hosts. O /27 tem 255.255.255.224 e 30 hosts. O /28 tem 255.255.255.240 e 14 hosts. O /29 tem 255.255.255.248 e 6 hosts. O /30 tem 255.255.255.252 e 2 hosts, formato clássico de enlace ponto a ponto entre roteadores. O /31 (255.255.255.254) tem apenas 2 endereços e, por convenção moderna de enlaces ponto a ponto, pode ser usado sem endereço de rede e de broadcast; o /32 identifica um único host. Os prefixos /16 (255.255.0.0, 65.534 hosts) e /8 (255.0.0.0, 16.777.214 hosts) completam a lista.

A máscara curinga (wildcard) é o inverso bit a bit da máscara: a máscara 255.255.255.192 tem curinga 0.0.0.63. Ela aparece em listas de controle de acesso e na configuração do OSPF em alguns equipamentos.

## Divisão em sub-redes (subnetting)
Dividir uma rede em sub-redes consiste em emprestar bits da parte de host para a parte de rede. Emprestando n bits, obtêm-se 2^n sub-redes de mesmo tamanho. Exemplo resolvido 4: dividir 192.168.1.0/24 em 4 sub-redes iguais exige emprestar 2 bits (2^2 = 4), resultando em prefixo /26 e 62 hosts úteis por sub-rede. As sub-redes são 192.168.1.0/26, 192.168.1.64/26, 192.168.1.128/26 e 192.168.1.192/26. A primeira vai de 192.168.1.1 a 192.168.1.62 (broadcast 192.168.1.63) e a última vai de 192.168.1.193 a 192.168.1.254 (broadcast 192.168.1.255). Se fossem necessárias 8 sub-redes, seriam 3 bits emprestados, prefixo /27 e 30 hosts por sub-rede.

Para descobrir o prefixo a partir da necessidade de hosts, procura-se o menor h tal que 2^h - 2 seja maior ou igual ao número de hosts necessários. Exemplo: para 50 hosts, h = 6 (2^6 - 2 = 62), logo o prefixo é /26. Para 100 hosts, h = 7 (126), prefixo /25. Para 20 hosts, h = 5 (30), prefixo /27. Para 2 hosts, h = 2, prefixo /30.

## VLSM e sumarização
VLSM (Variable Length Subnet Mask) é o uso de máscaras de tamanhos diferentes dentro da mesma rede, para evitar desperdício. A regra prática é alocar primeiro a maior sub-rede e prosseguir em ordem decrescente de tamanho. Exemplo resolvido 5: dada a rede 192.168.5.0/24, atender sub-redes de 100, 50, 20 e 2 hosts. Para 100 hosts, usa-se /25: 192.168.5.0/25 (126 hosts, até 192.168.5.127). Para 50 hosts, usa-se /26: 192.168.5.128/26 (até 192.168.5.191). Para 20 hosts, usa-se /27: 192.168.5.192/27 (até 192.168.5.223). Para o enlace de 2 hosts, usa-se /30: 192.168.5.224/30 (hosts 192.168.5.225 e 192.168.5.226, broadcast 192.168.5.227). Sobra espaço livre a partir de 192.168.5.228.

Sumarização (ou agregação de rotas, supernetting) é o processo inverso: combinar várias redes contíguas em um único prefixo mais curto, o que reduz o tamanho das tabelas de roteamento. Exemplo resolvido 6: as quatro redes 192.168.0.0/24, 192.168.1.0/24, 192.168.2.0/24 e 192.168.3.0/24 resumem-se em 192.168.0.0/22. Para a agregação ser possível, o número de redes deve ser potência de 2, elas devem ser contíguas e o primeiro bloco deve estar alinhado ao tamanho do bloco resultante. Por isso 10.1.8.0/24 a 10.1.11.0/24 resumem-se em 10.1.8.0/22, mas 10.1.1.0/24 a 10.1.4.0/24 não formam um único bloco.

## Tipos de comunicação em IPv4
Unicast é a comunicação de um para um. Broadcast é a comunicação de um para todos os hosts da rede local; roteadores não encaminham broadcast, de modo que cada interface de roteador delimita um domínio de broadcast. Multicast é a comunicação de um para um grupo de receptores que se inscreveram, usando a faixa 224.0.0.0/4. Anycast, em que o mesmo endereço é anunciado por vários destinos e a entrega é feita ao mais próximo, existe de fato em IPv6 e, em IPv4, é obtido por técnicas de roteamento.

## O cabeçalho IPv4 em linhas gerais
O cabeçalho IPv4 tem tamanho mínimo de 20 bytes. Entre seus campos estão: versão, IHL (tamanho do cabeçalho), DSCP/ECN (qualidade de serviço), tamanho total, identificação, flags e deslocamento de fragmento (usados na fragmentação), TTL (Time to Live), protocolo (indica o protocolo da camada superior, por exemplo 6 para TCP, 17 para UDP e 1 para ICMP), checksum do cabeçalho, endereço de origem e endereço de destino. O TTL é decrementado a cada roteador; ao chegar a zero, o pacote é descartado e um aviso ICMP é enviado à origem, o que impede loops infinitos e é a base do comando traceroute.

## IPv6: motivação e formato
O IPv6 foi criado para resolver o esgotamento dos endereços IPv4. Seu endereço tem 128 bits (2^128, cerca de 3,4 vezes 10 elevado a 38 endereços), escritos em oito grupos de 16 bits em hexadecimal, separados por dois-pontos. Exemplo: 2001:0db8:0000:0000:0000:ff00:0042:8329.

Há duas regras de abreviação. Primeira: zeros à esquerda de cada grupo podem ser omitidos. Segunda: uma única sequência de grupos consecutivos formados só por zeros pode ser substituída por dois-pontos duplos (::), e isso só pode ser feito uma vez em cada endereço, pois, do contrário, seria impossível saber quantos grupos cada :: representa. Aplicando as duas regras ao exemplo, obtém-se 2001:db8::ff00:42:8329. O endereço de loopback é ::1 e o endereço não especificado é ::. O prefixo de rede é indicado como em IPv4, com barra: 2001:db8:abcd::/48.

## IPv6: tipos de endereço
O IPv6 não tem broadcast. Seus tipos são unicast, multicast e anycast. Entre os unicast, o global (roteável na Internet) usa o bloco 2000::/3; o link-local usa fe80::/10 e só vale no enlace local, sendo obrigatório em toda interface IPv6; o unique local usa fc00::/7 e cumpre papel parecido com o dos endereços privados do IPv4. O multicast usa ff00::/8 e substitui o broadcast em funções como a descoberta de vizinhos. O bloco 2001:db8::/32 é reservado para documentação.

Na prática, a sub-rede IPv6 padrão tem prefixo /64: os 64 primeiros bits identificam a rede e os 64 últimos identificam a interface. Uma organização que receba um bloco /48 dispõe de 16 bits para sub-redes, ou seja, 65.536 sub-redes /64, cada uma com 2^64 endereços. Não se calcula "hosts úteis" em IPv6 como em IPv4, pois o espaço é enorme e não há endereço de broadcast.

## IPv6: características
O cabeçalho IPv6 tem tamanho fixo de 40 bytes, com campos como versão, classe de tráfego, rótulo de fluxo, tamanho da carga, próximo cabeçalho, limite de saltos (equivalente ao TTL) e endereços de origem e destino. Não há checksum de cabeçalho. Os roteadores não fragmentam pacotes; a fragmentação, quando necessária, é feita pela origem. Opções ficam em cabeçalhos de extensão. O IPv6 foi projetado para suportar o IPsec, embora o uso deste não seja obrigatório.

A configuração automática ocorre por SLAAC (Stateless Address Autoconfiguration), em que o host monta o próprio endereço a partir do prefixo anunciado pelo roteador, ou por DHCPv6. O Neighbor Discovery Protocol (NDP), que usa mensagens ICMPv6, substitui o ARP do IPv4 na descoberta do endereço de enlace dos vizinhos. A transição entre as versões usa pilha dupla (dual stack, em que o equipamento fala as duas versões ao mesmo tempo), tunelamento (pacotes IPv6 encapsulados em IPv4) e tradução (como NAT64).

## Comparação rápida IPv4 e IPv6
Tamanho do endereço: 32 bits no IPv4 e 128 bits no IPv6. Notação: decimal pontilhada e hexadecimal com dois-pontos. Broadcast: existe no IPv4 e não existe no IPv6. Resolução de endereço de enlace: ARP no IPv4 e NDP no IPv6. Cabeçalho: tamanho mínimo de 20 bytes e variável no IPv4, tamanho fixo de 40 bytes no IPv6. Fragmentação: roteadores e origem no IPv4, somente a origem no IPv6. Checksum do cabeçalho: presente no IPv4 e ausente no IPv6.

## O que a banca costuma cobrar
Provas com cinco alternativas costumam pedir: a camada em que atua determinado protocolo ou equipamento (por exemplo, "o roteador opera na camada de rede"); a correspondência entre OSI e TCP/IP; o cálculo do endereço de rede, de broadcast ou do número de hosts de uma sub-rede; a identificação de um endereço como privado ou público; a abreviação correta de um endereço IPv6; e as diferenças entre IPv4 e IPv6. Questões de cálculo costumam dar um endereço com máscara ou prefixo e pedir a faixa de hosts úteis. Outro padrão frequente é perguntar qual a máscara necessária para atender a um número mínimo de hosts.

## Pegadinhas comuns
Trocar a camada de um equipamento: o switch comum atua no enlace, e o roteador na rede. Afirmar que o número de hosts de uma sub-rede é 2^h, esquecendo-se de subtrair os endereços de rede e de broadcast. Considerar 172.32.x.x como privado. Dizer que o IPv6 tem broadcast. Usar "::" duas vezes no mesmo endereço IPv6. Afirmar que o TCP/IP tem sete camadas. Afirmar que o OSI é a pilha efetivamente implementada na Internet. Dizer que a máscara /26 é 255.255.255.224 (esta é a /27). Dizer que a camada de transporte trata de endereços IP (o endereçamento lógico é da camada de rede; o transporte usa portas). Atribuir a criptografia à camada de aplicação do OSI, quando a Apresentação é a camada que a abriga conceitualmente.

## Resumo para revisão
- OSI tem 7 camadas: Física, Enlace, Rede, Transporte, Sessão, Apresentação, Aplicação (de baixo para cima).
- TCP/IP tem 4 camadas: Acesso à Rede, Internet, Transporte, Aplicação.
- PDU: bits, quadro, pacote, segmento (TCP) ou datagrama (UDP), dados.
- Hub: camada 1. Switch: camada 2. Roteador: camada 3.
- IPv4 tem 32 bits; hosts úteis são 2^h - 2.
- Classe A de 1 a 126, B de 128 a 191, C de 192 a 223, D (multicast) de 224 a 239, E (reservada) de 240 a 255.
- Privados: 10.0.0.0/8, 172.16.0.0/12 (de 172.16 a 172.31) e 192.168.0.0/16.
- /24 tem 254 hosts, /25 tem 126, /26 tem 62, /27 tem 30, /28 tem 14, /29 tem 6, /30 tem 2.
- VLSM: alocar do maior bloco para o menor. Sumarização: agrupar blocos contíguos e alinhados em um prefixo menor.
- IPv6 tem 128 bits, sem broadcast, cabeçalho de 40 bytes, NDP no lugar do ARP, "::" uma única vez.

## Para conferir
- TANENBAUM, Andrew S.; WETHERALL, David. Redes de Computadores. Pearson (edição brasileira).
- KUROSE, James F.; ROSS, Keith W. Redes de Computadores e a Internet: uma abordagem top-down. Pearson.
- FOROUZAN, Behrouz A. Comunicação de Dados e Redes de Computadores. McGraw-Hill (AMGH).
- RFC 791 (Internet Protocol), RFC 1918 (Address Allocation for Private Internets), RFC 4632 (CIDR) e RFC 8200 (Internet Protocol, Version 6 Specification), publicadas pelo IETF.
- Todos os cálculos de endereçamento deste texto foram conferidos com o módulo ipaddress do Python. Nenhum ponto marcado com [conferir na fonte] nesta parte.
