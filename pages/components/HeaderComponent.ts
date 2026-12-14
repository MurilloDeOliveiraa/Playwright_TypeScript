import { Locator, Page, expect } from '@playwright/test';

/** Top bar + side menu, shared by every page after login. */
export class HeaderComponent {
  readonly cartLink: Locator;
  readonly cartBadge: Locator;
  readonly menuButton: Locator;
  readonly logoutLink: Locator;
  readonly resetLink: Locator;
  readonly pageTitle: Locator;

  constructor(private readonly page: Page) {
    this.cartLink = page.getByTestId('shopping-cart-link');
    this.cartBadge = page.getByTestId('shopping-cart-badge');
    this.menuButton = page.getByRole('button', { name: 'Open Menu' });
    this.logoutLink = page.getByTestId('logout-sidebar-link');
    this.resetLink = page.getByTestId('reset-sidebar-link');
    this.pageTitle = page.getByTestId('title');
  }

  async openCart(): Promise<void> {
    await this.cartLink.click();
    // The site is a single-page app: the URL changes before the new screen is drawn.
    await expect(this.pageTitle).toHaveText('Your Cart');
  }

  async logout(): Promise<void> {
    await this.menuButton.click();
    await this.logoutLink.click();
  }

  async resetAppState(): Promise<void> {
    await this.menuButton.click();
    await this.resetLink.click();
  }
}
