# Playwright + TypeScript — Sauce Demo E2E Suite

End-to-end test suite for the [Sauce Demo](https://www.saucedemo.com) web store, written with
**Playwright** and **TypeScript** using the **Page Object Model (POM)**.

I started this repo to keep my Playwright/TypeScript skills sharp and grew it into a small but
structured framework: clean page objects, custom fixtures, tagged suites, multi-browser runs and CI.

[![Playwright Tests](../../actions/workflows/playwright.yml/badge.svg)](../../actions/workflows/playwright.yml)

## What is covered

| Area | Spec | Examples |
| --- | --- | --- |
| Login & session | `tests/ui/login.spec.ts` | valid login, locked-out user, empty/wrong credentials, case sensitivity, closing the error, protected route redirect, logout |
| Inventory | `tests/ui/inventory.spec.ts` | product count, 4 sort options, price check per product, cart badge, product details, reset app state |
| Cart | `tests/ui/cart.spec.ts` | add/remove, empty cart, continue shopping, persistence after reload |
| Checkout (E2E) | `tests/e2e/checkout.spec.ts` | full purchase, subtotal/tax/total math, cancel, required-field validation (data-driven) |

## Project structure

```
├── fixtures/
│   └── baseTest.ts          # Custom `test` that injects page objects and a logged-in session
├── pages/                   # Page Object Model
│   ├── BasePage.ts          # Shared behaviour (goto)
│   ├── LoginPage.ts
│   ├── InventoryPage.ts
│   ├── ProductDetailsPage.ts
│   ├── CartPage.ts
│   ├── CheckoutPage.ts      # Info, overview and complete steps
│   ├── components/
│   │   └── HeaderComponent.ts  # Cart, menu, logout (reused by all pages)
│   └── index.ts
├── testData/                # Users, products and checkout data (no magic strings in specs)
├── utils/price.ts           # Small helpers for price parsing/rounding
├── tests/
│   ├── ui/                  # Page-level tests
│   └── e2e/                 # Full user journeys
├── playwright.config.ts
└── .github/workflows/playwright.yml
```

## Design decisions

- **Page objects expose actions, specs own the assertions.** Pages know *how* to interact; tests decide *what* to verify.
  The few `expect` helpers inside pages (e.g. `expectLoaded`) are only for "am I on the right page" checks.
- **Resilient locators.** `getByTestId` (configured to the site's `data-test` attribute) and `getByRole` instead of CSS/XPath.
- **Fixtures instead of `beforeEach` boilerplate.** Specs ask for `loggedInInventory`, `cartPage`, etc. and Playwright handles the lifecycle
  (a fresh, isolated browser context per test — tests never depend on each other).
- **Tags** (`@smoke`, `@regression`, `@e2e`) let CI or a developer run the slice they need.
- **Centralised test data** with typed objects; the data-driven checkout validation uses a simple table of cases.
- **Failure evidence.** Screenshots and video on failure, trace on first retry, HTML + JUnit reports on CI.

## Getting started

Requirements: Node.js 18+.

```bash
npm ci
npx playwright install        # downloads the browsers
npm test                      # runs everything on all browsers
```

### Useful scripts

| Command | What it does |
| --- | --- |
| `npm test` | Whole suite, all browser projects |
| `npm run test:chromium` | Whole suite on Chromium only (fastest) |
| `npm run test:smoke` | Only `@smoke` tests |
| `npm run test:regression` | Only `@regression` tests |
| `npm run test:e2e` | Only `@e2e` journeys |
| `npm run test:ui` | Playwright UI mode |
| `npm run test:headed` | Visible browser |
| `npm run typecheck` | TypeScript check, no emit |
| `npm run report` | Opens the last HTML report |

Run a single file or test:

```bash
npx playwright test tests/ui/login.spec.ts
npx playwright test -g "should calculate subtotal"
```

### Configuration

| Variable | Default | Purpose |
| --- | --- | --- |
| `BASE_URL` | `https://www.saucedemo.com` | Target environment |
| `CI` | – | When set: 2 retries, 2 workers, JUnit report, `forbidOnly` |

Browser projects: `chromium`, `firefox`, `webkit`, and `mobile-chrome` (Pixel 7, `@smoke` tests only).

## Continuous integration

GitHub Actions (`.github/workflows/playwright.yml`) runs on every push/PR to `main`:
type check, then the suite in parallel for Chromium, Firefox and WebKit. Reports and traces are uploaded as artifacts.

## Notes

- Sauce Demo is a public practice site, so all credentials in `testData/users.ts` are the publicly documented demo accounts.
- The `problem_user` and `performance_glitch_user` accounts are defined but intentionally not used yet — good candidates for the next tests.

## Author

Murillo Lopes de Oliveira
