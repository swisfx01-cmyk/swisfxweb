# Local dev / testing runbook

Everything runs in Docker. `docker-compose.override.yml` is auto-loaded and
shifts host ports (8000/3000/3001 are taken by other projects on this box).

## Ports

| Service          | URL                          |
|------------------|------------------------------|
| Trader frontend  | http://localhost:3010        |
| Admin frontend   | http://localhost:3011        |
| Gateway API      | http://localhost:8002        |
| Gateway docs     | http://localhost:8002/docs   |
| Admin API        | http://localhost:8001        |
| Admin API docs   | http://localhost:8001/docs   |

Postgres / TimescaleDB / Redis have **no host ports** in the default stack —
reach them with `docker compose exec`. To run app processes natively instead,
add `-f docker-compose.native-dev.yml` (publishes 5442 / 5443 / 6389).

## First run

```bash
cp .env.example .env          # then fill in — see "env" below
docker compose up -d postgres timescaledb redis
docker compose --profile migrate up migrate     # alembic 0001 -> head, seeds super-admin
docker compose up -d --build
```

Rebuild after frontend changes (a restart is not enough — Next bakes the bundle):

```bash
APP_VERSION=$(date +%Y%m%d-%H%M%S) docker compose build --no-cache trader-frontend
docker compose up -d trader-frontend
```

## env notes (local)

* `ENVIRONMENT=development` — enables `/docs` and downgrades the weak-secret
  boot guard to a warning.
* `POSTGRES_*` must match `DATABASE_URL`; both must match the values baked into
  the existing `swisscresta_pg_data` volume or the DB won't authenticate.
* `ADMIN_PASSWORD` must not be a known-weak value — migration 0002 refuses to
  seed the super-admin otherwise.
* Cookie/CORS values in `.env` are production ones; the override file forces
  dev-safe values (`COOKIE_DOMAIN=""`, `COOKIE_SECURE=false`, localhost CORS).
* No `INFOWAY_API_KEY` → market-data serves **live crypto only** (Binance:
  BTC/ETH/SOL/XRP/LTC). Forex/metals/indices stay flat without the paid feed.

## Test accounts

Register at http://localhost:3010/auth/register. Signup requires email
verification and SMTP is not configured locally, so verify by hand:

```bash
docker compose exec -T postgres psql -U swisscresta -d swisscresta \
  -c "UPDATE users SET email_verified=true WHERE email='you@example.com'"
```

`.local` domains are rejected by the `EmailStr` validator — use `example.com`.
After login, open a Demo account (starts at $10,000) from the accounts page.

Admin logs in at http://localhost:3011/login with `ADMIN_EMAIL` /
`ADMIN_PASSWORD` from `.env`.

## Smoke test (API only, no browser)

```bash
TOK=$(curl -s -XPOST localhost:8002/api/v1/auth/login -H 'Content-Type: application/json' \
      -d '{"email":"you@example.com","password":"..."}' | jq -r .access_token)
H="Authorization: Bearer $TOK"
curl -s -H "$H" localhost:8002/api/v1/accounts                    # list accounts
curl -s -H "$H" localhost:8002/api/v1/instruments/BTCUSD/price    # live tick
curl -s -XPOST -H "$H" -H 'Content-Type: application/json' \
  -d '{"account_id":"<id>","symbol":"BTCUSD","order_type":"market","side":"buy","lots":0.01}' \
  localhost:8002/api/v1/orders/                                   # fills instantly
curl -s -H "$H" "localhost:8002/api/v1/positions/?account_id=<id>"
curl -s -XPOST -H "$H" localhost:8002/api/v1/positions/<pos_id>/close
```

Note the trailing slashes — `/instruments`, `/orders`, `/positions` 307-redirect
without them and curl drops the auth header on redirect.

## Unit tests

```bash
# backend (17 tests) — backend/ is not mounted into the gateway image, so mount it:
MSYS_NO_PATHCONV=1 docker compose run --rm --user root   -v "$PWD/backend:/app" -w //app --entrypoint sh gateway   -c "pip install pytest -q && python -m pytest tests -q"

# trader frontend (vitest)
cd frontend/trader && npm install && npm test
```

## Logs

```bash
docker compose logs -f gateway market-data b-book-engine risk-engine
```

SQLAlchemy `echo` is on, so logs are extremely chatty — filter with
`| grep -v sqlalchemy`.
