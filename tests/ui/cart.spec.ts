import { test, expect } from '../../fixtures/baseTest';
import { Products } from '../../testData/products';

test.describe('Cart', () => {
  test('should show the products that were added', { tag: '@smoke' }, async ({ loggedInInventory, cartPage }) => {
    await loggedInInventory.addToCart(Products.backpack.name);
    await loggedInInventory.addToCart(Products.redTShirt.name);
    await loggedInInventory.header.openCart();

    expect((await cartPage.getProductNames()).sort()).toEqual([Products.backpack.name, Products.redTShirt.name].sort());
  });

  test('should be empty for a new session', { tag: '@regression' }, async ({ loggedInInventory, cartPage }) => {
    await loggedInInventory.header.openCart();
    await expect(cartPage.items).toHaveCount(0);
  });

  test('should remove a product', { tag: '@regression' }, async ({ loggedInInventory, cartPage }) => {
    await loggedInInventory.addToCart(Products.backpack.name);
    await loggedInInventory.addToCart(Products.bikeLight.name);
    await loggedInInventory.header.openCart();

    await cartPage.remove(Products.backpack.name);

    await expect(cartPage.items).toHaveCount(1);
    expect(await cartPage.getProductNames()).toEqual([Products.bikeLight.name]);
    await expect(cartPage.header.cartBadge).toHaveText('1');
  });

  test('continue shopping should go back to the list', { tag: '@regression' }, async ({ loggedInInventory, cartPage, page }) => {
    await loggedInInventory.header.openCart();
    await cartPage.continueShoppingButton.click();
    await expect(page).toHaveURL(/inventory\.html/);
  });

  test('should keep the products after a page reload', { tag: '@regression' }, async ({ loggedInInventory, cartPage, page }) => {
    await loggedInInventory.addToCart(Products.onesie.name);
    await loggedInInventory.header.openCart();
    await page.reload();
    expect(await cartPage.getProductNames()).toEqual([Products.onesie.name]);
  });
});
