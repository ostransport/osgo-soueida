# Speed – Soueïda

Plateforme de services à la demande (3 applis : client, chauffeur, restaurant) pour Soueïda et ses villages : taxi, repas, colis, déménagement, bricolage, ménage, jardinage.

- **Appli Client** (`#client`) : commander, publier une demande, choisir une offre, suivre le chauffeur sur la carte, noter.
- **Appli Chauffeur / Prestataire** (`#pro`) : carte plein écran comme Uber, GPS en direct, missions proches avec leur prix, navigation Google Maps.
- **Appli Restaurant** (`#resto`) : le restaurant crée son menu (plats, prix, épuisé/disponible), ouvre ou ferme, accepte les commandes avec un temps de préparation, puis signale « prêt ». Le livreur ne voit la commande qu'une fois acceptée, et ne peut la récupérer qu'une fois prête.
- **Administration** (adresse secrète, voir section 4) : demandes, chiffre d'affaires, commission, tarifs.
- Français et arabe, avec un bouton pour changer de langue.
- 182 villages et quartiers avec leurs coordonnées GPS.

Tout est gratuit pour démarrer : hébergement Firebase, base de données Firebase (offre gratuite « Spark »), carte OpenStreetMap, itinéraires OSRM.

---

## Les 3 plateformes

| Appli | Pour qui | Adresse web | Android |
|---|---|---|---|
| **Speed Go** | clients | `/` (accueil) ou `/?app=go` | `SpeedGo.apk` (com.ostransport.speed.go) |
| **Speed Driver** | chauffeurs, prestataires | `/driver/` | `SpeedDriver.apk` (com.ostransport.speed) |
| **Speed Store** | restaurants, commerces | `/store/` | `SpeedStore.apk` (com.ostransport.speed.store) |

Liens de téléchargement : `https://github.com/ostransport/osgo-soueida/releases/latest/download/<fichier>.apk`.
Le site publié est préparé par `scripts/build_site.py` ; les icônes par `scripts/make_icons.py`.

## Page d'accueil

La page d'accueil présente les trois plateformes (client, chauffeur, restaurant), les services, la sécurité, les villages et une FAQ, en français et en arabe. Les images du dossier `img/` sont de vraies captures de l'appli (`shot-…-fr.webp` et `shot-…-ar.webp`) ; remplacez-les par les vôtres en gardant les mêmes noms. Les textes sont dans `js/home-i18n.js`.

## 1. Tester tout de suite (sans rien installer en ligne)

Sans configuration Firebase, l'appli tourne en **mode démo** : les données restent dans le navigateur.

