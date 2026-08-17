# Restful Booker API Automation Framework

A production-style API test automation framework for the [Restful Booker API](https://restful-booker.herokuapp.com) ([docs](https://restful-booker.herokuapp.com/apidoc/index.html)), built with **Playwright**, **TypeScript** and **Cucumber (BDD)**.

## Overview

The suite drives Restful Booker's health, authentication and booking endpoints through business-readable Gherkin scenarios. Every technical concern — HTTP requests, headers, authentication, schema validation, logging — lives in a typed framework layer underneath the feature files, so scenarios read like requirements, not code.

```
Feature (.feature)
   ↓
Step Definitions (thin, business-readable)
   ↓
Service Layer (AuthService / BookingService / HealthService)
   ↓
ApiClient (generic get/post/put/patch/delete)
   ↓
Playwright APIRequestContext
```

## Prerequisites

- Node.js 18+
- npm

## Installation

```bash
npm install
```

## Environment Setup

```bash
cp .env.example .env
```

Then fill in the values (Restful Booker's public demo credentials are used by default):

| Variable       | Description                                   |
|----------------|------------------------------------------------|
| `ENV`          | Logical environment name (e.g. `qa`, `staging`) |
| `BASE_URL`     | API base URL                                    |
| `API_USERNAME` | Username used to obtain an auth token           |
| `API_PASSWORD` | Password used to obtain an auth token           |
| `API_TIMEOUT`  | Request timeout in milliseconds                 |
| `LOG_LEVEL`    | `error` \| `warn` \| `info` \| `debug`          |

Missing or invalid required variables cause the suite to fail immediately with a `ConfigurationError` naming what's missing — see `src/config/config.ts`.

## Running Tests

```bash
npm test               # everything
npm run test:smoke     # @smoke tagged scenarios — one per endpoint, fast confidence check
npm run test:regression# @regression tagged scenarios — full positive/negative coverage
npm run test:auth      # @auth tagged scenarios
npm run test:booking   # @booking tagged scenarios
```

Other useful scripts: `npm run typecheck`, `npm run lint`, `npm run format`, `npm run security:scan` (see [Security](#security)).

`cucumber.js` defines `default`, `smoke` and `regression` profiles. Tags can also be combined ad hoc, e.g. `npx cucumber-js --tags "@booking and @negative"`.

## Reports

Every run writes three formats to `reports/` (gitignored — regenerated per run, safe for CI to publish as an artifact):

- `reports/cucumber-report.html` — human-readable report
- `reports/cucumber-report.json` — machine-readable source of truth
- `reports/junit-report.xml` — for CI test-result integrations

Run `npm run report` to print the path to the HTML report. Failed scenarios get a JSON attachment with the last request/response (status, sanitized headers, sanitized body, duration) to speed up debugging — tokens, passwords and cookies are always masked, in both logs and reports.

## Project Structure

```
features/                        Business-readable Gherkin scenarios
  health/health.feature
  auth/auth.feature
  booking/
    create-booking.feature
    get-booking.feature
    get-booking-ids.feature
    update-booking.feature
    partial-update-booking.feature
    delete-booking.feature

src/
  api/
    clients/api-client.ts        Generic get/post/put/patch/delete over APIRequestContext
    endpoints/endpoints.ts       Single source of truth for API paths
    services/                    Domain services: AuthService, BookingService, HealthService
    models/                      TypeScript interfaces for requests/responses
    schemas/                     Zod contract schemas
  config/config.ts               Typed, validated environment configuration
  core/
    api-response.ts              ApiResponse<T> wrapper (status, headers, body, duration)
    header.factory.ts            Centralized header construction (incl. auth cookie)
    token-manager.ts             Per-scenario token memoization
    assertions.ts                Small set of reusable, generic assertions
    errors.ts                    ConfigurationError, ApiRequestError, SchemaValidationError, AuthenticationError
  data/booking.factory.ts        BookingBuilder + BookingFactory (Faker-backed test data)
  hooks/hooks.ts                 Before/After: context setup, cleanup, failure attachments
  step-definitions/              Thin Cucumber steps, one file per feature area
  utils/
    date.utils.ts                Relative date generation (never a fixed, staling date)
    logger.ts                    Level-aware console logger
    sanitizer.ts                 Masks passwords/tokens/cookies before they're logged
  world/api-world.ts             Per-scenario state (ApiWorld)

.github/workflows/api-tests.yml  CI pipeline
reports/                         Generated test reports (gitignored)
```

## Design Notes

**Authentication / token lifecycle.** `TokenManager` memoizes one token per instance. A fresh `TokenManager` is created per scenario inside the `Before` hook and lives only on that scenario's `ApiWorld` — never at module scope. This means authenticated calls within a scenario reuse one token (no redundant `/auth` calls before every request), while parallel scenarios/workers never share mutable state and can never race on a token. `BookingService` write methods accept an optional token override (`undefined` → cached token, `null` → no auth header, explicit string → that exact token) so negative auth scenarios reuse the same service methods instead of duplicating request logic.

**Response handling.** `ApiClient` never throws on non-2xx responses — it returns an `ApiResponse<T>` so tests can assert expected negative behavior. It only throws `ApiRequestError` for genuine infrastructure failures (network errors, timeouts).

**Test independence & cleanup.** Every scenario that needs a booking creates its own via `Given a booking exists` (or a more specific variant) — nothing depends on execution order or another scenario's data. Booking IDs created during a scenario are tracked on `ApiWorld.createdBookingIds` and deleted in the `After` hook; cleanup failures are logged but never overwrite the scenario's actual pass/fail result.

**Restful Booker's known quirks.** The live API doesn't always behave like an idealized REST service — e.g. `POST /booking` returns `500` for missing required fields rather than `400`, coerces an invalid `totalprice` type to `null` and still returns `200`, `PUT`/`DELETE` on a non-existent booking returns `405` rather than `404`, and a successful `DELETE` returns `201` with the body `Created`. These behaviors were verified against the live API and are captured explicitly in the relevant `.feature` files (see the `@negative` scenarios and their comments) rather than papered over with idealized assumptions.

## Adding a New API

Example: adding a hypothetical `GET /room` endpoint.

1. **Endpoint** — add it to `src/api/endpoints/endpoints.ts`:
   ```ts
   rooms: '/room',
   ```
2. **Model** — add the shape to `src/api/models/room.model.ts`.
3. **Schema** — add a Zod schema to `src/api/schemas/room.schema.ts`.
4. **Service method** — add `getRooms()` to a `RoomService` in `src/api/services/room.service.ts`, following the same constructor/`ApiClient` pattern as `BookingService`.
5. **Wire it into the World/hooks** — instantiate `RoomService` in `src/hooks/hooks.ts` and expose it on `ApiWorld`.
6. **Feature file** — add `features/room/get-rooms.feature` with business-readable scenarios.
7. **Step definitions** — add thin steps in `src/step-definitions/room.steps.ts` that call `this.roomService.getRooms()` and assert via `src/core/assertions.ts`.

No endpoint strings, headers, or auth logic need to be duplicated — every new API reuses `ApiClient`, `HeaderFactory` and `TokenManager` as-is.

## CI/CD

`.github/workflows/api-tests.yml` runs on push/PR: install → **secret scan** → typecheck → lint → `test:regression` → upload `reports/` as a build artifact. Credentials are read from `secrets.API_USERNAME` / `secrets.API_PASSWORD` — nothing is hard-coded in the workflow file.

## Security

- **`.env` is gitignored** and never committed; only `.env.example` (with Restful Booker's own public demo credentials) is tracked. If this framework is ever pointed at a real environment, put real credentials only in `.env` and rotate anything that's accidentally committed — removing it from a later commit does not remove it from git history.
- **Logs and reports never contain raw secrets.** `src/utils/sanitizer.ts` masks any field/header named `password`, `token`, `cookie`, or `authorization` (case-insensitively) before it reaches the console logger or a failed scenario's report attachment.
- **[secretlint](https://github.com/secretlint/secretlint) scans for leaked credentials in two places:**
  - A Husky `pre-commit` hook (`.husky/pre-commit`) runs `secretlint` against staged files and blocks the commit if it finds an AWS key, private key, GitHub/Slack/Stripe/npm token, basic-auth URL, etc. Hooks are installed automatically by `npm install` (via the `prepare` script).
  - CI runs `npm run security:scan` (full-repo scan) as a required step before typecheck/lint/tests.
  - Rules live in `.secretlintrc.json`; `.secretlintignore` excludes generated/vendored paths (`node_modules`, `reports`, `package-lock.json`, etc.) that aren't worth scanning.
  - Run it manually any time with `npm run security:scan`.
