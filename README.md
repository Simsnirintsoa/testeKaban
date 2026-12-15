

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

## Variables d'environnement

| Application | Variable | Rôle | Valeur d'exemple |
| --- | --- | --- | --- |
| backend | `DATABASE_URL` | Fichier SQLite, relatif à `backend/prisma/` | `file:./dev.db` |

## Modèle de données

- **User** : `name`, `email` (unique). Quatre utilisateurs sont créés par le seed.
- **Task** : `title`, `description` (facultative), `status` (`TODO` par défaut, `IN_PROGRESS`, `DONE`), `priority` (`LOW`, `MEDIUM` par défaut, `HIGH`), `assigneeId` (facultatif).
- Si un utilisateur est supprimé, ses tâches sont conservées et passent à « personne » (`onDelete: SetNull`).
- Le seed peut être relancé sans créer de doublons.
