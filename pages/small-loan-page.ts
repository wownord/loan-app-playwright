import { expect, Locator, Page } from '@playwright/test';
import { LoginPopup } from './login-popup';

// Calculator page: https://loan-app.tallinn-learning.ee/small-loan
export class SmallLoanPage {
  readonly page: Page;
  readonly url = 'small-loan';
  readonly amountInput: Locator;
  readonly amountSlider: Locator;
  readonly periodSelect: Locator;
  readonly periodSlider: Locator;
  readonly monthlyPayment: Locator;
  readonly applyNowButton: Locator;
  readonly errorMessage: Locator;

  constructor(page: Page) {
    this.page = page;
    this.amountInput = page.getByTestId('id-small-loan-calculator-field-amount');
    this.amountSlider = page.getByTestId('id-small-loan-calculator-field-amount-slider');
    this.periodSelect = page.getByTestId('ib-small-loan-calculator-field-period');
    this.periodSlider = page.getByTestId('ib-small-loan-calculator-field-period-slider');
    this.monthlyPayment = page.getByTestId('ib-small-loan-calculator-field-monthlyPayment');
    this.applyNowButton = page.getByTestId('id-small-loan-calculator-field-apply');
    // shown only when the calculation request fails
    this.errorMessage = page.getByTestId('id-small-loan-calculator-field-error');
  }

  // open the page and wait until the default monthly payment is calculated by the backend
  async open(): Promise<void> {
    const calculation = this.waitForCalculation(500, 12);
    await this.page.goto(this.url);
    await calculation;
  }

  // URL pattern of the calculation request (used for mocks and waits)
  static readonly LOAN_CALC_ROUTE = '**/api/loan-calc?amount=*&period=*';

  // replace the backend answer for /api/loan-calc with a mocked response.
  // Must be called BEFORE the action that sends the request (page.goto, fill, ...)
  async mockLoanCalc(response: { status: number; body?: string }): Promise<void> {
    await this.page.route(SmallLoanPage.LOAN_CALC_ROUTE, async (route) => {
      await route.fulfill({
        status: response.status,
        contentType: 'application/json',
        body: response.body ?? '',
      });
    });
  }

  // open the page and wait for the (possibly mocked) calculation response, whatever its status
  async openAndWaitForCalculation(): Promise<void> {
    const responsePromise = this.page.waitForResponse(SmallLoanPage.LOAN_CALC_ROUTE);
    await this.page.goto(this.url);
    await responsePromise;
  }

  // backend request: /api/loan-calc?amount=<amount>&period=<period>
  waitForCalculation(amount: number, period: number): Promise<unknown> {
    return this.page.waitForResponse(
      (response) =>
        response.url().includes('/api/loan-calc') &&
        response.url().includes(`amount=${amount}`) &&
        response.url().includes(`period=${period}`) &&
        response.ok(),
    );
  }

  async setAmount(amount: number, period = 12): Promise<void> {
    const calculation = this.waitForCalculation(amount, period);
    await this.amountInput.fill(String(amount));
    await calculation;
  }

  async getMonthlyPayment(): Promise<string> {
    return (await this.monthlyPayment.textContent()) ?? '';
  }

  async expectValues(amount: number, period: number, monthlyPayment: string): Promise<void> {
    await expect(this.amountInput).toHaveValue(String(amount));
    await expect(this.amountSlider).toHaveValue(String(amount));
    await expect(this.periodSelect).toHaveValue(String(period));
    await expect(this.periodSlider).toHaveValue(String(period));
    await expect(this.monthlyPayment).toHaveText(monthlyPayment);
  }

  async applyNow(): Promise<LoginPopup> {
    await this.applyNowButton.click();
    return new LoginPopup(this.page);
  }
}
