# Speed : rapport final (décembre 2026)

Ce rapport couvre la refonte des interfaces, Speed Fleet, les phases 2 à 4 de Speed Admin, les vérifications de Speed Store, les tests d'opérations simultanées, le correctif du scanner QR et l'audit général.

## 1. Ce qui a été livré

### Refonte visuelle « Speed Console » (Store, Fleet, Admin)
L'identité Speed est commune aux trois outils : logo, police Schibsted / Cairo, cartes, tableaux, indicateurs et formulaires. Chaque outil a sa couleur d'accent :
- **Speed Store** : bleu Wolt ;
- **Speed Fleet** : vert Bolt ;
- **Speed Admin** : cyan sur un menu bleu nuit.

La refonte couvre aussi :
- le mode clair et sombre, et l'arabe de droite à gauche ;
- tous les écrans : téléphone (menu en bas), tablette (pleine largeur, commandes en 2 × 2) et ordinateur (menu latéral).

**Speed Store (portail marchand, sur le modèle de Wolt Merchant)**
- Menu latéral : Commandes, Menu, Statistiques, Finances, Avis clients, Équipe, Paramètres.
- La barre du restaurant (ouvert ou fermé) est visible sur toutes les pages.
- Tableau de commandes en 4 colonnes.
- Éditeur de menu : formulaire fixe à gauche, catalogue à droite par catégorie.
- Paramètres sur deux colonnes.

**Speed Fleet (sur le modèle de Bolt Fleet et Uber Fleet)**
- Menu latéral sombre : Aperçu, Chauffeurs, Carte, Véhicules, Relevés, Comptes, Rapports, Équipe.
- Titre de page, indicateurs et tableaux de performances.

**Speed Admin**
- Menu latéral organisé par domaine : Pilotage, Opérations, Finance, Configuration.
- Fil d'Ariane et recherche globale : commandes, chauffeurs, restaurants, clients et flottes, sans lecture Firebase supplémentaire.
- Indicateurs en cartes et graphique avec graduations.

### Speed Store
- **Combinés.** Le contenu d'un menu combiné s'affiche aux clients.
- **Règlements avec Speed** : commissions dues sur les commandes payées en espèces, versements reçus, reste à régler et historique (avec les annulations).
- **Dernier produit en stock.** Le restaurant ne peut pas accepter une commande s'il manque du stock. Le client reçoit alors un motif de refus.
- **Déjà en place et revérifié :**
  - photos des plats ;
  - solde et relevés ;
  - statistiques jour, semaine, mois et année ;
  - suivi GPS du livreur ;
  - impression 58 et 80 mm.

### Speed Fleet
- **Contrats par chauffeur** : commission (%), location du véhicule (par semaine) ou salaire (par mois), avec une date de début. La part du propriétaire est calculée selon le contrat.
- **Rapports par période.** Pour chaque chauffeur :
  - courses terminées, annulations, note et heures ;
  - gains par heure, gains nets et part du propriétaire ;
  - espèces encaissées et commission Speed due ;
  - statut du chauffeur.

  Ces rapports s'exportent en PDF (fenêtre d'impression) et en Excel (CSV).
- **Journal d'activité** non modifiable : qui a fait quoi, et quand.
- **Employés de flotte** avec 4 droits : chauffeurs, carte, véhicules, comptes et rapports. L'employé reçoit un code d'invitation à usage unique, valable 7 jours. Il ne peut jamais changer ses propres droits.
- **Documents.** Les dates d'expiration des véhicules sont suivies. Les documents des chauffeurs restent privés : seuls le chauffeur et Speed les voient.

### Speed Admin, phases 2 à 4
- **Villes et zones**
  - Activer ou désactiver une ville : une ville désactivée ne reçoit plus de commandes, et la règle Firebase le vérifie aussi.
  - Tarifs propres à chaque ville, appliqués seulement aux nouvelles commandes et vérifiés par les règles.
  - Responsable régional par ville.
- **Centre technique** (Super-Admin seulement)
  - Mode maintenance pour toutes les applis ou pour une seule, avec un message.
  - Compteur de consommation et quota gratuit.
  - Sauvegarde JSON, versions, erreurs de l'appareil et rappel des alertes budget.
- **Comptes suspects**, détectés automatiquement :
  - annulations répétées ;
  - remboursements répétés pour un même chauffeur ;
  - même téléphone sur plusieurs comptes ;
  - promotions répétées entre le même client et le même chauffeur.
