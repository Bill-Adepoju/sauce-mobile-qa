import { byDesc, byId } from './base.ts';

export interface Address {
  fullName: string;
  address1: string;
  city: string;
  zip: string;
  country: string;
}

export interface Card {
  name: string;
  number: string;
  expiry: string;
  cvv: string;
}

export const ADDRESS: Address = {
  fullName: 'Ada Okafor',
  address1: '12 Marina Road',
  city: 'Lagos',
  zip: '100001',
  country: 'Nigeria',
};

// Test card number from the app's own placeholder; it is not a real card.
export const CARD: Card = {
  name: 'Ada Okafor',
  number: '3258125675687891',
  expiry: '0329',
  cvv: '123',
};

export const address = {
  title: () => byId('enterShippingAddressTV'),
  error: (field: 'fullName' | 'address1' | 'city' | 'zip' | 'country') => byId(`${field}ErrorTV`),
  async fill(a: Partial<Address>): Promise<void> {
    for (const [field, value] of Object.entries(a))
      if (value) await byId(`${field}ET`).setValue(value);
  },
  toPayment: () => byDesc('Saves user info for checkout').click(),
};

export const payment = {
  title: () => byId('enterPaymentMethodTV'),
  error: (field: 'name' | 'expirationDate' | 'securityCode') => byId(`${field}ErrorTV`),
  /** The card number has no error text, only this icon. */
  cardNumberErrorIcon: () => byId('cardNumberErrorIV'),
  async fill(c: Partial<Card>): Promise<void> {
    const ids: Record<keyof Card, string> = {
      name: 'nameET',
      number: 'cardNumberET',
      expiry: 'expirationDateET',
      cvv: 'securityCodeET',
    };
    for (const [key, value] of Object.entries(c))
      if (value) await byId(ids[key as keyof Card]).setValue(value);
  },
  toReview: () => byDesc('Saves payment info and launches screen to review checkout data').click(),
};

export const review = {
  title: () => $('android=new UiSelector().text("Review your order")'),
  total: () => byId('totalAmountTV'),
  placeOrder: () => byDesc('Completes the process of checkout').click(),
};

export const complete = {
  title: () => byId('completeTV'),
  thankYou: () => byId('thankYouTV'),
  continueShopping: () => byDesc('Tap to open catalog').click(),
};
