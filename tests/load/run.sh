#!/usr/bin/env bash
# Un palier du test de charge (dans « firebase emulators:exec » : base de test isolée, détruite à la fin)
# LEVEL = burst-N (N utilisateurs qui commandent au même moment) | spike-N (N connexions en 10 s) | soak-N (N utilisateurs pendant 60 min)
set -u
cd "$(dirname "$0")"
mkdir -p out
KIND=${LEVEL%%-*}; N=${LEVEL##*-}
node worker-server.mjs > out/worker.log 2>&1 &
sleep 2
CLIENTS=$(( N > 1000 ? N : 1000 )) DRIVERS=$(( N / 3 > 100 ? N / 3 : 100 )) node seed.mjs || exit 1
( while sleep 30; do echo "[machine] $(uptime | sed 's/.*load/load/') · mémoire libre $(free -m | awk '/Mem/{print $7}') Mo"; done ) &
case $KIND in
  burst) k6 run --quiet -e VUS=$N -e MODE=burst -e STAGE=$LEVEL speed.k6.js ;;
  spike) k6 run --quiet -e VUS=$N -e MODE=ramp -e RAMP=10s -e STAGE=$LEVEL speed.k6.js ;;
  soak)  k6 run --quiet -e VUS=$N -e MODE=soak -e DUR=60m -e PACE=300 -e STAGE=$LEVEL speed.k6.js ;;
esac
node verify.mjs
tail -2 out/worker.log
