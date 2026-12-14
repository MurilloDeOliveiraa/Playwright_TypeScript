import { test, expect } from '../../fixtures/baseTest';
import { Products } from '../../testData/products';
import { CheckoutData, TAX_RATE } from '../../testData/checkoutData';
import { round2 } from '../../utils/price';

test.describe('Checkout', () => {
  test('should complete a purchase end to end', { tag: ['@smoke', '@e2e'] }, async ({ loggedInInventory, cartPage, checkoutPage, page }) => {
    await loggedInInventory.addToCart(Products.backpack.name);
    await loggedInInventory.header.openCart();
    await cartPage.checkout();

    await checkoutPage.fillInformation(CheckoutData.valid);
    await expect(page).toHaveURL(/checkout-step-two/);
    await checkoutPage.finish();

    await expect(page).toHaveURL(/checkout-complete/);
    await expect(checkoutPage.confirmationHeader).toHaveText('Thank you for your order!');
    await expect(checkoutPage.header.cartBadge).toBeHidden();
  });

  test('should calculate subtotal, tax and total', { tag: ['@regression', '@e2e'] }, async ({ loggedInInventory, cartPage, checkoutPage }) => {
    const chosen = [Products.backpack, Products.bikeLight, Products.boltTShirt];
    for (const product of chosen) await loggedInInventory.addToCart(product.name);
    await loggedInInventory.header.openCart();
    await cartPage.checkout();
    await checkoutPage.fillInformation(CheckoutData.valid);

    const expectedSubtotal = round2(chosen.reduce((sum, p) => sum + p.price, 0));
    const expectedTax = round2(expectedSubtotal * TAX_RATE);

    await expect(checkoutPage.summaryItems).toHaveCount(chosen.length);
    expect(await checkoutPage.getSubtotal()).toBe(expectedSubtotal);
    expect(await checkoutPage.getTax()).toBe(expectedTax);
    expect(await checkoutPage.getTotal()).toBe(round2(expectedSubtotal + expectedTax));
  });

  test('should go back to the list after the purchase', { tag: '@regression' }, async ({ loggedInInventory, cartPage, checkoutPage, page }) => {
    await loggedInInventory.addToCart(Products.onesie.name);
    await loggedInInventory.header.openCart();
    await cartPage.checkout();
    await checkoutPage.fillInformation(CheckoutData.valid);
    await checkoutPage.finish();
    await checkoutPage.backHomeButton.click();
    await expect(page).toHaveURL(/inventory\.html/);
  });

  test('cancel on the information step should return to the cart', { tag: '@regression' }, async ({ loggedInInventory, cartPage, checkoutPage, page }) => {
    await loggedInInventory.addToCart(Products.backpack.name);
    await loggedInInventory.header.openCart();
    await cartPage.checkout();
    await checkoutPage.cancelButton.click();
    await expect(page).toHaveURL(/cart\.html/);
    await expect(cartPage.items).toHaveCount(1);
  });

  const missingField = [
    { field: 'First Name', data: { lastName: 'Oliveira', postalCode: '12345' }, message: 'First Name is required' },
    { field: 'Last Name', data: { firstName: 'Murillo', postalCode: '12345' }, message: 'Last Name is required' },
    { field: 'Postal Code', data: { firstName: 'Murillo', lastName: 'Oliveira' }, message: 'Postal Code is required' },
  ];

  for (const { field, data, message } of missingField) {
    test(`should require ${field}`, { tag: '@regression' }, async ({ loggedInInventory, cartPage, checkoutPage, page }) => {
      await loggedInInventory.addToCart(Products.backpack.name);
      await loggedInInventory.header.openCart();
      await cartPage.checkout();

      await checkoutPage.fillInformation(data);

      await expect(checkoutPage.errorMessage).toContainText(message);
      await expect(page).toHaveURL(/checkout-step-one/);
    });
  }
});
