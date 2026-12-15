import { test, expect } from '@playwright/test';
import { SmallLoanPage } from '../pages/small-loan-page';

const DEFAULT_AMOUNT = 500;
const DEFAULT_PERIOD = 12;
const DEFAULT_MONTHLY_PAYMENT = '42.8 €';

let smallLoanPage: SmallLoanPage;

test.beforeEach(async ({ page }) => {
  smallLoanPage = new SmallLoanPage(page);
  await smallLoanPage.open();
});

test('1. calculator shows default amount, period and monthly payment', async () => {
  await smallLoanPage.expectValues(DEFAULT_AMOUNT, DEFAULT_PERIOD, DEFAULT_MONTHLY_PAYMENT);
  await expect(smallLoanPage.applyNowButton).toBeVisible();
});

test('2. changing the amount recalculates the monthly payment', async () => {
  await smallLoanPage.setAmount(1000);

  await expect(smallLoanPage.amountSlider).toHaveValue('1000');
  await expect(smallLoanPage.monthlyPayment).not.toHaveText(DEFAULT_MONTHLY_PAYMENT);
  await expect(smallLoanPage.monthlyPayment).toHaveText(/^\d+(\.\d+)? €$/);
});

test('3. "Apply Now" opens the login form', async () => {
  const loginPopup = await smallLoanPage.applyNow();

  await loginPopup.expectIsOpened();
});

test('4. login opens the "Loan Details" page with the chosen loan', async ({ page }) => {
  const loginPopup = await smallLoanPage.applyNow();

  const loanDetailsPage = await loginPopup.login('testuser', 'testpassword');

  await loanDetailsPage.expectIsOpened();
  await loanDetailsPage.expectLoan('500 €', DEFAULT_MONTHLY_PAYMENT, '12 months');
  await expect(loanDetailsPage.fullName).toHaveValue('Name Surname');
  await expect(page.getByTestId('id-small-loan-calculator-field-amount')).toBeHidden();
});
