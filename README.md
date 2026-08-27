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

| Variable       | Description                                     |
| -------------- | ----------------------------------------------- |
| `ENV`          | Logical environment name (e.g. `qa`, `staging`) |
| `BASE_URL`     | API base URL                                    |
| `API_USERNAME` | Username used to obtain an auth token           |
| `API_PASSWORD` | Password used to obtain an auth token           |
| `API_TIMEOUT`  | Request timeout in milliseconds                 |
| `LOG_LEVEL`    | `error` \| `warn` \| `info` \| `debug`          |

Missing or invalid required variables cause the suite to fail immediately with a `ConfigurationError` naming what's missing — see `src/config/config.ts`.

## Running Tests

```bash
npm test                # everything (runs typecheck first)
npm run test:ci         # everything, with one retry — the profile CI uses
npm run test:parallel   # everything across 4 workers
npm run test:smoke      # @smoke tagged scenarios — one per endpoint, fast confidence check
npm run test:regression # @regression tagged scenarios — full positive/negative coverage
npm run test:auth       # @auth tagged scenarios
npm run test:booking    # @booking tagged scenarios
```

`npm run verify` runs the full local gate in one command: typecheck → lint → format check → secret scan → tests. Individual scripts (`npm run typecheck`, `npm run lint`, `npm run format`, `npm run format:check`, `npm run security:scan`) are available too.

`cucumber.js` defines `default`, `smoke`, `regression`, `ci`, `parallel`, and `report-demo` profiles. Tags can also be combined ad hoc, e.g. `npx cucumber-js --tags "@booking and @negative"`.

Note that `ts-node` runs in `transpileOnly` mode for speed, so a test run does not type-check on its own — that is why `npm test` is wired to run `npm run typecheck` first via `pretest`.

`test:smoke` and `test:regression` are deliberate subsets. Any gate that is meant to cover everything (CI included) runs the untagged suite, because a scenario carrying only one of the two tags would otherwise be skipped silently.

## Reports

Every run writes to `reports/`. Raw and timestamped artifacts are ignored, while the stable public report is tracked:

- `reports/cucumber-report.json` — machine-readable source of truth
- `reports/junit-report.xml` — for CI test-result integrations
- `reports/Report-DD-MM-YYYY-HH-MM-SS-mmm.html` — interactive HTML report (see below); the timestamp is UTC, and each run writes a new file rather than overwriting the previous one
- `reports/index.html` — latest publishable HTML report, tracked for GitHub Pages

Failed scenarios get a JSON attachment with the last request/response (status, sanitized headers, sanitized body, duration) to speed up debugging — tokens, passwords and cookies are always masked, in both logs and reports.

### HTML report

