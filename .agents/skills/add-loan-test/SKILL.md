---
name: add-loan-test
description: Adds a Playwright test to the loan app project (https://loan-app.tallinn-learning.ee). Use when asked to add or extend a UI test or a test with a mocked backend response for the calculator, login popup or Loan Details page.
---

# Add a Playwright test to the loan app project

## When to use

- A new UI scenario has to be automated for the loan app.
- A frontend reaction to a backend answer has to be checked with a mock
  (error codes, empty body, wrong JSON keys, delays).

Do not use it for API-only tests or for changes in the application code.

## 1. Study the project first

1. Read `playwright.config.ts`: `baseURL`, projects (browsers), retries, reporter.
2. Read the page objects in `pages/`:
   - `small-loan-page.ts` — calculator, `mockLoanCalc()`, `openAndWaitForCalculation()`;
   - `login-popup.ts` — login popup;
   - `loan-details-page.ts` — Loan Details page.
3. Read the existing tests in `tests/` and follow their style: page object methods in tests,
   locators only in page objects, `data-testid` locators, no fixed `waitForTimeout`.
4. Reuse existing locators and methods. Add a new locator or method to the page object only
   when it does not exist yet.

## 2. Clarify the scenario

- Write down the steps and the expected result before writing code.
- **Do not invent locators.** Take `data-testid` / roles only from the real page
  (DevTools HTML, `error-context.md` snapshots of a failed run). If the element is not known,
  stop and ask for the HTML.
- **Do not invent the expected behaviour.** Take it from the API contract, project materials
  or ask the teacher. If the real behaviour differs from the contract, report it as a bug.

## 3. Test with a mocked backend response

1. **Find the request and its contract.** Calculator request:
   `GET /api/loan-calc?amount=<number>&period=<number>`
   - 200 → `{"paymentAmountMonthly": <number>}` → UI shows `<number> €`
   - error → UI shows `id-small-loan-calculator-field-error` "Oops, something went wrong"
2. **Register the interception before the action that sends the request**
   (`page.goto`, filling the amount, changing the period):
   ```ts
   await smallLoanPage.mockLoanCalc({ status: 200, body: JSON.stringify({ paymentAmountMonthly: 11.22 }) });
   ```
   The route pattern is `SmallLoanPage.LOAN_CALC_ROUTE` (`**/api/loan-calc?amount=*&period=*`).
3. **Start waiting for the response before the action, await it after the action:**
   ```ts
   const responsePromise = page.waitForResponse(SmallLoanPage.LOAN_CALC_ROUTE); // no await
   await page.goto('small-loan');
   await responsePromise;
   ```
   For page load use `smallLoanPage.openAndWaitForCalculation()`, which does exactly this.
4. **Prepare the response:** `status`, `contentType: 'application/json'`, `body` as a string
   (`JSON.stringify(...)`); empty string for "no body".
5. **Check the UI after the response:** monthly payment text, error message visible / hidden,
   no `undefined` / `NaN` in the UI.
6. If the app does not follow the contract, keep the expected (contract) assertions, mark the
   test with `test.fail()` and add a `// BUG:` comment with the actual behaviour.

## 4. Run and review

1. Run the new test: `npx playwright test tests/<file>.spec.ts --project=chromium --reporter=line`.
2. Run the whole suite: `npm test`.
3. Review the diff: only the needed page object changes, no duplicated locators, no hardcoded waits.
4. Report: what was added, test results, found bugs. Update this skill if something was missing.
