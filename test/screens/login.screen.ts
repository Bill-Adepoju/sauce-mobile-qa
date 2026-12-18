import { byDesc, byId } from './base.ts';

export const USERS = {
  standard: { username: 'bod@example.com', password: '10203040' },
  lockedOut: { username: 'alice@example.com', password: '10203040' },
} as const;

export const menu = {
  open: () => byDesc('View menu').click(),
  async goToLogin(): Promise<void> {
    await this.open();
    await byDesc('Login Menu Item').click();
  },
  item: (text: string) =>
    $(
      `android=new UiSelector().resourceId("com.saucelabs.mydemoapp.android:id/itemTV").text("${text}")`,
    ),
};

export const login = {
  username: () => byId('nameET'),
  password: () => byId('passwordET'),
  usernameError: () => byId('nameErrorTV'),
  passwordError: () => byId('passwordErrorTV'),

  async as(username: string, password: string): Promise<void> {
    if (username) await this.username().setValue(username);
    if (password) await this.password().setValue(password);
    await byId('loginBtn').click();
  },
};
