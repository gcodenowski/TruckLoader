# TruckLoader Backend — Agent Guide

> **Generated using:**
> - OpenCode. (2026). Big Pickle (opencode/big-pickle) [Large language model]. https://opencode.ai
> - Qwen Team. (2025). Qwen3-Coder [Large language model]. Alibaba Cloud. https://qwenlm.github.io/blog/qwen3-coder/
>
> This file serves as a documentation reference for both AI agents and human developers.

**Do not write files unless explicitly asked.** Only read, search, and suggest unless instructed otherwise.

## Project structure

```
scheduler/            # microservice: scheduling (port 3002)
user/                 # microservice: user/auth (port 3001)
gateway/              # proxy + frontend server — deps in root package.json, no own tsconfig
frontend/             # Angular 21.2 standalone, git subtree
docker-compose.yml    # Orchestrates postgres + all 3 services
init-dbs.sh           # Creates scheduler/user databases on first postgres start
install.sh            # Bare-metal setup script (incomplete — WIP)
```

Each microservice has its own `package.json`, `tsconfig.json`, `.sequelizerc`, `Dockerfile`, and `nodemon.json`.

## Ports

| Service | Port | Notes |
|---------|------|-------|
| Gateway | 3000 | Public entrypoint |
| User | 3001 | Internal |
| Scheduler | 3002 | Internal |
| Frontend | 4200 | Dev server only; production frontend served by gateway |

## Gateway

- `/api/v1/*` → user (3001)
- `/api/v2/*` and everything else → scheduler (3002)
- All other routes → serves built Angular frontend (`frontend/dist/`)
- SPA catch-all sends `index.html` for Angular client-side routes (`/login`, `/trucks`, etc.)
- CORS only enabled in development (`NODE_ENV !== "production"`). Prod is same-origin.

## Commands

| Action | From | Command |
|--------|------|---------|
| Start all backend (dev) | root | `npm run dev` |
| Scheduler only (dev) | `scheduler/` | `npm run dev` |
| User only (dev) | `user/` | `npm run dev` |
| Gateway only (dev) | root | `npm run dev:gateway` |
| Typecheck service | service dir | `npx tsc --noEmit` |
| Build service | service dir | `npm run build` |
| Run migrations | service dir | `npm run db:migrate` |
| Start production | service dir | `npm start` |
| Launch everything | root | `docker compose up` |

Root `npm run dev` uses `concurrently` with colored prefixes: `gw` (red), `sch` (blue), `usr` (green).

**User service only:** `db:migrate` also runs `db:seed:all`. Seeds require `DEFAULT_USERNAME` and `DEFAULT_PASSWORD` in `.env`.

**Dev vs production:** Dev uses `tsx`/`nodemon` (no build step). Production builds with `tsc` and runs compiled JS via `node dist/app.js`. Both services now have `"build": "tsc"` and `"start": "node dist/app.js"` scripts. No tests configured.

## ESM

`"type": "module"` everywhere. All relative imports must include `.js` extension (resolves to `.ts` at runtime):

```ts
import routes from "./routes/index.js";
```

## TypeScript traps (both services' tsconfig)

- **`verbatimModuleSyntax`** — `import type` required for type-only imports.
- **`exactOptionalPropertyTypes`** — assigning `undefined` to an optional property needs `| undefined` in the type.
- **`noUncheckedIndexedAccess`** — array/record access returns `T | undefined`; guard or assert.
- **`noUncheckedSideEffectImports`** — side-effect imports (`import "./x"`) error if the module can't be resolved.
- **`moduleDetection: "force"`** — every file is a module. Harmless but unexpected in a script-heavy project.
- **`jsx: "react-jsx"`** — backend-only, harmless.

## `.env`

Each service has `.env` at `scheduler/src/.env` and `user/src/.env` (gitignored, no `.env.example`).

| Service | Required vars |
|---------|--------------|
| Scheduler | `PORT=3002`, `DATABASE_URL=postgres://.../scheduler` |
| User | `PORT=3001`, `DATABASE_URL=postgres://.../user`, `JWT_SECRET=<...>` |

`PORT` falls back to 3000. Optional: `DB_POOL_*`, `PG_*_TIMEOUT_MS`.

User seeder also needs `DEFAULT_USERNAME` and `DEFAULT_PASSWORD`.

Dotenv is loaded in `src/configs/postgres.ts` (and `postgres.cjs`), **not** in `app.ts`.

