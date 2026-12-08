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