- **Identifiant Speed unique par chauffeur** (`SPD-XXXXXXX`).

### Scanner QR (Speed Driver)
- La caméra arrière principale est choisie, et non le téléobjectif.
- Zoom 1× et mise au point automatique continue.
- Image entière, sans recadrage.
- Analyse plus fine : le code se lit sans éloigner le téléphone.
- La même caméra sert pour les photos de documents.

## 2. Tests réellement effectués

| Domaine | Résultat |
|---|---|
| Règles de sécurité Firebase (émulateur, à chaque publication) | **282 tests OK, 0 échec** |
| Deux chauffeurs acceptent la même commande | Un seul réussit |
| Deux modifications simultanées du même solde (remboursements) | Une seule passe |
| Double remboursement de la même commande | Refusé (identifiant `rf_<commande>` unique) |
| Double saisie d'un versement | Refusée (identifiant unique) |
| Dernier produit en stock | Acceptation bloquée, motif envoyé au client (test navigateur) |
| Employés de flotte : droits, auto-promotion, code réutilisé, journal falsifié ou modifié | Tous refusés comme prévu |
| Tarif par ville, ville désactivée, maintenance réservée au propriétaire | Conformes |
| Tests navigateur : Store, employés, Fleet, Admin (recherche, villes, maintenance), archives, impression, commandes programmées | OK, aucune erreur JavaScript |
| Caméra du scanner (caméra simulée) | 1920 × 1080, objectif principal, zoom 1× |
| Charge (10 chauffeurs, 20 clients, 1 admin) | Environ 170 lectures et 38 écritures par minute : niveau optimisé conservé |
| Affichage : FR et AR, téléphone (390 px), tablette (820 px), ordinateur (1280 px) | Vérifié sur captures |
| Données fictives | Restaurants d'exemple uniquement en mode démo ; aucune donnée de démonstration en production |

**Note sur les opérations simultanées.** Le cas « deux clients et le dernier produit » est protégé au moment où le restaurant accepte : le stock est vérifié avant l'acceptation. Un blocage dès la commande du client exigerait Cloud Functions (forfait payant, non activé).

## 3. Tests à faire sur de vrais appareils
- Les imprimantes thermiques en Bluetooth, USB et Wi-Fi.
- Le scanner QR sur Android, Huawei (sans Google) et iPhone, avec de vrais codes. C'est surtout utile pour les téléphones à plusieurs objectifs.
- Le GPS en conditions réelles et en connexion faible en Syrie (3G, coupures).
- L'application Android installée (APK) sur Huawei, et la tablette du restaurant en usage continu (son des commandes).

## 4. Activations manuelles (de votre part)
1. **Republier les règles Firebase** depuis https://speedsweida.com/rules.html. C'est indispensable pour :
   - les employés de flotte et le journal d'activité ;
   - les villes et la maintenance ;
   - les protections d'opérations simultanées ajoutées.
2. **Forfait Blaze, Cloud Functions, SMS, double authentification des admins (Identity Platform) et notifications push ciblées** : non activés. Ils sont prêts dans `functions/`, et j'attends votre accord.
3. **Alertes budget à 5, 20 et 50 $** : à créer seulement si Blaze est activé (`scripts/budget-alertes.sh`).
4. **Serveurs de noms et arrêt de GitHub Pages** : rien n'est changé sans votre confirmation.
5. **Nom de l'exploitant** dans `legal.html`.

## 5. Audit général
- **Sécurité.** Chaque compte n'a que les droits de son rôle, vérifiés côté serveur par les règles Firebase :
  - personne ne peut s'attribuer plus de droits ;
  - journal financier et journal de flotte non modifiables ;
  - corrections par écriture inverse ;
  - identifiants uniques contre les doubles opérations ;
  - positions GPS visibles seulement par les personnes autorisées.
- **Coûts Firebase.** Toutes les optimisations sont conservées : écoutes limitées, positions séparées et cache. Les nouvelles fonctions ajoutent au plus :
  - une lecture par commande (tarif de la ville) ;
  - une écriture par action de flotte (journal).

  La recherche globale, la détection de fraude et les rapports utilisent les données déjà chargées.
- **Antifraude.** Prix minimum et règles de ville vérifiés par le serveur, coupons à usage unique, anti-commandes répétées (20 s) et détection des comptes suspects.
- **Compatibilité.**
  - Propriétés CSS logiques pour le RTL.
  - Solutions de repli pour les anciennes WebView Huawei (couleurs, cases à cocher).
  - Caméra par nom d'objectif, avec repli automatique.
