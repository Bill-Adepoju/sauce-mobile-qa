import { byDesc, byId } from './base.ts';

export const product = {
  title: () => byId('productTV'),
  price: () => byId('priceTV'),
  quantity: () => byId('noTV'),
  increase: () => byDesc('Increase item quantity').click(),
  decrease: () => byDesc('Decrease item quantity').click(),
  addToCart: () => byDesc('Tap to add product to cart').click(),
};
