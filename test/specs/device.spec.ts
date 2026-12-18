/**
 * Device-level behaviour: what happens when Android itself gets involved.
 *
 * The app declares no deep links in any release, and it locks the screen to portrait, so
 * neither can be tested; these cover the lifecycle and navigation risks instead.
 */
import { expect } from '@wdio/globals';
import { APP_ID, freshApp } from '../screens/base.ts';
import { cart } from '../screens/cart.screen.ts';
import { catalog } from '../screens/catalog.screen.ts';
import { product } from '../screens/product.screen.ts';

describe('Device and lifecycle', () => {
  beforeEach(async () => {
    await freshApp();
  });

  it('keeps the cart when the app goes to the background and comes back', async () => {
    await catalog.openProduct(0);
    await product.addToCart();

    await driver.execute('mobile: backgroundApp', { seconds: 3 });

    await expect(catalog.cartBadge()).toHaveText('1');
  });

  it('KNOWN ISSUE: the cart is lost when the app is stopped and relaunched', async () => {
    await catalog.openProduct(0);
    await product.addToCart();
    await expect(catalog.cartBadge()).toHaveText('1');

    await driver.execute('mobile: terminateApp', { appId: APP_ID });
    await driver.execute('mobile: activateApp', { appId: APP_ID });
    await expect(catalog.list()).toBeDisplayed();

    // Characterisation test: the cart lives only in memory. If the app starts saving it,
    // this fails and the README's findings need updating.
    await expect(catalog.cartBadge()).not.toBeExisting();
  });

  it('the Android back button returns from product details to the catalog', async () => {
    await catalog.openProduct(0);
    await expect(product.title()).toBeDisplayed();

    await driver.back();

    await expect(catalog.list()).toBeDisplayed();
  });

  it('the Android back button leaves the cart contents intact', async () => {
    await catalog.openProduct(0);
    await product.increase();
    await product.addToCart();
    await catalog.openCart();
    await expect(cart.itemCount()).toHaveText('2 Items');

    await driver.back();

    await expect(catalog.cartBadge()).toHaveText('2');
  });
});
