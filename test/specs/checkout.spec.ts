import { expect } from '@wdio/globals';
import { cents, freshApp } from '../screens/base.ts';
import { cart } from '../screens/cart.screen.ts';
import { catalog } from '../screens/catalog.screen.ts';
import { ADDRESS, address, CARD, complete, payment, review } from '../screens/checkout.screen.ts';
import { login, USERS } from '../screens/login.screen.ts';
import { product } from '../screens/product.screen.ts';

/** Delivery charge the app adds at review (DHL standard delivery). */
const DELIVERY_CENTS = 599;

/** Puts the first product in the cart and logs in at checkout; returns its price. */
async function startCheckout(): Promise<string> {
  const { price } = await catalog.openProduct(0);
  await product.addToCart();
  await catalog.openCart();
  await cart.checkout();
  await login.as(USERS.standard.username, USERS.standard.password);
  await expect(address.title()).toBeDisplayed();
  return price;
}

describe('Checkout', () => {
  beforeEach(async () => {
    await freshApp();
  });

  it('@smoke completes an order from cart to confirmation', async () => {
    const price = await startCheckout();

    await address.fill(ADDRESS);
    await address.toPayment();
    await payment.fill(CARD);
    await payment.toReview();

    await expect(review.title()).toBeDisplayed();
    expect(cents(await review.total().getText())).toBe(cents(price) + DELIVERY_CENTS);

    await review.placeOrder();
    await expect(complete.title()).toHaveText('Checkout Complete');
    await expect(complete.thankYou()).toHaveText('Thank you for your order');
  });

  it('lists every missing required address field', async () => {
    await startCheckout();

    await address.toPayment();

    await expect(address.error('fullName')).toHaveText('Please provide your full name.');
    await expect(address.error('address1')).toHaveText('Please provide your address.');
    await expect(address.error('city')).toHaveText('Please provide your city.');
    // The app's own copy: the only error message without a full stop.
    await expect(address.error('zip')).toHaveText('Please provide your zip');
    // Finding: the country message is cut off mid-sentence in the app (see README).
    await expect(address.error('country')).toHaveText('Please provide your');
    await expect(payment.title()).not.toBeExisting();
  });

  it('rejects an empty payment form field by field', async () => {
    await startCheckout();
    await address.fill(ADDRESS);
    await address.toPayment();

    await payment.toReview();

    for (const field of ['name', 'expirationDate', 'securityCode'] as const) {
      await expect(payment.error(field)).toHaveText('Value looks invalid.');
    }
    // Finding: the card number gets only an error icon, no message, so a screen-reader
    // user is not told what is wrong (see README).
    await expect(payment.cardNumberErrorIcon()).toBeDisplayed();
    await expect(review.title()).not.toBeExisting();
  });

  it('returns to the catalog with an empty cart after ordering', async () => {
    await startCheckout();
    await address.fill(ADDRESS);
    await address.toPayment();
    await payment.fill(CARD);
    await payment.toReview();
    await review.placeOrder();

    await complete.continueShopping();

    await expect(catalog.list()).toBeDisplayed();
    await expect(catalog.cartBadge()).not.toBeExisting();
  });
});
