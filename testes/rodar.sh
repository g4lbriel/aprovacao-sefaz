#!/bin/bash
# Uso: PORT=4300 ./testes/rodar.sh t5 t6     (sem argumentos roda tudo)
# Cada cópia de trabalho usa a sua porta (PORT, PORT+1 e PORT+2) e a sua pasta (REPO).
cd "$(dirname "$0")"
export PORT=${PORT:-4100} REPO=${REPO:-$(cd .. && pwd)} NODE_PATH=$(npm root -g)
node server.js > /tmp/srv-$PORT.log 2>&1 &
SRV=$!
trap 'kill $SRV 2>/dev/null' EXIT
for i in $(seq 1 30); do curl -s localhost:$PORT/__fake >/dev/null && break; sleep 0.3; done
T=${@:-t1 t2 t3 t4 t5 t6 t8 t10 t11 t12 t13 t14 t15 t16 t17 t18 t19 t-red t-plano t-calculo t-qb t-duvida t20 t-agenda t21 t-sinc t22 t-aula t23 t-limite t-pontos}
rc=0
for t in $T; do
  curl -s localhost:$PORT/__reset >/dev/null
  r=$(timeout 590 node $t.js 2>&1); c=$?
  echo "### $t: $(echo "$r" | tail -1)"
  echo "$r" | grep "^FALHA"
  [ $c -ne 0 ] && rc=1
done
exit $rc
