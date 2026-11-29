import { test } from '../fixtures/pages';
import { users } from '../test-data/users';

const SLOW_PAGE_TIMEOUT = 15_000;

test('performance glitch user sees the product list', async ({ loginPage, inventoryPage }) => {
    await loginPage.open();
    await loginPage.login(users.performanceGlitch.username, users.performanceGlitch.password);

    await inventoryPage.expectLoaded(SLOW_PAGE_TIMEOUT);
});