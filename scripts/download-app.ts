/**
 * Downloads Sauce Labs' My Demo App for Android from its GitHub releases into apps/mda.apk
 * and checks its SHA-256, so every run tests exactly the same build. The binary is never
 * committed.
 *
 * Run: node scripts/download-app.ts
 */
import { createHash } from 'node:crypto';
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';

const VERSION = '2.3.0';
const URL = `https://github.com/saucelabs/my-demo-app-android/releases/download/${VERSION}/mda-${VERSION}-27.apk`;
const SHA256 = 'bd3a3d6f2d50e076b2701ed2cc6a0ca82157b40a7033cf5be9f5d084b6591ec8';
const TARGET = 'apps/mda.apk';

const sha256 = (data: Buffer): string => createHash('sha256').update(data).digest('hex');

if (existsSync(TARGET) && sha256(readFileSync(TARGET)) === SHA256) {
  console.log(`${TARGET} is already My Demo App ${VERSION}`);
  process.exit(0);
}

const res = await fetch(URL);
if (!res.ok) throw new Error(`Download failed: HTTP ${String(res.status)} for ${URL}`);
const apk = Buffer.from(await res.arrayBuffer());
const actual = sha256(apk);
if (actual !== SHA256) {
  throw new Error(`Checksum mismatch for ${URL}: expected ${SHA256}, got ${actual}`);
}
mkdirSync('apps', { recursive: true });
writeFileSync(TARGET, apk);
console.log(
  `Downloaded My Demo App ${VERSION} → ${TARGET} (${String(apk.length)} bytes, sha256 ok)`,
);
