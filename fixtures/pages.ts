import { test as base } from '@playwright/test';
import { LoginPage } from '../pages/LoginPage';
import { InventoryPage } from '../pages/InventoryPage';

type PageObjects = {
    loginPage: LoginPage;
    inventoryPage: InventoryPage;
};

export const test = base.extend<PageObjects>({
    loginPage: async ({ page }, use) => use(new LoginPage(page)),
    inventoryPage: async ({ page }, use) => use(new InventoryPage(page)),
});

export { expect } from '@playwright/test';