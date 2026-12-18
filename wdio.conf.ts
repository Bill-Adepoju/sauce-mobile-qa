import { mkdirSync } from 'node:fs';
import { resolve } from 'node:path';
import allure from '@wdio/allure-reporter';

/**
 * WebdriverIO + Appium (UiAutomator2) against Sauce Labs' My Demo App for Android.
 *
 *   APP_PATH     the APK (default apps/mda.apk; `npm run app:download` fetches it)
 *   DEVICE_NAME  any running emulator or device (default: the first one adb sees)
 *
 * Appium runs from this project with its own APPIUM_HOME (.appium), so the suite never
 * depends on, or changes, a globally installed Appium.
 */
process.env.APPIUM_HOME ??= resolve('.appium');
const ci = Boolean(process.env.CI);
mkdirSync('reports/raw', { recursive: true });

export const config: WebdriverIO.Config = {
  runner: 'local',
  specs: ['./test/specs/**/*.spec.ts'],
  maxInstances: 1,
  capabilities: [
    {
      platformName: 'Android',
      'appium:automationName': 'UiAutomator2',
      'appium:deviceName': process.env.DEVICE_NAME ?? 'Android Emulator',
      'appium:app': resolve(process.env.APP_PATH ?? 'apps/mda.apk'),
      'appium:appWaitActivity': '*',
      'appium:autoGrantPermissions': true,
      'appium:newCommandTimeout': 240,
      'appium:uiautomator2ServerInstallTimeout': 120_000,
      'appium:adbExecTimeout': 60_000,
    },
  ],
  logLevel: 'warn',
  waitforTimeout: 15_000,
  connectionRetryTimeout: 180_000,
  connectionRetryCount: 2,
  services: [['appium', { args: { port: 4723, relaxedSecurity: false }, logPath: 'reports/raw' }]],
  framework: 'mocha',
  mochaOpts: { ui: 'bdd', timeout: 180_000 },
  // A whole spec file may be retried once in CI, for emulator/infrastructure flake only.
  specFileRetries: ci ? 1 : 0,
  reporters: [
    'spec',
    [
      'allure',
      {
        outputDir: 'reports/raw/allure',
        disableWebdriverStepsReporting: true,
        disableWebdriverScreenshotsReporting: false,
      },
    ],
  ],

  /** Record the screen for every test; keep the video only if the test fails. */
  async beforeTest() {
    await driver.startRecordingScreen({
      timeLimit: 180,
      videoSize: '720x1280',
      bitRate: 2_000_000,
    });
  },

  async afterTest(_test, _context, { passed }) {
    const video = await driver.stopRecordingScreen().catch(() => '');
    if (passed) return;
    await driver.takeScreenshot(); // attached to Allure by the reporter
    if (video)
      await allure.addAttachment('Screen recording', Buffer.from(video, 'base64'), 'video/mp4');
    await allure.addAttachment('Page source', await driver.getPageSource(), 'application/xml');
  },
};