1. Installez Python (ou n'importe quel petit serveur web).
2. Dans ce dossier : `python3 -m http.server 8000`
3. Ouvrez `http://localhost:8000/#pro` dans un onglet (chauffeur) et `http://localhost:8000/#client` dans un autre onglet (client).
   En démo, chaque onglet compte comme un utilisateur différent.

> L'appli doit être ouverte par un serveur web (http/https), pas en double-cliquant sur `index.html`.

## 2. Créer la base de données (Firebase, gratuit)

1. Allez sur https://console.firebase.google.com et créez un projet (par exemple `osgo-soueida`). Google Analytics n'est pas nécessaire.
2. **Authentication** → Commencer → onglet *Sign-in method* → activez **Anonyme**.
3. **Firestore Database** → Créer une base de données → mode production → choisissez une région proche (par exemple `europe-west`).
4. **Paramètres du projet** (roue dentée) → *Vos applications* → icône **Web `</>`** → donnez un nom → copiez l'objet `firebaseConfig`.
5. Collez ces valeurs dans **`js/config.js`**, dans `FIREBASE` (apiKey, authDomain, projectId…).

## 3. Mettre en ligne (Firebase Hosting, gratuit)

1. Installez Node.js, puis : `npm install -g firebase-tools`
2. `firebase login`
3. Dans ce dossier : `firebase use --add` et choisissez votre projet.
4. `firebase deploy`

Vous obtenez une adresse du type `https://osgo-soueida.web.app`. Les deux applis sont :
- `https://osgo-soueida.web.app/#client`
- `https://osgo-soueida.web.app/#pro`
- `https://osgo-soueida.web.app/#resto`

`firebase deploy` envoie aussi les règles de sécurité (`firestore.rules`).


## 3 bis. Ou mettre en ligne avec GitHub Pages (gratuit, automatique)

Le dépôt contient `.github/workflows/pages.yml` : à chaque modification de la branche `main`, GitHub publie l'appli.

1. Sur GitHub : **Settings → Pages → Source : GitHub Actions** (une seule fois).
2. Poussez le code (ou modifiez un fichier directement sur github.com).
3. L'adresse apparaît dans l'onglet **Actions**, du type `https://ostransport.github.io/osgo-soueida/`.
4. Si vous utilisez Firebase, ajoutez ce domaine dans Firebase → Authentication → Settings → **Domaines autorisés** (`ostransport.github.io`).

Les règles de sécurité Firestore se publient alors à part : copiez le contenu de `firestore.rules` dans Firebase → Firestore → **Règles** → Publier.

## 4. Créer votre compte administrateur (caché et protégé)

L'administration n'a **aucun lien** dans l'appli. Elle s'ouvre seulement avec l'adresse secrète :
`https://ostransport.github.io/osgo-soueida/#gestion-be34863c`
(modifiable dans `js/config.js` → `ADMIN_ROUTE`). Ne la partagez pas.

Pour vous connecter, il faut un e-mail et un mot de passe :

1. Firebase → **Authentication** → *Sign-in method* → activez aussi **E-mail/Mot de passe**.
2. Authentication → onglet **Users** → **Add user** : votre e-mail et un mot de passe solide (12 caractères ou plus).
3. Copiez l'**User UID** affiché pour ce compte.
4. Firestore → collection **`admins`** → document dont l'ID est cet UID → un champ, par exemple `nom` = `Karishi`.
5. Ouvrez l'adresse secrète, entrez l'e-mail et le mot de passe.

Même si quelqu'un trouve l'adresse, il ne voit rien sans ce compte : les règles Firestore refusent les données d'administration à tout compte absent de `admins`.
Conseil : utilisez l'administration sur un navigateur ou un appareil séparé de celui où vous testez l'appli client.

En **mode démo** (sans Firebase) : e-mail `admin@osgo.demo`, mot de passe `osgo-demo-2026`. Ce n'est qu'un test, sans vraie protection.

## 5. Installer sur les téléphones

- **Android / iPhone, sans Play Store** : ouvrez l'adresse dans Chrome ou Safari, puis « Ajouter à l'écran d'accueil ». L'appli s'ouvre en plein écran avec son icône.
- **Google Play** : allez sur https://www.pwabuilder.com, collez votre adresse, choisissez *Android* → vous obtenez un fichier `.aab` à envoyer dans la Google Play Console (compte développeur : 25 $ une seule fois).
  Conseil : publiez deux fiches, « Speed » (client) avec l'adresse `#client` et « Speed Pro » (chauffeur) avec l'adresse `#pro`, en changeant `start_url` dans `manifest.webmanifest` avant chaque génération.


## Inscriptions et validation

- **Client** : il peut regarder les services et les prix sans compte. Dès qu'il appuie sur « Commander » ou « Publier », il doit s'inscrire (prénom, nom, e-mail, téléphone, village), puis sa commande part automatiquement.
- **Chauffeur / prestataire** : prénom, nom, e-mail, téléphone, **activités** (taxi, repas, colis, déménagement, bricolage…, plusieurs possibles) et **véhicule** (voiture, moto, vélo, camionnette, camion, aucun). Photos **prises en direct avec la caméra** (impossible de choisir une image de la galerie) :
  - pour tous : carte d'identité + **selfie** ;
  - véhicule à moteur : véhicule de l'extérieur (plaque visible), carte grise, permis de conduire + numéro de plaque ;
  - taxi en voiture : en plus, l'intérieur du véhicule.
  Chaque photo est réduite automatiquement (< 650 Ko). L'activité et le véhicule ne se changent plus ensuite sans nouvelle vérification. Tant que l'admin n'a pas activé le compte, le chauffeur ne voit qu'un écran d'attente : aucun accès à la carte, aux missions ni aux onglets.
- **Restaurant** : nom du restaurant, adresse, responsable (prénom, nom), e-mail, téléphone. Il peut préparer son menu, mais ne peut **ouvrir** et apparaître aux clients qu'après validation.
- **Admin** (adresse secrète) → « Inscriptions à valider » : « Voir le dossier » affiche les coordonnées et la pièce d'identité, puis **Valider** ou **Refuser**.

Où sont les données : `private/{id}` (coordonnées) et `ids/{id}` (pièce d'identité) ne sont lisibles que par la personne elle-même et par l'admin. Un chauffeur ou un restaurant ne peut pas se valider lui-même (règles `firestore.rules`).
Pensez à publier les nouvelles règles dans Firebase après chaque mise à jour.

## 6. Ce qu'il faut adapter

| Fichier | Quoi |
|---|---|
| `js/config.js` | Firebase, tarifs de départ, commission, fréquence GPS |
| Appli `#resto` | Chaque restaurant s'inscrit lui-même et saisit son menu. Les restaurants d'exemple (`SAMPLES` dans `js/app.js`) disparaissent dès qu'un vrai restaurant est inscrit |
| `js/places.js` | Villages : ajouter ou corriger un nom (FR/AR) ou une position |
| `js/i18n.js` | Tous les textes français et arabes |
| `css/app.css` | Couleurs (noir, or, blanc) et mise en page |

## 7. Limites à connaître avant d'avoir beaucoup d'utilisateurs

- **Carte OpenStreetMap** : gratuite mais réservée à un usage modéré. Au-delà de quelques centaines d'utilisateurs, créez une clé gratuite sur https://www.maptiler.com et remplacez `TILES.url` dans `js/config.js`.
- **Itinéraires OSRM** : serveur public de démonstration, sans garantie. S'il ne répond pas, l'appli estime la distance (vol d'oiseau × 1,3).
- **Firebase gratuit** : 50 000 lectures et 20 000 écritures par jour. Largement assez pour démarrer.
- **Comptes** : la connexion est anonyme (un identifiant par téléphone). Si quelqu'un vide les données de son navigateur, il obtient un nouvel identifiant. Étape suivante conseillée : connexion par numéro de téléphone (Firebase Phone Auth).
- **Téléphone du client** : il est visible des chauffeurs dès que la demande est publiée. Pour le cacher jusqu'à l'acceptation, il faudra le déplacer dans un document séparé.
- **Paiement** : pas de paiement en ligne. Le client paie le prestataire en espèces. Pour un repas, le livreur paie le restaurant au moment de récupérer la commande (montant affiché), puis encaisse le total auprès du client. La commission se règle hors appli.
- **Monnaie** : livre syrienne (nouvelle livre) ou dollar, au choix dans l'Administration, avec le taux de change à mettre à jour.
- **Noms arabes des villages** : transcrits automatiquement, à faire relire par quelqu'un de la région.

## Portail administrateur (lien secret)

Sections : Tableau de bord, Commandes, Chauffeurs (dossiers + photos, valider / refuser / suspendre / supprimer), Restaurants (valider, fermer, supprimer), Clients, Comptabilité (chiffre d'affaires, commission, export CSV), Tarifs et paramètres, Équipe et accès.

**Équipe et accès** (propriétaire seulement) : ajoutez un employé (nom, poste, email). Un mot de passe provisoire est généré : envoyez-lui le lien secret + email + mot de passe. Cochez uniquement les sections qu'il peut voir (ex. Comptabilité seulement). Les Chauffeurs ne sont visibles que si vous cochez « Chauffeurs ». Vous pouvez désactiver ou retirer un membre à tout moment.

Chaque fois que `firestore.rules` change, recopiez-le dans Firebase → Firestore → Règles → Publier.

Pour un designer ou un développeur qui doit modifier le code : ajoutez-le comme collaborateur du dépôt GitHub (Settings → Collaborators).

## Commandes, numéros de téléphone et messagerie

- **Taxi et repas** : la commande est proposée automatiquement au chauffeur libre le plus proche (en ligne, validé, pas déjà en mission). Il a 30 secondes pour accepter ; s'il refuse ou ne répond pas, elle passe au suivant. Si plus personne n'est libre, le client peut « Relancer la recherche ». (Repas : le chauffeur est cherché dès que le restaurant accepte.)
- **Colis, déménagement, bricolage, ménage, jardinage, mécanicien, autre** : la demande s'affiche sur la carte des prestataires concernés, qui proposent leur prix. Le client voit leur nom et leur photo (tirée du selfie d'inscription) et choisit.
- **Téléphones** : ils ne sont plus dans la commande ni dans le profil public. Ils sont dans `contacts/{commande}`, lisibles par le chauffeur seulement après acceptation.
- **Messagerie interne** (`chats`) : client ↔ prestataire. Avant acceptation, numéros et e-mails écrits dans les messages sont masqués (•••).
- Sans serveur payant, l'envoi automatique est fait par l'appli du client et celle du chauffeur le plus proche : il suffit que l'une des deux soit ouverte.

## Application Android (APK, sans Google Play)

- Lien direct : https://github.com/ostransport/osgo-soueida/releases/latest/download/Speed.apk (bouton « Télécharger l'application » sur la page d'accueil).
- Dossier `app-android/` : coque Capacitor qui ouvre le site ; les changements du site arrivent donc dans l'appli sans nouvel APK.
- GPS natif (`SpeedLocationPlugin` + `LocationService`) : LocationManager d'Android, sans Google Play Services (compatible Huawei), service de premier plan qui continue écran verrouillé.
- Chaque modification de `app-android/` relance `.github/workflows/android.yml` : construction, signature (secret `SPEED_KEYSTORE_PASSWORD`, clé `app-android/release.keystore`), test sur téléphone virtuel Android 14 sans services Google (résultats dans la branche `android-tests`), puis publication dans Releases.
- Ne perdez jamais le mot de passe de la clé : sans lui, impossible de publier une mise à jour qui s'installe par-dessus.
