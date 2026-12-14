import { test, expect } from '../../fixtures/baseTest';
import { Products, TOTAL_PRODUCTS } from '../../testData/products';

test.describe('Inventory', () => {
  test('should list every product', { tag: '@smoke' }, async ({ loggedInInventory }) => {
    await expect(loggedInInventory.items).toHaveCount(TOTAL_PRODUCTS);
  });

  test('should sort by name A to Z', { tag: '@regression' }, async ({ loggedInInventory }) => {
    await loggedInInventory.sortBy('az');
    const names = await loggedInInventory.getProductNames();
    expect(names).toEqual([...names].sort());
  });

  test('should sort by name Z to A', { tag: '@regression' }, async ({ loggedInInventory }) => {
    await loggedInInventory.sortBy('za');
    const names = await loggedInInventory.getProductNames();
    expect(names).toEqual([...names].sort().reverse());
  });

  test('should sort by price low to high', { tag: '@regression' }, async ({ loggedInInventory }) => {
    await loggedInInventory.sortBy('lohi');
    const prices = await loggedInInventory.getProductPrices();
    expect(prices).toEqual([...prices].sort((a, b) => a - b));
  });

  test('should sort by price high to low', { tag: '@regression' }, async ({ loggedInInventory }) => {
    await loggedInInventory.sortBy('hilo');
    const prices = await loggedInInventory.getProductPrices();
    expect(prices).toEqual([...prices].sort((a, b) => b - a));
  });

  test('should show the expected price for each product', { tag: '@regression' }, async ({ loggedInInventory }) => {
    const names = await loggedInInventory.getProductNames();
    const prices = await loggedInInventory.getProductPrices();
    const actual = Object.fromEntries(names.map((name, i) => [name, prices[i]]));
    const expected = Object.fromEntries(Object.values(Products).map((p) => [p.name, p.price]));
    expect(actual).toEqual(expected);
  });

  test('should update the cart badge when adding and removing', { tag: '@smoke' }, async ({ loggedInInventory }) => {
    const { header } = loggedInInventory;
    await expect(header.cartBadge).toBeHidden();

    await loggedInInventory.addToCart(Products.backpack.name);
    await loggedInInventory.addToCart(Products.bikeLight.name);
    await expect(header.cartBadge).toHaveText('2');

    await loggedInInventory.removeFromCart(Products.backpack.name);
    await expect(header.cartBadge).toHaveText('1');

    await loggedInInventory.removeFromCart(Products.bikeLight.name);
    await expect(header.cartBadge).toBeHidden();
  });

  test('should open the product details', { tag: '@regression' }, async ({ loggedInInventory, productDetailsPage, page }) => {
    await loggedInInventory.openProduct(Products.fleeceJacket.name);
    await expect(page).toHaveURL(/inventory-item\.html\?id=/);
    await expect(productDetailsPage.name).toHaveText(Products.fleeceJacket.name);
    await expect(productDetailsPage.price).toHaveText(`$${Products.fleeceJacket.price}`);
    await expect(productDetailsPage.description).not.toBeEmpty();
  });

  test('should add from the details page and keep the state on the list', { tag: '@regression' }, async ({ loggedInInventory, productDetailsPage }) => {
    await loggedInInventory.openProduct(Products.onesie.name);
    await productDetailsPage.addToCartButton.click();
    await expect(productDetailsPage.removeButton).toBeVisible();
    await productDetailsPage.backButton.click();
    await expect(loggedInInventory.header.cartBadge).toHaveText('1');
  });

  test('reset app state should empty the cart', { tag: '@regression' }, async ({ loggedInInventory }) => {
    await loggedInInventory.addToCart(Products.backpack.name);
    await loggedInInventory.header.resetAppState();
    await expect(loggedInInventory.header.cartBadge).toBeHidden();
  });
});
