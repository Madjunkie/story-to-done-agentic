import { Locator, Page } from '@playwright/test';
import { BasePage } from './BasePage';

export class ScriptedQALoginPage extends BasePage {
  readonly username: Locator;
  readonly password: Locator;
  readonly signInButton: Locator;
  readonly loginError: Locator;

  constructor(page: Page) {
    super(page);
    this.username = page.getByRole('textbox', { name: 'Username' });
    this.password = page.getByRole('textbox', { name: 'Password' });
    this.signInButton = page.getByRole('button', { name: 'Sign In' });
    this.loginError = page.getByText('Oops! The credentials are incorrect.', { exact: true });
  }

  async open(): Promise<void> {
    await this.navigate('/home');
  }

  async enterCredentials(username: string, password: string): Promise<void> {
    await this.username.fill(username);
    await this.password.fill(password);
  }

  async submit(): Promise<void> {
    await this.signInButton.click();
  }
}
