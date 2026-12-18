import { expect } from '@wdio/globals';
import { cents, freshApp } from '../screens/base.ts';
import { cart } from '../screens/cart.screen.ts';
import { catalog } from '../screens/catalog.screen.ts';
import { product } from '../screens/product.screen.ts';

describe('Cart', () => {
  beforeEach(async () => {
    await freshApp();
  });

  it('@smoke adds a product and shows the count on the cart badge', async () => {
    await expect(catalog.cartBadge()).not.toBeExisting();

    await catalog.openProduct(0);
    await product.addToCart();

    await expect(catalog.cartBadge()).toHaveText('1');
  });

  it('adds the chosen quantity and totals price × quantity', async () => {
    const { price } = await catalog.openProduct(0);
    await product.increase();
    await product.increase();
    await expect(product.quantity()).toHaveText('3');
    await product.addToCart();

    await catalog.openCart();

    await expect(cart.itemCount()).toHaveText('3 Items');
    const total = await cart.total().getText();
    expect(cents(total)).toBe(cents(price) * 3);
  });

  it('updates the count and total when quantity changes in the cart', async () => {
    const { price } = await catalog.openProduct(0);
    await product.addToCart();
    await catalog.openCart();

    await cart.increase();
    await expect(cart.itemCount()).toHaveText('2 Items');
    expect(cents(await cart.total().getText())).toBe(cents(price) * 2);

    await cart.decrease();
    await expect(cart.itemCount()).toHaveText('1 Items');
  });

  it('empties the cart when the only item is removed', async () => {
    await catalog.openProduct(0);
    await product.addToCart();
    await catalog.openCart();

    await cart.remove();

    await expect(cart.emptyMessage()).toBeDisplayed();
    await expect(catalog.cartBadge()).not.toBeExisting();
  });
});