`npm run report` turns `reports/cucumber-report.json` into both a timestamped HTML file and `reports/index.html` — an interactive report (search, filters, per-scenario Gherkin step timelines) built on [`playwright-smart-reporter`](https://github.com/qa-gary-parker/playwright-smart-reporter). `npm test` and `npm run test:ci` generate it automatically (`posttest` / chained into the CI profile); the other `test:*` profiles don't, since they're meant to be fast — run `npm run report` afterwards if you want the HTML for one of those.

`npm run report:demo` runs three isolated synthetic scenarios and generates a report containing one passed, one failed, and one skipped result. These scenarios are tagged `@report-demo` and excluded from normal and CI profiles. Once GitHub Pages is configured to use GitHub Actions, the tracked report is published at [aubreyhuynh.github.io/Playwright_API_Cucumber](https://aubreyhuynh.github.io/Playwright_API_Cucumber/).

`playwright-smart-reporter` implements `@playwright/test`'s `Reporter` interface (`onBegin`/`onTestEnd`/`onEnd`, driven by that runner's own `TestCase`/`TestResult` objects), and this project's test _runner_ is Cucumber — Playwright is only used as the HTTP client (`APIRequestContext`). So instead of registering it as a `reporter` (which needs a real `@playwright/test` run to drive it), `src/reporting/generate-smart-report.ts` maps Cucumber's own JSON output into the shape the package's report expects and calls its HTML generator directly. That generator (and the icon set the theme menu uses) aren't part of the package's public API — only `.` and `./quarantine` are declared in its `package.json` `exports` — so `src/reporting/generate-smart-report.ts` resolves them by filesystem path instead of package specifier. This means it depends on the package's internal file layout, not just its public API: an upstream update could rename or restructure those internals without bumping a major version.

Upstream's live theme switcher ships nine choices (System, Light, Dark, Ocean, Sunset, Dracula, Cyberpunk, Forest, Rose), and treats "High Contrast" only as a static preset baked in at generation time rather than a runtime toggle. `src/reporting/smart-report-theme.ts` rewrites the generated menu/script/CSS so the report only offers **System, Light, Dark, and High Contrast**, all switchable at runtime, using upstream's own high-contrast color values (just re-scoped so they apply per-theme instead of unconditionally).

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
  reporting/                     Cucumber JSON -> playwright-smart-reporter HTML (see Reports)
    generate-smart-report.ts     Entry point (npm run report)
    map-cucumber-to-smart-report.ts  Cucumber JSON -> the reporter's TestResultData shape
    smart-report-theme.ts        Restricts the theme menu to System/Light/Dark/High Contrast
    cucumber-report.types.ts     Minimal types for Cucumber's --format json output
  step-definitions/              Thin Cucumber steps, one file per feature area
  utils/
    date.utils.ts                Relative date generation (never a fixed, staling date)
    logger.ts                    Level-aware console logger
    sanitizer.ts                 Masks passwords/tokens/cookies before they're logged
  world/api-world.ts             Per-scenario state (ApiWorld)

.github/workflows/api-tests.yml          CI pipeline
.github/workflows/publish-api-report.yml GitHub Pages report deployment
reports/index.html                       Tracked publishable report
```

## Design Notes

**Authentication / token lifecycle.** `TokenManager` memoizes one token per instance. A fresh `TokenManager` is created per scenario inside the `Before` hook and lives only on that scenario's `ApiWorld` — never at module scope. This means authenticated calls within a scenario reuse one token (no redundant `/auth` calls before every request), while parallel scenarios/workers never share mutable state and can never race on a token. `BookingService` write methods accept an optional token override (`undefined` → cached token, `null` → no auth header, explicit string → that exact token) so negative auth scenarios reuse the same service methods instead of duplicating request logic.

**Response handling.** `ApiClient` never throws on non-2xx responses — it returns an `ApiResponse<T>` so tests can assert expected negative behavior. It only throws `ApiRequestError` for genuine infrastructure failures (network errors, timeouts).

**Test independence & cleanup.** Every scenario that needs a booking creates its own via `Given a booking exists` (or a more specific variant) — nothing depends on execution order or another scenario's data. Booking IDs created during a scenario are tracked on `ApiWorld.createdBookingIds` and deleted in the `After` hook; the cleanup `DELETE` status is checked, so a cleanup that silently failed is reported as a warning instead of being logged as a success. A scenario that deletes its own booking drops the ID via `ApiWorld.forgetBooking()` so cleanup never issues a second delete. Cleanup failures are logged but never overwrite the scenario's actual pass/fail result.

**"Does not exist" is created, not guessed.** `Given a booking ID that does not exist` creates a booking and immediately deletes it, then runs the scenario against that ID. A hard-coded "large" ID would be flaky: the public Restful Booker instance is shared, so any ID can be taken by another client at any time.

**Contract validation.** Every success response is validated against a Zod schema (`src/api/schemas/`) rather than cast to a TypeScript type — a cast asserts nothing at runtime. This includes prerequisite steps: `Given a booking exists` validates status and schema so a broken setup fails on the `Given` with a clear message instead of surfacing as a confusing assertion failure later. Where the API's real behavior does not fit the happy-path contract — a non-numeric `totalprice` coming back as `null` — that response gets its own model and schema (`CreateBookingWithDiscardedPriceResponse`) instead of loosening `Booking`.

**Failing on missing state.** Scenario state on `ApiWorld` is optional by nature, so steps read it through `require*()` accessors (`requireResponse()`, `requireBookingId()`, …) instead of non-null assertions (`!`). A missing prerequisite then fails with a sentence explaining what is missing rather than a bare `TypeError`.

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

`.github/workflows/api-tests.yml` runs on push/PR: install → **secret scan** → typecheck → lint → format check → `test:ci` (the whole suite, one retry) → upload `reports/` as a build artifact. Credentials are read from `secrets.API_USERNAME` / `secrets.API_PASSWORD` — nothing is hard-coded in the workflow file.

`.github/workflows/publish-api-report.yml` deploys `reports/index.html` to GitHub Pages whenever that file changes on `main`, and also supports manual dispatch.

Node is pinned to a major version rather than `lts/*` so the runtime cannot drift under the suite, and CI runs at `LOG_LEVEL=warn` to keep the output readable — a failing scenario still attaches its full request/response to the report.

## Security

- **`.env` is gitignored** and never committed; only `.env.example` (with Restful Booker's own public demo credentials) is tracked. If this framework is ever pointed at a real environment, put real credentials only in `.env` and rotate anything that's accidentally committed — removing it from a later commit does not remove it from git history.
- **Logs and reports never contain raw secrets.** `src/utils/sanitizer.ts` masks any field/header named `password`, `token`, `cookie`, or `authorization` (case-insensitively) before it reaches the console logger or a failed scenario's report attachment.
- **[secretlint](https://github.com/secretlint/secretlint) scans for leaked credentials in two places:**
  - A Husky `pre-commit` hook (`.husky/pre-commit`) runs `secretlint` against staged files and blocks the commit if it finds an AWS key, private key, GitHub/Slack/Stripe/npm token, basic-auth URL, etc. It also runs `prettier --check` on those same files, so the formatting gate CI enforces fails locally first. Hooks are installed automatically by `npm install` (via the `prepare` script).
  - CI runs `npm run security:scan` (full-repo scan) as a required step before typecheck/lint/tests.
  - Rules live in `.secretlintrc.json`; `.secretlintignore` excludes generated/vendored paths (`node_modules`, `reports`, `package-lock.json`, etc.) that aren't worth scanning.
  - Run it manually any time with `npm run security:scan`.
