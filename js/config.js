// =====================================================================
//  OS Go — configuration
//  1) Collez ici la configuration de VOTRE projet Firebase (voir README).
//     Tant que apiKey est vide, l'appli tourne en « mode démo » :
//     les données restent dans le navigateur (utile pour tester).
// =====================================================================
export const FIREBASE = {
  apiKey: "",
  authDomain: "",
  projectId: "",
  storageBucket: "",
  messagingSenderId: "",
  appId: ""
};

// Fond de carte. OpenStreetMap est gratuit mais limité à un usage modéré :
// pour beaucoup d'utilisateurs, créez une clé gratuite MapTiler et remplacez l'URL.
export const TILES = {
  url: "https://tile.openstreetmap.org/{z}/{x}/{y}.png",
  attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>',
  maxZoom: 19
};

// Calcul d'itinéraire (distance et durée réelles par la route). Serveur public gratuit OSRM.
// Si le serveur ne répond pas, l'appli estime la distance à vol d'oiseau × 1,3.
export const ROUTER = "https://router.project-osrm.org/route/v1/driving/";

// Centre et zoom de départ (Soueïda)
export const START = { lat: 32.709, lon: 36.5695, zoom: 11 };

// Tarifs par défaut (en $), modifiables ensuite dans l'écran Administration
// Montants en dollars. cur = monnaie affichée ('SYP' ou 'USD'), rate = nouvelles livres syriennes pour 1 $
// (taux officiel moyen du 25/11/2026 : 134,50 — à mettre à jour dans l'écran Administration)
export const TARIFS = { tb: 1, tk: 0.35, pb: 1.5, pk: 0.3, fb: 0.5, fk: 0.15, cur: 'SYP', rate: 134.5 };
export const COMMISSION = 15; // %

// Fréquence d'envoi de la position GPS du chauffeur (en secondes, et en mètres)
export const GPS_EVERY_S = 20;
export const GPS_MIN_M = 100;