**Root `.env` (Docker Compose):** A separate `.env` at the repo root supplies `${JWT_SECRET}`, `${DEFAULT_USERNAME}`, `${DEFAULT_PASSWORD}` to `docker-compose.yml`. `.env.example` shows the shape (tracked in git).

## Database & Sequelize

- Sequelize 6 + PostgreSQL via `DATABASE_URL`.
- Config source: `src/configs/postgres.ts`. `.sequelizerc` (at service root) references `postgres.cjs` — a CJS bridge wrapping config in `{ development: ... }`. Keep both in sync.
- Models auto-loaded from `src/database/models/` via `index.ts`. Models use `sequelize.define()`, **not** class-based `Model.init()`.
- Migrations in each service's `src/database/migrations/`. Files are `.cjs` (CJS, needed by sequelize-cli).
- No cross-service queries.

### Model pattern (must match)

```ts
import { DataTypes, type Model, type ModelStatic, type Sequelize } from "sequelize";

type MyAttributes = { id: number; name: string };
type MyCreationAttributes = Omit<MyAttributes, "id">;

export default function (
  sequelize: Sequelize,
  _dataTypes: typeof DataTypes,
): ModelStatic<Model<MyAttributes, MyCreationAttributes>> {
  return sequelize.define<Model<MyAttributes, MyCreationAttributes>>(
    "MyModel",
    { /* columns */ },
    { tableName: "my_table", underscored: true, timestamps: true },
  );
}
```

Models are default-exported functions — the auto-loader calls `modelModule.default(sequelize, DataTypes)`.

## Docker

`docker compose up` launches postgres + all 3 services. Seamless for a marker with Docker Desktop — no Node.js or PostgreSQL install needed.

**Files:**

| File | Purpose |
|------|---------|
| `scheduler/Dockerfile` | Multi-stage: build TS → run compiled JS. Port 3002. |
| `user/Dockerfile` | Same pattern. Port 3001. |
| `gateway/Dockerfile` | Multi-stage: builds Angular frontend, then runs the proxy with `tsx`. Port 3000. |
| `docker-compose.yml` | Postgres + all 3 services. Migrations run on startup. |
| `init-dbs.sh` | Creates `scheduler` and `user` databases when postgres initialises. |

**Key details:**
- All Dockerfiles use `node:22-slim` (Debian-based, has build tools for native modules like `bcrypt`).
- `.env` files are **not** baked into images — all config comes from `docker-compose.yml` `environment:`.
- Services connect to postgres via Docker's internal DNS: `postgres` hostname resolves to the postgres container.
- Each service runs migrations in its `command:` before starting the app.
- Docker Compose reads `${JWT_SECRET}` and `${DEFAULT_PASSWORD}` from a root `.env` file (see `.env.example`).
- The gateway container sets `NODE_ENV=production`, disabling CORS (frontend is same-origin).
- A named volume `pgdata` persists the database across container restarts.

## API routes

All routes under `/api`. No manual registration — `src/routes/index.ts` scans `src/controllers/` at startup and resolves controllers dynamically. Any HTTP method accepted (`router.all`). Express 5.

URL patterns:
```
/api/:version/:controller/:method
/api/:version/:controller/:file/:method
/api/:version/:controller/:method/:id
/api/:version/:controller/:file/:method/:id
```

Controllers are classes with instance methods that return `{ statusCode, message, result }`. Non-2XX responses forwarded to error handler.

## Controllers

**Scheduler** (`controllers/v2/`):
- `scheduler.ts` — `schedule` method. NEH heuristic. Stations: Heavy → Medium → Light → Tiny. Truck types: `small`, `medium`, `large`. Core algorithm in `src/core/flowshop.ts`.
- `trucks.ts` — CRUD on `trucks` table: `list`, `add`, `update`, `remove`.

**User** (`controllers/v1/`):
- `user.ts` — `auth` method. Accepts `{ username, password }`, bcrypt validate, returns JWT.

## Auth middleware

Both services have `src/middlewares/authenticator.ts` but **neither is wired into any route**. The middleware is a named export (`authenticateAdmin`), not a default export.

## Error response format

| Scenario | Shape |
|----------|-------|
| Validation / 400 | `{ message, status: "error" }` |
| Controller / global errors | `{ message, result }` |
| 404 catch-all | `{ responseCode: "RESOURCE_ERROR", message: "Requested resource not found!" }` |

## Frontend

- Angular 21.2 standalone, no proxy config, no environment files.
- API base URL hardcoded as `http://localhost:3000` (gateway) in `core/services/*.ts`.
- Routes: `/login` (public), `/` (auth-guarded) → `/trucks`, `/schedules`.
