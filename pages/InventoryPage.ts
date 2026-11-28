import { expect, Locator, Page } from '@playwright/test';

export class InventoryPage {
    readonly page: Page;
    readonly productList: Locator;
    readonly sortDropdown: Locator;
    readonly productPrices: Locator;

    constructor(page: Page) {
        this.page = page;
        this.productList = page.getByTestId('inventory-list');
        this.sortDropdown = page.getByTestId('product-sort-container');
        this.productPrices = page.getByTestId('inventory-item-price');
    }

    async expectLoaded() {
        await expect(this.page).toHaveURL(/inventory\.html/);
        await expect(this.productList).toBeVisible();
    }

    async sortByPriceLowToHigh() {
        await this.sortDropdown.selectOption({ label: 'Price (low to high)' });
    }

    async getProductPrices() {
        const priceTexts = await this.productPrices.allTextContents();
        return priceTexts.map((text) => parseFloat(text.replace('$', '')));
    }
}
