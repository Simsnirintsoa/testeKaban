

Mini tableau de tâches façon Kanban (À faire, En cours, Terminé).
- `backend/` : API REST NestJS
- `frontend/` : interface Next.js (App Router)

## Prérequis

Node.js 20.9 ou plus récent et npm.

## Installation

```bash
# Backend
cd backend
npm install
cp .env.example .env
npm run db:setup   # crée la base SQLite, applique les migrations et le seed

# Frontend
cd ../frontend
npm install
cp .env.example .env.local
```

Sous Windows, arrêter l'API avant de relancer `npm run db:setup` : elle verrouille un fichier que Prisma doit régénérer.

## Lancement

```bash
# API sur http://localhost:3001
cd backend
npm run start:dev

# Interface sur http://localhost:3000 (dans un second terminal)
cd frontend
npm run dev
```

## Tests

```bash
cd backend
npm test           # tests unitaires de TasksService, Prisma simulé
npm run test:e2e   # tests e2e sur une base séparée (prisma/test.db)

cd ../frontend
npm test           # store, sélecteurs et composant TaskCard
```

## Variables d'environnement

| Application | Variable | Rôle | Valeur d'exemple |
| --- | --- | --- | --- |
| backend | `DATABASE_URL` | Fichier SQLite, relatif à `backend/prisma/` | `file:./dev.db` |
| backend | `PORT` | Port de l'API | `3001` |
| backend | `FRONTEND_URL` | Origine autorisée par CORS | `http://localhost:3000` |
| frontend | `NEXT_PUBLIC_API_URL` | URL de l'API | `http://localhost:3001` |

## Modèle de données

- **User** : `name`, `email` (unique). Quatre utilisateurs sont créés par le seed.
- **Task** : `title`, `description` (facultative), `status` (`TODO` par défaut, `IN_PROGRESS`, `DONE`), `priority` (`LOW`, `MEDIUM` par défaut, `HIGH`), `assigneeId` (facultatif).
- Si un utilisateur est supprimé, ses tâches sont conservées et passent à « personne » (`onDelete: SetNull`).
- Le seed peut être relancé sans créer de doublons.

## Routes de l'API

| Méthode | Route | Succès | Erreurs |
| --- | --- | --- | --- |
| GET | `/tasks?status=&assigneeId=&search=` | 200 | 400 |
| GET | `/tasks/:id` | 200 | 400, 404 |
| POST | `/tasks` | 201 | 400 |
| PATCH | `/tasks/:id` | 200 | 400, 404 |
| PATCH | `/tasks/:id/status` | 200 | 400, 404 |
| DELETE | `/tasks/:id` | 204 | 400, 404 |
| GET | `/users` | 200 | |

- Les trois filtres de la liste sont facultatifs et se combinent (ET). Une valeur invalide renvoie 400.
- `search` cherche dans le titre. Avec SQLite, la casse est ignorée pour les lettres sans accent (« bug » trouve « Bug »), mais pas pour les lettres accentuées (« é » ne trouve pas « É »).
- `title` est obligatoire (120 caractères maximum, espaces de début et de fin retirés) ; `description` est limitée à 1000 caractères.
- `assigneeId: null` signifie « personne ». Un `assigneeId` inconnu renvoie 400, car l'erreur vient du corps de la requête et non de l'URL.
- Un champ inconnu dans le corps renvoie 400.

## Choix techniques

### Backend

- **SQLite + Prisma** : aucun serveur à installer, un schéma typé et des migrations versionnées.
- **Modules Nest classiques** : un module par ressource (contrôleur, service, DTO). Avec deux ressources simples, une architecture hexagonale ajouterait des couches sans bénéfice.
- **Validation globale** : le `ValidationPipe` est configuré dans `configure-app.ts`, partagé entre l'application et les tests e2e.
- **Route `PATCH /tasks/:id/status` dédiée** : déplacer une carte est l'action principale du tableau, et cette route ne peut modifier que le statut.

### Frontend

- **Organisation** : `types/` (contrat avec l'API), `lib/` (appels HTTP, validation, libellés), `store/` (état et sélecteurs), `components/` (affichage). Les composants n'appellent jamais l'API directement : ils passent par le store.
- **Sélecteurs** : le store ne contient que la liste complète des tâches et les filtres. Les tâches filtrées sont calculées, donc jamais stockées en double. Le filtrage se fait dans le navigateur, sans appel à l'API à chaque frappe.
- **Mise à jour optimiste** : `moveTask` change le statut tout de suite et remet l'ancien si l'API échoue, sauf si la carte a été déplacée de nouveau entre-temps.
- **Types alignés à la main** avec ceux du backend, ce qui suffit pour deux entités.
- **Glisser-déposer** (bonus) avec `@dnd-kit/core`. Les boutons ← / → restent disponibles, notamment au clavier.

## Avec plus de temps

- Un paquet de types partagé entre le frontend et le backend.
- La pagination et le tri côté API.
- Une documentation Swagger.
- PostgreSQL et un `docker-compose.yml` pour tout lancer.
- Une intégration continue qui lance le lint et les tests.

## Usage de l'IA

Ce projet a été développé avec l'assistance d'une IA (Claude Code), qui a écrit une grande partie du code, étape par étape. J'ai fourni le plan de travail, demandé les ajustements de l'interface et géré les commits.
