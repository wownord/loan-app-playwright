# Loan app — Playwright UI tests

Automated UI tests for the training application
[Loan app](https://loan-app.tallinn-learning.ee/small-loan), written with
[Playwright](https://playwright.dev/) and TypeScript using the **Page Object Model**.

## Critical path scenarios

| # | Scenario | Test |
|---|----------|------|
| 1 | Open the calculator and check default amount (500), period (12) and monthly payment (42.8 €) | `tests/loan-critical-path.spec.ts` |
| 2 | Change the loan amount and check that the monthly payment is recalculated | `tests/loan-critical-path.spec.ts` |
| 3 | Click **Apply Now** and check that the login form is opened | `tests/loan-critical-path.spec.ts` |
| 4 | Enter credentials and check that the **Loan Details** page is opened | `tests/loan-critical-path.spec.ts` |

## Project structure

```
pages/
  small-loan-page.ts     calculator: amount, period, monthly payment, Apply Now
  login-popup.ts         login form opened by Apply Now
  loan-details-page.ts   Loan Details page after login
tests/
  loan-critical-path.spec.ts
playwright.config.ts     baseURL, browsers (Chromium, Firefox, WebKit), reporter
.github/workflows/playwright.yml   CI pipeline
PROMPTS.md               prompts used while working with the AI agent
```

Page objects contain all locators (`data-testid` attributes of the app) and actions;
tests only call page object methods and check results.

## How to run

Requirements: Node.js 18+ and npm.

```bash
# 1. install dependencies
npm ci

# 2. install Playwright browsers
npx playwright install --with-deps

# 3. run all tests (Chromium, Firefox, WebKit)
npm test

# run only in Chromium / with a visible browser
npm run test:chromium
npm run test:headed

# open the HTML report of the last run
npm run report
```

## CI

GitHub Actions (`.github/workflows/playwright.yml`) runs all tests on every push and pull request
to `main` and uploads the HTML report as an artifact.
