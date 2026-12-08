# Speed – Cloud Functions (préparées, non déployées)

Rien n'est actif. Le déploiement demande le forfait Firebase **Blaze** et l'accord du propriétaire.

## Fonctions
| Fonction | Rôle | Interrupteur |
|---|---|---|
| `onOrderDone` | Points de fidélité et parrainage à la fin d'une course | `config/growth.loyalty.on`, `config/growth.referral.on` |
| `redeemPoints` | Convertir les points en crédit | `config/growth.loyalty.on` |
| `plusSubscribe`, `plusRenew` | Speed Plus (abonnement mensuel payé avec le solde) | `config/growth.plus.on` |
| `fraudGuard` | Commandes en rafale / annulations répétées → alerte et annulation | `config/growth.fraud.on` |
| `budgetGuard` | Coupe toutes les fonctions si le budget est dépassé | `config/kill.fn` |

Limites : 2 instances au plus par fonction, 256 Mo, 30 s. Logique testée : `npm test` (fichier `logic.test.mjs`).

## Activation sûre (seulement après accord)
1. Créer un **compte de facturation propre à Speed** (pas celui d'OS Transport) dans Google Cloud Console → Facturation.
2. Le relier au projet `osgo-soueida` (Console Firebase → Utilisation et facturation → Passer à Blaze).
3. Budgets et alertes 5 $, 20 $, 50 $ : voir `scripts/budget-alertes.sh` (à lancer par le propriétaire, connecté à son compte).
4. Régler `region` dans `index.js` sur l'emplacement de la base Firestore.
5. `cd functions && npm install && npx firebase deploy --only functions`.
6. Activer les fonctions une par une dans `config/growth`.
