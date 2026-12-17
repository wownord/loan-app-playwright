import { test, expect } from '../fixtures/loan.fixture';

// The same checks as in loan-calc-mocks.spec.ts, but the page with mocks is prepared by fixtures.
const ERROR_TEXT = 'Oops, something went wrong';

test('real backend: default values are calculated (smallLoanPage fixture)', async ({
  smallLoanPage,
}) => {
  await smallLoanPage.expectValues(500, 12, '42.8 €');
  await expect(smallLoanPage.errorMessage).toBeHidden();
});

test.describe('mock 200 with correct body', () => {
  test.use({ loanCalcMock: { status: 200, body: JSON.stringify({ paymentAmountMonthly: 11.22 }) } });

  test('monthly payment from the response is shown', async ({ mockedSmallLoanPage }) => {
    await expect(mockedSmallLoanPage.monthlyPayment).toHaveText('11.22 €');
    await expect(mockedSmallLoanPage.errorMessage).toBeHidden();
  });

  test('"Apply Now" opens the login popup', async ({ mockedSmallLoanPage }) => {
    const loginPopup = await mockedSmallLoanPage.applyNow();
    await expect(loginPopup.usernameInput).toBeVisible();
  });
});

test.describe('mock 500 without body', () => {
  test.use({ loanCalcMock: { status: 500 } });

  test('error message is shown', async ({ mockedSmallLoanPage }) => {
    await expect(mockedSmallLoanPage.errorMessage).toBeVisible();
    await expect(mockedSmallLoanPage.errorMessage).toHaveText(ERROR_TEXT);
  });
});

test.describe('mock 200 with wrong key in body', () => {
  test.use({
    loanCalcMock: { status: 200, body: JSON.stringify({ paymentAmountMonthlyWrong: 11.22 }) },
  });

  // BUG: UI shows "undefined €" and no error (same bug as in loan-calc-mocks.spec.ts)
  test('error message is shown, no wrong payment', async ({ mockedSmallLoanPage }) => {
    test.fail();
    await expect(mockedSmallLoanPage.errorMessage).toBeVisible();
    await expect(mockedSmallLoanPage.monthlyPayment).not.toHaveText(/undefined|NaN/);
  });
});
