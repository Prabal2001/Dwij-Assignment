import { test, expect } from '../fixtures/pages';
import { loginScenarios } from '../test-data/login-scenarios';

test.describe('Login', () => {
    for (const scenario of loginScenarios) {
        test(scenario.title, async ({ loginPage, inventoryPage }) => {
            await loginPage.open();
            await loginPage.loginAs(scenario.user);

            if (scenario.outcome === 'success') {
                await inventoryPage.expectLoaded();
            } else {
                await expect(loginPage.errorMessage).toHaveText(scenario.errorMessage);
            }
        });
    }
});