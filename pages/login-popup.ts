import { expect, Locator, Page } from '@playwright/test';
import { LoanDetailsPage } from './loan-details-page';

// Login popup opened by "Apply Now". Any username and password are accepted.
export class LoginPopup {
  readonly page: Page;
  readonly title: Locator;
  readonly usernameInput: Locator;
  readonly passwordInput: Locator;
  readonly continueButton: Locator;
  readonly closeButton: Locator;

  constructor(page: Page) {
    this.page = page;
    this.title = page.getByRole('heading', { name: 'Login' });
    this.usernameInput = page.getByTestId('login-popup-username-input');
    this.passwordInput = page.getByTestId('login-popup-password-input');
    this.continueButton = page.getByTestId('login-popup-continue-button');
    this.closeButton = page.getByTestId('login-popup-close-button');
  }

  async expectIsOpened(): Promise<void> {
    await expect(this.title).toBeVisible();
    await expect(this.usernameInput).toBeVisible();
    await expect(this.passwordInput).toBeVisible();
    // close button "×" is in the DOM, but Playwright reports it as hidden (CSS), so only check it exists
    await expect(this.closeButton).toBeAttached();
    // "Continue" is disabled until credentials are entered
    await expect(this.continueButton).toBeDisabled();
  }

  async login(username: string, password: string): Promise<LoanDetailsPage> {
    await this.usernameInput.fill(username);
    await this.passwordInput.fill(password);
    await expect(this.continueButton).toBeEnabled();
    await this.continueButton.click();
    return new LoanDetailsPage(this.page);
  }
}
