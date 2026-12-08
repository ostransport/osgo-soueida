#!/usr/bin/env bash
# Alertes budget Speed : 5 $, 20 $ et 50 $ par mois, envoyées par e-mail aux administrateurs du compte de facturation,
# et message Pub/Sub « speed-budget » qui arrête les Cloud Functions au-delà de 50 $ (fonction budgetGuard).
# À lancer par le propriétaire, APRÈS avoir créé un compte de facturation propre à Speed. Ne rien lancer sans accord.
set -euo pipefail
PROJECT=osgo-soueida
BILLING="${1:?Donner le numero du compte de facturation Speed, format XXXXXX-XXXXXX-XXXXXX}"
gcloud pubsub topics create speed-budget --project "$PROJECT" || true
for AMT in 5 20 50; do
  gcloud billing budgets create --billing-account="$BILLING" --display-name="Speed ${AMT}\$" \
    --budget-amount="${AMT}USD" --filter-projects="projects/$PROJECT" \
    --threshold-rule=percent=0.5 --threshold-rule=percent=0.9 --threshold-rule=percent=1.0 \
    $( [ "$AMT" = 50 ] && echo "--notifications-rule-pubsub-topic=projects/$PROJECT/topics/speed-budget" )
done
echo "Budgets créés. Vérifier dans Google Cloud Console → Facturation → Budgets et alertes."
