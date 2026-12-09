# Guide de RepTrack

Ce guide explique le projet étape par étape : ce qui a été fait, pourquoi, et comment ça marche.
Il sert à réviser avant un entretien. Les questions qu'on peut me poser, avec leurs réponses, sont à la fin.

## Sommaire

1. [Vue d'ensemble](#1-vue-densemble)
2. [Les outils (étape 0)](#2-les-outils-étape-0)
3. [Docker et la base PostgreSQL (étape 1)](#3-docker-et-la-base-postgresql-étape-1)
4. [Les secrets et le fichier .env](#4-les-secrets-et-le-fichier-env)
5. [Git](#5-git)
6. [Spring Boot : le squelette de l'API (étape 2)](#6-spring-boot--le-squelette-de-lapi-étape-2)
7. [La base de données : Flyway et entités JPA (étape 3)](#7-la-base-de-données--flyway-et-entités-jpa-étape-3)
8. [Architecture en couches et cycle d'une requête (étape 4)](#8-architecture-en-couches-et-cycle-dune-requête-étape-4)
9. [Sécurité : inscription, connexion et JWT (étape 4)](#9-sécurité--inscription-connexion-et-jwt-étape-4)
10. [Séances : CRUD et contrôle d'accès (étape 5)](#10-séances--crud-et-contrôle-daccès-étape-5)
11. [Statistiques et progression (étape 6)](#11-statistiques-et-progression-étape-6)
12. [Les tests (étape 7)](#12-les-tests-étape-7)
13. [Swagger et gestion des erreurs (étape 8)](#13-swagger-et-gestion-des-erreurs-étape-8)
14. [L'appli mobile : Expo et connexion à l'API (étape 9)](#14-lappli-mobile--expo-et-connexion-à-lapi-étape-9)
15. [Écrans de connexion et d'inscription (étape 10)](#15-écrans-de-connexion-et-dinscription-étape-10)
16. [Écrans des séances (étape 11)](#16-écrans-des-séances-étape-11)
17. [Résumé et progression par exercice (étape 12)](#17-résumé-et-progression-par-exercice-étape-12)
18. [README final et pistes d'amélioration (étape 13)](#18-readme-final-et-pistes-damélioration-étape-13)
19. [Recentrage sur la callisthénie, onglets et records](#19-recentrage-sur-la-callisthénie-onglets-et-records)
20. [Refaire une séance et minuteur de repos](#20-refaire-une-séance-et-minuteur-de-repos)
21. [Finitions et vérifications avant publication](#21-finitions-et-vérifications-avant-publication)
22. [Questions d'entretien](#22-questions-dentretien)

---

## 1. Vue d'ensemble

RepTrack est composé de trois parties qui communiquent entre elles :

```
Appli mobile (Expo)  ──HTTP + JSON──►  API Spring Boot  ──SQL──►  PostgreSQL (Docker)
```

| Partie | Rôle |
|---|---|
| **Appli mobile** (`mobile/`) | Ce que voit l'utilisateur. Elle n'a jamais accès directement à la base : elle passe toujours par l'API. |
| **API REST** (`api/`) | Reçoit les requêtes HTTP, vérifie qui est connecté (JWT), applique les règles métier et lit ou écrit dans la base. |
| **PostgreSQL** | Stocke les données : utilisateurs, exercices, séances, séries. |

Séparer l'API et l'appli permet de brancher plus tard un autre client (un site web, par exemple) sur la même API.

## 2. Les outils (étape 0)

| Outil | Version | À quoi il sert |
|---|---|---|
| **JDK** (Eclipse Temurin) | 21 | Compiler (`javac`) et exécuter (JVM) le code Java. Un JRE ne suffit pas : il sait exécuter, mais pas compiler. |
| **Node.js / npm** | 24 | Faire tourner les outils d'Expo et installer les paquets JavaScript de l'appli mobile. |
| **Git** | 2.52 | Garder l'historique du code, un commit par étape. |
| **Docker Desktop** | 29 | Faire tourner PostgreSQL dans un conteneur. |
| **WSL 2** | — | Docker a besoin d'un noyau Linux. Sur Windows 11 Home (sans Hyper-V), c'est WSL 2 qui le fournit. |
| **Expo Go** | — | Application sur le téléphone qui affiche l'appli en développement sans la publier sur un store. |

**Pourquoi Java 21 ?** C'est une version **LTS** (Long Term Support) : elle reste maintenue pendant des années, et les entreprises s'appuient sur ces versions.

## 3. Docker et la base PostgreSQL (étape 1)

### Les trois notions de base

| Notion | Définition | Dans RepTrack |
|---|---|---|
| **Image** | Un modèle en lecture seule : un système de fichiers avec PostgreSQL déjà installé. | `postgres:18`, téléchargée depuis Docker Hub |
| **Conteneur** | Une image en train de tourner, isolée du reste du PC. On peut le supprimer et le recréer à volonté. | `reptrack-db` |
| **Volume** | Un espace de stockage géré par Docker, en dehors du conteneur, où vivent les données. | `reptrack_db-data` |

Une comparaison avec Java : l'image est la **classe**, le conteneur est l'**objet** créé à partir d'elle.

### Le fichier `docker-compose.yml`

Docker Compose décrit dans un fichier les conteneurs à lancer, au lieu de taper une longue commande `docker run` à chaque fois.

| Ligne | Explication |
|---|---|
| `services: db:` | On déclare un service nommé `db`, notre base de données. |
| `image: postgres:18` | On fixe la **version majeure** au lieu de `latest`. Avec `latest`, un téléchargement pourrait passer à PostgreSQL 19, dont le format de données n'est pas compatible avec la 18. La base ne démarrerait plus. |
| `container_name: reptrack-db` | Un nom lisible pour le conteneur, visible dans Docker Desktop. |
| `environment:` | Variables lues par l'image PostgreSQL au **premier démarrage** pour créer la base, l'utilisateur et son mot de passe. `${POSTGRES_DB}` est remplacé par la valeur écrite dans `.env`. |
| `ports: "127.0.0.1:5432:5432"` | Format `adresse:port_du_PC:port_du_conteneur`. `127.0.0.1` rend la base joignable **seulement depuis mon PC**, pas depuis le réseau Wi-Fi. |
| `volumes: db-data:/var/lib/postgresql` | Les données sont écrites dans le volume `db-data`. Si on supprime le conteneur, elles ne sont pas perdues. (Depuis PostgreSQL 18, l'image officielle range les données dans `/var/lib/postgresql`, et non plus dans `.../data`.) |
| `healthcheck:` | Toutes les 5 s, Docker lance `pg_isready` pour vérifier que PostgreSQL accepte les connexions. Le conteneur passe alors en état `healthy`. |

> ⚠️ Les variables `POSTGRES_*` ne sont lues qu'à la **création** du volume. Si je change le mot de passe dans `.env` après coup, il faut recréer la base : `docker compose down -v`, puis `docker compose up -d`. Attention, `-v` efface les données.

### Commandes utiles

À lancer depuis le dossier `reptrack/` :

| Commande | Effet |
|---|---|
| `docker compose up -d --wait` | Démarre la base en arrière-plan (`-d`) et attend qu'elle soit prête (`--wait`). |
| `docker compose ps` | Affiche l'état du conteneur. |
| `docker compose logs db` | Affiche les journaux de PostgreSQL, utile en cas d'erreur. |
| `docker compose exec db psql -U reptrack -d reptrack` | Ouvre une console SQL dans la base. `\q` pour quitter. |
| `docker compose down` | Arrête et supprime le conteneur. **Les données restent** dans le volume. |
| `docker compose down -v` | Supprime aussi le volume : **toutes les données sont effacées**. |

Docker Desktop doit être lancé pour que ces commandes marchent.

## 4. Les secrets et le fichier .env

Un mot de passe écrit dans le code finit sur GitHub, et un dépôt public est lu par des robots qui cherchent justement ce genre de secret.

| Fichier | Contenu | Versionné ? |
|---|---|---|
| `.env.example` | Le **modèle** : les noms des variables, avec des valeurs bidon (`change-me`). | ✅ Oui : il montre ce qu'il faut configurer. |
| `.env` | Les **vraies** valeurs (mot de passe aléatoire). | ❌ Non : il est dans `.gitignore`. |

Docker Compose lit automatiquement le fichier `.env` placé à côté de `docker-compose.yml`. À partir de l'étape 2, l'API Spring Boot lira les mêmes variables, et la clé JWT s'y ajoutera à l'étape 4.

Si un secret est commité par erreur, le supprimer dans un nouveau commit ne suffit pas : il reste dans l'historique Git. Il faut **changer le secret**.

## 5. Git

- **Un commit par étape terminée**, avec un message en français qui dit ce que l'étape apporte. L'historique raconte la construction du projet.
- **`.gitignore`** liste ce que Git ne doit pas suivre : secrets (`.env`), fichiers générés (`target/`, `node_modules/`), fichiers d'éditeur et de système.
- Pour vérifier qu'un fichier est bien ignoré : `git check-ignore -v .env`.

## 6. Spring Boot : le squelette de l'API (étape 2)

### Spring et Spring Boot

- **Spring** est un framework Java. Son cœur est un **conteneur d'injection de dépendances** : au lieu de faire `new UserService(new UserRepository(...))` soi-même, on déclare des classes (`@Service`, `@Repository`, `@RestController`...) et Spring les crée puis les relie entre elles. Ces objets gérés par Spring s'appellent des **beans**.
- **Spring Boot** ajoute trois choses par-dessus :
  1. l'**auto-configuration** : s'il voit le pilote PostgreSQL et une URL de base, il crée tout seul le pool de connexions ;
  2. des **starters** : une dépendance qui regroupe tout le nécessaire, par exemple `spring-boot-starter-webmvc` ;
  3. un **serveur Tomcat embarqué** : l'application est un simple `jar` qu'on lance avec `java -jar`, sans installer de serveur.

Le projet a été généré avec **Spring Initializr** (start.spring.io), l'outil officiel.

### Maven et le `pom.xml`

Maven télécharge les dépendances, compile, lance les tests et construit le `jar`.

- Le **parent** `spring-boot-starter-parent` fixe des versions compatibles entre elles : on n'écrit pas de numéro de version sur les dépendances Spring.
- Le **wrapper** (`mvnw` / `mvnw.cmd` + `.mvn/`) télécharge la bonne version de Maven au premier lancement. Personne n'a besoin d'installer Maven.

| Dépendance | Rôle |
|---|---|
| `spring-boot-starter-webmvc` | Contrôleurs REST, conversion JSON (Jackson), Tomcat |
| `spring-boot-starter-validation` | Validation des données reçues (`@NotBlank`, `@Email`...) |
| `spring-boot-starter-data-jpa` | JPA / Hibernate et les repositories Spring Data |
| `spring-boot-starter-flyway` + `flyway-database-postgresql` | Migrations SQL |
| `spring-boot-starter-security` | Chaîne de filtres de sécurité, BCrypt |
| `spring-boot-starter-security-oauth2-resource-server` | Création et vérification des JWT |
| `postgresql` | Pilote JDBC pour parler à PostgreSQL |
| `h2` (test) | Base en mémoire pour les tests |
| `spring-boot-starter-*-test` (test) | JUnit 5, AssertJ, MockMvc, et les outils de test de chaque module |

### La configuration : `application.properties`

| Propriété | Explication |
|---|---|
| `spring.config.import=optional:file:../.env[.properties]` | Spring lit le fichier `.env` de la racine comme un fichier de propriétés. `optional:` : pas d'erreur s'il n'existe pas. Le format `CLE=valeur` du `.env` est compatible. |
| `spring.datasource.url=jdbc:postgresql://${DB_HOST:localhost}:...` | `${NOM}` est remplacé par la variable `NOM` (venant du `.env` ou de l'environnement). `${NOM:defaut}` donne une valeur par défaut. |
| `spring.jpa.hibernate.ddl-auto=validate` | Hibernate **ne crée ni ne modifie jamais** les tables : c'est le rôle de Flyway. Il vérifie seulement au démarrage que les entités correspondent aux tables, et refuse de démarrer sinon. |
| `spring.jpa.open-in-view=false` | Désactive un mécanisme qui garde la connexion à la base ouverte pendant toute la requête HTTP. Tous les accès à la base se font dans les services, ce qui est plus clair et plus économe. |

Ordre de priorité : une vraie **variable d'environnement** l'emporte sur le `.env`, qui l'emporte sur `application.properties`. En production, on fournit donc les secrets par variables d'environnement, sans fichier.

### Les tests utilisent H2

`src/test/resources/application-test.properties` définit le **profil `test`**, activé par `@ActiveProfiles("test")`. Il remplace PostgreSQL par **H2**, une base en mémoire en mode compatible PostgreSQL : les tests tournent sans Docker, sur une base neuve à chaque fois.

Le test `contextLoads()` vérifie que l'application démarre : si un bean est mal configuré ou si une migration échoue, il échoue.

### Commandes

À lancer dans le dossier `api/`, avec la base Docker démarrée :

| Commande | Effet |
|---|---|
| `.\mvnw.cmd spring-boot:run` | Lance l'API sur http://localhost:8080 (Ctrl+C pour l'arrêter). |
| `.\mvnw.cmd test` | Lance les tests (H2, pas besoin de Docker). |
| `.\mvnw.cmd package` | Lance les tests puis construit `target/reptrack-api-0.0.1-SNAPSHOT.jar`. |

Au démarrage, les journaux montrent la connexion (`HikariPool-1 - Start completed`), Flyway (`Database: jdbc:postgresql://localhost:5432/reptrack`), puis `Started RepTrackApplication`.

## 7. La base de données : Flyway et entités JPA (étape 3)

### Le modèle de données

```
users 1 ──── n workouts 1 ──── n workout_sets n ──── 1 exercises
```

- Un **utilisateur** a plusieurs **séances**.
- Une **séance** a plusieurs **séries**, ordonnées par `position`.
- Une **série** porte sur un **exercice** du catalogue, avec des répétitions (`reps`) ou une durée (`duration_seconds`), et éventuellement un lest (`weight_kg`).

Quelques choix :

- La table s'appelle `users`, car `user` est un mot réservé en SQL.
- `on delete cascade` : supprimer une séance supprime ses séries, et supprimer un utilisateur supprime ses séances.
- Les contraintes `check` (répétitions > 0, lest ≥ 0, au moins des répétitions ou une durée) sont une **seconde ligne de défense** : même si le code Java oubliait une vérification, la base refuserait une donnée incohérente.
- Les **index** accélèrent les recherches fréquentes, comme « les séances de tel utilisateur triées par date ».

### Flyway : les migrations

Une **migration** est un script SQL versionné, rangé dans `src/main/resources/db/migration` :

| Fichier | Contenu |
|---|---|
| `V1__create_tables.sql` | Création des 4 tables, des contraintes et des index |
| `V2__insert_exercises.sql` | Catalogue de départ : 27 exercices (21 en répétitions, 6 en durée) |
| `V3__calisthenics_catalog.sql` | Recentrage sur la callisthénie : colonne `category`, exercices de musculation retirés, figures ajoutées (38 exercices, voir la partie 19) |

Au démarrage de l'API, Flyway regarde la table `flyway_schema_history` pour savoir quelles versions sont déjà appliquées, puis exécute les nouvelles **dans l'ordre**. Il enregistre aussi une **somme de contrôle** (checksum) de chaque script : si on modifie un script déjà appliqué, l'API refuse de démarrer.

**Règle d'or** : on ne modifie jamais une migration déjà appliquée. Pour changer le schéma, on écrit une nouvelle migration (`V3__...`).

Les tests appliquent les **mêmes migrations** à la base H2 : le schéma testé est celui de la production.

### Les entités JPA

**JPA** est la norme Java pour faire correspondre des objets à des tables (un **ORM**, Object-Relational Mapping). **Hibernate** en est l'implémentation utilisée par Spring Boot. Une **entité** est une classe Java qui correspond à une table.

| Annotation | Rôle |
|---|---|
| `@Entity`, `@Table(name = "users")` | La classe correspond à la table `users`. |
| `@Id`, `@GeneratedValue(strategy = IDENTITY)` | Clé primaire générée par la base (`generated by default as identity`). |
| *(aucune annotation)* | Spring convertit le nom du champ en `snake_case` : `passwordHash` → `password_hash`. |
| `@ManyToOne(fetch = LAZY)` + `@JoinColumn` | Plusieurs séances pour un utilisateur. `LAZY` : l'objet lié n'est chargé que si on y accède. |
| `@OneToMany(mappedBy = "workout", cascade = ALL, orphanRemoval = true)` | La liste des séries d'une séance. `mappedBy` indique que la clé étrangère est du côté de `WorkoutSet`. `cascade` : enregistrer la séance enregistre ses séries. `orphanRemoval` : une série retirée de la liste est supprimée. |
| `@OrderBy("position")` | Les séries sont toujours chargées dans l'ordre. |
| `@Enumerated(EnumType.STRING)` | L'enum est stockée en texte (`'REPS'`), pas en numéro : plus lisible, et ajouter une valeur à l'enum ne décale rien. |

D'autres choix dans le code :

- Le **constructeur vide `protected`** est exigé par JPA, qui crée les objets en lisant la base. Le code, lui, utilise le constructeur avec paramètres.
- Pas de setters publics : on modifie une séance avec des méthodes qui ont un sens métier (`update`, `replaceSets`).
- **`BigDecimal`** pour le lest : un `double` fait des erreurs d'arrondi (0.1 + 0.2 ≠ 0.3).
- **`Instant`** pour un moment précis (date de création), **`LocalDate`** pour une date du calendrier (date de la séance).

### Les repositories

Un repository est une **interface** qui hérite de `JpaRepository<Entité, TypeDeLId>`. Spring Data génère l'implémentation au démarrage :

- les méthodes de base sont fournies : `save`, `findById`, `findAll`, `deleteById`, `count`... ;
- les **requêtes dérivées** sont déduites du nom de la méthode : `findByEmail(String email)` devient `select ... from users where email = ?`.

### Le test `RepositoryTest`

`@DataJpaTest` ne démarre que la couche base de données (ni web ni sécurité), ce qui va plus vite. Chaque test tourne dans une transaction **annulée à la fin**, donc les tests ne se gênent pas entre eux. Ce test vérifie que le catalogue est bien chargé, et qu'une séance s'enregistre avec ses séries dans l'ordre.

## 8. Architecture en couches et cycle d'une requête (étape 4)

### Les packages de l'API

```
com.reptrack.api
├── controller   reçoit les requêtes HTTP, valide, appelle un service
├── dto          objets échangés en JSON (records Java)
├── service      logique métier et transactions
├── repository   accès à la base (interfaces Spring Data)
├── entity       classes JPA qui correspondent aux tables
├── exception    erreurs métier et leur transformation en JSON
└── config       configuration (sécurité, JWT)
```

Chaque couche n'appelle que celle du dessous : **controller → service → repository**. Un contrôleur ne touche jamais la base, et un repository ne contient aucune règle métier.

| Couche | Ce qu'elle fait | Ce qu'elle ne fait pas |
|---|---|---|
| **Controller** | Associe une URL à une méthode, valide l'entrée (`@Valid`), choisit le code HTTP | Pas de logique métier ni d'accès à la base |
| **Service** | Règles métier (email déjà pris ? mot de passe correct ?), transactions (`@Transactional`), conversion entité → DTO | Ne connaît ni HTTP ni JSON |
| **Repository** | Lit et écrit en base | Aucune règle métier |

### Pourquoi des DTO et pas les entités ?

Un **DTO** (Data Transfer Object) est un objet fait pour être échangé. Ici ce sont des `record` Java : immuables, avec constructeur, accesseurs, `equals` et `toString` générés.

- **Sécurité** : renvoyer l'entité `User` exposerait `passwordHash`. `UserResponse` ne contient que `id`, `email` et `displayName`.
- **Protection en entrée** : si le contrôleur recevait une entité, un client pourrait envoyer des champs qu'il ne devrait pas pouvoir fixer, comme `id` ou `createdAt`. C'est l'attaque *mass assignment*.
- **Indépendance** : on peut changer les tables sans casser l'API utilisée par l'appli mobile, et inversement.
- **Pas de surprise JPA** : convertir une entité en JSON peut déclencher des chargements `LAZY` en cascade, voire une boucle infinie (séance → séries → séance...).

### Le cycle d'une requête : `POST /api/auth/login`

1. **Tomcat** reçoit la requête HTTP.
2. Elle traverse la **chaîne de filtres de Spring Security**. La route `/api/auth/**` est publique, elle passe.
3. Le **DispatcherServlet** de Spring MVC trouve la méthode qui correspond : `AuthController.login`.
4. **Jackson** convertit le JSON reçu en objet `LoginRequest`. Le constructeur compact du record retire les espaces autour de l'email.
5. **`@Valid`** lance la validation. Si un champ est invalide, une `MethodArgumentNotValidException` est levée, et `GlobalExceptionHandler` renvoie un **400** avec le détail des champs.
6. **`AuthService.login`** ouvre une transaction en lecture, cherche l'utilisateur (`UserRepository.findByEmail` → requête SQL) et compare le mot de passe avec BCrypt.
7. **`TokenService`** crée le jeton JWT.
8. Le contrôleur renvoie un `AuthResponse`, que Jackson convertit en JSON : réponse **200**.

Pour une route protégée comme `GET /api/me`, l'étape 2 est différente : le filtre `BearerTokenAuthenticationFilter` lit l'en-tête `Authorization: Bearer <jeton>` et le fait vérifier par le `JwtDecoder` (signature, expiration, émetteur). Si le jeton est valide, l'utilisateur est authentifié pour cette requête, et le contrôleur reçoit le jeton décodé grâce à `@AuthenticationPrincipal Jwt jwt`. Sinon, la requête s'arrête là avec un **401**, sans jamais atteindre le contrôleur.

### Les erreurs

Les services lancent des exceptions métier (`NotFoundException`, `ConflictException`...), qui héritent toutes d'`ApiException` et portent leur code HTTP. `GlobalExceptionHandler` (`@RestControllerAdvice`) les intercepte et renvoie un JSON au format **ProblemDetail** (norme RFC 9457) :

```json
{ "status": 409, "title": "Conflict", "detail": "Un compte existe déjà avec cet email", "instance": "/api/auth/register" }
```

La gestion complète des erreurs, y compris le 401, est expliquée à l'étape 8.

## 9. Sécurité : inscription, connexion et JWT (étape 4)

### Le principe

1. À l'inscription ou à la connexion, l'API vérifie l'identité, puis renvoie un **jeton JWT** signé.
2. L'appli garde ce jeton et l'envoie dans chaque requête : `Authorization: Bearer <jeton>`.
3. L'API vérifie la **signature** du jeton à chaque requête. Si elle est valide, elle sait qui est l'utilisateur **sans rien stocker** et sans interroger la base : c'est une API **stateless** (sans état).

### Le JWT (JSON Web Token)

Un JWT est composé de trois parties encodées en Base64URL et séparées par des points : `en-tête.contenu.signature`.

| Partie | Exemple décodé | Rôle |
|---|---|---|
| En-tête | `{"alg":"HS256"}` | Algorithme de signature |
| Contenu (*claims*) | `{"iss":"reptrack-api","sub":"2","iat":...,"exp":...,"email":"..."}` | Émetteur, utilisateur (`sub` = son id), date de création, date d'expiration |
| Signature | `gRgD9NG-...` | HMAC-SHA256 de l'en-tête et du contenu, calculé avec la clé secrète `JWT_SECRET` |

- Le contenu est **encodé, pas chiffré** : n'importe qui peut le lire. On n'y met donc jamais rien de secret.
- Personne ne peut le **modifier** sans la clé, car la signature ne correspondrait plus. Un jeton dont on change un seul caractère est refusé (401).
- **HS256** utilise une clé symétrique : la même clé signe et vérifie. C'est adapté quand la même application crée et vérifie les jetons. Elle doit faire au moins 32 octets, et l'API refuse de démarrer sinon.
- Le jeton expire au bout de **7 jours** (`reptrack.jwt.expiration`).

On utilise les briques officielles de Spring Security (`spring-boot-starter-security-oauth2-resource-server`) : `NimbusJwtEncoder` crée les jetons, et `NimbusJwtDecoder` les vérifie. Pas de bibliothèque JWT maison.

**Limite** : un jeton reste valable jusqu'à son expiration, même si l'utilisateur se déconnecte, car le serveur ne garde rien. L'amélioration classique : un jeton d'accès court (15 min) et un *refresh token* stocké en base, révocable.

### Les mots de passe : BCrypt

- On ne stocke **jamais** le mot de passe, seulement son **hachage** : une empreinte à sens unique, impossible à inverser.
- BCrypt ajoute un **sel** aléatoire différent pour chaque mot de passe : deux utilisateurs avec le même mot de passe ont des hachages différents, ce qui rend inutiles les tables précalculées.
- BCrypt est **volontairement lent**. `$2a$10$` signifie un coût de 10, soit 2¹⁰ tours de calcul. Un attaquant qui volerait la base mettrait beaucoup plus de temps à tester des millions de mots de passe.
- À la connexion, `passwordEncoder.matches(motDePasse, hachage)` refait le calcul avec le même sel et compare.

### Les choix de sécurité

- **Même message** (« Email ou mot de passe incorrect ») si l'email n'existe pas ou si le mot de passe est faux : on ne révèle pas quels emails ont un compte.
- Les **emails sont normalisés** (espaces retirés, minuscules) : `Alice@Mail.com` et `alice@mail.com` désignent le même compte.
- **CSRF désactivé** : cette attaque exploite les cookies, qu'un navigateur envoie automatiquement. Notre jeton est ajouté explicitement dans un en-tête par l'appli, donc un site malveillant ne peut pas le faire envoyer à notre insu.
- **Pas de session** (`STATELESS`) : aucun cookie de session n'est créé.
- **Mot de passe entre 8 et 64 caractères** : BCrypt ignore tout ce qui dépasse 72 octets.

### Les codes HTTP utilisés

| Code | Signification | Exemple |
|---|---|---|
| 200 OK | Succès | Connexion réussie |
| 201 Created | Ressource créée | Inscription |
| 400 Bad Request | Données invalides | Email mal formé |
| 401 Unauthorized | Pas authentifié : jeton absent, invalide ou expiré, ou mauvais identifiants | `GET /api/me` sans jeton |
| 409 Conflict | Conflit avec l'existant | Email déjà utilisé |

## 10. Séances : CRUD et contrôle d'accès (étape 5)

**CRUD** = Create, Read, Update, Delete : les quatre opérations de base sur une ressource.

### Les routes

| Méthode | Route | Rôle | Réponse |
|---|---|---|---|
| GET | `/api/exercises` | Catalogue, trié par nom | 200 |
| GET | `/api/workouts` | Mes séances, les plus récentes d'abord (résumé : nombre de séries, exercices) | 200 |
| GET | `/api/workouts/{id}` | Détail d'une séance avec ses séries | 200 ou 404 |
| POST | `/api/workouts` | Crée une séance | **201 Created** + en-tête `Location: /api/workouts/{id}` |
| PUT | `/api/workouts/{id}` | Remplace la date, les notes et **toute** la liste des séries | 200 ou 404 |
| DELETE | `/api/workouts/{id}` | Supprime la séance et ses séries | **204 No Content** ou 404 |

Exemple de corps pour `POST` ou `PUT` :

```json
{
  "date": "2026-12-07",
  "notes": "Séance haut du corps",
  "sets": [
    { "exerciseId": 9, "reps": 8 },
    { "exerciseId": 9, "reps": 6, "weightKg": 10 },
    { "exerciseId": 22, "durationSeconds": 60 }
  ]
}
```

### Le contrôle d'accès : chacun ses séances

C'est la règle la plus importante du projet. Elle repose sur deux principes :

1. **L'id de l'utilisateur vient toujours du jeton**, jamais de l'URL ni du corps de la requête. Le client ne peut pas dire « je suis l'utilisateur 3 » : c'est le jeton signé qui le dit.
2. **Toutes les recherches filtrent sur l'utilisateur** : `findByIdAndUserId(id, userId)` produit `where id = ? and user_id = ?`. Une séance d'un autre utilisateur n'est donc jamais trouvée.

Si Bob demande la séance d'Alice, il reçoit un **404 « Séance introuvable »**, et pas un 403 « Interdit ». Un 403 confirmerait que la séance n'existe pas seulement « pour lui », mais qu'elle existe bien. Comme les id se suivent (1, 2, 3...), il pourrait alors compter les séances de tous les utilisateurs.

### Deux niveaux de validation

| Niveau | Où | Exemples |
|---|---|---|
| **Format** | Annotations dans les DTO (`@NotNull`, `@Positive`, `@Digits`...) | Date obligatoire, au moins une série, répétitions positives, lest avec 2 décimales au plus |
| **Règles métier** | `WorkoutService` | L'exercice existe ; un exercice en répétitions demande des `reps`, un exercice en durée demande des `durationSeconds` |

`List<@Valid SetRequest>` fait valider aussi **chaque série** de la liste. Les erreurs indiquent laquelle : `"sets[0].reps": "Le nombre de répétitions doit être positif"`.

### Les transactions

`@Transactional` sur une méthode de service : toutes ses requêtes SQL forment un bloc. Si une exception survient au milieu, tout est **annulé** (rollback). Une séance n'est donc jamais enregistrée à moitié, sans ses séries.

- `@Transactional(readOnly = true)` pour les lectures : Hibernate ne cherche pas de modifications à enregistrer, c'est plus léger.
- Dans `updateWorkout`, on n'appelle pas `save()` : une entité chargée dans une transaction est **suivie** par JPA (*dirty checking*), et ses modifications sont écrites automatiquement à la fin. On appelle seulement `flush()` pour connaître tout de suite les id des nouvelles séries.

### Charger efficacement : `@EntityGraph`

Pour afficher la liste des séances, il faut aussi leurs séries et le nom des exercices. Sans précaution, Hibernate ferait 1 requête pour les séances, puis une par séance pour ses séries : c'est le **problème N+1**. `@EntityGraph(attributePaths = {"sets", "sets.exercise"})` demande de tout charger en **une seule requête** avec des jointures.

De même, `buildSets` charge tous les exercices cités en une requête (`findAllById`) au lieu d'une par série.

### PUT remplace tout

`PUT` envoie la séance complète. L'ancienne liste de séries est vidée et remplacée : grâce à `orphanRemoval = true`, les séries retirées sont supprimées de la base. C'est plus simple que de comparer les séries une à une, et c'est ce que fera l'écran de modification de l'appli.

## 11. Statistiques et progression (étape 6)

### `GET /api/stats/summary` : le résumé

```json
{ "totalWorkouts": 3, "workoutsThisWeek": 2, "totalSets": 8, "lastWorkoutDate": "2026-12-08" }
```

- `workoutsThisWeek` compte les séances du **lundi au dimanche** de la semaine en cours.
- Ces chiffres sont calculés **par la base**, avec des `count` et un `max` : elle ne renvoie qu'un nombre, pas toutes les lignes.

### `GET /api/stats/exercises/{id}` : la progression sur un exercice

```json
{
  "exercise": { "id": 9, "name": "Tractions", "category": "Tirage", "type": "REPS" },
  "sessionCount": 3,
  "bestSet": { "date": "2026-12-07", "reps": 5, "weightKg": 10.00, "durationSeconds": null },
  "sessions": [
    { "workoutId": 2, "date": "2026-11-17", "setCount": 2, "volume": 15, "maxWeightKg": null },
    { "workoutId": 3, "date": "2026-12-07", "setCount": 2, "volume": 15, "maxWeightKg": 10.00 },
    { "workoutId": 4, "date": "2026-12-08", "setCount": 1, "volume": 12, "maxWeightKg": null }
  ]
}
```

Les définitions choisies :

| Donnée | Définition |
|---|---|
| **Volume d'une séance** | Total des répétitions (exercice en répétitions) ou des secondes (exercice en durée) sur la séance |
| **Meilleure série**, exercice en durée | La plus longue |
| **Meilleure série**, exercice en répétitions | La plus **lourde** (poids du corps = 0 kg de lest), puis à lest égal celle qui a le **plus de répétitions** |
| **Égalité** | On garde la plus **ancienne** : c'est la date où le record a été atteint |

### Où faire les calculs : SQL ou Java ?

- **Le résumé** est calculé en SQL (`count`, `max`) : c'est simple, et la base est faite pour ça.
- **La progression** charge les séries de l'exercice avec **une seule requête**, puis les regroupe par séance **en Java**. Une règle comme « la plus lourde, puis le plus de répétitions » est bien plus lisible et testable en Java qu'en SQL, et un utilisateur n'a que quelques centaines de séries par exercice. Avec des millions de lignes, on ferait les agrégats en SQL (`group by`).

### Les requêtes utilisées

| Méthode | Type de requête |
|---|---|
| `countByUserId`, `countByUserIdAndDateBetween` | **Requête dérivée** : Spring Data la déduit du nom de la méthode |
| `findLastWorkoutDate` | **JPQL** avec `@Query` : `select max(w.date) from Workout w where w.user.id = :userId` |
| `findForProgress` | **JPQL** avec `join fetch` : charge chaque série **avec** sa séance (pour la date), en une requête |

Le **JPQL** ressemble au SQL, mais il porte sur les **entités et leurs attributs** (`Workout`, `w.user.id`), pas sur les tables et les colonnes. Hibernate le traduit en SQL pour la base utilisée : PostgreSQL en vrai, H2 en test.

**Limite** : « cette semaine » est calculée avec la date du **serveur** (`LocalDate.now()`). Si l'API tournait sur un serveur dans un autre fuseau horaire, il faudrait que l'appli envoie son fuseau ou sa date du jour.

## 12. Les tests (étape 7)

### Trois sortes de tests

| Sorte | Exemple dans le projet | Ce qui démarre | Vitesse |
|---|---|---|---|
| **Unitaire** | `StatsServiceTest` | Une seule classe. Ses dépendances (repositories) sont remplacées par des **mocks** | Très rapide |
| **Tranche** (*slice*) | `RepositoryTest` (`@DataJpaTest`) | Seulement JPA et la base H2 | Rapide |
| **Intégration** | `AuthControllerTest`, `WorkoutControllerTest`... (`@SpringBootTest`) | Toute l'application : sécurité, contrôleurs, services, base | Plus lent |

### Ce qui est testé (50 tests)

| Classe | Tests | Contenu |
|---|---|---|
| `AuthControllerTest` | 11 | Inscription (normalisation de l'email, email déjà pris, données invalides), connexion (bons identifiants, mauvais mot de passe, email inconnu), jetons (absent, contenu modifié, expiré, autre émetteur) |
| `ErrorHandlingTest` (étape 8) | 7 | 401 en JSON (jeton absent ou invalide), JSON illisible, id non numérique, route inconnue, méthode non autorisée, documentation publique |
| `WorkoutControllerTest` | 10 | Catalogue (38 exercices, catégories), création, liste triée, modification, suppression, validation (champs, séries, répétitions ou durée, exercice inconnu) |
| `WorkoutAccessTest` | 5 | **Bob ne peut ni voir, ni lire, ni modifier, ni supprimer la séance d'Alice**, et elle ne compte pas dans ses statistiques |
| `StatsControllerTest` | 6 | Résumé (vide, puis avec séances de cette semaine et d'avant), progression, exercice inconnu, records (vides, puis un par exercice et jamais ceux d'un autre utilisateur) |
| `StatsServiceTest` | 5 | Règles de la meilleure série (plus lourde puis plus de répétitions, égalité, durée), volume par séance, records triés du plus récent au plus ancien |
| `RepositoryTest` | 3 | Catalogue chargé par Flyway (V2 puis V3 : 38 exercices, 5 catégories), recherche par email, séance enregistrée avec ses séries |
| `RepTrackApplicationTests` | 1 | L'application démarre |
| `CorsTest` (étape 9) | 2 | Pré-vérification CORS acceptée depuis l'appli web, refusée depuis une autre origine |

### Comment se lit un test MockMvc

```java
mockMvc.perform(get("/api/workouts/" + aliceWorkoutId)       // la requête
        .header(AUTHORIZATION, bearer(bobToken)))           // avec le jeton de Bob
    .andExpect(status().isNotFound());                      // ce qu'on attend
```

- `MockMvc` simule une requête HTTP sans démarrer de vrai serveur, mais elle traverse les **mêmes filtres de sécurité** et les mêmes contrôleurs qu'en vrai.
- `jsonPath("$.sets[0].reps").value(10)` vérifie une valeur dans la réponse JSON (`$` = la racine).
- Chaque test suit le schéma **préparer / agir / vérifier** (*Arrange, Act, Assert*).

### Des tests indépendants

Les tests d'intégration partagent la même base H2. Chacun crée donc **ses propres utilisateurs** avec un email unique (`user-<UUID>@example.com`), dans `@BeforeEach`. Un test ne dépend jamais des données d'un autre, et l'ordre d'exécution n'a pas d'importance.

`IntegrationTest` est une classe de base commune : elle regroupe les annotations et des méthodes utiles comme `registerNewUser()`, `exerciseId("Tractions")` ou `createWorkout(...)`.

### Les mocks (test unitaire)

Dans `StatsServiceTest`, `@Mock` crée de faux repositories dont on dicte les réponses :

```java
when(workoutSetRepository.findForProgress(USER_ID, 9L)).thenReturn(sets);
```

`@InjectMocks` crée un vrai `StatsService` avec ces faux repositories. On teste ainsi **uniquement les calculs**, sans Spring ni base, en quelques millisecondes.

### Vérifier que les tests servent à quelque chose

Un test qui n'échoue jamais ne prouve rien. Pour vérifier `WorkoutAccessTest`, on a **cassé volontairement** le code : `findByIdAndUserId(id, userId)` remplacé par `findById(id)`. Résultat : 3 tests sur 5 échouent (`Status expected:<404> but was:<204>` : Bob avait réussi à supprimer la séance d'Alice). Le code a ensuite été restauré. C'est le principe du **test de mutation**, que des outils comme PIT automatisent.

### Lancer les tests

```powershell
cd api
.\mvnw.cmd test                              # tous les tests (pas besoin de Docker)
.\mvnw.cmd test "-Dtest=WorkoutAccessTest"   # une seule classe
```

Les rapports détaillés sont dans `api/target/surefire-reports/`.

## 13. Swagger et gestion des erreurs (étape 8)

### OpenAPI et Swagger UI

- **OpenAPI** est un format standard (JSON ou YAML) qui décrit une API REST : ses routes, les paramètres, les corps de requête et de réponse, la sécurité.
- **springdoc-openapi** génère cette description **au démarrage**, en lisant les contrôleurs, les DTO et leurs annotations de validation. La documentation ne peut donc pas être en retard sur le code.
- **Swagger UI** est une page web, générée à partir de cette description, qui permet de lire **et d'essayer** chaque route.

| Adresse | Contenu |
|---|---|
| http://localhost:8080/swagger-ui.html | Swagger UI |
| http://localhost:8080/v3/api-docs | La description OpenAPI en JSON |

Pour tester une route protégée : appeler `POST /api/auth/login`, copier le `token`, cliquer sur **Authorize** et le coller. Swagger UI ajoute alors l'en-tête `Authorization: Bearer ...` à chaque requête.

Ce qu'on a ajouté dans le code :

- `OpenApiConfig` : titre, version, et le schéma de sécurité `bearerAuth` (JWT), exigé par défaut sur toutes les routes ;
- `@Tag` sur chaque contrôleur (les groupes dans Swagger UI) et `@Operation(summary = ...)` sur chaque route ;
- `@SecurityRequirements` vide sur `AuthController` : l'inscription et la connexion n'ont pas de cadenas ;
- dans `SecurityConfig`, les adresses de la documentation sont publiques.

En production, on désactive en général la documentation publique : `springdoc.api-docs.enabled=false`.

### Où chaque erreur est traitée

```
Requête ──► Filtres de sécurité ──► DispatcherServlet ──► Contrôleur ──► Service
                  │                                            │             │
                  ▼                                            ▼             ▼
   JsonAuthenticationEntryPoint (401)               GlobalExceptionHandler (400, 404, 405, 409, 500...)
```

| Erreur | Où | Code |
|---|---|---|
| Jeton absent, invalide ou expiré | `JsonAuthenticationEntryPoint` | 401 |
| Erreur métier (`ApiException` et ses sous-classes) | `GlobalExceptionHandler` | 400, 401, 404, 409 |
| Champs invalides (`@Valid`) | `GlobalExceptionHandler`, avec le détail par champ dans `errors` | 400 |
| JSON illisible, date mal formée | `GlobalExceptionHandler` | 400 |
| Id non numérique (`/api/workouts/abc`) | `GlobalExceptionHandler` | 400 |
| Route inconnue | `GlobalExceptionHandler` | 404 |
| Méthode non autorisée, type de contenu refusé... | Classe parente `ResponseEntityExceptionHandler` | 405, 415... |
| Contrainte de la base (deux inscriptions simultanées) | `GlobalExceptionHandler` | 409 |
| Toute autre exception (un bug) | `GlobalExceptionHandler` : message générique, et détail dans les journaux | 500 |

**Pourquoi le 401 est-il traité à part ?** Les filtres de sécurité s'exécutent **avant** le `DispatcherServlet` de Spring MVC. Une requête sans jeton valide est arrêtée avant d'atteindre un contrôleur, donc `@RestControllerAdvice` ne la voit jamais. `JsonAuthenticationEntryPoint` est appelé par Spring Security à ce moment-là. Il garde le comportement standard (code 401 et en-tête `WWW-Authenticate: Bearer`) et ajoute un corps JSON au même format que les autres erreurs.

**Pourquoi hériter de `ResponseEntityExceptionHandler` ?** Cette classe de Spring traite déjà toutes les erreurs standard de Spring MVC au format ProblemDetail. On ne réécrit que ce qu'on veut personnaliser : la validation (pour lister les champs) et quelques messages en français.

**Pourquoi un message générique pour les erreurs 500 ?** La trace d'une exception révélerait des détails internes (classes, requêtes SQL, versions) utiles à un attaquant. Le client reçoit « Une erreur inattendue s'est produite », et le détail complet part dans les journaux du serveur.

## 14. L'appli mobile : Expo et connexion à l'API (étape 9)

### React Native et Expo

- **React Native** : on écrit des composants React (JSX, état, hooks) comme pour le web, mais au lieu de `<div>` et `<p>` on utilise `<View>`, `<Text>`, `<TextInput>`... qui deviennent de **vrais composants natifs** Android et iOS. Un seul code pour les deux systèmes.
- **Expo** : la boîte à outils autour de React Native. Il crée le projet, lance le serveur de développement (**Metro**, qui assemble le code JavaScript), et fournit **Expo Go** : on scanne un QR code avec le téléphone et l'appli s'y lance, sans Android Studio ni Xcode.
- **TypeScript** : du JavaScript avec des types. `npm run typecheck` (`tsc --noEmit`) vérifie tout le code sans l'exécuter : une faute de frappe dans un nom de champ est détectée avant de lancer l'appli.

Le projet a été créé avec `npx create-expo-app mobile --template blank-typescript` (SDK Expo 58), le modèle le plus léger.

### Les dépendances, et pourquoi chacune

Elles ont été ajoutées avec `npx expo install`, qui choisit les versions compatibles avec le SDK Expo (contrairement à `npm install` qui prendrait la dernière version).

| Paquet | Rôle |
|---|---|
| `expo`, `react`, `react-native` | Le socle (installés par le modèle) |
| `expo-router` | La navigation : chaque fichier de `src/app/` est un écran |
| `react-native-screens`, `react-native-safe-area-context`, `expo-linking`, `expo-constants` | Dépendances obligatoires d'expo-router (écrans natifs, encoche du téléphone, liens) |
| `expo-secure-store` | Stockage **chiffré** du jeton JWT sur le téléphone |
| `expo-status-bar` | Couleur de la barre d'état (installé par le modèle) |
| `react-dom`, `react-native-web` | Faire tourner l'appli dans un navigateur, pour développer et faire les captures d'écran |
| `@expo/vector-icons`, `expo-font` | Ajoutés après l'étape 13 : les icônes Material Icons, et le chargement de leur police (voir les parties 19 et 21) |

Pas de bibliothèque HTTP (axios) ni de gestion d'état (Redux) : `fetch` et le contexte React suffisent pour une appli de cette taille.

### Organisation du dossier `mobile/`

```
mobile/
├── app.json              configuration Expo : nom, icône, schéma d'URL reptrack://
├── .env.example          modèle pour EXPO_PUBLIC_API_URL (le vrai .env est ignoré par Git)
└── src/
    ├── app/              les écrans : un fichier = une route (expo-router)
    │   └── _layout.tsx   la navigation et la protection des écrans
    ├── api/              tout ce qui parle à l'API
    │   ├── client.ts     fetch, ajout du jeton, délai maximal, erreurs
    │   ├── endpoints.ts  une fonction par route de l'API
    │   ├── types.ts      les types du JSON (miroir des DTO Java)
    │   └── ApiError.ts   l'erreur levée quand un appel échoue
    ├── auth/             la session : AuthContext.tsx et tokenStorage.ts
    ├── components/       composants réutilisables
    └── theme.ts          couleurs et espacements
```

Comme dans l'API, chaque couche a un rôle : un écran appelle `getWorkouts()` (endpoints), qui appelle `api.get(...)` (client), qui appelle `fetch`. Un écran ne connaît ni les URL ni les en-têtes.

### L'adresse de l'API : `EXPO_PUBLIC_API_URL`

- Sur le téléphone, `localhost` désigne **le téléphone lui-même**, pas le PC. L'appli utilise donc l'**adresse IP locale du PC** (`ipconfig`, ligne « Adresse IPv4 », par exemple `http://192.168.1.10:8080`). Le téléphone et le PC doivent être sur le même Wi-Fi, et le pare-feu Windows doit autoriser Java sur les réseaux privés.
- L'adresse est dans `mobile/.env` (ignoré par Git), avec un modèle `mobile/.env.example` versionné.
- Expo remplace `process.env.EXPO_PUBLIC_...` par sa valeur **au moment de construire l'appli**. Cette valeur se retrouve donc en clair dans l'appli : une variable `EXPO_PUBLIC_` ne doit **jamais contenir de secret**. La clé JWT reste uniquement sur le serveur.

### Le client HTTP (`src/api/client.ts`)

La fonction `request()` fait, dans l'ordre :

1. ajoute les en-têtes `Content-Type: application/json` et `Authorization: Bearer <jeton>` si l'utilisateur est connecté ;
2. lance `fetch` avec un **délai maximal de 10 secondes** (`AbortController`) : sans lui, une mauvaise adresse IP laisserait l'écran charger très longtemps ;
3. si le serveur ne répond pas du tout, lève une `ApiError` avec le statut 0 et un message qui explique quoi vérifier ;
4. si la réponse est une erreur, lit le JSON ProblemDetail de l'API et lève une `ApiError` avec son `detail` (déjà rédigé en français) et ses `errors` par champ ;
5. si l'API répond **401 alors qu'un jeton était envoyé**, le jeton a expiré : le client prévient `AuthContext`, qui déconnecte l'utilisateur.

### La session : `AuthContext` et `tokenStorage`

Un **contexte React** est un état partagé par toute l'appli : n'importe quel écran y accède avec le hook `useAuth()`, sans le recevoir en paramètre.

| Moment | Ce qui se passe |
|---|---|
| Lancement de l'appli | `isRestoring` vaut `true` (indicateur de chargement). On relit le jeton enregistré et on appelle `GET /api/me` : si l'API l'accepte, l'utilisateur est connecté ; si elle répond 401, le jeton est effacé. |
| Connexion / inscription | Appel à l'API, puis le jeton est enregistré (`saveToken`) et l'utilisateur gardé dans l'état. |
| Déconnexion | Le jeton est effacé et `user` repasse à `null` : la navigation affiche aussitôt l'écran de connexion. |

**Où est stocké le jeton ?** Avec `expo-secure-store`, qui chiffre les données dans le coffre-fort du système : **Keychain** sur iOS, **Keystore** sur Android. `AsyncStorage`, l'autre solution courante, n'est pas chiffré. Dans un navigateur, SecureStore n'existe pas : `tokenStorage.ts` se rabat sur `localStorage`, ce qui est acceptable parce que le mode web ne sert qu'à développer.

**Limite connue du JWT sans état** : se déconnecter efface le jeton du téléphone, mais un jeton copié ailleurs resterait valable jusqu'à son expiration (7 jours). Pour aller plus loin : des jetons courts (15 minutes) avec un *refresh token*, ou une liste de jetons révoqués côté serveur.

### La navigation : expo-router et `Stack.Protected`

- Les routes sont déduites des fichiers : `src/app/login.tsx` → `/login`, `src/app/index.tsx` → `/`.
- `_layout.tsx` entoure toute l'appli avec `<AuthProvider>` et déclare une **pile d'écrans** (`Stack`) : chaque écran ouvert s'empile sur le précédent, avec un bouton retour.
- `<Stack.Protected guard={isSignedIn}>` rend ses écrans inaccessibles quand `guard` est faux : expo-router affiche alors le premier écran autorisé. Connecté, on arrive sur les séances ; déconnecté, sur `/login`. Il n'y a pas de redirection à écrire à la main.
- Attention : un écran qui n'est déclaré dans **aucun** groupe protégé reste accessible. Chaque écran privé doit donc être listé dans le groupe `guard={isSignedIn}`.
- Cette protection n'est que du **confort d'affichage**. La vraie sécurité est dans l'API, qui vérifie le jeton à chaque requête : même en forçant l'affichage d'un écran, on n'obtiendrait aucune donnée sans jeton valide.

### CORS : autoriser l'appli web à appeler l'API

Un navigateur applique la **politique de même origine** : une page ne peut pas lire la réponse d'un autre site (une origine = protocole + domaine + **port**). L'appli lancée dans le navigateur est sur `http://localhost:8081` et l'API sur `http://localhost:8080` : ce sont deux origines différentes.

**CORS** (*Cross-Origin Resource Sharing*) permet à l'API de dire quelles origines elle accepte. Avant un appel avec l'en-tête `Authorization`, le navigateur envoie une requête **`OPTIONS` de pré-vérification** (*preflight*) ; l'API répond avec `Access-Control-Allow-Origin` si l'origine est autorisée.

- La liste des origines est dans `reptrack.cors.allowed-origins` (variable `CORS_ALLOWED_ORIGINS`, par défaut `http://localhost:8081`), et pas `*` : seuls les sites prévus peuvent appeler l'API depuis un navigateur.
- Sur téléphone, il n'y a pas de navigateur : CORS ne s'applique pas.
- `CorsTest` (2 tests) vérifie qu'une pré-vérification depuis `localhost:8081` est acceptée et qu'une autre origine est refusée (403). L'API compte maintenant **47 tests**.

### Lancer l'appli

```powershell
# Prérequis : la base (docker compose up -d) et l'API (.\mvnw.cmd spring-boot:run) sont lancées
cd mobile
npm install
Copy-Item .env.example .env   # puis y mettre l'IP du PC
npx expo start                # QR code à scanner avec Expo Go ; touche w = navigateur
npm run typecheck             # vérification TypeScript
```

### Comment l'étape a été vérifiée

- `npm run typecheck` : aucune erreur de type ;
- `npx expo-doctor` : 20 vérifications sur 20 (versions compatibles, configuration) ;
- `npx expo export --platform android` : l'appli se compile pour Android ;
- dans le navigateur, avec l'API lancée : sans jeton, redirection vers `/login` ; avec un jeton valide, la session est restaurée par `GET /api/me` ; avec un jeton invalide, il est effacé et on revient à `/login` ; la déconnexion efface le jeton.

## 15. Écrans de connexion et d'inscription (étape 10)

### Les composants réutilisables (`src/components/`)

| Composant | Rôle |
|---|---|
| `TextField` | Un libellé, la zone de saisie (`TextInput`) et le message d'erreur du champ en rouge |
| `Button` | Bouton aux trois styles (`primary`, `secondary`, `danger`), avec indicateur de chargement qui empêche le double appui |
| `ErrorMessage` | Encadré rouge pour une erreur générale, avec un bouton « Réessayer » facultatif |
| `FormLayout` | Fait défiler le formulaire et le remonte quand le clavier s'ouvre |
| `LoadingView` | Indicateur de chargement plein écran |

Les écrans n'ont ainsi presque pas de style à eux : changer une couleur dans `theme.ts` change toute l'appli.

### Les champs contrôlés

```tsx
const [email, setEmail] = useState('');
<TextField label="Email" value={email} onChangeText={setEmail} />
```

La valeur du champ vient de l'état React, et chaque frappe met l'état à jour. On parle de **composant contrôlé** : au moment d'envoyer le formulaire, toutes les valeurs sont déjà dans l'état.

Les propriétés de clavier aident l'utilisateur sur téléphone : `keyboardType="email-address"` affiche le clavier avec `@`, `autoCapitalize="none"` évite une majuscule automatique dans l'email, `secureTextEntry` masque le mot de passe, et `autoComplete` permet au gestionnaire de mots de passe du téléphone de proposer ses identifiants.

### Deux niveaux de validation

1. **Dans l'appli**, avant l'envoi : champs vides, mot de passe trop court, confirmation différente. Le message est immédiat, sans attendre le réseau. La confirmation du mot de passe n'existe que dans l'appli : l'API n'en a pas besoin.
2. **Dans l'API**, toujours : c'est la seule validation fiable, car on peut appeler l'API sans passer par l'appli. Quand elle répond 400, `ApiError.fieldErrors` contient un message par champ (`{ "email": "L'email n'est pas valide" }`), affiché sous le champ concerné. Les autres erreurs (401 mauvais identifiants, 409 email déjà utilisé, serveur injoignable) s'affichent dans l'encadré rouge.

### Le déroulement d'une connexion

1. `handleSubmit` vérifie les champs, puis passe `isSubmitting` à `true` : le bouton affiche un indicateur et ne peut plus être appuyé.
2. `signIn()` du contexte appelle `POST /api/auth/login`, enregistre le jeton dans SecureStore et met à jour `user`.
3. Le changement de `user` réaffiche `_layout.tsx` : `Stack.Protected` rend l'écran de connexion inaccessible et affiche les séances. **Aucune navigation n'est écrite dans l'écran de connexion.**
4. En cas d'erreur, le `catch` affiche le message, et le `finally` réactive le bouton.

L'inscription suit le même chemin avec `signUp()` et `POST /api/auth/register` : un compte créé est aussitôt connecté.

### Comment l'étape a été vérifiée

Dans le navigateur, au format d'un téléphone (375 × 812), avec l'API lancée : formulaire vide, mauvais identifiants (« Email ou mot de passe incorrect »), mot de passe trop court et confirmation différente (erreurs affichées par l'appli), email invalide (erreur renvoyée par l'API sous le champ), puis inscription réussie qui mène directement aux séances.

## 16. Écrans des séances (étape 11)

### Les écrans et leurs routes

| Fichier | Route | Rôle |
|---|---|---|
| `src/app/index.tsx` | `/` | Liste de mes séances (plus récentes d'abord), bouton « Nouvelle séance », lien vers le profil |
| `src/app/workouts/new.tsx` | `/workouts/new` | Création d'une séance |
| `src/app/workouts/[id]/index.tsx` | `/workouts/12` | Détail : séries regroupées par exercice, boutons Modifier et Supprimer |
| `src/app/workouts/[id]/edit.tsx` | `/workouts/12/edit` | Modification (même formulaire, prérempli) |
| `src/app/profile.tsx` | `/profile` | Nom, email et déconnexion |

Les crochets `[id]` font un **segment dynamique** : `useLocalSearchParams()` donne la valeur de l'URL, toujours sous forme de texte (d'où le `Number(id)`). Tous ces écrans sont déclarés dans le groupe `Stack.Protected guard={isSignedIn}` de `_layout.tsx`.

### Charger les données : le hook `useApiData`

```tsx
const { data: workouts, error, isLoading, reload } = useApiData(getWorkouts);
```

Un **hook personnalisé** regroupe une logique réutilisée par plusieurs écrans : un état pour les données, un pour l'erreur, un pour le chargement, et une fonction `reload`. Il utilise `useFocusEffect` d'expo-router, qui relance le chargement **à chaque fois que l'écran redevient visible**. C'est ce qui met la liste à jour après une création ou une suppression, sans rien écrire de plus.

Piège : la fonction passée doit être **stable**. `getWorkouts` l'est (fonction du module). Pour le détail, `() => getWorkout(id)` serait recréée à chaque affichage et relancerait le chargement sans fin : on l'entoure de `useCallback(..., [id])`, qui garde la même fonction tant que l'id ne change pas.

Chaque écran traite les trois états : **chargement** (`LoadingView`), **erreur** (`ErrorMessage` avec « Réessayer ») et **données**. La liste gère aussi le cas vide (« Aucune séance pour l'instant »).

### La liste : `FlatList`

`FlatList` n'affiche que les éléments visibles à l'écran (virtualisation) : elle reste fluide même avec des centaines de séances. `keyExtractor` donne à React une clé unique par ligne, et `refreshing` / `onRefresh` ajoutent le « tirer pour recharger ».

### Le formulaire de séance (`src/components/workout/`)

Un seul composant `WorkoutForm` sert à la création et à la modification. La seule différence : `initialWorkout` (absent en création) et la fonction `onSubmit` fournie par l'écran.

| Fichier | Rôle |
|---|---|
| `WorkoutForm.tsx` | État du formulaire, validation, envoi |
| `DateStepper.tsx` | Date avec deux flèches (jour précédent / suivant), sans date future |
| `SetEditor.tsx` | Une série : répétitions et lest, ou durée selon le type d'exercice |
| `ExercisePicker.tsx` | Fenêtre (`Modal`) de choix d'exercice, avec recherche sans accents et classement par catégorie : poussée, tirage, jambes, gainage, figures (`SectionList`) |
| `setDraft.ts` | Le type d'une série en cours de saisie et les fonctions de conversion et de validation |

**Pourquoi des valeurs en texte (`SetDraft`) ?** Un champ contient du texte : « 7,5 », « » ou « 1O » (avec la lettre O). On garde ce texte tel quel pendant la saisie, et on ne le convertit en nombre qu'à l'envoi, après validation (`validateDraft`, mêmes règles que l'API). La virgule décimale française est acceptée et transformée en point (`7,5` → `7.5`).

**La clé locale `key`** : quand on supprime la 2e série sur 4, React doit savoir quelle ligne retirer. L'index ne convient pas (les suivantes changent d'index) : chaque série reçoit donc un numéro unique à sa création.

**Mises à jour de l'état sous forme de fonction** : `setSets(current => [...current, newDraft(exercise)])` part toujours de la liste à jour, même si plusieurs mises à jour s'enchaînent avant le réaffichage.

**Pratique à la salle** : « Refaire la dernière série » copie la série précédente (même exercice, mêmes valeurs). Trois séries de tractions se saisissent en quelques appuis.

**Après l'envoi** : la création fait `router.replace('/workouts/12')` (le bouton retour du détail ramène à la liste, pas au formulaire) ; la modification fait `router.back()`, et le détail se recharge grâce à `useFocusEffect`.

### Supprimer avec confirmation

`confirmAction()` (`src/utils/confirm.ts`) renvoie une promesse : `true` si l'utilisateur confirme. Sur téléphone elle affiche la boîte de dialogue native (`Alert.alert`) ; dans un navigateur, où `Alert` ne fait rien, elle utilise `window.confirm`. La même fonction sert pour la déconnexion.

### L'affichage en français (`src/utils/format.ts`)

- Les dates de l'API (`"2026-12-08"`) deviennent « Mardi 8 décembre 2026 ». La date est lue en **heure locale** : `new Date("2026-12-08")` la lirait en UTC, ce qui peut décaler d'un jour selon le fuseau horaire.
- Les jours et les mois sont dans des tableaux écrits à la main : le résultat est le même sur Android, iOS et le web, sans dépendre des données de langue du téléphone.
- Une série s'affiche « 8 rép. · +7,5 kg » ou « 1 min 30 s ».

### Comment l'étape a été vérifiée

Dans le navigateur au format téléphone : liste vide, création d'une séance de 6 séries (recherche « developpe » sans accent, lest « 7,5 », série copiée, gainage sans durée refusé avec le message sous la série), détail regroupé par exercice, modification (date reculée d'un jour, répétitions changées), suppression annulée puis confirmée, séance d'un autre utilisateur ouverte par son URL (« Séance introuvable »), profil. `npm run typecheck` et `npx expo export --platform android` passent.

Problème rencontré : dans un navigateur, la fenêtre de choix d'exercice restait affichée hors de l'écran après sa fermeture, et captait la saisie au clavier. react-native-web attend la fin d'une animation CSS pour retirer la fenêtre, et cette animation ne se termine pas quand la page n'est pas au premier plan. L'animation est donc désactivée en mode web uniquement.

## 17. Résumé et progression par exercice (étape 12)

### Le résumé sur l'accueil

`SummaryCard` affiche les chiffres de `GET /api/stats/summary` en haut de la liste (il est maintenant dans l'onglet Profil, et l'accueil a un bandeau de régularité : voir la partie 19) : séances de la semaine (du lundi au dimanche), séances au total, séries au total, et la date de la dernière séance. Le résumé est chargé **séparément** de la liste (deux `useApiData`) : si son appel échoue, la liste reste utilisable. Tirer la liste vers le bas recharge les deux.

### Les écrans de progression

| Fichier | Route | Rôle |
|---|---|---|
| `src/app/progress/index.tsx` | `/progress` | Choix de l'exercice : « Mes exercices » (déjà pratiqués, les plus fréquents d'abord), puis les autres |
| `src/app/progress/[exerciseId].tsx` | `/progress/9` | Meilleure série, graphique du volume par séance, historique |

**Comment savoir quels exercices ont été pratiqués ?** L'API n'a pas de route pour ça, mais la liste des séances (`GET /api/workouts`) donne le nom des exercices de chaque séance. L'écran compte, pour chaque nom, le nombre de séances, et l'associe au catalogue (les noms sont uniques en base). Pas besoin d'ajouter une route à l'API.

La page d'un exercice affiche les données de `GET /api/stats/exercises/{id}` :
- la **meilleure série** (règle calculée par l'API : la plus lourde, puis le plus de répétitions ; la plus longue pour un exercice en durée) ;
- le **graphique** du volume par séance ;
- l'**historique**, des plus récentes aux plus anciennes : nombre de séries, lest maximal, volume. Un appui ouvre la séance.

Un exercice jamais pratiqué affiche un message à la place (« Pas encore de séance »).

### Le graphique sans bibliothèque (`VolumeChart`)

Un histogramme, c'est des rectangles dont la hauteur est proportionnelle à une valeur. Pas besoin d'une bibliothèque de graphiques (lourde, et une dépendance de plus) : chaque barre est une `View` dont la hauteur vaut `volume / volumeMax × 140` pixels.

Choix de lisibilité :
- **une seule série**, donc pas de légende : le titre (« Répétitions par séance ») dit ce qu'on mesure ;
- les barres partent toutes de **zéro** (une barre qui ne part pas de zéro exagère les écarts), sont fines (24 px au plus), arrondies en haut et carrées sur la ligne de base ;
- la valeur n'est écrite que sur la **meilleure** et la **dernière** séance : une valeur sur chaque barre serait illisible sur un téléphone ;
- un **appui sur une barre** affiche sa date et sa valeur au-dessus du graphique (l'équivalent du survol sur ordinateur), et les autres barres s'estompent ;
- chaque barre a un `accessibilityLabel` (« 14 nov. : 17 rép. ») lu par le lecteur d'écran, et l'historique en dessous donne toutes les valeurs sous forme de liste ;
- seules les 10 dernières séances sont dessinées, pour garder des barres assez larges ; l'historique est complet.

Le **volume** d'une séance, calculé par l'API, est le total des répétitions (exercice à répétitions) ou des secondes (exercice en durée). Il ne tient pas compte du lest : la meilleure série et le lest maximal de chaque séance le montrent à côté.

### Comment l'étape a été vérifiée

Avec un compte de démonstration fictif (`alex.demo@example.com`) et 12 séances sur 4 semaines créées par un script via l'API : résumé (2 séances cette semaine, 12 au total, 96 séries), liste des exercices pratiqués, progression des tractions (meilleure série 8 rép. à +7,5 kg, graphique, appui sur une barre), du gainage (durées en minutes et secondes) et d'un exercice jamais pratiqué. `npm run typecheck` et `npx expo export --platform android` passent.

## 18. README final et pistes d'amélioration (étape 13)

### Les captures d'écran

Les captures de `docs/screenshots/` ont été prises dans le navigateur au format d'un téléphone (375 × 812 points), avec le compte de démonstration fictif de l'étape 12 : aucune donnée personnelle réelle n'apparaît. Elles sont affichées dans le README principal et dans `mobile/README.md` avec une balise `<img width="180">`, car la syntaxe Markdown `![]()` ne permet pas de choisir la taille et des captures de téléphone en pleine largeur prendraient tout l'écran.

### Les trois README

| Fichier | Pour qui | Contenu |
|---|---|---|
| `README.md` | un recruteur qui découvre le projet | captures, fonctionnalités, stack, architecture, lancement, points techniques |
| `api/README.md` | un développeur qui utilise l'API | configuration, routes, exemples, format des erreurs, tests |
| `mobile/README.md` | un développeur qui lance l'appli | écrans, lancement avec Expo Go, organisation du code, rôle de chaque dépendance |

Le README principal reste court et renvoie vers les deux autres pour le détail.

### Pistes d'amélioration

Ce qu'on pourrait ajouter, et qu'il faut savoir citer en entretien :
- **Tests côté mobile** : avec jest-expo et React Native Testing Library, tester d'abord les fonctions pures (`validateDraft`, `formatDuration`, `formatShortDate`), puis un écran avec une API simulée.
- **Jetons de rafraîchissement** : un jeton d'accès court (15 minutes) et un *refresh token* révocable stocké en base (voir la partie 9).
- **Testcontainers** pour tester l'API contre un vrai PostgreSQL au lieu de H2, qui n'en est qu'une imitation (voir la partie 6).
- **Pagination** de `GET /api/workouts` (`Pageable` de Spring Data) quand la liste devient longue.
- **Intégration continue** : une GitHub Action qui lance `mvnw test` et `npm run typecheck` à chaque push.
- **Déploiement** : l'API et la base chez un hébergeur, et un vrai fichier d'installation de l'appli avec EAS Build.
- **Notification de fin de repos** (`expo-notifications`) : prévenir même si l'appli est en arrière-plan (voir la partie 20).
- **Mode hors ligne** : enregistrer une séance sans réseau et l'envoyer plus tard (au parc de street workout, le réseau ne passe pas toujours).

### Reste à faire

- ~~Publication sur GitHub~~ : fait, [github.com/Hlulucas/reptrack](https://github.com/Hlulucas/reptrack) (voir la partie 21)
- ~~Ajout au portfolio~~ : fait, étude de cas sur [portfolio-lh-dev.vercel.app/projets.html#reptrack](https://portfolio-lh-dev.vercel.app/projets.html#reptrack) et carte dans les projets phares de l'accueil

## 19. Recentrage sur la callisthénie, onglets et records

Après l'étape 13, RepTrack a été recentré sur la **callisthénie** uniquement (exercices au poids du corps, parfois lestés), et l'appli a été retravaillée : onglets, records, régularité, nouveau design.

### Le catalogue : migration V3

V2 contenait aussi des exercices de musculation (développé couché, squat barre...). Comme V2 est **déjà appliquée**, on ne la modifie pas (Flyway refuserait de démarrer, voir la partie 7) : une nouvelle migration `V3__calisthenics_catalog.sql` fait évoluer la base.

1. `alter table exercises rename column muscle_group to category` : en callisthénie, on range les exercices par **famille de mouvements** (Poussée, Tirage, Jambes, Gainage, Figures), comme dans un programme d'entraînement, plutôt que par muscle.
2. Les 6 exercices de musculation sont supprimés. Leurs séries doivent l'être **avant** (sinon la clé étrangère `workout_sets.exercise_id` bloque), puis les séances devenues vides (une séance a toujours au moins une série). Sur ma base, aucune série n'utilisait ces exercices : rien n'a été perdu. En production, on préviendrait les utilisateurs avant.
3. Les exercices restants reçoivent leur catégorie (`update ... where name in (...)`).
4. 17 exercices sont ajoutés, surtout des **figures** (skills) : front lever, back lever, planche, drapeau, V-sit...

**Les étapes d'une figure** (« Front lever groupé » puis « Front lever ») sont des exercices séparés : on suit sa progression étape par étape, et le modèle de données ne change pas. Une figure se mesure en secondes de tenue (`DURATION`), sauf le muscle-up, compté en répétitions. Le **lest** reste possible : les tractions et dips lestés font partie de la callisthénie.

Côté code, le champ `muscleGroup` devient `category` dans l'entité, le DTO (`ExerciseResponse`), le type TypeScript et l'écran de choix d'exercice, qui affiche les catégories dans l'ordre d'une séance (`CATEGORY_ORDER`).

### La route des records : `GET /api/stats/records`

```json
[
  { "exercise": { "id": 39, "name": "Front lever groupé", "category": "Figures", "type": "DURATION" },
    "bestSet": { "date": "2026-12-09", "reps": null, "weightKg": null, "durationSeconds": 15 } }
]
```

`StatsService.getPersonalRecords` lit **toutes les séries de l'utilisateur en une requête** (`join fetch` de la séance et de l'exercice, donc pas de problème N+1), les regroupe par exercice dans une `LinkedHashMap`, et applique à chaque groupe la même règle de meilleure série que la progression (`findBestSet`). La liste est triée du record le plus récent au plus ancien avec un `Comparator`. Limite : avec des milliers de séries, il vaudrait mieux calculer les records en SQL (fonction de fenêtre `row_number() over (partition by exercise_id order by ...)`).

### Les onglets

```
src/app/
├── _layout.tsx          pile d'écrans (Stack) + écrans protégés
├── (tabs)/
│   ├── _layout.tsx      les trois onglets (Tabs)
│   ├── index.tsx        Séances  → /
│   ├── progress.tsx     Progression → /progress
│   └── profile.tsx      Profil → /profile
├── workouts/...         s'ouvrent par-dessus les onglets
└── progress/[exerciseId].tsx
```

Le dossier `(tabs)` est un **groupe** : les parenthèses n'apparaissent pas dans l'URL. La pile (`Stack`) contient le groupe d'onglets, et les autres écrans (détail, formulaire) s'empilent par-dessus avec un bouton retour. Les onglets viennent d'expo-router (`expo-router/js-tabs`) : pas de dépendance en plus.

### Les icônes : `@expo/vector-icons`

C'est la **seule fonctionnalité qui a demandé une dépendance** : la police d'icônes Material Icons, maintenue par Expo (avec `expo-font`, qui charge la police : voir la partie 21). Toutes les icônes passent par le composant `Icon` : la famille est choisie à un seul endroit. La skill Expo conseille les SF Symbols sur iOS et Material sur Android ; j'ai gardé **une seule famille** (Material) partout, y compris sur le web, pour n'avoir qu'une dépendance à expliquer.

### L'accueil : régularité et records

- **Semaines d'affilée** (`utils/streak.ts`) : on calcule le lundi de la semaine de chaque séance (`mondayOf`), on les met dans un `Set`, puis on remonte semaine par semaine depuis la semaine en cours tant qu'elles sont dans le `Set`. Si la semaine en cours n'a pas encore de séance, la série n'est pas perdue (la semaine n'est pas finie) : on commence à la semaine dernière.
- **Les pastilles de la semaine** (L M M J V S D) : cochées les jours avec une séance, entourées en orange pour aujourd'hui. Le lecteur d'écran lit une phrase (« Cette semaine, séance lundi, mardi ») au lieu de sept ronds.
- **Records récents** : les 3 premiers de `GET /api/stats/records`, avec un badge « Nouveau » si le record a moins de 7 jours. Les dates `AAAA-MM-JJ` se comparent comme du texte.
- Les trois chargements (séances, résumé, records) sont indépendants : si l'un échoue, le reste s'affiche.

### Le design

- **Thème** (`theme.ts`) : une couleur principale (bleu), une couleur chaude réservée aux records et à la régularité (ambre), un bandeau sombre pour l'accueil.
- **Cartes** : ombre CSS `boxShadow` (comprise par React Native récent et par le navigateur) et coins `borderCurve: 'continuous'` sur iOS.
- **Chiffres** en `fontVariant: ['tabular-nums']` : tous les chiffres ont la même largeur, les nombres ne « sautent » pas.
- **Grand écran** : dans un navigateur d'ordinateur, l'appli reste une colonne centrée de 600 px au plus (`maxWidth` dans `_layout.tsx`).
- **Barre d'onglets** : sa hauteur par défaut (49 px) coupait le bas des libellés dans le navigateur. Elle est fixée à 60 px **plus la marge du bas de l'écran** (`useSafeAreaInsets`), sinon la barre passerait sous la barre de geste des téléphones récents.

### Les nouvelles captures

Les captures de `docs/screenshots/` ont été refaites avec les données de démonstration de callisthénie (tractions lestées, front lever groupé, L-sit, équilibre...), générées par un script sur un compte fictif. Elles sont six, en deux lignes de trois (`<br>` dans la balise `<p>` du README).

## 20. Refaire une séance et minuteur de repos

Deux fonctions pour se servir de l'appli **pendant** l'entraînement, et pas seulement après.

### Refaire une séance

En callisthénie, on répète souvent la même séance d'une semaine à l'autre en essayant de faire un peu mieux. Le bouton **« Refaire cette séance »**, en bas du détail d'une séance, ouvre le formulaire de création déjà rempli.

1. Le bouton ouvre `/workouts/new?from=42`. Le **paramètre d'URL** `from` dit quelle séance reprendre ; `useLocalSearchParams` le lit, comme `[id]` dans le détail.
2. `new.tsx` regarde si `from` est présent. Si oui, il affiche `RepeatWorkoutForm`, qui charge la séance 42 avec `useApiData`, puis le formulaire.
3. `WorkoutForm` reçoit la séance dans sa prop `template` : il reprend ses séries (mêmes exercices, mêmes valeurs à ajuster), mais avec la **date du jour** et **sans les notes**. Une phrase rappelle d'où viennent les séries.
4. À l'enregistrement, c'est une **nouvelle** séance (`POST /api/workouts`) : l'ancienne ne change pas. Rien à modifier dans l'API.

**Pourquoi un composant `RepeatWorkoutForm` à part ?** Un hook (`useApiData`) ne peut pas être appelé dans un `if` : React reconnaît chaque hook par son **ordre d'appel**, qui doit être le même à chaque affichage. On met donc le hook dans un composant qui n'est affiché que s'il y a une séance à reprendre.

### Le minuteur de repos (`components/workout/RestTimer.tsx`)

Une barre en bas du formulaire de création : « Repos » et quatre durées (1:00, 1:30, 2:00, 3:00). Pendant le repos, elle affiche le temps restant, une barre de progression, « +15 s » et « Arrêter ». À la fin, le téléphone vibre et la barre affiche « Repos fini ! ».

- **On retient l'heure de fin** (`endsAt = Date.now() + durée`), pas un compteur qu'on diminue de 1 chaque seconde. Quand l'écran s'éteint ou qu'on change d'appli, le téléphone met le JavaScript en pause : un compteur prendrait du retard, alors que `endsAt - Date.now()` donne toujours le bon temps restant.
- **`setInterval` dans un `useEffect`** relit l'heure 4 fois par seconde pendant le repos. La fonction renvoyée par `useEffect` (`clearInterval`) arrête l'intervalle quand le repos s'arrête ou quand on quitte l'écran : sinon il continuerait de tourner pour rien (fuite mémoire).
- **`Vibration`** vient de React Native : pas de dépendance en plus. Sur Android, le tableau `[0, 400, 200, 400]` donne deux vibrations.
- Le minuteur n'est affiché qu'à la **création** (`showRestTimer`) : quand on corrige une séance passée, on ne se repose pas entre deux séries.
- La barre garde **la même hauteur** arrêtée ou en marche (la barre de progression est là mais transparente) : le formulaire au-dessus ne « saute » pas au démarrage du repos.
- Elle est placée **hors de la zone qui défile** (`FormLayout`) : elle reste visible en bas pendant qu'on fait défiler les séries.

**Limite** : si l'appli est en arrière-plan à la fin du repos, la vibration n'arrive qu'au retour dans l'appli. Pour prévenir même appli fermée, il faudrait une **notification programmée** (`expo-notifications`), donc une dépendance et une autorisation de plus.

### Comment c'est vérifié

Dans le navigateur, avec le compte de démonstration :
- « Refaire cette séance » sur la séance du 9 décembre ouvre « Refaire une séance » avec ses 8 séries, la date du jour et des notes vides ; l'enregistrement crée une nouvelle séance avec les mêmes séries (supprimée ensuite) ;
- le minuteur décompte, « +15 s » ajoute 15 secondes, « Arrêter » revient au choix des durées ; pour tester la fin sans attendre, `Date.now` a été avancé de 10 minutes dans la console : la barre affiche « Repos fini ! » ;
- le minuteur n'apparaît pas sur l'écran de modification.

## 21. Finitions et vérifications avant publication

### Les retouches visuelles

- **Logo** sur l'écran de connexion : l'icône « gymnastique » (`sports-gymnastics`) blanche dans un carré bleu arrondi, avec une ombre colorée. Pas d'image à créer : c'est la même police d'icônes que le reste de l'appli.
- L'onglet **Séances** utilisait une icône d'haltère (`fitness-center`), qui évoque la musculation : il utilise maintenant la même icône de gymnastique que le logo.
- **Records récents** : le badge « Nouveau » était sur la même ligne que le nom, et les noms longs étaient coupés (« Pompes en équi... »). Il est passé sous le nom, à côté de la date.

### `expo-doctor`

`npx expo-doctor` vérifie la configuration d'un projet Expo (20 contrôles). Il a trouvé deux problèmes :

1. **Dépendance « pair » manquante : `expo-font`.** `@expo/vector-icons` déclare `expo-font` comme *peer dependency* : il en a besoin, mais c'est au projet de l'installer, en un seul exemplaire pour tout le monde. Dans Expo Go, `expo-font` est déjà présent, ce qui cachait le problème ; dans un vrai fichier d'installation, l'appli aurait pu planter. Installé avec `npx expo install expo-font` (le plugin `expo-font` s'est ajouté tout seul dans `app.json`).
2. **Versions en retard** : 5 paquets Expo avaient une version corrective plus ancienne que celle attendue par le SDK 58 (par exemple `expo-router` 58.0.34 au lieu de 58.0.35). Alignés avec `npx expo install --fix`, qui installe exactement les versions testées par Expo pour ce SDK.

Après ça : **20 contrôles sur 20 réussis**.

### `npm audit` : 3 alertes « modérées » non corrigées, et pourquoi

`npm audit` compare les paquets installés à une base de failles connues. Les 3 alertes viennent d'une seule bibliothèque, `minimatch` (comparaison de chemins de fichiers avec des motifs comme `src/**/*.ts`), utilisée par `@expo/fingerprint`, un **outil de build** d'Expo.

- La faille : un motif de recherche fabriqué exprès peut faire tourner `minimatch` très longtemps (déni de service). Ici, les seuls motifs sont ceux des outils Expo sur mon propre projet : personne d'extérieur ne peut en envoyer.
- Ce code ne fait **pas partie de l'appli** installée sur le téléphone : il ne sert qu'au moment de construire l'appli.
- La « correction » proposée (`npm audit fix --force`) installerait **Expo 52**, six versions en arrière : tout casserait.

Décision : ne rien forcer, et mettre à jour quand Expo publiera une version corrigée de `@expo/fingerprint`. En entretien, l'important est de montrer qu'on **lit** l'alerte (où est le paquet, qui l'utilise, peut-on l'exploiter) au lieu d'appliquer `--force` à l'aveugle.

### Export Android

`npx expo export --platform android` construit le **bundle JavaScript** de l'appli pour Android (fichier `.hbc` de 2,7 Mo, du *bytecode* pour le moteur Hermes). S'il se construit sans erreur, aucun import ne manque et le code est accepté par la chaîne de build Android. Ce n'est pas encore un fichier d'installation (`.apk`) : pour ça, il faudrait EAS Build (voir les pistes d'amélioration).

### Ce qui a été vérifié

- `npx tsc --noEmit` : aucune erreur de type ;
- les 50 tests de l'API passent ;
- `expo-doctor` : 20/20 ;
- export Android : réussi ;
- l'appli web relancée après la mise à jour des paquets : écrans, icônes et minuteur fonctionnent.

### Publication sur GitHub

Le dépôt public est [github.com/Hlulucas/reptrack](https://github.com/Hlulucas/reptrack).

**Avant d'envoyer**, une fois public, tout l'historique est lisible par tout le monde (et une copie peut être faite tout de suite) :
- `git ls-files | grep .env` : seuls les fichiers d'exemple (`.env.example`) sont suivis ; les vrais `.env` sont dans `.gitignore` ;
- `git grep 192.168.` : seule l'adresse d'exemple `192.168.1.10` apparaît, pas l'adresse réelle du PC ;
- `git check-ignore CLAUDE.md` : le fichier reste local ;
- les données des captures viennent d'un compte de démonstration fictif.

**Les commandes** :

```bash
# Le dépôt vide a été créé sur github.com/new (public, sans README pour éviter un conflit)
git remote add origin https://github.com/Hlulucas/reptrack.git   # « origin » = nom de l'adresse distante
git push -u origin main   # -u : la branche locale main suit désormais origin/main
```

**Après l'envoi** : `git ls-remote origin` donne le même dernier commit que `git log -1` ; sur GitHub, le README s'affiche avec ses captures, et la liste des fichiers ne contient ni `.env`, ni `CLAUDE.md`, ni `target/` ou `node_modules/` (exclus par `.gitignore`).

## 22. Questions d'entretien

**Pourquoi faire tourner PostgreSQL dans Docker plutôt que l'installer sur Windows ?**
Pour trois raisons. D'abord, c'est **reproductible** : la version est écrite dans `docker-compose.yml`, et n'importe qui lance la même base avec une seule commande. Ensuite, c'est **isolé** : rien n'est installé dans Windows, et on peut tout supprimer d'un coup. Enfin, c'est **proche de la production**, où les applications tournent souvent dans des conteneurs.

**Quelle est la différence entre une image, un conteneur et un volume ?**
L'image est un modèle en lecture seule. Le conteneur est une instance de cette image qui tourne. Le volume est un stockage persistant, en dehors du conteneur, qui garde les données quand le conteneur est supprimé.

**Que deviennent les données après `docker compose down` ?**
Elles sont conservées dans le volume. Seul `docker compose down -v` les efface.

**Pourquoi `postgres:18` et pas `postgres:latest` ?**
Pour que la version ne change pas sans que je le décide. Un changement de version majeure de PostgreSQL demande une migration des données (`pg_upgrade`) : la base ne redémarrerait pas toute seule.

**Pourquoi `127.0.0.1:5432:5432` et pas simplement `5432:5432` ?**
Sans l'adresse, le port serait ouvert sur toutes les interfaces réseau du PC, donc joignable par les autres appareils du réseau. Seule l'API, sur le même PC, a besoin de parler à la base.

**Comment gérez-vous les mots de passe et les clés secrètes ?**
Ils sont dans des variables d'environnement, lues depuis un fichier `.env` qui n'est jamais commité. Le dépôt contient seulement un `.env.example` avec des valeurs factices. Si un secret fuite, on le change.

**Pourquoi PostgreSQL ?**
C'est un SGBD relationnel open source, fiable et très utilisé en entreprise, et bien supporté par Spring Data JPA et Flyway. Je le connaissais déjà en SQL, ce qui me permet de me concentrer sur l'apprentissage de Spring Boot.

**Quelle est la différence entre un JDK et un JRE ?**
Le JRE contient la machine virtuelle Java, qui sait exécuter du bytecode. Le JDK contient le JRE plus les outils de développement, dont le compilateur `javac`. Pour développer, il faut un JDK.

**Qu'est-ce que l'injection de dépendances ?**
Une classe ne crée pas elle-même les objets dont elle a besoin : elle les reçoit, en général par son constructeur. C'est Spring qui crée ces objets (les beans) et qui les fournit. Le code est moins couplé et plus facile à tester, car on peut fournir une autre implémentation.

**Quelle est la différence entre Spring et Spring Boot ?**
Spring est le framework (injection de dépendances, web, accès aux données, sécurité). Spring Boot facilite son utilisation : il configure automatiquement ce qu'il détecte, fournit des starters et embarque le serveur web. On obtient une application qui se lance avec `java -jar`.

**Pourquoi `ddl-auto=validate` et pas `update` ?**
Avec `update`, Hibernate modifie la base tout seul, sans historique ni contrôle, et ne sait pas tout faire (renommer une colonne, migrer des données). Avec Flyway, chaque changement est un script SQL versionné, relu et appliqué de la même façon partout. `validate` sert de garde-fou : l'application refuse de démarrer si le code et la base ne correspondent pas.

**Pourquoi H2 pour les tests ? Quelle en est la limite ?**
H2 tourne en mémoire : les tests sont rapides et ne demandent pas Docker. Mais H2 n'est pas PostgreSQL, même en mode compatible : une requête propre à PostgreSQL pourrait passer en test et échouer en vrai. L'amélioration serait **Testcontainers**, qui lance un vrai PostgreSQL dans Docker pendant les tests.

**Qu'est-ce qu'un ORM ? Quelle différence entre JPA et Hibernate ?**
Un ORM fait correspondre des objets Java à des tables SQL : on manipule des objets, et il génère le SQL. JPA est la **spécification** (des interfaces et des annotations). Hibernate en est une **implémentation**, celle que Spring Boot utilise par défaut.

**Pourquoi utiliser Flyway ?**
Pour que le schéma de la base soit versionné avec le code. Chaque changement est un script numéroté, appliqué une seule fois et dans l'ordre, de la même façon sur mon PC, dans les tests et en production. On sait toujours dans quel état est une base.

**Quelle est la différence entre `LAZY` et `EAGER` ?**
En `EAGER`, l'objet lié est chargé immédiatement, même si on ne s'en sert pas. En `LAZY`, il est chargé seulement quand on y accède. On met `LAZY` sur les `@ManyToOne` pour éviter des requêtes inutiles, et on charge explicitement ce dont on a besoin.

**Qu'est-ce que le problème N+1 ?**
On charge une liste de N séances (1 requête), puis pour chacune on accède à ses séries : Hibernate fait une requête de plus par séance, soit N+1 au total. On le résout en chargeant tout en une requête, avec une jointure (`join fetch` ou `@EntityGraph`, voir étape 5).

**Pourquoi `BigDecimal` pour le lest ?**
Les `double` sont stockés en binaire et ne représentent pas exactement les nombres décimaux : `0.1 + 0.2` donne `0.30000000000000004`. `BigDecimal` est exact, et correspond au type `numeric` de PostgreSQL.

**Comment fonctionne l'authentification de votre API ?**
À la connexion, je vérifie l'email et le mot de passe (BCrypt), puis je renvoie un JWT signé en HS256 qui contient l'id de l'utilisateur et une date d'expiration. L'appli l'envoie ensuite dans l'en-tête `Authorization: Bearer`. Spring Security vérifie la signature et l'expiration à chaque requête, et rejette avec un 401 avant d'atteindre le contrôleur si le jeton n'est pas valide.

**Un JWT est-il chiffré ?**
Non, il est seulement signé. Son contenu est lisible par n'importe qui (Base64URL). La signature garantit qu'il n'a pas été modifié. On n'y met donc aucune donnée sensible.

**Quels sont les avantages et les inconvénients d'une API stateless ?**
Avantage : le serveur ne garde aucune session, donc on peut lancer plusieurs instances de l'API sans partager d'état, et la vérification ne demande pas d'accès à la base. Inconvénient : on ne peut pas révoquer un jeton avant son expiration. On compense avec des jetons courts et des refresh tokens.

**Pourquoi BCrypt et pas SHA-256 ?**
SHA-256 est conçu pour être rapide : un attaquant peut tester des milliards de mots de passe par seconde. BCrypt est volontairement lent, avec un coût réglable, et intègre un sel. C'est un algorithme fait pour les mots de passe.

**Quelle différence entre 401 et 403 ?**
401 : on ne sait pas qui vous êtes (pas de jeton ou jeton invalide). 403 : on sait qui vous êtes, mais vous n'avez pas le droit d'effectuer cette action.

**Pourquoi utiliser des DTO au lieu de renvoyer directement les entités ?**
Pour ne pas exposer de données sensibles (le hachage du mot de passe), pour empêcher un client de modifier des champs protégés, pour que l'API ne dépende pas de la structure des tables, et pour éviter les problèmes de chargement `LAZY` lors de la conversion en JSON.

**Pourquoi avoir désactivé la protection CSRF ?**
L'attaque CSRF exploite le fait qu'un navigateur envoie automatiquement les cookies de session. Mon API n'utilise pas de cookie : le jeton est ajouté explicitement dans un en-tête par l'appli, donc un autre site ne peut pas le faire envoyer.

**Pourquoi la validation est-elle dans le DTO et pas dans le service ?**
Les annotations (`@NotBlank`, `@Email`, `@Size`) vérifient le **format** des données, dès l'entrée, et renvoient tous les champs en erreur d'un coup. Le service vérifie les **règles métier**, qui demandent souvent la base, comme « l'email est-il déjà utilisé ? ».

**Comment empêchez-vous un utilisateur de voir les séances d'un autre ?**
L'id de l'utilisateur est lu dans le jeton signé, jamais dans la requête. Toutes les requêtes sur les séances filtrent sur cet id (`findByIdAndUserId`). Une séance d'un autre utilisateur n'est donc jamais trouvée, et la réponse est un 404. Des tests automatiques vérifient la lecture, la modification et la suppression.

**Pourquoi un 404 et pas un 403 pour la séance d'un autre ?**
Un 403 confirmerait que la ressource existe. Avec des id qui se suivent, un attaquant pourrait en déduire combien de séances existent. Le 404 ne révèle rien.

**Que fait `@Transactional` ?**
Toutes les opérations sur la base dans la méthode forment une transaction : soit tout est validé (commit), soit tout est annulé (rollback) en cas d'exception. En plus, Hibernate enregistre automatiquement à la fin les modifications des entités chargées.

**Quelle différence entre PUT et PATCH ?**
PUT remplace la ressource entière : on envoie tous les champs. PATCH ne modifie que les champs envoyés. J'ai choisi PUT, plus simple : l'écran de modification renvoie la séance complète.

**Qu'est-ce qu'une méthode idempotente ?**
Une méthode qu'on peut répéter sans changer le résultat après le premier appel. GET, PUT et DELETE sont idempotents : envoyer deux fois le même PUT donne le même état. POST ne l'est pas : deux POST créent deux séances.

**Quelle différence entre JPQL et SQL ?**
SQL travaille sur les tables et les colonnes. JPQL travaille sur les entités Java et leurs attributs (`select w from Workout w where w.user.id = :id`). Hibernate traduit le JPQL dans le SQL de la base utilisée, ce qui permet le même code avec PostgreSQL et H2.

**Pourquoi calculer la progression en Java plutôt qu'en SQL ?**
La règle de la meilleure série (la plus lourde, puis le plus de répétitions, puis la plus ancienne) est bien plus lisible en Java. Les données sont chargées en une seule requête et restent petites, quelques centaines de séries par exercice. Pour de gros volumes, je ferais les agrégats en SQL.

**Quelle différence entre `join fetch` et `@EntityGraph` ?**
Les deux chargent des entités liées dans la même requête, pour éviter le N+1. `join fetch` s'écrit dans une requête JPQL. `@EntityGraph` s'ajoute sur une méthode de repository, même une requête dérivée, en listant les attributs à charger.

**Quelle différence entre un test unitaire et un test d'intégration ?**
Un test unitaire vérifie une classe seule, en remplaçant ses dépendances par des mocks : il est très rapide et cible précisément une logique. Un test d'intégration démarre l'application et vérifie que les couches fonctionnent ensemble (sécurité, contrôleur, service, base). J'ai les deux : `StatsServiceTest` pour les règles de calcul, et des tests MockMvc pour les routes.

**Qu'est-ce qu'un mock ?**
Un faux objet qui remplace une dépendance pendant un test, et dont on dicte les réponses (`when(...).thenReturn(...)`). On isole ainsi la classe testée de la base de données ou d'un service externe.

**Comment avez-vous testé la sécurité ?**
Avec des tests d'intégration MockMvc qui passent par les vrais filtres de Spring Security : requête sans jeton, jeton dont le contenu a été modifié, jeton expiré, jeton d'un autre émetteur (tous en 401). Et surtout des tests où un utilisateur essaie de lire, modifier et supprimer la séance d'un autre (404, et la séance reste intacte).

**Comment savez-vous que vos tests sont utiles ?**
J'ai cassé volontairement le contrôle d'accès, et les tests correspondants ont échoué. C'est le principe du test de mutation, que des outils comme PIT automatisent en modifiant le code de nombreuses façons.

**Qu'est-ce que Swagger / OpenAPI ?**
OpenAPI est un format standard qui décrit une API REST. Dans mon projet, springdoc le génère automatiquement à partir du code. Swagger UI est l'interface web qui affiche cette description et permet d'essayer les routes, y compris avec un jeton JWT grâce au bouton Authorize.

**Comment gérez-vous les erreurs dans votre API ?**
De façon centralisée : les services lancent des exceptions métier, et un `@RestControllerAdvice` les transforme en réponses JSON au format ProblemDetail (RFC 9457), avec le bon code HTTP. Pour les erreurs de validation, je renvoie le message de chaque champ. Les 401 sont gérés par un `AuthenticationEntryPoint`, parce qu'ils se produisent dans les filtres de sécurité, avant les contrôleurs.

**Pourquoi le 401 n'est-il pas géré par le `@RestControllerAdvice` ?**
Parce que les filtres de Spring Security s'exécutent avant Spring MVC. Une requête sans jeton valide n'atteint jamais de contrôleur, donc l'advice ne voit pas l'erreur. On la traite avec l'`AuthenticationEntryPoint` de Spring Security.

**Pourquoi ne pas renvoyer le message de l'exception en cas d'erreur 500 ?**
Il pourrait révéler des détails internes : noms de classes, requêtes SQL, versions des bibliothèques. Le client reçoit un message générique, et le détail est écrit dans les journaux du serveur pour le développeur.

**Pourquoi React Native avec Expo plutôt qu'une appli native en Kotlin ou Swift ?**
Un seul code TypeScript pour Android et iOS, et je réutilise ce que je connais de React. Expo simplifie le développement : on teste sur son téléphone avec Expo Go, sans Android Studio. Pour une appli qui affiche des formulaires et des listes, les performances sont largement suffisantes.

**Pourquoi l'appli ne peut-elle pas appeler `http://localhost:8080` ?**
Sur le téléphone, `localhost` désigne le téléphone lui-même. L'appli utilise l'adresse IP locale du PC, qui est sur le même réseau Wi-Fi. Cette adresse est dans la variable `EXPO_PUBLIC_API_URL`, pour ne pas l'écrire dans le code.

**Une variable `EXPO_PUBLIC_` peut-elle contenir une clé secrète ?**
Non. Sa valeur est intégrée dans le code de l'appli au moment de la construction, donc n'importe qui peut la lire en décompilant l'appli. Une appli mobile ne peut garder aucun secret : la clé JWT reste uniquement sur le serveur.

**Où stockez-vous le jeton JWT sur le téléphone ?**
Avec `expo-secure-store`, qui le chiffre dans le Keychain (iOS) ou le Keystore (Android). AsyncStorage n'est pas chiffré, et une simple variable serait perdue à chaque fermeture de l'appli.

**Que se passe-t-il quand le jeton expire ?**
L'API répond 401. Le client HTTP le détecte (un jeton était envoyé) et prévient le contexte d'authentification, qui efface le jeton et remet l'utilisateur à `null`. La navigation affiche alors l'écran de connexion. Au lancement de l'appli, `GET /api/me` vérifie aussi que le jeton enregistré est encore valable.

**Comment fonctionne la déconnexion avec un JWT ?**
Le serveur ne garde pas de session : se déconnecter consiste à effacer le jeton du téléphone. Un jeton volé resterait valable jusqu'à son expiration. Pour réduire ce risque, on utilise des jetons courts avec un *refresh token*, ou une liste de jetons révoqués.

**Qu'est-ce qu'un contexte React et pourquoi l'utiliser ?**
C'est un état partagé par tous les composants qui sont à l'intérieur de son *Provider*. L'utilisateur connecté est utile à presque tous les écrans : avec `useAuth()`, chacun y accède directement, sans le passer en paramètre d'écran en écran.

**Masquer les écrans privés suffit-il à protéger les données ?**
Non, c'est seulement du confort. La sécurité est assurée par l'API : chaque requête doit porter un jeton valide, et une séance n'est renvoyée qu'à son propriétaire. Le code d'une appli mobile peut être modifié par un utilisateur, on ne lui fait donc jamais confiance.

**Pourquoi `fetch` et pas axios ?**
`fetch` est intégré à React Native. Ce dont j'avais besoin (en-tête du jeton, délai maximal, lecture des erreurs) tient en une soixantaine de lignes dans `client.ts`. Ajouter axios ferait une dépendance de plus à maintenir et à expliquer.

**Qu'est-ce que CORS, et pourquoi l'avez-vous configuré ?**
Les navigateurs empêchent une page de lire les réponses d'une autre origine (protocole, domaine et port). L'appli lancée dans un navigateur (port 8081) appelle l'API (port 8080) : l'API doit donc l'autoriser explicitement. J'autorise une liste précise d'origines plutôt que `*`. Sur téléphone, CORS ne s'applique pas, car il n'y a pas de navigateur.

**CORS protège-t-il l'API contre les attaques ?**
Non. CORS est une règle appliquée par les navigateurs pour protéger leurs utilisateurs. Un script ou `curl` peut appeler l'API sans tenir compte de CORS. La protection de l'API, c'est l'authentification JWT et les contrôles d'accès.

**Pourquoi valider les formulaires à la fois dans l'appli et dans l'API ?**
La validation dans l'appli sert le confort : un message immédiat, sans aller-retour réseau. Celle de l'API sert la sécurité et l'intégrité des données : n'importe qui peut appeler l'API directement, sans passer par l'appli. L'appli affiche aussi les erreurs par champ renvoyées par l'API.

**Comment l'appli passe-t-elle de l'écran de connexion aux séances ?**
Il n'y a pas de navigation à écrire. Après une connexion réussie, le contexte met à jour l'utilisateur ; la mise en page racine se réaffiche, et `Stack.Protected` rend accessibles les écrans privés et inaccessibles ceux de connexion. La navigation découle de l'état.

**Qu'est-ce qu'un composant contrôlé ?**
Un champ dont la valeur vient de l'état React (`value={email}`) et qui met cet état à jour à chaque frappe (`onChangeText={setEmail}`). L'état est la seule source de vérité : on peut valider, vider ou préremplir le champ simplement en changeant l'état.

**Comment empêchez-vous un double envoi du formulaire ?**
Pendant l'appel à l'API, `isSubmitting` vaut `true` : le bouton est désactivé et affiche un indicateur de chargement. Le `finally` le réactive, que l'appel ait réussi ou échoué.

**Comment la liste des séances se met-elle à jour après une création ?**
Le hook `useApiData` utilise `useFocusEffect` : le chargement est relancé à chaque fois que l'écran redevient visible. En revenant sur la liste, elle est donc rechargée depuis l'API. Pour une appli plus grosse, une bibliothèque de cache comme TanStack Query éviterait des rechargements inutiles.

**Qu'est-ce qu'un hook personnalisé ?**
Une fonction dont le nom commence par `use` et qui utilise d'autres hooks (`useState`, `useCallback`...). Elle permet de partager une logique entre plusieurs composants. `useApiData` regroupe le chargement, l'erreur et le rechargement, utilisés par presque tous les écrans.

**À quoi sert `useCallback` ?**
À garder la même fonction d'un affichage à l'autre tant que ses dépendances ne changent pas. Sans lui, la fonction de chargement du détail serait recréée à chaque affichage, et l'effet qui dépend d'elle se relancerait sans fin.

**Pourquoi `FlatList` plutôt qu'un `map` dans une `ScrollView` ?**
`FlatList` n'affiche que les éléments visibles et recycle les autres (virtualisation). Avec des centaines de séances, une `ScrollView` les afficherait toutes d'un coup et l'appli ralentirait.

**Pourquoi chaque série du formulaire a-t-elle une clé, et pas son index ?**
React utilise la clé pour savoir quel élément a changé. Si on supprime la 2e série et que la clé est l'index, toutes les séries suivantes changent de clé : React peut alors associer un champ à la mauvaise série. Une clé unique et stable par série évite ce problème.

**Pourquoi garder les valeurs du formulaire en texte ?**
Parce qu'un champ de saisie contient du texte, éventuellement incomplet ou invalide. On le garde tel quel pendant la saisie, et on ne le convertit en nombre qu'à l'envoi, après l'avoir validé. Cela permet aussi d'accepter la virgule décimale française.

**Pourquoi le même formulaire pour la création et la modification ?**
Pour ne pas dupliquer la saisie des séries, la validation et l'affichage des erreurs. L'écran de création et celui de modification ne diffèrent que par les valeurs de départ et la fonction appelée à l'envoi (`createWorkout` ou `updateWorkout`) : le formulaire reçoit cette fonction en paramètre.

**Pourquoi `router.replace` après une création, et pas `router.push` ?**
`replace` remplace le formulaire par le détail de la séance dans la pile de navigation. Le bouton retour du détail ramène ainsi à la liste. Avec `push`, il ramènerait au formulaire déjà envoyé.

**Comment avez-vous fait le graphique de progression ?**
Sans bibliothèque : chaque barre est une `View` dont la hauteur est proportionnelle au volume de la séance. C'est une vingtaine de lignes de mise en page, que je peux expliquer entièrement. Pour des graphiques plus riches (courbes, zoom), j'utiliserais une bibliothèque comme Victory Native.

**Pourquoi les barres partent-elles toutes de zéro ?**
La longueur d'une barre représente la valeur. Si l'axe commençait à 15, une séance à 20 répétitions paraîtrait plus de deux fois plus haute qu'une à 17, alors qu'il n'y a que 18 % d'écart : le graphique tromperait le lecteur.

**Le graphique est-il accessible ?**
Chaque barre a une description lue par le lecteur d'écran (date et valeur), un appui affiche la valeur en texte, et l'historique sous le graphique donne toutes les valeurs sous forme de liste. La couleur n'est jamais la seule information.

**Pourquoi ne pas avoir ajouté une route « exercices pratiqués » à l'API ?**
La liste des séances, déjà chargée par l'appli, contient le nom des exercices de chaque séance : compter les séances par exercice se fait en quelques lignes côté appli. J'aurais ajouté une route si la liste devenait trop grosse, par exemple avec une requête SQL `GROUP BY` qui renvoie directement les comptes.

**Qu'ajouteriez-vous en priorité à ce projet ?**
Des tests côté mobile, d'abord sur les fonctions pures (validation d'une série, formatage des dates et des durées), qui sont faciles à tester et où une erreur passerait inaperçue. Ensuite une intégration continue qui lance tous les tests à chaque push, puis des jetons de rafraîchissement pour ne plus avoir de jeton valable 7 jours.

**Pourquoi n'y a-t-il pas de tests automatiques côté mobile ?**
J'ai concentré les tests automatiques sur l'API, là où sont les règles importantes (sécurité, accès aux séances des autres, calcul des statistiques) : 47 tests. Côté mobile, chaque écran a été vérifié à la main contre la vraie API, et le compilateur TypeScript vérifie les types à chaque modification. C'est la première amélioration que je ferais, avec jest-expo.

**Pourquoi une migration V3 plutôt que de modifier V2 ?**
Flyway enregistre une somme de contrôle de chaque script appliqué : si V2 changeait, l'API refuserait de démarrer sur toute base où V2 est déjà passée. Et surtout, une base en production ne peut pas être recréée de zéro : on la fait évoluer par de nouveaux scripts, appliqués dans l'ordre, qui gardent l'historique des changements.

**Pourquoi supprimer les séries avant les exercices dans V3 ?**
`workout_sets.exercise_id` est une clé étrangère vers `exercises` : PostgreSQL refuse de supprimer un exercice encore utilisé. On supprime donc d'abord les séries concernées, puis les séances devenues vides, puis les exercices.

**Comment calculez-vous les semaines d'affilée ?**
Dans l'appli : je prends le lundi de la semaine de chaque séance, je les range dans un `Set`, puis je remonte semaine par semaine depuis la semaine en cours tant que le lundi est dans le `Set`. La semaine en cours ne casse pas la série tant qu'elle n'est pas finie. La liste des séances est déjà chargée sur l'accueil : pas besoin d'une route de plus.

**Comment l'API calcule-t-elle les records ?**
Une seule requête charge toutes les séries de l'utilisateur avec leur séance et leur exercice (`join fetch`), le service les regroupe par exercice et garde la meilleure série de chaque groupe, avec la même règle que la progression. Le filtre `where w.user.id = :userId` garantit qu'on ne voit que ses propres records, ce qu'un test vérifie.

**Pourquoi les étapes d'une figure sont-elles des exercices séparés ?**
Parce qu'en callisthénie, on progresse étape par étape (groupé, une jambe, écarté, complet), et chaque étape a ses propres records. En faire des exercices du catalogue ne demande aucun changement du modèle. Si on voulait relier les étapes entre elles (afficher « prochaine étape »), on ajouterait une colonne `next_step_id`.

**Comment fonctionne votre minuteur de repos ?**
Je retiens l'heure de fin du repos plutôt qu'un compteur. Un `setInterval`, lancé dans un `useEffect`, relit l'heure plusieurs fois par seconde et calcule le temps restant ; à zéro, le téléphone vibre. Comme le calcul part de l'heure, le temps reste juste même si le téléphone a mis l'appli en pause. La fonction de nettoyage du `useEffect` arrête l'intervalle quand on quitte l'écran.

**Pourquoi « Refaire une séance » ne demande-t-il rien de nouveau à l'API ?**
Parce que c'est une nouvelle séance comme une autre : l'appli lit l'ancienne avec `GET /api/workouts/{id}`, pré-remplit le formulaire, et l'utilisateur l'enregistre avec `POST /api/workouts`. Tout se passe côté appli, avec un paramètre d'URL (`?from=42`).

**Quelle est la règle des hooks, et où l'avez-vous rencontrée ?**
Un hook doit être appelé au premier niveau d'un composant, jamais dans une condition ou une boucle, car React les reconnaît par leur ordre d'appel. Pour charger une séance seulement quand il faut la refaire, j'ai mis `useApiData` dans un petit composant (`RepeatWorkoutForm`) affiché sous condition, au lieu d'appeler le hook dans un `if`.

**Que faites-vous quand `npm audit` signale une faille ?**
Je lis le rapport : quel paquet, par qui il est utilisé, et si la faille est exploitable dans mon cas. Dans RepTrack, les alertes concernent `minimatch` dans un outil de build d'Expo : il ne part pas dans l'appli et ne traite que mes propres fichiers. La correction automatique aurait ramené Expo six versions en arrière ; j'ai donc préféré attendre une mise à jour d'Expo plutôt que de forcer.

**Qu'est-ce qu'une « peer dependency » ?**
Une dépendance dont une bibliothèque a besoin, mais qu'elle demande au projet d'installer lui-même, pour qu'il n'y en ait qu'un exemplaire partagé. `@expo/vector-icons` a besoin d'`expo-font` : `expo-doctor` m'a signalé qu'il manquait. Dans Expo Go il était déjà là, mais un vrai build aurait pu planter.

**Comment vous êtes-vous assuré de ne publier aucun secret ?**
Les secrets (clé JWT, mot de passe de la base) ne sont jamais dans le code : ils sont lus dans des variables d'environnement, et les fichiers `.env` sont ignorés par Git ; seuls des `.env.example` sans vraies valeurs sont versionnés. Avant de publier, j'ai vérifié la liste des fichiers suivis (`git ls-files`) et cherché dans tout le dépôt les valeurs qui ne devaient pas y être (`git grep`). Si un secret partait quand même, il faudrait le changer tout de suite : le supprimer dans un nouveau commit ne suffit pas, il reste dans l'historique.
