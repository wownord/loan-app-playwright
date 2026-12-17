import { test as base } from '@playwright/test';
import { SmallLoanPage } from '../pages/small-loan-page';

export type LoanCalcMock = { status: number; body?: string };

type Fixtures = {
  // option: mocked answer of GET /api/loan-calc, set per test/describe with test.use()
  loanCalcMock: LoanCalcMock;
  // calculator page opened with the real backend
  smallLoanPage: SmallLoanPage;
  // calculator page prepared with the mocked backend (loanCalcMock) and opened
  mockedSmallLoanPage: SmallLoanPage;
};

export const test = base.extend<Fixtures>({
  loanCalcMock: [{ status: 200, body: JSON.stringify({ paymentAmountMonthly: 11.22 }) }, { option: true }],

  smallLoanPage: async ({ page }, use) => {
    const smallLoanPage = new SmallLoanPage(page);
    await smallLoanPage.open();
    await use(smallLoanPage);
  },

  mockedSmallLoanPage: async ({ page, loanCalcMock }, use) => {
    const smallLoanPage = new SmallLoanPage(page);
    // mock must be registered before the page sends the request
    await smallLoanPage.mockLoanCalc(loanCalcMock);
    await smallLoanPage.openAndWaitForCalculation();
    await use(smallLoanPage);
  },
});

export { expect } from '@playwright/test';
