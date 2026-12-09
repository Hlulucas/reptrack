# RepTrack : application mobile

Application **Expo (React Native)** en TypeScript qui utilise l'[API RepTrack](../api/README.md) : connexion, saisie des séances et suivi de la progression.

<p>
  <img src="../docs/screenshots/01-connexion.jpg" width="180" alt="Écran de connexion">
  <img src="../docs/screenshots/02-seances.jpg" width="180" alt="Accueil : semaines d'affilée, jours de la semaine et records récents">
  <img src="../docs/screenshots/03-seance.jpg" width="180" alt="Détail d'une séance (tractions lestées, front lever groupé, L-sit) avec le bouton Refaire cette séance">
  <br>
  <img src="../docs/screenshots/04-exercices.jpg" width="180" alt="Choix d'un exercice, classé par catégorie : ici les figures">
  <img src="../docs/screenshots/05-records.jpg" width="180" alt="Onglet Progression avec le record de chaque exercice pratiqué">
  <img src="../docs/screenshots/06-progression.jpg" width="180" alt="Progression sur le front lever groupé">
</p>

## Écrans

| Route (`src/app/`) | Écran |
|---|---|
| `login` | connexion |
| `register` | création de compte |
| `(tabs)/index` | onglet Séances : semaines d'affilée, jours de la semaine, records récents, historique |
| `workouts/new` | nouvelle séance : date, notes, séries, minuteur de repos ; avec `?from=12`, reprend les séries de la séance 12 |
| `workouts/[id]` | détail d'une séance, « Refaire cette séance », suppression |
| `workouts/[id]/edit` | modification d'une séance |
| `(tabs)/progress` | onglet Progression : choix d'un exercice, avec mon record sur ceux déjà pratiqués |
| `progress/[exerciseId]` | meilleure série, graphique par séance et historique |
| `(tabs)/profile` | onglet Profil : initiales, résumé de l'activité, déconnexion |

Le dossier `(tabs)` regroupe les trois onglets (les parenthèses n'apparaissent pas dans l'URL) ; les autres écrans s'ouvrent par-dessus. Ils ne sont accessibles qu'une fois connecté (`Stack.Protected` dans `src/app/_layout.tsx`).

## Lancer l'appli

Prérequis : l'API et la base PostgreSQL démarrées (voir le [README principal](../README.md)), Node.js LTS et l'application **Expo Go** sur le téléphone.

```bash
npm install
cp .env.example .env              # PowerShell : Copy-Item .env.example .env
npx expo start
```

Dans `.env`, `EXPO_PUBLIC_API_URL` doit contenir l'adresse IP locale du PC (commande `ipconfig`, ligne « Adresse IPv4 »), par exemple `http://192.168.1.10:8080`. `localhost` ne marche pas depuis le téléphone : pour lui, `localhost` désigne le téléphone lui-même.

- Scanner le QR code avec Expo Go, le téléphone étant sur le même Wi-Fi que le PC.
- Si l'appli n'arrive pas à joindre l'API : autoriser Java dans le pare-feu Windows pour les réseaux privés.
- La touche `w` ouvre l'appli dans un navigateur (`http://localhost:8081`, origine autorisée par la configuration CORS de l'API).

Vérifier les types TypeScript : `npm run typecheck`.
Vérifier la configuration Expo (dépendances et versions) : `npx expo-doctor`.

## Organisation du code

```
src/
├── app/          écrans : un fichier = une route (expo-router)
├── api/          client HTTP (fetch + jeton JWT), appels aux routes, types des réponses
├── auth/         contexte de connexion et stockage sécurisé du jeton
├── components/   composants réutilisables (boutons, champs, formulaire de séance, graphique…)
├── hooks/        useApiData : chargement d'une donnée, rechargée au retour sur l'écran
├── utils/        formatage des dates et des séries, confirmation avant suppression
└── theme.ts      couleurs et espacements
```

## Dépendances

| Paquet | Rôle |
|---|---|
| `expo`, `react`, `react-native` | base de l'application |
| `expo-router` | navigation à partir des fichiers de `src/app/` |
| `react-native-screens`, `react-native-safe-area-context`, `expo-linking`, `expo-constants` | dépendances requises par expo-router |
| `expo-secure-store` | stockage chiffré du jeton JWT sur le téléphone |
| `expo-status-bar` | couleur de la barre d'état |
| `@expo/vector-icons` | icônes Material Icons (logo, onglets, boutons, records), toutes affichées par le composant `Icon` |
| `expo-font` | chargement de la police des icônes (demandé par `@expo/vector-icons`) |
| `react-dom`, `react-native-web` | version navigateur, utilisée pour le développement et les tests manuels |
| `typescript`, `@types/react` | vérification des types (développement) |

Pas de bibliothèque de graphiques, de composants ni de gestion d'état : le graphique de progression est fait avec de simples `View`, et l'état partagé (utilisateur connecté) passe par un contexte React.
