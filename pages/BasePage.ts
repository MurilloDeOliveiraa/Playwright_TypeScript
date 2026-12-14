import { Page } from '@playwright/test';

export abstract class BasePage {
  /** Path (relative to baseURL) that identifies the page. */
  protected abstract readonly path: string;

  constructor(protected readonly page: Page) {}

  async goto(): Promise<void> {
    await this.page.goto(this.path);
  }
}
