import { allById, byDesc, byId } from './base.ts';

export type SortOrder = 'name-asc' | 'name-desc' | 'price-asc' | 'price-desc';

const SORT_OPTIONS: Record<SortOrder, string> = {
  'name-asc': 'Ascending order by name',
  'name-desc': 'Descending order by name',
  'price-asc': 'Ascending order by price',
  'price-desc': 'Descending order by price',
};

export const catalog = {
  list: () => byDesc('Displays all products of catalog'),
  cartBadge: () => byId('cartTV'),
  openCart: () => byDesc('View cart').click(),

  /** Titles and prices of the products currently on screen, in order. */
  // WebdriverIO's element-array map is async: it already returns Promise<string[]>.
  visibleTitles: (): Promise<string[]> => allById('titleTV').map((e) => e.getText()),
  visiblePrices: (): Promise<string[]> => allById('priceTV').map((e) => e.getText()),

  async sortBy(order: SortOrder): Promise<void> {
    await byId('sortIV').click();
    await byDesc(SORT_OPTIONS[order]).click();
  },

  async openProduct(index = 0): Promise<{ title: string; price: string }> {
    const title = await (await allById('titleTV'))[index]?.getText();
    const price = await (await allById('priceTV'))[index]?.getText();
    await (await allById('productIV'))[index]?.click();
    return { title: title ?? '', price: price ?? '' };
  },

  /** Scrolls with UiScrollable until a product with this exact title is on screen. */
  scrollTo(title: string) {
    return $(
      `android=new UiScrollable(new UiSelector().scrollable(true))` +
        `.scrollIntoView(new UiSelector().text("${title}"))`,
    );
  },
};
