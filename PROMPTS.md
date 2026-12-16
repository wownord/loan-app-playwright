# Prompts used while working with the AI agent

The framework was created with an AI agent in chat mode. Below are the prompts in the order
they were used, and how the agent's results were checked.

## 1. Task

> Here is the next homework and the lecture. Read the lecture and do the homework according
> to the requirements. Application: https://loan-app.tallinn-learning.ee/small-loan
>
> Create from scratch a Playwright autotest framework for the loan application. Organise the
> code with the Page Object Model. Automate four critical path scenarios:
> 1. Open the calculator and check the default amount, period and monthly payment.
> 2. Change the loan amount and check that the monthly payment is recalculated.
> 3. Click Apply Now and check that the login form is opened.
> 4. Enter login data and check the transition to the Loan Details page.
>
> The repository must contain run instructions, a green GitHub Actions pipeline and this
> prompts file.

**Agent result:** asked for the page HTML instead of guessing locators, because only a few
`data-testid` values were known from the lecture slides.

## 2. Page markup as context

> Here is the outerHTML from DevTools of: (1) the calculator page after load,
> (2) the page with the Login popup opened after "Apply Now",
> (3) the Loan Details page after login.

**Agent result:** project created with `npm init playwright` (TypeScript, GitHub Actions
workflow), three page objects (`SmallLoanPage`, `LoginPopup`, `LoanDetailsPage`) using only
`data-testid` values from the provided HTML, four tests, README.

## 3. Tooling

> I use VS Code instead of WebStorm — just tell me what to do.

## Review of the agent's changes

- Every locator was compared with the HTML from DevTools; no invented selectors.
- Default values (500 / 12 / 42.8 €) and the Loan Details values (`500 €`, `42.8 €`,
  `12 months`, `Name Surname`) were checked against the real page.
- Monthly payment is calculated by the backend (`/api/loan-calc?amount=…&period=…`), so the
  page object waits for this response instead of using fixed timeouts.
- The tests were run in GitHub Actions; the result of the last run is green.

---

# Homework 21: mocks and the add-loan-test skill

## 4. Task

> Next homework and lecture. Finish the loan app work. Implement mocks for:
> 500 without body; 200 without body; 200 with a wrong key name.
> For each scenario check the UI behaviour (expected result from the contract).
> Start waiting for the response before the action that sends the request.
> Create a skill SKILL.md: when to use it, how to study tests, page objects and config;
> instructions for a mock test: find the request and the contract, register the interception
> before the request, prepare the response, check the UI, run the test.
> Don't invent locators or expected behaviour. Apply the skill to at least one scenario.

**Agent result:** asked for the HTML of the calculator with the error message, because the
error element was not in the previously provided markup.

## 5. Error state markup

> Here is the outerHTML of the calculator after entering amount 0 ("Oops, something went wrong").

**Agent result:** error locator `id-small-loan-calculator-field-error` added to `SmallLoanPage`,
plus `mockLoanCalc()` and `openAndWaitForCalculation()`; skill
`.agents/skills/add-loan-test/SKILL.md`; tests in `tests/loan-calc-mocks.spec.ts`
created following the skill (mock 200 correct body, 500 no body, 200 no body, 200 wrong key).

## 6. Local run

> (output of `npx playwright test tests/loan-calc-mocks.spec.ts --project=chromium`)
> 2 passed, 2 failed: "200 without body" and "200 with wrong key" — error element not found.

**Agent result:** read `error-context.md` snapshots of the failed tests: in both cases the UI
shows `Monthly payment undefined €` and no error message. This contradicts the contract, so the
expected assertions were kept, both tests were marked with `test.fail()` and `// BUG:` comments.
The skill got step 3.6 (what to do when the app does not follow the contract) and the hint to use
`error-context.md` snapshots as a source of real locators.

## Review of the agent's changes (homework 21)

- Route is registered before `page.goto`; `waitForResponse` is started before the action and
  awaited after it — no fixed timeouts.
- The only new locator (`id-small-loan-calculator-field-error`) was taken from the provided HTML.
- Existing critical path tests were run again together with the new ones.
