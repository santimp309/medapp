# AGENTS.md

MedApp: demo de citas médicas (paciente solicita, médico confirma) + guía de IA.
Monorepo: `backend/` (Express + better-sqlite3, **CommonJS**), `frontend/` (Vue 3 + Vite + Pinia, **ESM**), `docs/`, `docker/`, `scripts/`.

## Commands

Run from the repo root. There is **no lint, formatter, or typecheck** step.

```bash
# install (each package separately)
npm --prefix backend install
npm --prefix frontend install

# dev servers (backend :3001, frontend :5173)
npm --prefix backend run dev
npm --prefix frontend run dev

# tests
npm --prefix backend test      # vitest run, node env
npm --prefix frontend test     # vitest run, jsdom env

# single test file
npm --prefix backend test -- tests/auth.test.js
npm --prefix frontend test -- tests/api.test.js

# build + docs check (run before finishing)
npm --prefix frontend run build
node scripts/check-docs.mjs

# full stack
docker compose up --build
```

CI (`.github/workflows/ci.yml`, Node 22) runs backend tests, frontend tests + build, then the docs check. Match that order locally.

## Architecture / wiring

- Backend entrypoint `backend/src/app.js` exports the Express `app` and only calls `listen` when run directly (`require.main === module`). Tests import `app` with Supertest, so do not start a server in test paths.
- `backend/src/db/index.js` creates the DB, runs `migrations.js`, and seeds demo doctors **on import**. Tests set `DB_FILE=:memory:` in `backend/tests/setup.js`; never assume a file DB in tests.
- `backend/src/config.js` resolves a relative `DB_FILE` against `backend/` (not cwd). `:memory:` is preserved.
- Layering: `routes -> controllers -> services/models`; SQL lives in `models/`, validation in `utils/validation.js`. Keep backend `require`/`module.exports`; keep frontend `import`/`export`.
- Frontend calls the API via `frontend/src/services/api.js` (baseURL `VITE_API_URL || '/api'`). Vite proxies `/api` to `localhost:3001` in dev; Docker injects `VITE_API_URL` at build time (`docker/Dockerfile.frontend`).
- A `401` clears **both** `token` and `medapp_user` from localStorage and dispatches `auth:expired`; keep that behavior (router depends on it).

## Domain rules to preserve

- Roles `patient` / `doctor`. Only patients create appointments; only the owning doctor decides them.
- Appointment statuses: `pending -> confirmed | rejected` (and `cancelled`). Only `pending` can be decided; a second decision returns `409`.
- Wrong owner or missing appointment returns `404` (not `403`). Authorization helpers: `backend/src/middleware/auth.js`.
- Never return `password_hash` (see `publicUser` in `auth.controller.js`).
- Date validation: `YYYY-MM-DD`, not before today, `HH:MM` time. Tests must use relative dates (e.g. `futureDate(daysAhead)`); hardcoded future dates rot and break the suite.

## Docs gotchas

- `scripts/check-docs.mjs` validates relative Markdown links **and** requires `frontend/src/data/guiaIA.js` to reference exactly **7** `doc:` paths that exist. Adding/removing a guide chapter means updating that file and the docs index.
- User-facing text, docs, and commit messages are in **Spanish**. Demo doctor password: `doctor123`.
- No ORM; avoid adding dependencies without asking. Secrets belong in `.env` (from `.env.example`), never committed.

## Guardrails de Seguridad (Obligatorios)
- Todas las consultas en `backend/src/models/` deben usar parámetros preparados (`?`), nunca concatenación de strings.
- Todo endpoint que acceda o modifique citas debe pasar por el middleware de autenticación y validar pertenencia del recurso (anti-IDOR) o rol `doctor`.
- Mantener `helmet` activo y `express-rate-limit` en `/api/auth/*`.
- Nunca subir archivos `.env` ni secretos hardcodeados al repositorio.
- Cualquier cambio en rutas o middleware debe mantener en verde `backend/tests/security.test.js`.
