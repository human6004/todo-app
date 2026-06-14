# Task Dashboard

Full-stack task manager: **React + Vite + TS + Tailwind** (client) and **Express + Prisma + SQLite** (server). Rebuilt from the original single-file `todo.html` (kept for reference).

Features: tasks CRUD + inline edit, subtasks/checklist, tags, drag-and-drop ordering, List / Board / Calendar / Stats views, due-date reminders (browser notifications), undo (Ctrl/Cmd+Z), dark mode, and DB persistence.

## Run locally

Two terminals.

### 1. Server (port 4000)

```bash
cd server
npm install
cp .env.example .env          # DATABASE_URL=file:./dev.db
npm run prisma:migrate        # create the SQLite DB
npm run seed                  # optional sample data
npm run dev
```

### 2. Client (port 5173)

```bash
cd client
npm install
cp .env.example .env          # VITE_API_URL=http://localhost:4000/api
npm run dev
```

Open http://localhost:5173.

## Useful commands

| Where | Command | Does |
|---|---|---|
| server | `npm run prisma:studio` | browse the DB |
| server | `npm run typecheck` / `npm run lint` | checks |
| client | `npm run build` | production build |
| client | `npm run typecheck` / `npm run lint` | checks |

## Deploy

### Client → Vercel
Root dir `client`. `vercel.json` is set up (Vite build → `dist`). Set env `VITE_API_URL` to the deployed API URL (e.g. `https://your-api.onrender.com/api`).

### Server → Render
Root dir `server`. `render.yaml` is provided (New → Blueprint on render.com picks it up).
1. Provision a **PostgreSQL** instance (Render has a free tier).
2. Set env `DATABASE_URL` (the Postgres connection string) and `CLIENT_ORIGIN` (your deployed client URL). Do **not** set `PORT` — Render injects it.
3. The build runs `npm run build:prod`, which auto-swaps the Prisma provider to `postgresql`, compiles, and pushes the schema to Postgres. Start: `npm start`.

> SQLite is dev-only (file-based, not suitable for most hosts). The committed `schema.prisma` stays on `sqlite`; `scripts/use-postgres.mjs` rewrites it to `postgresql` only inside the production build, so local dev is untouched.
