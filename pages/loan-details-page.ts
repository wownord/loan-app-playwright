import { expect, Locator, Page } from '@playwright/test';

// "Loan Details" page opened after login
export class LoanDetailsPage {
  readonly page: Page;
  readonly title: Locator;
  readonly amount: Locator;
  readonly monthlyPayment: Locator;
  readonly period: Locator;
  readonly fullName: Locator;
  readonly communicationLanguage: Locator;
  readonly continueButton: Locator;

  constructor(page: Page) {
    this.page = page;
    this.title = page.getByRole('heading', { name: 'Loan Details' });
    this.amount = page.getByTestId('final-page-amount');
    this.monthlyPayment = page.getByTestId('final-page-monthly-payment');
    this.period = page.getByTestId('final-page-period');
    this.fullName = page.getByTestId('final-page-full-name');
    this.communicationLanguage = page.getByTestId('final-page-communication-language');
    this.continueButton = page.getByTestId('final-page-continue-button');
  }

  async expectIsOpened(): Promise<void> {
    await expect(this.title).toBeVisible();
    await expect(this.fullName).toBeVisible();
    await expect(this.communicationLanguage).toBeVisible();
    await expect(this.continueButton).toBeVisible();
  }

  async expectLoan(amount: string, monthlyPayment: string, period: string): Promise<void> {
    await expect(this.amount).toHaveText(amount);
    await expect(this.monthlyPayment).toHaveText(monthlyPayment);
    await expect(this.period).toHaveText(period);
  }
}
