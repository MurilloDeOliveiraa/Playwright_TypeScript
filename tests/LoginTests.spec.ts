import { Page, test, expect, chromium, Browser, BrowserContext } from '@playwright/test';
import { LoginPage } from '../pages/LoginPage';
import { UserFactory } from '../testData/userFactory';

test.describe('Login Tests', () => {
  let page: Page;
  let browser: Browser;
  let context: BrowserContext;
  let loginPage: LoginPage;

  test.beforeEach(async () => {
    browser = await chromium.launch();
    context = await browser.newContext();
    page = await context.newPage();
    loginPage = new LoginPage(page);
    await loginPage.goToLoginPage();
  });

  test.afterEach(async () => {
    await browser.close();
  });

  test('Should load Login Page', async () => {
    await expect(page).toHaveURL('https://www.saucedemo.com');
  });

  test('Valid user should login', async () => {
    await loginPage.loginUser(UserFactory.validUser.username, UserFactory.validUser.password);
  });

  test('Empty user should not login', async () => {
    await loginPage.loginUser(UserFactory.emptyUser.username, UserFactory.emptyUser.password);
    await expect(loginPage.errorContainer).toBeVisible();
  });
});


