#!/bin/bash
# Uso: PORT=4800 ./testes/ver.sh t17     (roda um teste mostrando a saída completa, para depurar)
cd "$(dirname "$0")"
export PORT=${PORT:-4100} REPO=${REPO:-$(cd .. && pwd)} NODE_PATH=$(npm root -g)
node server.js > /tmp/srv-$PORT.log 2>&1 &
SRV=$!
trap 'kill $SRV 2>/dev/null' EXIT
for i in $(seq 1 30); do curl -s localhost:$PORT/__fake >/dev/null && break; sleep 0.3; done
curl -s localhost:$PORT/__reset >/dev/null
timeout 590 node $1.js 2>&1