- **Indépendance.** Aucun lien avec OS Transport (facturation, comptes, données).

## 6. Mise à jour : Speed Pro, Admin complété, coûts recalculés

### Speed Pro (سبيد برو) : 6e application
- Adresse : `pro.speedsweida.com` (et `speedsweida.com/pro/`), application Android « Speed Pro » (com.speedsweida.pro), couleur violette.
- Inscription professionnelle : métiers (ménage, mécanique, bricolage, plomberie, électricité, peinture, climatisation, jardinage, déménagement), expérience, présentation, zone, documents privés (identité, photo, diplôme, photo d'un travail), validation par Speed Admin.
- Demandes des clients de Speed Go (selon métiers et distance) → devis (prix, date et heure proposées, message), négociation, retrait.
- Rendez-vous : date du devis choisi, changement de date par le professionnel, appel du client, début et fin du travail.
- Messagerie, avis clients, revenus (montant, commission Speed, net, espèces, commission due), export Excel, assistance.
- Speed Go : nouveaux services Plomberie, Électricité, Peinture, Climatisation ; badge « Speed Pro ✓ » et date proposée sur les devis ; rendez-vous affiché sur la commande.
- Speed Admin : filtre « Speed Pro » dans les chauffeurs/prestataires (validation, documents, identifiant Speed).
- Sécurité vérifiée par les règles : le client ne peut accepter que la date du devis ; seul le professionnel choisi peut déplacer le rendez-vous (sans toucher au prix) ; documents privés.

### Speed Admin : cahier des charges complété
- Campagnes et bannières : bannières en haut de Speed Go (période, ville, service lié, couleur), arrêt et relance ; résultats des codes promo (utilisations, montant offert, commandes générées).
- Comptabilité complète : synthèse 12 mois (commandes, montant, revenus Speed, promotions, résultat), créances (espèces à recevoir), dettes (soldes détenus), remboursements, export Excel ; en plus du journal financier, des contre-écritures et des archives.
- Assistance : tickets attribuables à un membre de l'équipe, priorité « urgent », filtres « Mes tickets » et « Non attribués ».

### Coûts Firebase recalculés (après toutes les modifications, optimisations conservées)
Prix officiels Firestore, région simple, par mois, avec l'offre gratuite déduite. Hypothèses : 5 % de chauffeurs, 1 % de professionnels Speed Pro, 1,5 % de restaurants, 5 commandes et 0,4 demande de service par 100 utilisateurs et par jour.

| Utilisateurs | Lectures / jour | Écritures / jour | Coût Firestore / mois | Dont Speed Pro (lectures / jour) |
|---|---|---|---|---|
| 1 000 | ≈ 52 000 | ≈ 6 000 | ≈ 0,01 $ | ≈ 500 |
| 5 000 | ≈ 396 000 | ≈ 50 000 | ≈ 6,85 $ | ≈ 3 000 |
| 10 000 | ≈ 793 000 | ≈ 100 000 | ≈ 16 $ | ≈ 7 800 |
| 50 000 | ≈ 4 040 000 | ≈ 500 000 | ≈ 91 $ | ≈ 111 000 |
| 100 000 | ≈ 8 260 000 | ≈ 1 000 000 | ≈ 187 $ | ≈ 402 000 |

- Vers 1 000 utilisateurs actifs, le quota gratuit Spark (50 000 lectures par jour) est atteint : au-delà, l'application serait ralentie en fin de journée. Le forfait Blaze devient alors nécessaire (coût réel ≈ 0,01 $/mois à cette taille). **Rien n'est activé sans votre accord.**
- Cloud Functions (si activées) : ≈ 0 $ (dans le gratuit) + ≈ 0,20 $/mois d'infrastructure. SMS : non activés (ils seraient le poste le plus cher : 36 $ à 9 240 $/mois selon la taille).
- Sans les optimisations faites, les mêmes tailles coûteraient de 13 $ à 139 000 $ par mois.
- Les écritures du tableau sont arrondies ; le détail est dans `docs/cout-firebase-model.py`.

### Activations manuelles en plus
- `pro.speedsweida.com` : ajouter un enregistrement DNS CNAME `pro` → `speedsweida.pages.dev`, puis lancer l'action GitHub « Cloudflare : relier le domaine » (déjà prête). En attendant, Speed Pro marche sur `speedsweida.com/pro/`.
- Republier les règles Firebase (rules.html) pour Speed Pro, les bannières et le reste.
