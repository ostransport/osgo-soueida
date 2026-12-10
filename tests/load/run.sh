#!/usr/bin/env bash
# Enchaînement du test de charge (dans « firebase emulators:exec » : base de test isolée, détruite à la fin)
set -u
cd "$(dirname "$0")"
mkdir -p out
node worker-server.mjs > out/worker.log 2>&1 &
sleep 2
node seed.mjs || exit 1
for v in ${LEVELS:-100 500 1000 2000 3000 5000}; do
  sleep 25   # anti-abus : 20 s minimum entre deux commandes d'un même client
  k6 run --quiet -e VUS=$v -e MODE=burst -e STAGE=burst-$v speed.k6.js || true
done
if [ -n "${SPIKE:-3000}" ]; then sleep 25; k6 run --quiet -e VUS=${SPIKE:-3000} -e MODE=ramp -e RAMP=10s -e STAGE=spike-${SPIKE:-3000} speed.k6.js || true; fi
if [ -n "${SOAK:-}" ]; then sleep 25; k6 run --quiet -e VUS=${SOAK_VUS:-3000} -e MODE=soak -e DUR=$SOAK -e PACE=${PACE:-300} -e STAGE=soak-$SOAK speed.k6.js || true; fi
node verify.mjs
tail -3 out/worker.log
