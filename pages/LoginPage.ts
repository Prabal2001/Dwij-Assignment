import { BasePage } from './BasePage';
import type { User } from '../test-data/users';

export class LoginPage extends BasePage {
    protected readonly path = '/';

    readonly usernameInput = this.page.getByTestId('username');
    readonly passwordInput = this.page.getByTestId('password');
    readonly loginButton = this.page.getByTestId('login-button');
    readonly errorMessage = this.page.getByTestId('error');

    protected readonly readyIndicator = this.loginButton;

    async loginAs({ username, password }: User): Promise<void> {
        await this.usernameInput.fill(username);
        await this.passwordInput.fill(password);
        await this.loginButton.click();
    }
}