import { test, expect } from '../fixtures/pages';
import { InventoryPage } from '../pages/InventoryPage';
import { users } from '../test-data/users';

test.describe('Product sorting', () => {
    test.beforeEach(async ({ loginPage, inventoryPage }) => {
        await loginPage.open();
        await loginPage.login(users.standard.username, users.standard.password);
        await inventoryPage.expectLoaded();
    });

    test('price low to high lists products in ascending order', async ({ inventoryPage }) => {
        await inventoryPage.sortByPriceLowToHigh();

        const prices = await inventoryPage.getProductPrices();
        const sortedPrices = [...prices].sort((a, b) => a - b);

        expect(prices.length, 'no product prices were displayed').toBeGreaterThan(0);
        expect(prices, 'prices are not in ascending order').toEqual(sortedPrices);
    });
    for (const order of ['az', 'za'] as const) {
        test(`sort by name ${order}`, async ({ inventoryPage }) => {
            await inventoryPage.sortByName(order);
            const names = await inventoryPage.inventoryitemName.allTextContents();
            const expected = [...names].sort();
            if (order === 'za') expected.reverse();
            expect(names).toEqual(expected)
        })
    }
});
