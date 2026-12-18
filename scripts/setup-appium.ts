/**
 * Installs the UiAutomator2 driver into this project's own Appium home (.appium), so the
 * suite never uses or changes a globally installed Appium. Safe to run repeatedly.
 *
 * Run: node scripts/setup-appium.ts
 */
import { spawnSync } from 'node:child_process';
import { resolve } from 'node:path';

const env = { ...process.env, APPIUM_HOME: resolve('.appium') };
const run = (args: string) =>
  spawnSync(`npx appium ${args}`, { shell: true, env, encoding: 'utf8' });

const installed = run('driver list --installed --json');
if (installed.stdout.includes('"uiautomator2"')) {
  console.log('UiAutomator2 driver already installed in .appium');
} else {
  const result = spawnSync('npx appium driver install uiautomator2', {
    shell: true,
    env,
    stdio: 'inherit',
  });
  process.exit(result.status ?? 1);
}
