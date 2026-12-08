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
├── api/                 API REST Spring Boot (à venir)
└── mobile/              application Expo (à venir)
```

## Lancer le projet en local

### Prérequis

- [Docker Desktop](https://www.docker.com/products/docker-desktop/)
- Java 21 (JDK), par exemple [Eclipse Temurin](https://adoptium.net/)
- [Node.js](https://nodejs.org/) (version LTS) et l'application **Expo Go** sur un téléphone

### 1. Base de données

Copier le modèle de configuration, puis choisir un mot de passe dans `.env` :

```bash
cp .env.example .env              # PowerShell : Copy-Item .env.example .env
```

Démarrer PostgreSQL :

```bash
docker compose up -d --wait
```

La base est alors disponible sur `localhost:5432`. Pour l'arrêter : `docker compose down` (les données sont conservées).

### 2. API et application mobile

Les instructions seront ajoutées au fil du développement.

## Avancement

- [x] Dépôt et base PostgreSQL avec Docker
- [ ] API : squelette Spring Boot, entités et migrations Flyway
- [ ] API : inscription, connexion et sécurité JWT
- [ ] API : séances, séries et statistiques
- [ ] API : tests, gestion des erreurs et documentation Swagger
- [ ] Mobile : connexion, séances et progression
- [ ] Captures d'écran

## Auteur

Lucas Hurtrel, étudiant en BTS SIO option SLAM. Portfolio : [portfolio-lh-dev.vercel.app](https://portfolio-lh-dev.vercel.app)
