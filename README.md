

Mini tableau de tâches façon Kanban (À faire, En cours, Terminé).
- `backend/` : API REST NestJS
- `frontend/` : interface Next.js (App Router)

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
```

## Lancement

```bash
# API sur http://localhost:3001
cd backend
npm run start:dev
```

## Tests

```bash
cd backend
npm test           # tests unitaires de TasksService, Prisma simulé
npm run test:e2e   # tests e2e sur une base séparée (prisma/test.db)
```

## Variables d'environnement

| Application | Variable | Rôle | Valeur d'exemple |
| --- | --- | --- | --- |
| backend | `DATABASE_URL` | Fichier SQLite, relatif à `backend/prisma/` | `file:./dev.db` |
| backend | `PORT` | Port de l'API | `3001` |
| backend | `FRONTEND_URL` | Origine autorisée par CORS | `http://localhost:3000` |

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
