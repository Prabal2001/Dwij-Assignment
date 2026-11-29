import { test, expect } from '../fixtures/pages'
import { users, customer } from '../test-data/users'

const FIRST_PRODUCT = 'Sauce Labs Backpack';
const SECOND_PRODUCT = 'Sauce Labs Bike Light';

test.describe('Checkout', () => {
    test.beforeEach(async ({ loginPage, inventoryPage }) => {
        await loginPage.open();
        await loginPage.login(users.standard.username, users.standard.password);
        await inventoryPage.expectLoaded();
    });

    test('overview shows correct item total and final total for two products', async ({
        inventoryPage,
        cartPage,
        checkoutInfoPage,
        checkoutOverviewPage,
    }) => {
        const firstPrice = await inventoryPage.getPriceOf(FIRST_PRODUCT);
        const secondPrice = await inventoryPage.getPriceOf(SECOND_PRODUCT);

        await inventoryPage.addToCart(FIRST_PRODUCT);
        await inventoryPage.addToCart(SECOND_PRODUCT);
        await expect(inventoryPage.cartBadge).toHaveText('2');

        await inventoryPage.openCart();
        await cartPage.checkout();
        await checkoutInfoPage.fillDetails(customer.firstName, customer.lastName, customer.postalCode);

        const itemTotal = await checkoutOverviewPage.getItemTotal();
        const tax = await checkoutOverviewPage.getTax();
        const total = await checkoutOverviewPage.getTotal();

        expect(itemTotal, 'item total should equal the sum of both product prices').toBeCloseTo(firstPrice + secondPrice, 2);
        expect(total, 'total should equal item total plus tax').toBeCloseTo(itemTotal + tax, 2);
    });
});
