# Guide de RepTrack

Ce guide explique le projet étape par étape : ce qui a été fait, pourquoi, et comment ça marche.
Il sert à réviser avant un entretien. Les questions qu'on peut me poser, avec leurs réponses, sont à la fin.

## Sommaire

1. [Vue d'ensemble](#1-vue-densemble)
2. [Les outils (étape 0)](#2-les-outils-étape-0)
3. [Docker et la base PostgreSQL (étape 1)](#3-docker-et-la-base-postgresql-étape-1)
4. [Les secrets et le fichier .env](#4-les-secrets-et-le-fichier-env)
5. [Git](#5-git)
6. [À venir](#6-à-venir)
7. [Questions d'entretien](#7-questions-dentretien)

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

## 6. À venir

Ces parties seront remplies au fil des étapes :

- Architecture en couches de l'API : `controller` → `service` → `repository` (étapes 2 à 5)
- Cycle d'une requête HTTP dans Spring Boot (étape 2)
- Entités JPA et migrations Flyway (étape 3)
- Fonctionnement du JWT et de Spring Security (étape 4)
- Tests avec JUnit et MockMvc (étape 7)
- Appli Expo : navigation, appels à l'API, stockage du jeton (étapes 9 à 12)

## 7. Questions d'entretien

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
