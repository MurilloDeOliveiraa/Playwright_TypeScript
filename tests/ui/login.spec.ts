import { test, expect } from '../../fixtures/baseTest';
import { Users } from '../../testData/users';

test.describe('Login', () => {
  test.beforeEach(async ({ loginPage }) => {
    await loginPage.goto();
  });

  test('should show the login form', { tag: '@smoke' }, async ({ loginPage, page }) => {
    await expect(page).toHaveTitle('Swag Labs');
    await expect(loginPage.usernameInput).toBeVisible();
    await expect(loginPage.passwordInput).toBeVisible();
    await expect(loginPage.loginButton).toBeEnabled();
  });

  test('standard user should log in', { tag: '@smoke' }, async ({ loginPage, inventoryPage }) => {
    await loginPage.login(Users.standard);
    await inventoryPage.expectLoaded();
  });

  test('locked out user should be blocked', { tag: '@regression' }, async ({ loginPage, page }) => {
    await loginPage.login(Users.lockedOut);
    await loginPage.expectError('this user has been locked out');
    await expect(page).not.toHaveURL(/inventory/);
  });

  test('should require a username', { tag: '@regression' }, async ({ loginPage }) => {
    await loginPage.login(Users.empty);
    await loginPage.expectError('Username is required');
  });

  test('should require a password', { tag: '@regression' }, async ({ loginPage }) => {
    await loginPage.login({ username: Users.standard.username, password: '' });
    await loginPage.expectError('Password is required');
  });

  test('should reject a wrong password', { tag: '@regression' }, async ({ loginPage }) => {
    await loginPage.login({ username: Users.standard.username, password: 'wrong_password' });
    await loginPage.expectError('Username and password do not match');
  });

  test('should be case sensitive on the username', { tag: '@regression' }, async ({ loginPage }) => {
    await loginPage.login({ username: 'STANDARD_USER', password: Users.standard.password });
    await loginPage.expectError('Username and password do not match');
  });

  test('should let the user close the error message', { tag: '@regression' }, async ({ loginPage }) => {
    await loginPage.login(Users.empty);
    await loginPage.dismissError();
    await expect(loginPage.errorMessage).toBeHidden();
  });

  test('should mask the password field', { tag: '@regression' }, async ({ loginPage }) => {
    await expect(loginPage.passwordInput).toHaveAttribute('type', 'password');
  });
});

test.describe('Session', () => {
  test('should send anonymous users back to login', { tag: '@regression' }, async ({ page, loginPage }) => {
    await page.goto('/inventory.html');
    await expect(page).toHaveURL('/');
    await loginPage.expectError("You can only access '/inventory.html' when you are logged in");
  });

  test('user should log out', { tag: '@smoke' }, async ({ loggedInInventory, loginPage, page }) => {
    await loggedInInventory.header.logout();
    await expect(page).toHaveURL('/');
    await expect(loginPage.loginButton).toBeVisible();
  });
});
