import { test, expect } from '../../../fixtures/pageFixtures';
import scrum4TestData from '../../../testdata/SCRUM-4.json';

const testData = scrum4TestData['SCRUM-4'].find((entry) => entry.tcId === 'TC-02');

test.describe('TC-02 — Reject empty credential fields with the login error', () => {
  test.beforeEach(async ({ loginPage }) => {
    await loginPage.open();
  });

  test(
    'SCRUM-4 TC-02 — Reject empty credential fields with the login error @regression @SCRUM-4 @TC-02',
    async ({ loginPage }) => {
      if (!testData) {
        throw new Error('TC-02 test data is missing from testdata/SCRUM-4.json');
      }

      await test.step('Leave the username and password fields empty', async () => {
        await loginPage.enterCredentials(testData.username, testData.password);
      });

      await test.step('Click the Login button', async () => {
        await loginPage.submit();
      });

      await test.step('Verify login submission is prevented with the exact error', async () => {
        await expect(loginPage.loginError).toHaveText(testData.expectedError);
      });
    },
  );
});
