
import { Locator, Page } from '@playwright/test'
export class CartPage {
    readonly page: Page;
    readonly checkoutButton: Locator;

    constructor(page: Page) {
        this.page = page;
        this.checkoutButton = page.getByTestId('checkout')
    }

    async checkout() {
        await this.checkoutButton.click()
    }
}