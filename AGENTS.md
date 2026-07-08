# TruckLoader Backend — Agent Guide

**Do not write files unless explicitly asked.** Only read, search, and suggest unless instructed otherwise.

## Project structure

```
scheduler/            # microservice: scheduling (port 3002)
user/                 # microservice: user/auth (port 3001)
gateway/src/app.ts    # transparent proxy — deps in root package.json, no own tsconfig
frontend/             # Angular 21.2 standalone, git subtree
```

Each microservice has its own `package.json`, `tsconfig.json`, `.sequelizerc`, and `nodemon.json`.

## Ports

| Service | Port | Notes |
|---------|------|-------|
| Gateway | 3000 | Public entrypoint |
| User | 3001 | Internal |
| Scheduler | 3002 | Internal |
| Frontend | 4200 | |

## Gateway routing

- `/api/v1/*` → user (3001)
- `/api/v2/*` and everything else → scheduler (3002)

CORS: `http://localhost:4200` only.

## Commands

| Action | From | Command |
|--------|------|---------|
| Start all backend | root | `npm run dev` |
| Scheduler only | `scheduler/` | `npm run dev` |
| User only | `user/` | `npm run dev` |
| Gateway only | root | `npm run dev:gateway` |
| Typecheck service | service dir | `npx tsc --noEmit` |
| Run migrations | service dir | `npm run db:migrate` |

Root `npm run dev` uses `concurrently` with colored prefixes: `gw` (red), `sch` (blue), `usr` (green).

No build step — `tsx` runs TS directly. No tests configured.

**User service only:** `db:migrate` also runs `db:seed:all`. Seeds require `DEFAULT_USERNAME` and `DEFAULT_PASSWORD` in `.env`.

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
