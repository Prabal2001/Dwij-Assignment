import { expect, type Locator, type Page } from '@playwright/test';

export abstract class BasePage {
    /** Path relative to baseURL, e.g. '/inventory.html'. */
    protected abstract readonly path: string;

    /** An element that is visible only once the page has finished rendering. */
    protected abstract readonly readyIndicator: Locator;

    constructor(protected readonly page: Page) { }

    async open(): Promise<void> {
        await this.page.goto(this.path);
        await this.expectLoaded();
    }

    async expectLoaded(): Promise<void> {
        await expect(this.page).toHaveURL(this.path);
        await expect(this.readyIndicator).toBeVisible();
    }
}