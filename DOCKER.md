# Running CEO-pro with Docker

The app is a stateless Next.js 16 container — **all content and uploaded images
live in Postgres**, so nothing is stored on the container filesystem. On start,
the container runs `prisma migrate deploy` (applying any pending migrations) and
then serves the site on port **8011** (via docker-compose).

Every database setting is read from `.env` (git-ignored) — nothing is fixed in
`docker-compose.yml`:

| Variable      | Meaning                    | Default (bundled `db`) |
|---------------|----------------------------|------------------------|
| `DB_HOST`     | Postgres host              | `db`                   |
| `DB_PORT`     | Postgres port              | `5432`                 |
| `DB_NAME`     | Database name              | `ceo`                  |
| `DB_USER`     | Database user              | `ceo`                  |
| `DB_PASSWORD` | Database password          | `ceo_local_password`   |
| `DB_SCHEMA`   | Postgres schema            | `ceo`                  |

## 1. Production: an external Postgres (e.g. the PostgreSQL 17 server)

Set the six `DB_*` values in `.env`, then:

```bash
docker compose up -d --build app
```

The app runs `prisma migrate deploy` against that database on startup. The
Postgres server must accept connections from Docker containers (its
`pg_hba.conf` must allow the Docker network, e.g. `172.16.0.0/12`).

## 2. Quick start (self-contained: app + bundled Postgres)

Leave the `DB_*` values unset (or set `DB_HOST=db`) and start with the
`bundled-db` profile:

```bash
docker compose --profile bundled-db up --build
# then open http://localhost:8011
```

| Service | What it is                          |
|---------|-------------------------------------|
| `app`   | The Next.js site (port 8011)        |
| `db`    | Postgres 17 with a named volume `pgdata` (data persists across restarts) — only with `--profile bundled-db` |

The bundled DB starts **empty**, so the site shows the built-in default content
until you add your own in the admin. Its user/database/password follow the
`DB_*` values and are applied only when the volume is first created — changing
`DB_PASSWORD` afterwards does **not** change the stored password.

Useful commands:

```bash
docker compose logs -f app       # follow app logs
docker compose down              # stop (keeps the DB volume)
docker compose down -v           # stop AND delete the DB volume (wipes data)
```

## 3. Running the image on its own (no compose)

```bash
docker build -t ceo-pro .
docker run --rm -p 8011:8011 --env-file .env.docker ceo-pro
```

Copy `.env.docker.example` → `.env.docker` and fill in the database values
first. (`.env.docker` is git-ignored.)

## Admin login (and reusing this product for another client)

The admin area (`/admin`) is gated by a login. Credentials come from environment
variables, so the **same codebase can be handed to another client — just change
the env, no code edits**:

| Variable         | Purpose                                   | Default (change it!)     |
|------------------|-------------------------------------------|--------------------------|
| `ADMIN_EMAIL`    | Login email                               | `ceo@gmail.com`          |
| `ADMIN_PASSWORD` | Login password                            | `amiceo1`                |
| `AUTH_SECRET`    | Signs the session cookie (use a long random string) | dev fallback   |

Set these in `docker-compose.yml` (the `app` service) or your host's env. Visiting
`/admin` without a valid session redirects to `/login`; sign out from the admin
sidebar. **Always set a strong `AUTH_SECRET` and change the password in production.**

## Notes

- **Schema**: the app uses the Postgres schema `ceo` (set via `DB_SCHEMA`);
  `prisma migrate deploy` creates it if needed.
- **Migrations run automatically** on container start. To run them manually
  instead, remove the `migrate deploy` line from `docker-entrypoint.sh` and run
  `docker compose run --rm app npx prisma migrate deploy` yourself.
- **Health check**: `GET /api/health` returns `{ "status": "ok" }` and backs the
  compose healthcheck.
- **Secrets**: `.env` / `.env.docker` are never copied into the image
  (`.dockerignore`); pass configuration via environment variables at runtime.
