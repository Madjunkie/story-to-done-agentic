import { test, expect } from '../../../fixtures/pageFixtures';
import scrum4TestData from '../../../testdata/SCRUM-4.json';

const testData = scrum4TestData['SCRUM-4'].find((entry) => entry.tcId === 'TC-03');

test.describe('TC-03 — Reject whitespace-only credential fields with the login error', () => {
  test.beforeEach(async ({ loginPage }) => {
    await loginPage.open();
  });

  test(
    'SCRUM-4 TC-03 — Reject whitespace-only credential fields with the login error @regression @SCRUM-4 @TC-03',
    async ({ loginPage }) => {
      if (!testData) {
        throw new Error('TC-03 test data is missing from testdata/SCRUM-4.json');
      }

      await test.step('Enter whitespace-only credentials and submit', async () => {
        await loginPage.enterCredentials(testData.username, testData.password);
        await loginPage.submit();
      });

      await test.step('Verify login submission is prevented with the exact error', async () => {
        await expect(loginPage.loginError).toHaveText(testData.expectedError);
      });
    },
  );
});
