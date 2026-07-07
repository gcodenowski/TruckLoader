# TruckLoader Backend — Agent Guide

## Project structure

```
repo/
├── scheduler/            # scheduling microservice
│   ├── package.json      # own deps
│   ├── tsconfig.json     # own strict settings
│   └── src/ ...
├── user/                 # user/auth microservice
│   ├── package.json      # own deps (includes bcrypt)
│   ├── tsconfig.json     # same strict settings as scheduler
│   └── src/ ...
├── gateway/              # API gateway (no package.json/tsconfig)
│   └── src/app.ts        # transparent proxy, routes /api/v1 to user, /api/v2 to scheduler
├── frontend/             # Angular 21.2 standalone — merged via `git subtree`
│   ├── package.json      # Angular deps (separate toolchain, no shared deps)
│   ├── angular.json      # project: depot-scheduler, default port 4200
│   ├── src/
│   │   ├── app/
│   │   │   ├── core/services/   # auth.ts, schedules.ts, trucks.ts
│   │   │   ├── features/        # auth/, schedules/, trucks/
│   │   │   └── layout/          # shell/
│   │   ├── index.html
│   │   ├── main.ts              # bootstrapApplication (no NgModule)
│   │   └── styles.scss
│   └── tsconfig.json
├── package.json          # root — only concurrently + orchestration scripts
└── .gitignore
```

**Why this layout**: Each microservice keeps its own `package.json` and `tsconfig.json` so they are independently runnable and match the monorepo-by-branch origins. The gateway is thin — just a single `app.ts` with no database or business logic; its deps (`express`, `cors`, `http-proxy-middleware`) live in the root `package.json`. `tsconfig.json` is per-service (not at root) because `tsx` ignores it at runtime and each service needs type-checking on its own; Angular has its own incompatible tsconfig anyway. The frontend was merged from its own repository via `git subtree add --prefix=frontend frontend dev`, preserving full commit history.

**Pre-gateway note**: This repo used a monorepo-by-branch approach where each service lived on a separate branch. The gateway was introduced to merge services onto one branch while keeping them as independent processes. Each service still works standalone (`cd scheduler && npm run dev`).

**`AGENTS.md` is tracked in git and committed with the codebase** — keep it up to date as the project evolves.

Runs entirely on localhost — no cloud or staging environment. The gateway is the public entry point at `http://localhost:3000`. Individual services run on internal ports (scheduler: 3001, user: 3002). The frontend dev server defaults to port 4200.

## Commands

| Action | From | Command |
|--------|------|---------|
| Start everything | repo root | `npm run dev` (concurrently → gateway + all services) |
| Scheduler only | `scheduler/` | `npm run dev` (nodemon → `tsx src/app.ts`, watches `src/`) |
| User only | `user/` | `npm run dev` |
| Gateway only | repo root | `npm run dev:gateway` |
| Frontend dev server | `frontend/` | `npm start` (ng serve, port 4200) |
| Typecheck service | service dir | `npx tsc --noEmit` |

No build step for backend — `tsx` runs TS directly. Scheduler's dev server exits with code 1 if DB connection fails. No test runner configured.

> **Note**: `npm run dev` at root tries to start all three services (gateway, scheduler, user). If you only need scheduler, run the services individually or comment out the user entry in `package.json`'s `dev` script. The frontend is **not** included in the root `dev` script — start it separately from `frontend/`.

## Module system

ESM (`"type": "module"`). All relative imports **must include `.js` extension** (resolves to `.ts` source):

```ts
import routes from "./routes/index.js";
```

## TypeScript strict-mode traps

- **`verbatimModuleSyntax`** — use `import type` for type-only imports; plain `import` of a type is a compiler error.
- **`exactOptionalPropertyTypes`** — assigning `undefined` to an optional property requires `| undefined` in the type.
- **`noUncheckedIndexedAccess`** — array/record access returns `T | undefined`; assert or guard.
- **`jsx: "react-jsx"`** set (backend-only — harmless but unexpected).

## API endpoint structure

All routes under `/api`. No route registration needed — `src/routes/index.ts` scans `src/controllers/` at runtime and resolves controllers by convention. Any HTTP method accepted (`router.all`). Express 5.

URL patterns (params regex-sanitized before use):
```
/api/:version/:controller/:method
/api/:version/:controller/:file/:method
/api/:version/:controller/:method/:id
/api/:version/:controller/:file/:method/:id
```

Example: `POST /api/v2/scheduler/schedule` → class `Scheduler` in `controllers/v2/scheduler.ts`, method `schedule`.

Controllers return `{ statusCode, message, result }`. Non-2XX responses are forwarded to the error handler. CORS restricted to `http://localhost:4200`.

## Adding a new endpoint

