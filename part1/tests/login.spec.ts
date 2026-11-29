import { test, expect } from '../fixtures/pages';
import { loginScenarios } from '../test-data/users';

test.describe('Login', () => {
    for (const scenario of loginScenarios) {
        test(scenario.title, async ({ loginPage, inventoryPage }) => {
            await loginPage.open();
            await loginPage.login(scenario.username, scenario.password);

            if (scenario.expectedError) {
                await expect(loginPage.errorMessage).toHaveText(scenario.expectedError);
            } else {
                await inventoryPage.expectLoaded();
            }
        });
    }
});
