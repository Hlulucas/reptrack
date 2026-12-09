# RepTrack

Application de suivi de séances de **callisthénie** (entraînement au poids du corps : tractions, dips, front lever, équilibre…) : une API REST en **Java Spring Boot** et une application mobile en **React Native (Expo)** qui l'utilise.

<p>
  <img src="docs/screenshots/01-connexion.jpg" width="180" alt="Écran de connexion">
  <img src="docs/screenshots/02-seances.jpg" width="180" alt="Accueil : semaines d'affilée, jours de la semaine et records récents">
  <img src="docs/screenshots/03-seance.jpg" width="180" alt="Détail d'une séance (tractions lestées, front lever groupé, L-sit) avec le bouton Refaire cette séance">
  <br>
  <img src="docs/screenshots/04-exercices.jpg" width="180" alt="Choix d'un exercice, classé par catégorie : ici les figures">
  <img src="docs/screenshots/05-records.jpg" width="180" alt="Onglet Progression avec le record de chaque exercice pratiqué">
  <img src="docs/screenshots/06-progression.jpg" width="180" alt="Progression sur le front lever groupé">
</p>

*Connexion, accueil (régularité et records récents), détail d'une séance, choix d'un exercice par catégorie, records, progression sur une figure (compte de démonstration fictif).*

## Fonctionnalités

- Inscription et connexion (authentification par jeton JWT)
- Catalogue de 38 exercices de callisthénie en 5 catégories : poussée, tirage, jambes, gainage et **figures** (front lever, planche, drapeau, équilibre…), avec leurs étapes de progression
- Création d'une séance : date, notes et séries (exercice, répétitions, lest en kg ou durée en secondes)
- Consultation, modification et suppression de ses séances
- **Refaire une séance** : une ancienne séance sert de modèle à celle du jour
- **Minuteur de repos** entre les séries, avec vibration à la fin
- Progression par exercice (meilleure série, volume par séance) et **records personnels**
- Régularité : semaines d'affilée avec au moins une séance et jours d'entraînement de la semaine
- Chaque utilisateur n'a accès qu'à ses propres séances

## Stack technique

| Partie | Technologies |
|---|---|
| API | Java 21, Spring Boot 4.1, Spring Web MVC, Spring Data JPA, Bean Validation, Spring Security (JWT), BCrypt |
| Base de données | PostgreSQL 18 (Docker), migrations Flyway |
| Documentation | Swagger / OpenAPI (springdoc-openapi) |
| Tests | JUnit 5, MockMvc, H2 |
| Mobile | Expo (React Native), TypeScript, expo-router, expo-secure-store, @expo/vector-icons |

## Architecture

```
┌──────────────────┐   HTTP + JSON    ┌──────────────────────┐    SQL     ┌──────────────┐
│ Appli mobile     │ ───────────────► │ API REST             │ ─────────► │ PostgreSQL   │
│ Expo / React     │   jeton JWT      │ Spring Boot          │   (JPA)    │ (Docker)     │
│ Native           │ ◄─────────────── │ controller → service │ ◄───────── │              │
└──────────────────┘                  │ → repository         │            └──────────────┘
                                      └──────────────────────┘
```

## Structure du dépôt

```
reptrack/
├── README.md            ce fichier
├── GUIDE.md             explications détaillées des choix techniques
├── docker-compose.yml   base PostgreSQL pour le développement
├── .env.example         modèle des variables d'environnement
├── docs/screenshots/    captures d'écran de l'application
├── api/                 API REST Spring Boot (voir api/README.md)
└── mobile/              application Expo React Native (voir mobile/README.md)
```

## Lancer le projet en local

### Prérequis

- [Docker Desktop](https://www.docker.com/products/docker-desktop/)
- Java 21 (JDK), par exemple [Eclipse Temurin](https://adoptium.net/)
- [Node.js](https://nodejs.org/) (version LTS) et l'application **Expo Go** sur un téléphone

### 1. Base de données

Copier le modèle de configuration, puis choisir un mot de passe et une clé JWT dans `.env` :

```bash
cp .env.example .env              # PowerShell : Copy-Item .env.example .env
```

Démarrer PostgreSQL :

```bash
docker compose up -d --wait
```

La base est alors disponible sur `localhost:5432`. Pour l'arrêter : `docker compose down` (les données sont conservées).

### 2. API

```bash
cd api
./mvnw spring-boot:run            # Windows : .\mvnw.cmd spring-boot:run
```

L'API répond sur http://localhost:8080, et sa documentation interactive (Swagger UI) sur http://localhost:8080/swagger-ui.html. Routes, exemples, format des erreurs et tests : voir **[api/README.md](api/README.md)**.

### 3. Application mobile

Copier le modèle de configuration et y mettre l'adresse IP locale du PC (commande `ipconfig`, ligne « Adresse IPv4 ») :

```bash
cd mobile
npm install
cp .env.example .env              # PowerShell : Copy-Item .env.example .env
npx expo start
```

Scanner le QR code avec **Expo Go** : le téléphone doit être sur le même réseau Wi-Fi que le PC (au premier lancement de l'API, autoriser Java dans le pare-feu Windows pour les réseaux privés). La touche `w` ouvre aussi l'appli dans un navigateur. Écrans, organisation du code et dépendances : voir **[mobile/README.md](mobile/README.md)**.

## Points techniques

- **Sécurité** : jetons JWT signés (HS256) vérifiés par Spring Security, mots de passe hachés avec BCrypt, aucun secret dans le dépôt
- **Contrôle d'accès** : chaque utilisateur n'accède qu'à ses séances, ce que vérifient des tests dédiés
- **Base de données** : schéma versionné avec Flyway (le recentrage sur la callisthénie est une migration V3), contraintes SQL, chargement sans problème N+1 (`@EntityGraph`)
- **Erreurs** : réponses JSON homogènes au format ProblemDetail (RFC 9457)
- **Tests** : 50 tests automatiques (JUnit 5, MockMvc, Mockito)
- **Mobile** : navigation par fichiers (expo-router) avec écrans protégés, jeton stocké chiffré (expo-secure-store) et session restaurée au démarrage, déconnexion automatique si le jeton expire, erreurs de l'API affichées sous les champs concernés
- **Peu de dépendances** : client HTTP avec `fetch`, graphique de progression fait avec de simples vues, aucune bibliothèque d'état ou de graphiques

## Pistes d'amélioration

- Tests automatiques côté mobile (jest-expo, React Native Testing Library)
- Jetons de rafraîchissement pour rester connecté plus longtemps
- Pagination de la liste des séances
- Intégration continue (GitHub Actions) pour lancer les tests à chaque push
- Déploiement de l'API et build de l'appli avec EAS

## Auteur

Lucas Hurtrel, étudiant en BTS SIO option SLAM. Portfolio : [portfolio-lh-dev.vercel.app](https://portfolio-lh-dev.vercel.app)