1. Create controller at `src/controllers/<version>/<name>.ts` — default-exported class with method(s) matching URL patterns.
2. Optionally add per-method validator at `src/middlewares/<version>/<name>.ts` (exported functions matching method names).
3. No route registration or import needed.

Validator middleware (`src/middlewares/validator.ts`) runs before the dynamic handler. It tries to `import(`./${version}/${controllerName}.js`)` and calls `validatorModule[method](req)` — silently swallows if no validator exists. **Note**: the current implementation calls the validator method twice (once inside the try, once after); per-method validators must be idempotent.

## Frontend (Angular)

- **Framework**: Angular 21.2 standalone (`bootstrapApplication`, no NgModule)
- **Dev server**: port 4200 (default, no custom port in angular.json)
- **No proxy config**: no `proxy.conf.json` — the frontend talks directly to the gateway
- **No environment files**: API URLs are hardcoded in each service file under `core/services/`
- **API base URL**: `http://localhost:3000` (the gateway) in all active services
- **Routes**: `/login` (public), `/` (auth-guarded) → `/trucks`, `/schedules`
- **Auth guard**: `core/guards/auth.guard.ts` — redirects to `/login` if not authenticated
- **Icons**: `@tabler/icons-webfont`

The frontend is a separate codebase with its own build toolchain. It is not included in the root `npm run dev` — run it separately with `cd frontend && npm start`.

## `.env`

Each service has its own gitignored `.env` at `scheduler/src/.env` and `user/src/.env`. Only each service's `src/configs/postgres.ts` and `src/configs/postgres.cjs` invoke `dotenv.config()`. `app.ts` does **not** load dotenv — if you add a startup env dependency, load it yourself.

Each service's install script should create `.env` from a checked-in `.env.example`. Single config — no env switching. Required vars:

Scheduler:
```
DATABASE_URL=postgres://postgres:postgres@localhost:5432/truckloader
```

User:
```
DATABASE_URL=postgres://postgres:postgres@localhost:5432/truckloader_users
JWT_SECRET=<your-secret>
```

`PORT` env var falls back to **3000** in each `app.ts`. Optional pool/timeout tuning via `DB_POOL_*`, `PG_*_TIMEOUT_MS`.

## Database & Sequelize

- **ORM**: Sequelize 6 + PostgreSQL. Single config via `DATABASE_URL` env var; pool and timeout tuning via `DB_POOL_*`, `PG_*_TIMEOUT_MS`.
- **Config source of truth**: `src/configs/postgres.ts`. For sequelize-cli: `.sequelizerc` (CJS) points to `postgres.cjs` — a bridge file that mirrors `postgres.ts` in CJS so the CLI can read it. Edit `postgres.ts`; keep `postgres.cjs` in sync.
- **Models** auto-loaded from `src/database/models/` via `index.ts`. Existing models: `Truck` (scheduler) — `tableName: "trucks"`, `User` (user service) — `tableName: "users"`. Both underscored, paranoid (soft-delete).
- **Migration**: each service has its own migrations in `src/database/migrations/`.
- **Database per microservice**: each service owns its own database — no cross-service queries.

## Existing controllers

Scheduler (`controllers/v2/`):
- **`scheduler.ts`** — `schedule` method. Accepts optional `{ trucks: [...] }` payload; if omitted, pulls non-deleted trucks from the database. Runs NEH heuristic. Stations hard-coded: Heavy → Medium → Light → Tiny. Truck types: `small`, `medium`, `large`.
- **`trucks.ts`** — CRUD on `trucks` table. Methods: `list` (GET), `add` (POST), `update` (PUT + `:id`), `remove` (DELETE + `:id`). Controllers read `req.params.id` directly.

User (`controllers/v1/`):
- **`user.ts`** — `auth` method. Accepts `{ username, password }`, validates against `users` table with bcrypt, returns JWT signed with `JWT_SECRET`.

## Agent behaviour

- **Do not edit files directly** unless explicitly asked. Only read, search, and suggest code changes. Let the user apply edits themselves.

## NEH scheduling core (`src/core/flowshop.ts`)

Implements the NEH heuristic for permutation flow-shop scheduling. Stations and loading times are defined in the controller, not in core. Returns `ScheduleEntry[]` (per-truck, per-station start/end times).

## Auth middleware

Both services have `src/middlewares/authenticator.ts` but **neither is wired into any route**. Token verification reads the `Authorization` header and calls `jwt.verify()` (requires `JWT_SECRET` env var). Do not rely on it being active.

## Error response format

| Scenario | Shape |
|----------|-------|
| Validation / 400 (from validator middleware) | `{ message, status: "error" }` |
| Controller / global errors (400/500) | `{ message, result }` |
| 404 catch-all | `{ responseCode: "RESOURCE_ERROR", message: "Requested resource not found!" }` |
