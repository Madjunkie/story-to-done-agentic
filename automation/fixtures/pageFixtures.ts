import { test as base, expect } from '@playwright/test';
import { ScriptedQALoginPage } from '../pages/ScriptedQALoginPage';

type PageFixtures = {
  loginPage: ScriptedQALoginPage;
};

export const test = base.extend<PageFixtures>({
  loginPage: async ({ page }, use) => {
    await use(new ScriptedQALoginPage(page));
  },
});

export { expect };
