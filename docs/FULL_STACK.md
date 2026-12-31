# Afiya — running the full stack (frontend + backend + PostgreSQL)

This guide covers everything except the AI features, which are not part of this work (the AI pages
keep their existing design and say they are not available yet).

## 1. Requirements

- Node.js 20 or newer and npm
- PostgreSQL 17 — the easiest way is Docker (`backend/docker-compose.yaml`)

## 2. Install dependencies

```bash
cd backend && npm install
cd ../frontend/NutritionPlannerWebApp && npm install
```

## 3. Environment variables

Never commit real values. Both `.env` files are git-ignored.

**Backend** — copy `backend/.env.example` to `backend/.env`:

| Variable | Meaning |
| --- | --- |
| `PORT` | API port (default 3000) |
| `JWT_SECRET` | Long random string that signs session cookies. Required. |
| `CORS_ORIGIN` | Frontend origin(s), comma separated (default `http://localhost:5173`) |
| `POSTGRES_USER`, `POSTGRES_PASSWORD`, `POSTGRES_DB` | Database credentials |
| `POSTGRES_HOST`, `POSTGRES_PORT` | Database address (default `127.0.0.1`, `5432`) |
| `REGISTER_RATE_LIMIT_MAX` | Optional. Sign-ups per address per hour (default 10); raise only for automated tests |

**Frontend** — copy `frontend/NutritionPlannerWebApp/.env.example` to `.env.local`:

| Variable | Meaning |
| --- | --- |
| `VITE_API_BASE_URL` | Backend URL without trailing slash, e.g. `http://localhost:3000` |

Open the app at `http://localhost:5173` (not `127.0.0.1`): the session cookie and CORS are tied to that origin.

## 4. PostgreSQL

With Docker (uses the credentials from `backend/.env`):

```bash
cd backend
docker compose --env-file .env up -d db
```

On the first start the container runs `backend/database/init.sql`, which creates the base schema.
For a throw-away test database use a different container name, port and credentials, and never
point the tests at real data.

## 5. Database migrations

`init.sql` is the teammate's base schema. Everything added for this work is a numbered, idempotent
SQL file in `backend/database/migrations/`. Apply them (safe to run repeatedly; applied files are
tracked in the `schema_migrations` table):

```bash
cd backend && npm run migrate
```

| Migration | Adds |
| --- | --- |
| `010_auth_account_fields.sql` | first/last name, consent timestamps, onboarding flag on `UserAccount` |
| `020_profile_personal_settings.sql` | `UserSettings` (display name, phone, country, units, avatar …) |
| `030_nutrition_goals_and_reference_data.sql` | `NutritionGoal`; seed lists of allergies and diseases |
| `040_food_diary.sql` | the four `MealCategory` rows, per-entry columns on `MealItem`, `CustomFood`, `FavoriteFood` |
| `050_water_tracking.sql` | `WaterLog`; water-reminder choice on `UserSettings` |

Progress/weight uses the existing `Progress` table, so it needs no migration.

## 6. Start the app

```bash
# terminal 1
cd backend && npm run dev        # http://localhost:3000   (npm start for a non-watching run)

# terminal 2
cd frontend/NutritionPlannerWebApp && npm run dev   # http://localhost:5173
```

## 7. Tests and checks

```bash
# backend: integration tests run against the RUNNING backend and its (disposable!) database
cd backend && npx tsc -p . && npm test          # API_URL=http://localhost:3000 by default

# frontend
cd frontend/NutritionPlannerWebApp
npx tsc -p tsconfig.app.json --noEmit
npx oxlint src
npx vite build
```

## 8. API endpoints

All endpoints except register/login need the `session` cookie. Errors use JSON `{ message }`
(validation errors also return `errors`). Other users' records always answer `404`.

| Area | Endpoints |
| --- | --- |
| Auth | `POST /auth/register`, `POST /auth/login` (optional `rememberMe`), `GET /auth/me`, `POST /auth/logout` |
| Profile | `GET/PATCH /profile/personal`, `PUT/GET/DELETE /profile/avatar`; body metrics: `POST/GET/PATCH/DELETE /profile` |
| Allergies / diseases | `GET /allergies`, `GET/POST /allergies/me`, `DELETE /allergies/me/:id` (same under `/diseases`) |
| Goals | `GET/PUT /nutrition-goals/me`, `POST /nutrition-goals/preview`, `POST /nutrition-goals/complete` |
| Food preferences | `GET/PUT /food-preferences/me` |
| Ingredients (teammate) | `GET /ingredients`, `GET /ingredients/categories`, `GET/DELETE /ingredients/:id`, `POST /ingredients` |
| Foods | `GET /foods?q&tab=all\|recent\|favourites\|custom`, `POST /foods/custom`, `DELETE /foods/custom/:id`, `PUT/DELETE /foods/favourites/:key` |
| Diary | `GET /diary?date=`, `GET /diary/range?from&to`, `POST /diary/entries`, `PUT/DELETE /diary/entries/:id`, `POST /diary/copy` |
| Water | `GET /water?date=`, `GET /water/range?from&to`, `POST /water/entries`, `PUT/DELETE /water/entries/:id`, `PUT /water/reminders` |
| Progress | `GET /progress/summary?to&days`, `GET /progress/history?from&to`, `GET/POST /progress/weight`, `DELETE /progress/weight/:id` |

## 9. Branches, dependencies and merge order

The feature branches are stacked: each one is based on the previous one. Merge them into `dev` in
this order (each pull request then only shows its own changes):

1. `feature/auth-backend-integration`
2. `feature/profile-backend-integration` (needs 1)
3. `feature/onboarding-nutrition-goals-integration` (needs 1, 2)
4. `feature/food-meal-tracking-integration` (needs 3: meal targets)
5. `feature/water-tracking-integration` (needs 3: water goal)
6. `feature/progress-history-integration` (needs 4, 5)
7. `feature/dashboard-backend-integration` (needs 3–6)
8. `feature/health-dietary-settings-integration` (needs 3)

`integration/afiya-complete` contains all of them merged in that order and nothing else.

## 10. Known limitations and external dependencies

- **AI features** (meal-plan generation, food-photo analysis, AI assistant, AI recommendations) are
  not implemented and need no setup. Their pages keep their design; where they showed made-up
  results the page now says the feature is not available.
- **Meal planning**: every plan screen is produced by the AI generator, so no plan data is stored.
- **Food data**: no nutrition data is seeded. The `Ingredient` catalogue is empty until the team fills
  it; until then people log meals by creating custom foods. Nothing is presented as verified food data.
- **Password reset** needs an email service; it is not implemented and the page says so.
- **Logout** clears the cookie; sessions are stateless JWTs and are not revoked on the server.
- **Reminders**: the water-reminder choice is saved, but no notification is sent.
- Not built (no design or backend): Reports, Account & security, Notifications, Connected apps,
  Subscription, exercise tracking, body measurements.
- Diary notes & mood are kept in the browser only.
