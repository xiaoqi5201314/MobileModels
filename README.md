# Mobile Models Workspace

A pnpm-powered monorepo that bundles the legacy Mobile Models dataset with a brand-new web application stack. The repo now contains:

- **`backend/`** – TypeScript + Express API with health checks, logging, error handling, and Zod validation ready for future endpoints.
- **`frontend/`** – Vite + React + Tailwind client with routing, auth scaffolding, Zustand store, Axios API helper, and React Hook Form powered flows.
- **`brands/`, `misc/`, CHANGELOG files** – The original dataset/reference material, preserved for continuity.

## Tech Highlights

| Area | Stack |
| ---- | ----- |
| Package manager | pnpm workspace (Node.js ≥ 18.18) |
| Backend | Express, TypeScript, ts-node-dev, Zod, centralized logging & error middleware |
| Frontend | Vite, React 18, React Router v6, Zustand, Tailwind CSS, Axios, React Hook Form, Heroicons |
| Tooling | Shared ESLint + Prettier config, EditorConfig, Docker Compose (MySQL 8) |

## Getting Started

1. **Install Dependencies**

   ```bash
   pnpm install
   ```

2. **Copy environment variables**

   ```bash
   cp .env.example .env
   ```

3. **Provision the local database**

   ```bash
   pnpm db:up
   ```

   This runs `docker compose up -d mysql` using the credentials from `.env`.

4. **Run the apps**

   - Backend only: `pnpm --filter backend dev`
   - Frontend only: `pnpm --filter frontend dev`
   - Both concurrently: `pnpm dev`

   By default the Express server listens on `http://localhost:4000` and exposes `/api/health`. The Vite dev server runs on port `5173` with Tailwind styles active out of the box.

5. **Tear down infrastructure**

   ```bash
   pnpm db:down
   ```

## Scripts & Workflows

| Command | Description |
| ------- | ----------- |
| `pnpm dev` | Runs backend + frontend concurrently via `concurrently`. |
| `pnpm --filter backend dev` | Starts Express with ts-node-dev + path aliases. |
| `pnpm --filter frontend dev` | Boots Vite dev server with React Router + Tailwind. |
| `pnpm db:up` / `pnpm db:down` | Manage the MySQL 8 service defined in `docker-compose.yml`. |
| `pnpm lint` | Shared ESLint rules for TS/JS/React across packages. |
| `pnpm format` | Applies the shared Prettier configuration. |

## Backend Overview (`backend/`)

- `src/app.ts` wires up Express, CORS, morgan, custom logger middleware, and the `/api/health` route group.
- `src/middleware/*` hosts the structured logger, Zod-powered request validator, and centralized error handler.
- `src/controllers` + `src/services` provide a layered architecture, currently demonstrated via the health check service.
- `src/config/env.ts` validates environment variables with Zod and surfaces typed values to the rest of the app.
- Path aliases (`@controllers/*`, `@services/*`, etc.) are configured in `tsconfig.json` and resolved at runtime through `ts-node-dev` + `tsconfig-paths/register`.

## Frontend Overview (`frontend/`)

- Bootstrapped with Vite (React + TypeScript) and Tailwind CSS.
- React Router structure separates public and authenticated layouts, giving you a skeleton for marketing pages vs. in-app experiences.
- `zustand` store manages a lightweight auth state while React Hook Form powers the login form.
- `src/api/client.ts` centralizes Axios setup, automatically attaching tokens from `localStorage` and redirecting on 401s.
- Tailwind configuration (`tailwind.config.js`, `postcss.config.js`, `src/index.css`) is ready for utility-first styling.

## Environment Variables

All runtime secrets and credentials live in `.env`. The sample file (`.env.example`) includes:

```
PORT=4000
VITE_API_URL=http://localhost:4000
JWT_ACCESS_SECRET=replace-with-secure-access-secret
JWT_REFRESH_SECRET=replace-with-secure-refresh-secret
DB_HOST=localhost
DB_PORT=3306
DB_USER=app_user
DB_PASSWORD=app_password
DB_NAME=mobile_models_db
DB_ROOT_PASSWORD=rootpassword
```

Update the values as needed before running the stack.

## Dockerized MySQL

`docker-compose.yml` provisions a MySQL 8 instance with persistent storage. Use `pnpm db:up` to start and `pnpm db:down` to stop/remove the stack. Default credentials map to the env vars described above.

## Contributing

1. Fork & clone the repo.
2. Install dependencies with `pnpm install`.
3. Run `pnpm dev` to work on both apps simultaneously.
4. Open a pull request once linting passes (`pnpm lint`).

The historical dataset and documentation remain untouched in `brands/`, `misc/`, and the CHANGELOG files for anyone who still needs those references.
