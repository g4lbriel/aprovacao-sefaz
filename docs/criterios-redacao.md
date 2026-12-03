# Critérios da redação: o que foi implementado, de onde vem e quanto confiar

Autor: agente de redação. Data: 03/12/2026. Complementa `docs/criterios-redacao-proposta.md` (analista 3), que não está nesta cópia, mas está no repositório principal. Tudo que está em `CONFIG` (`api/_lib/ia/discursiva.js`) e em `redacao-plano.js` é provisório.

## Fontes e confiança

| Fato usado | Fonte (acesso em 03/12/2026) | Confiança |
|---|---|---|
| Dissertativa de 35 a 40 linhas, 100 pontos, 50% conhecimentos e 50% idioma (ortografia, gramática, estrutura, coerência, coesão) | Edital CNU 2024 Bloco 2, itens 7.1.2.7 e 7.1.2.8: <https://www.gov.br/gestao/pt-br/concursonacional/editais/edital_bloco2_versaoretificada09ago2024.pdf> | Alta (edital lido) |
| Zero por texto a lápis, por menos linhas que o mínimo e por fuga ao tema; conhecimento zerado anula o idioma | mesmo edital, 7.1.2.7.1 | Alta |
| Cinco critérios da redação da Cesgranrio (tema, tipo de texto, coesão, seleção e relação de argumentos, norma-padrão), sem pesos | Edital CNU 2024 Bloco 8, 7.1.2.6: <https://www.gov.br/gestao/pt-br/concursonacional/editais/edital_bloco8_versaoretificada09ago2024.pdf> | Alta para os nomes, nenhuma para os pesos |
| Sefaz-BA 2022 (FGV): discursiva técnica de 25 pontos, mínimo 13, avaliada por conhecimento, fluência e coerência | Edital Sefaz-BA 2022, item 11 (zip do Gabriel) e espelho <https://conhecimento.fgv.br/sites/default/files/concursos/saebba2022_espelhos_discursivas.pdf> | Alta |
| Grade de 5 blocos com níveis, inspirada no Enem | <https://agenciagov.ebc.com.br/noticias/202609/enem-2026-cartilha-da-redacao-esta-disponivel-1> | Baixa (fonte secundária, cartilha não lida) |
| Não existe espelho de dissertativa da Cesgranrio publicado | busca do analista 3 e minha | Ausência de evidência, não prova |

## O que é construção própria (confiança baixa, marcada provisória na tela)

- Notas por critério em passos de 0,5 e os descritores dos níveis.
- Critérios 1 a 3 de conteúdo (adequação, domínio, argumentação) e 4 e 5 de idioma (coerência e estrutura, norma-padrão), 2,0 cada.
- Escala de desvios da norma por 300 palavras: até 3 vale 2,0; 7, 1,5; 12, 1,0; 20, 0,5; acima, 0. O limite cresce em textos maiores.
- Trava: com critérios 1 e 2 somando 1,0 ou menos, os critérios 4 e 5 ficam em 1,0 no máximo.
- Desconto de 1,0 por cópia de 8 palavras seguidas dos textos de apoio. Excesso de linhas só avisa (os editais lidos só punem o mínimo).
- Espaçamento: primeira redação depois de 4 dias de estudo, depois a cada 5, 6, 7 em ciclo.
- Limiar de "texto fraco": menos de 80 palavras, fuga ao tema, critério 1 ou 2 zerado, ou nota bruta abaixo de 3 de 10.
- Caracteres por linha (85) para estimar linhas, tempo sugerido de 75 minutos.

## Conflito entre pedido e edital

O Gabriel pediu que a prática seja sempre redação. O edital Sefaz-BA 2022 (FGV, mesma área) trazia discursiva técnica. Decisão: a redação é um texto dissertativo-técnico sobre TI no serviço público, com comando em lista de aspectos a analisar (como no CNU 2024), e os critérios 1 a 3 medem conteúdo técnico. Quando o edital da Cesgranrio sair, calibrar `CONFIG` e, se vier discursiva técnica pura, reativar um formato técnico.
