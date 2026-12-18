import { expect } from '@wdio/globals';
import { cents, freshApp } from '../screens/base.ts';
import { catalog } from '../screens/catalog.screen.ts';
import type { SortOrder } from '../screens/catalog.screen.ts';
import { product } from '../screens/product.screen.ts';

const sorted = (values: string[], compare: (a: string, b: string) => number) =>
  [...values].sort(compare);
const byName = (a: string, b: string) => a.localeCompare(b, 'en');
const byPrice = (a: string, b: string) => cents(a) - cents(b);

describe('Catalog', () => {
  beforeEach(async () => {
    await freshApp();
  });

  const cases: [SortOrder, () => Promise<string[]>, (a: string, b: string) => number][] = [
    ['name-asc', () => catalog.visibleTitles(), byName],
    ['name-desc', () => catalog.visibleTitles(), (a, b) => byName(b, a)],
    ['price-asc', () => catalog.visiblePrices(), byPrice],
    ['price-desc', () => catalog.visiblePrices(), (a, b) => byPrice(b, a)],
  ];

  for (const [order, read, compare] of cases) {
    it(`sorts products by ${order.replace('-', ' ')}`, async () => {
      await catalog.sortBy(order);

      const values = await read();
      expect(values.length).toBeGreaterThan(1);
      expect(values).toEqual(sorted(values, compare));
    });
  }

  it('@smoke opens a product with the same name and price as in the catalog', async () => {
    const listed = await catalog.openProduct(0);

    await expect(product.title()).toHaveText(listed.title);
    await expect(product.price()).toHaveText(listed.price);
    await expect(product.quantity()).toHaveText('1');
  });

  it('scrolls down to the last product in the catalog', async () => {
    const last = catalog.scrollTo('Test.allTheThings() T-Shirt');

    await expect(last).toBeDisplayed();
  });
});
