import { byDesc, byId } from './base.ts';

export const cart = {
  itemCount: () => byId('itemsTV'),
  total: () => byId('totalPriceTV'),
  quantity: () => byId('noTV'),
  increase: () => byDesc('Increase item quantity').click(),
  decrease: () => byDesc('Decrease item quantity').click(),
  remove: () => byDesc('Removes product from cart').click(),
  checkout: () => byDesc('Confirms products for checkout').click(),
  /** Shown once the last item is removed. */
  emptyMessage: () => $('android=new UiSelector().textContains("No Items")'),
};
