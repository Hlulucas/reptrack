# RepTrack

Application de suivi de séances de **callisthénie et de musculation** : une API REST en **Java Spring Boot** et une application mobile en **React Native (Expo)** qui l'utilise.

> 🚧 Projet en cours de développement : voir [Avancement](#avancement).

## Fonctionnalités

- Inscription et connexion (authentification par jeton JWT)
- Catalogue d'exercices : pompes, tractions, dips, squats, gainage…
- Création d'une séance : date, notes et séries (exercice, répétitions, lest en kg ou durée en secondes)
- Consultation, modification et suppression de ses séances
- Progression par exercice (meilleure série, volume par séance) et résumé (séances de la semaine, total)
- Chaque utilisateur n'a accès qu'à ses propres séances

## Stack technique

| Partie | Technologies |
|---|---|
| API | Java 21, Spring Boot 4.1, Spring Web MVC, Spring Data JPA, Bean Validation, Spring Security (JWT), BCrypt |
| Base de données | PostgreSQL 18 (Docker), migrations Flyway |
| Documentation | Swagger / OpenAPI (springdoc-openapi) |
| Tests | JUnit 5, MockMvc, H2 |
| Mobile | Expo (React Native), TypeScript, expo-router, expo-secure-store |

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
├── api/                 API REST Spring Boot (voir api/README.md)
└── mobile/              application Expo (React Native)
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

Scanner le QR code avec **Expo Go** : le téléphone doit être sur le même réseau Wi-Fi que le PC (au premier lancement de l'API, autoriser Java dans le pare-feu Windows pour les réseaux privés). La touche `w` ouvre aussi l'appli dans un navigateur.

## Points techniques

- **Sécurité** : jetons JWT signés (HS256) vérifiés par Spring Security, mots de passe hachés avec BCrypt, aucun secret dans le dépôt
- **Contrôle d'accès** : chaque utilisateur n'accède qu'à ses séances, ce que vérifient des tests dédiés
- **Base de données** : schéma versionné avec Flyway, contraintes SQL, chargement sans problème N+1 (`@EntityGraph`)
- **Erreurs** : réponses JSON homogènes au format ProblemDetail (RFC 9457)
- **Tests** : 47 tests automatiques (JUnit 5, MockMvc, Mockito)

## Avancement

- [x] Dépôt et base PostgreSQL avec Docker
- [x] API : squelette Spring Boot, entités et migrations Flyway
- [x] API : inscription, connexion et sécurité JWT
- [x] API : séances, séries et statistiques
- [x] API : tests, gestion des erreurs et documentation Swagger
- [ ] Mobile : connexion, séances et progression
- [ ] Captures d'écran

## Auteur

Lucas Hurtrel, étudiant en BTS SIO option SLAM. Portfolio : [portfolio-lh-dev.vercel.app](https://portfolio-lh-dev.vercel.app)
