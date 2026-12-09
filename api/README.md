# RepTrack API

API REST de RepTrack, en **Java 21 / Spring Boot 4.1** : inscription et connexion par jeton JWT, catalogue d'exercices, séances et séries, statistiques de progression.

## Démarrer

### Prérequis

- Java 21 (JDK). Maven n'est pas nécessaire : le projet contient le **Maven wrapper** (`mvnw`, `mvnw.cmd`).
- Docker Desktop, pour la base PostgreSQL.

### 1. Configuration

À la **racine du dépôt**, copier le modèle puis remplir les valeurs :

```bash
cp .env.example .env              # PowerShell : Copy-Item .env.example .env
```

| Variable | Rôle | Défaut |
|---|---|---|
| `POSTGRES_DB`, `POSTGRES_USER`, `POSTGRES_PASSWORD` | Base PostgreSQL (lus par Docker Compose et par l'API) | — |
| `JWT_SECRET` | Clé de signature des jetons, **au moins 32 caractères** aléatoires | — |
| `DB_HOST`, `DB_PORT` | Adresse de PostgreSQL | `localhost`, `5432` |
| `CORS_ALLOWED_ORIGINS` | Sites web autorisés à appeler l'API depuis un navigateur (séparés par des virgules) | `http://localhost:8081` (appli Expo en mode web) |

Pour générer une clé :

```bash
openssl rand -base64 48
```

En PowerShell : `$b = New-Object byte[] 48; [Security.Cryptography.RandomNumberGenerator]::Create().GetBytes($b); [Convert]::ToBase64String($b)`

L'API lit le fichier `../.env` au démarrage. En production, on fournit plutôt de vraies variables d'environnement, qui sont prioritaires.

### 2. Base de données

```bash
docker compose up -d --wait       # depuis la racine du dépôt
```

Au démarrage de l'API, **Flyway** crée les tables et le catalogue d'exercices.

### 3. Lancer l'API

```bash
cd api
./mvnw spring-boot:run            # Windows : .\mvnw.cmd spring-boot:run
```

- API : http://localhost:8080
- Documentation interactive **Swagger UI** : http://localhost:8080/swagger-ui.html. Se connecter avec `POST /api/auth/login`, cliquer sur **Authorize**, puis coller le jeton.
- Description OpenAPI (JSON) : http://localhost:8080/v3/api-docs

## Routes

Toutes les routes, sauf l'inscription et la connexion, exigent l'en-tête `Authorization: Bearer <jeton>`.

| Méthode | Route | Rôle | Succès |
|---|---|---|---|
| POST | `/api/auth/register` | Inscription, renvoie un jeton | 201 |
| POST | `/api/auth/login` | Connexion, renvoie un jeton | 200 |
| GET | `/api/me` | Utilisateur connecté | 200 |
| GET | `/api/exercises` | Catalogue d'exercices de callisthénie (poussée, tirage, jambes, gainage, figures) | 200 |
| GET | `/api/workouts` | Mes séances (les plus récentes d'abord) | 200 |
| POST | `/api/workouts` | Créer une séance | 201 |
| GET | `/api/workouts/{id}` | Détail d'une séance | 200 |
| PUT | `/api/workouts/{id}` | Modifier une séance (remplace toutes les séries) | 200 |
| DELETE | `/api/workouts/{id}` | Supprimer une séance | 204 |
| GET | `/api/stats/summary` | Résumé : séances au total et cette semaine, séries | 200 |
| GET | `/api/stats/exercises/{id}` | Progression : meilleure série, volume par séance | 200 |
| GET | `/api/stats/records` | Records : meilleure série de chaque exercice pratiqué | 200 |

Un utilisateur n'accède qu'à **ses** séances : la séance d'un autre renvoie `404`.

### Exemple

```bash
# Inscription : la réponse contient le jeton
curl -X POST http://localhost:8080/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{"email":"demo@example.com","password":"motdepasse123","displayName":"Démo"}'

# Création d'une séance (exerciseId : voir GET /api/exercises)
curl -X POST http://localhost:8080/api/workouts \
  -H "Authorization: Bearer <jeton>" \
  -H "Content-Type: application/json" \
  -d '{"date":"2026-12-07","notes":"Haut du corps","sets":[
        {"exerciseId":9,"reps":8},
        {"exerciseId":9,"reps":5,"weightKg":10},
        {"exerciseId":22,"durationSeconds":60}]}'
```

Une série porte sur un exercice et contient `reps` (exercice de type `REPS`) **ou** `durationSeconds` (type `DURATION`), plus `weightKg` en option (lest ; absent = poids du corps).

## Erreurs

Toutes les erreurs ont le même format JSON, **ProblemDetail** (RFC 9457) :

```json
{
  "status": 400,
  "title": "Bad Request",
  "detail": "Certains champs sont invalides",
  "instance": "/api/workouts",
  "errors": { "date": "La date est obligatoire", "sets[0].reps": "Le nombre de répétitions doit être positif" }
}
```

| Code | Cas |
|---|---|
| 400 | Champ invalide (`errors` détaille chaque champ), JSON illisible, règle métier (exercice inconnu, répétitions manquantes) |
| 401 | Jeton absent, invalide ou expiré ; identifiants incorrects |
| 404 | Séance ou exercice introuvable (ou séance d'un autre utilisateur), route inconnue |
| 409 | Email déjà utilisé |
| 500 | Erreur inattendue : détail dans les journaux du serveur, jamais dans la réponse |

## Tests

```bash
./mvnw test                       # Windows : .\mvnw.cmd test
```

50 tests (JUnit 5, MockMvc, Mockito) sur une base **H2** en mémoire : Docker n'est pas nécessaire. Ils couvrent l'authentification (y compris les jetons modifiés, expirés ou d'un autre émetteur), le CRUD des séances, la validation, les statistiques et les records, les erreurs, CORS, et surtout l'**interdiction d'accéder aux séances d'un autre utilisateur**.

## Organisation du code

```
src/main/java/com/reptrack/api
├── controller   routes HTTP : valident l'entrée et appellent un service
├── service      logique métier et transactions
├── repository   accès aux données (Spring Data JPA)
├── entity       entités JPA (User, Exercise, Workout, WorkoutSet)
├── dto          objets JSON en entrée et en sortie (records Java)
├── exception    erreurs métier et GlobalExceptionHandler
└── config       sécurité, JWT, CORS, OpenAPI
src/main/resources/db/migration   migrations Flyway (V1 : tables, V2 : catalogue)
```

## En production

- Fournir `POSTGRES_*` et `JWT_SECRET` par variables d'environnement.
- Désactiver la documentation publique : `springdoc.api-docs.enabled=false` et `springdoc.swagger-ui.enabled=false`.
- Limiter `CORS_ALLOWED_ORIGINS` aux sites qui doivent vraiment appeler l'API.
- Servir l'API en HTTPS (derrière un reverse proxy), le jeton circulant dans chaque requête.
