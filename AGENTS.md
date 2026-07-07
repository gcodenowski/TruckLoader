# TruckLoader Backend — Agent Guide

## Project structure

```
repo/
├── scheduler/            # scheduling microservice (port 3002)
│   ├── .sequelizerc
│   ├── package.json
│   ├── tsconfig.json
│   └── src/
├── user/                 # user/auth microservice (port 3001)
│   ├── .sequelizerc
│   ├── package.json
│   ├── tsconfig.json
│   └── src/
├── gateway/              # no own package.json/tsconfig; deps in root package.json
│   └── src/app.ts        # transparent proxy
├── frontend/             # Angular 21.2 standalone, merged via git subtree
│   └── ...
├── package.json          # root — only concurrently + orchestration + gateway deps
├── AGENTS.md             # tracked in git (also in .gitignore as a safeguard)
└── .gitignore
```

## Ports & entrypoints

| Service | Port | URL | Notes |
|---------|------|-----|-------|
| Gateway | 3000 | `http://localhost:3000` | Public entrypoint |
| User | 3001 | `http://localhost:3001` | Internal, not exposed |
| Scheduler | 3002 | `http://localhost:3002` | Internal, not exposed |
| Frontend | 4200 | `http://localhost:4200` | Angular dev server |

## Gateway routing

- `/api/v1/*` → user service (port 3001)
- `/api/v2/*` and everything else → scheduler service (port 3002)

CORS restricted to `http://localhost:4200`.

## Commands

| Action | From | Command |
|--------|------|---------|
| Start everything | root | `npm run dev` |
| Scheduler only | `scheduler/` | `npm run dev` |
| User only | `user/` | `npm run dev` |
| Gateway only | root | `npm run dev:gateway` |
| Frontend | `frontend/` | `npm start` |
| Typecheck service | service dir | `npx tsc --noEmit` |
| Run migrations | service dir | `npm run db:migrate` |

No build step for backend — `tsx` runs TS directly. No test runner configured. Frontend is not included in root `npm run dev`.

## Module system

ESM (`"type": "module"`). All relative imports **must include `.js` extension** (resolves to `.ts` source at runtime):

```ts
import routes from "./routes/index.js";
```

## TypeScript strict-mode traps (`tsconfig.json` in each service)

- **`verbatimModuleSyntax`** — use `import type` for type-only imports; plain `import` of a type is a compiler error.
- **`exactOptionalPropertyTypes`** — assigning `undefined` to an optional property requires `| undefined` in the type.
- **`noUncheckedIndexedAccess`** — array/record access returns `T \| undefined`; assert or guard.
- **`jsx: "react-jsx"`** (backend-only — harmless but unexpected).

## `.env`

Each service has its own gitignored `.env` at `scheduler/src/.env` and `user/src/.env`. **No `.env.example` files exist.** Dotenv is loaded only in `src/configs/postgres.ts` (and `postgres.cjs`), not in `app.ts`.

Required vars:

Scheduler:
```
PORT=3002
DATABASE_URL=postgres://postgres:postgres@localhost:5432/scheduler
```

User:
```
PORT=3001
DATABASE_URL=postgres://postgres:postgres@localhost:5432/user
JWT_SECRET=<your-secret>
```

`PORT` falls back to 3000 if not set. Optional pool/timeout vars: `DB_POOL_*`, `PG_*_TIMEOUT_MS`.

## Database & Sequelize

- **ORM**: Sequelize 6 + PostgreSQL. Config via `DATABASE_URL`.
- **Config source of truth**: `src/configs/postgres.ts`. For sequelize-cli: `.sequelizerc` (at service root, not `src/`) points to `postgres.cjs` — a CJS bridge that wraps the config in `{ development: config }`. Edit `postgres.ts`; keep `postgres.cjs` in sync.
- **Models** auto-loaded from `src/database/models/` via `index.ts`. Both models use `sequelize.define()` (Sequelize v6 pattern), not class-based `Model.init()` — the latter uses v7 types (`CreationOptional`, `InferAttributes`) that don't exist in v6.
- **Migrations**: each service has its own `src/database/migrations/`.
- **Database per microservice**: no cross-service queries.

## Sequalize v6 model pattern (must match)

```ts
import { DataTypes, type Model, type ModelStatic, type Sequelize } from "sequelize";

type MyAttributes = { id: number; name: string; };
type MyCreationAttributes = Omit<MyAttributes, "id">;

export default function (sequelize: Sequelize, _dataTypes: typeof DataTypes): ModelStatic<Model<MyAttributes, MyCreationAttributes>> {
    return sequelize.define<Model<MyAttributes, MyCreationAttributes>>("MyModel", { ... }, { tableName: "my_table", underscored: true, timestamps: true });
}
```

Models are exported as default functions, not classes — the auto-loader in `models/index.ts` calls `modelModule.default(sequelize, DataTypes)`.

## API endpoint structure

All routes under `/api`. No route registration — `src/routes/index.ts` scans `src/controllers/` at runtime and resolves controllers by convention. Any HTTP method accepted (`router.all`). Express 5.

URL patterns:
```
/api/:version/:controller/:method
/api/:version/:controller/:file/:method
/api/:version/:controller/:method/:id
/api/:version/:controller/:file/:method/:id
```

Controllers return `{ statusCode, message, result }`. Non-2XX responses forwarded to error handler.

## Existing controllers

Scheduler (`controllers/v2/`):
- **`scheduler.ts`** — `schedule` method. NEH heuristic. Stations: Heavy → Medium → Light → Tiny. Truck types: `small`, `medium`, `large`. Core algorithm in `src/core/flowshop.ts`.
- **`trucks.ts`** — CRUD on `trucks` table: `list`, `add`, `update`, `remove`.

User (`controllers/v1/`):
- **`user.ts`** — `auth` method. Accepts `{ username, password }`, bcrypt validate, returns JWT.

## Auth middleware

Both services have `src/middlewares/authenticator.ts` but **neither is wired into any route**. Do not rely on it being active.

## Error response format

| Scenario | Shape |
|----------|-------|
| Validation / 400 | `{ message, status: "error" }` |
| Controller / global errors | `{ message, result }` |
| 404 catch-all | `{ responseCode: "RESOURCE_ERROR", message: "Requested resource not found!" }` |

## Frontend

- Angular 21.2 standalone, no proxy config, no environment files.
- API base URL hardcoded as `http://localhost:3000` (gateway) in each `core/services/*.ts`.
- Routes: `/login` (public), `/` (auth-guarded) → `/trucks`, `/schedules`.

## Agent behaviour

- **Do not edit files directly** unless explicitly asked. Only read, search, and suggest.
