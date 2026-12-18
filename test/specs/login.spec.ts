import { expect } from '@wdio/globals';
import { freshApp } from '../screens/base.ts';
import { catalog } from '../screens/catalog.screen.ts';
import { login, menu, USERS } from '../screens/login.screen.ts';

describe('Login', () => {
  beforeEach(async () => {
    await freshApp();
    await menu.goToLogin();
  });

  it('@smoke logs in a standard user and offers logout', async () => {
    await login.as(USERS.standard.username, USERS.standard.password);

    await expect(catalog.list()).toBeDisplayed();
    await menu.open();
    await expect(menu.item('Log Out')).toBeDisplayed();
  });

  it('refuses a locked-out user with a clear reason', async () => {
    await login.as(USERS.lockedOut.username, USERS.lockedOut.password);

    await expect(login.passwordError()).toHaveText('Sorry this user has been locked out.');
  });

  it('asks for a username when it is empty', async () => {
    await login.as('', USERS.standard.password);

    await expect(login.usernameError()).toHaveText('Username is required');
  });

  it('asks for a password when it is empty', async () => {
    await login.as(USERS.standard.username, '');

    await expect(login.passwordError()).toHaveText('Enter Password');
  });
});
