import { BasePage } from './BasePage';

export class InventoryPage extends BasePage {
    protected readonly path = '/inventory.html';

    readonly productList = this.page.getByTestId('inventory-list');

    protected readonly readyIndicator = this.productList;
}