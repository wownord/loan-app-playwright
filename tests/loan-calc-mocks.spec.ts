import { test, expect } from '@playwright/test';
import { SmallLoanPage } from '../pages/small-loan-page';

// Component tests of the calculator with a mocked backend.
// API contract: GET /api/loan-calc?amount=<number>&period=<number>
//   200 -> {"paymentAmountMonthly": <number>}, UI shows "<number> €"
//   error -> UI shows "Oops, something went wrong"

const ERROR_TEXT = 'Oops, something went wrong';

let smallLoanPage: SmallLoanPage;

test.beforeEach(async ({ page }) => {
  smallLoanPage = new SmallLoanPage(page);
});

test('mock 200 with correct body: monthly payment from the response is shown', async () => {
  await smallLoanPage.mockLoanCalc({
    status: 200,
    body: JSON.stringify({ paymentAmountMonthly: 11.22 }),
  });

  await smallLoanPage.openAndWaitForCalculation();

  await expect(smallLoanPage.monthlyPayment).toHaveText('11.22 €');
  await expect(smallLoanPage.errorMessage).toBeHidden();
});

test('mock 500 without body: error message is shown', async () => {
  await smallLoanPage.mockLoanCalc({ status: 500 });

  await smallLoanPage.openAndWaitForCalculation();

  await expect(smallLoanPage.errorMessage).toBeVisible();
  await expect(smallLoanPage.errorMessage).toHaveText(ERROR_TEXT);
});

// BUG: with 200 and an empty body the UI shows "Monthly payment undefined €" and no error.
// Expected by contract: error message. test.fail() keeps CI green until the bug is fixed.
test('mock 200 without body: error message is shown', async () => {
  test.fail();
  await smallLoanPage.mockLoanCalc({ status: 200 });

  await smallLoanPage.openAndWaitForCalculation();

  await expect(smallLoanPage.errorMessage).toBeVisible();
  await expect(smallLoanPage.errorMessage).toHaveText(ERROR_TEXT);
  await expect(smallLoanPage.monthlyPayment).not.toHaveText(/undefined|NaN/);
});

// BUG: with 200 and a wrong key the UI shows "Monthly payment undefined €" and no error.
// Expected by contract: error message, no "undefined" payment.
test('mock 200 with wrong key in body: error message is shown, no wrong payment', async () => {
  test.fail();
  await smallLoanPage.mockLoanCalc({
    status: 200,
    body: JSON.stringify({ paymentAmountMonthlyWrong: 11.22 }),
  });

  await smallLoanPage.openAndWaitForCalculation();

  await expect(smallLoanPage.errorMessage).toBeVisible();
  await expect(smallLoanPage.errorMessage).toHaveText(ERROR_TEXT);
  await expect(smallLoanPage.monthlyPayment).not.toHaveText(/undefined|NaN/);
});
