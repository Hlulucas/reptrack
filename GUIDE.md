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
8. [À venir](#8-à-venir)
9. [Questions d'entretien](#9-questions-dentretien)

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

## 8. À venir

Ces parties seront remplies au fil des étapes :

- Architecture en couches `controller` → `service` → `repository` et cycle d'une requête (étapes 4 et 5)
- Fonctionnement du JWT et de Spring Security (étape 4)
- Tests avec JUnit et MockMvc (étape 7)
- Appli Expo : navigation, appels à l'API, stockage du jeton (étapes 9 à 12)

## 9. Questions d'entretien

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
