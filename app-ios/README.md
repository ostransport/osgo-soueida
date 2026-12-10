# Speed Driver pour iPhone (préparé, pas encore publié)

Même principe que l'appli Android : une coque native (Capacitor) autour de `https://speedsweida.com/?app=driver`, avec :
- **GPS en arrière-plan / écran verrouillé** : `@capacitor-community/background-geolocation` (mode « toujours », indicateur bleu iOS) ;
  le site l'utilise automatiquement à la place du service Android (`SpeedLocation`) ;
- **notifications push** appli fermée : `@capacitor/push-notifications` (APNs via Firebase Cloud Messaging).

La construction de test (simulateur, sans signature, **gratuite**) se lance dans GitHub Actions › « Préparer Speed Driver iPhone ».

## Pour publier (dépense : votre autorisation est nécessaire)
1. Adhérer au **Apple Developer Program** (99 $ / an).
2. Créer l'identifiant `com.speedsweida.driver`, la clé APNs (à déposer dans Firebase › Cloud Messaging) et un certificat de distribution.
3. Ajouter les secrets GitHub de signature ; la même tâche produira alors le fichier `.ipa` pour TestFlight puis l'App Store (revue Apple).
