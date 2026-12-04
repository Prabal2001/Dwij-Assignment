import { expect, Locator, Page } from '@playwright/test';
import { parsePrice } from '../utils/price';

export class InventoryPage {
    readonly page: Page;
    readonly productList: Locator;
    readonly sortDropdown: Locator;
    readonly productPrices: Locator;
    readonly cartBadge: Locator;
    readonly cartLink: Locator;
    readonly inventoryitemName: Locator;

    constructor(page: Page) {
        this.page = page;
        this.productList = page.getByTestId('inventory-list');
        this.sortDropdown = page.getByTestId('product-sort-container');
        this.productPrices = page.getByTestId('inventory-item-price');
        this.cartBadge = page.getByTestId('shopping-cart-badge')
        this.cartLink = page.getByTestId('shopping-cart-link')
        this.inventoryitemName = page.getByTestId('inventory-item-name')
    }

    async expectLoaded(timeout?: number) {
        await expect(this.page).toHaveURL(/inventory\.html/, { timeout });
        await expect(this.productList).toBeVisible({ timeout });
    }

    async sortByPriceLowToHigh() {
        await this.sortDropdown.selectOption({ label: 'Price (low to high)' });
    }

    async sortByName(order: 'az' | 'za') {
        await this.sortDropdown.selectOption(order);
    }

    async getProductPrices() {
        const priceTexts = await this.productPrices.allTextContents();
        return priceTexts.map(parsePrice)
    }
    async getPriceOf(productName: string) {
        const priceText = await this.productCard(productName).getByTestId('inventory-item-price').innerText();
        return parsePrice(priceText)
    }
    async addToCart(productName: string) {
        await this.productCard(productName).getByRole('button', { name: 'Add to cart' }).click();
    }
    async openCart() {
        await this.cartLink.click();
    }
    private productCard(productName: string) {
        return this.page.getByTestId('inventory-item').filter({ hasText: productName })
    }
}

