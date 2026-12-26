import { test, expect } from '../../../fixtures/pageFixtures';
import scrum4TestData from '../../../testdata/SCRUM-4.json';

const testData = scrum4TestData['SCRUM-4'].find((entry) => entry.tcId === 'TC-01');

test.describe('TC-01 — Successful general admin login with valid credentials', () => {
  test.beforeEach(async ({ loginPage }) => {
    await loginPage.open();
  });

  test(
    'SCRUM-4 TC-01 — Successful general admin login with valid credentials @regression @SCRUM-4 @TC-01',
    async ({ loginPage, page }) => {
      if (!testData) {
        throw new Error('TC-01 test data is missing from testdata/SCRUM-4.json');
      }

      await test.step('Enter the approved general admin username and password', async () => {
        await loginPage.enterCredentials(testData.username, testData.password);
      });

      await test.step('Click the Login button', async () => {
        await loginPage.submit();
      });

      await test.step('Verify successful authentication and no login error', async () => {
        await expect(page).toHaveURL(testData.expectedUrl);
        await expect(loginPage.loginError).not.toBeVisible();
      });
    },
  );
});
