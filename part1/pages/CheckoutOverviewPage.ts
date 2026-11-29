import { Locator, Page } from '@playwright/test';
import { parsePrice } from '../utils/price';

export class CheckoutOverviewPage {
    readonly page: Page;
    readonly itemTotalLabel: Locator;
    readonly taxLabel: Locator;
    readonly totalLabel: Locator;

    constructor(page: Page) {
        this.page = page;
        this.itemTotalLabel = page.getByTestId('subtotal-label');
        this.taxLabel = page.getByTestId('tax-label');
        this.totalLabel = page.getByTestId('total-label');
    }

    async getItemTotal() {
        return this.readAmount(this.itemTotalLabel);
    }

    async getTax() {
        return this.readAmount(this.taxLabel);
    }

    async getTotal() {
        return this.readAmount(this.totalLabel);
    }

    private async readAmount(label: Locator) {
        return parsePrice(await label.innerText());
    }
}