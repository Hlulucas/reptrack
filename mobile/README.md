# RepTrack : application mobile

Application **Expo (React Native)** en TypeScript qui utilise l'[API RepTrack](../api/README.md) : connexion, saisie des séances et suivi de la progression.

<p>
  <img src="../docs/screenshots/01-connexion.jpg" width="180" alt="Écran de connexion">
  <img src="../docs/screenshots/02-seances.jpg" width="180" alt="Liste des séances avec le résumé">
  <img src="../docs/screenshots/03-seance.jpg" width="180" alt="Détail d'une séance">
  <img src="../docs/screenshots/04-modifier-seance.jpg" width="180" alt="Formulaire de modification d'une séance">
  <img src="../docs/screenshots/05-progression.jpg" width="180" alt="Progression sur les tractions">
</p>

## Écrans

| Route (`src/app/`) | Écran |
|---|---|
| `login` | connexion |
| `register` | création de compte |
| `index` | mes séances, avec le résumé (séances de la semaine, total, dernière séance) |
| `workouts/new` | nouvelle séance : date, notes, séries |
| `workouts/[id]` | détail d'une séance, suppression |
| `workouts/[id]/edit` | modification d'une séance |
| `progress` | choix d'un exercice (ceux déjà pratiqués en premier) |
| `progress/[exerciseId]` | meilleure série, graphique par séance et historique |
| `profile` | profil et déconnexion |

Les écrans de séances ne sont accessibles qu'une fois connecté (`Stack.Protected` dans `src/app/_layout.tsx`).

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
| `react-dom`, `react-native-web` | version navigateur, utilisée pour le développement et les tests manuels |
| `typescript`, `@types/react` | vérification des types (développement) |

Pas de bibliothèque de graphiques ni de gestion d'état : le graphique de progression est fait avec de simples `View`, et l'état partagé (utilisateur connecté) passe par un contexte React.
