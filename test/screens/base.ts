/**
 * Shared locator helpers and app lifecycle.
 *
 * Locator strategy, in order of preference:
 *   1. accessibility id (content-desc): what TalkBack reads, so a broken one is also an a11y bug
 *   2. resource-id: stable across copy changes
 *   3. text: only for content the test is checking, never to navigate
 */
export const APP_ID = 'com.saucelabs.mydemoapp.android';

export const byId = (id: string) => $(`id=${APP_ID}:id/${id}`);
export const allById = (id: string) => $$(`id=${APP_ID}:id/${id}`);
export const byDesc = (desc: string) => $(`~${desc}`);

/** A cold emulator sometimes shows "<app> isn't responding" over everything. Wait it out. */
export async function dismissSystemDialogs(): Promise<void> {
  for (let i = 0; i < 3; i++) {
    const wait = $('id=android:id/aerr_wait');
    if (!(await wait.isExisting())) return;
    await wait.click();
    await driver.pause(500);
  }
}

/**
 * Starts every test from a clean install state: app data wiped (no login, empty cart),
 * then the app relaunched on the catalog. Tests never depend on each other.
 */
export async function freshApp(): Promise<void> {
  await driver.execute('mobile: clearApp', { appId: APP_ID });
  await driver.execute('mobile: activateApp', { appId: APP_ID });
  // On a slow CI emulator, a system app (e.g. the launcher) can show an "isn't responding"
  // dialog at any moment during start-up, so keep dismissing it while waiting.
  await driver.waitUntil(
    async () => {
      await dismissSystemDialogs();
      return byDesc('Displays all products of catalog').isDisplayed();
    },
    { timeout: 60_000, interval: 1_000, timeoutMsg: 'The catalog did not appear after relaunch' },
  );
}

/** "$ 29.99" → 2999 (cents), so prices compare without floating-point surprises. */
export const cents = (price: string): number =>
  Math.round(Number(price.replace(/[^\d.]/g, '')) * 100);
