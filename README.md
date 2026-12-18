# sauce-mobile-qa

[![ci](https://github.com/Bill-Adepoju/sauce-mobile-qa/actions/workflows/ci.yml/badge.svg)](https://github.com/Bill-Adepoju/sauce-mobile-qa/actions/workflows/ci.yml)
[![nightly](https://github.com/Bill-Adepoju/sauce-mobile-qa/actions/workflows/nightly.yml/badge.svg)](https://github.com/Bill-Adepoju/sauce-mobile-qa/actions/workflows/nightly.yml)

Android tests for [Sauce Labs' My Demo App](https://github.com/saucelabs/my-demo-app-android)
with WebdriverIO and Appium (UiAutomator2), on an emulator in CI, with an Allure report that
attaches a screenshot, a screen recording and the page source to every failure.

## What it tests

| Area      | Tests                                                                                                            |
| --------- | ---------------------------------------------------------------------------------------------------------------- |
| Login     | standard user, locked-out user, empty username, empty password                                                   |
| Catalog   | sort by name and price (both directions), product detail, scroll to the end                                      |
| Cart      | add with badge, quantity × price total, change quantity in cart, remove                                          |
| Checkout  | full order to confirmation, address validation, payment validation, delivery charge, cart cleared after ordering |
| Lifecycle | cart survives backgrounding; cart after a restart (known issue); Android back button from product and cart       |

**No deep-link or rotation tests, and why.** No Android release of the app (1.0.16 to 2.3.0)
declares a deep-link intent filter, which I checked in every APK manifest, and the app locks
itself to portrait. Neither can be tested, so the lifecycle and back-button tests cover the
device-level risks instead.

## Findings

What the suite found in the app (2.3.0). Each one is pinned by a test, so a change in
behaviour shows up as a failure:

| Finding                                                                            | Impact                                                                    | Test               |
| ---------------------------------------------------------------------------------- | ------------------------------------------------------------------------- | ------------------ |
| An invalid card number gets only a red icon, no error text                         | Accessibility: a screen-reader user isn't told what is wrong (WCAG 3.3.1) | `checkout.spec.ts` |
| The cart is lost when the app is stopped and relaunched                            | A shopper who switches away and Android kills the app loses their basket  | `device.spec.ts`   |
| The missing-country message reads just "Please provide your", cut off mid-sentence | The user is not told which field to fix                                   | `checkout.spec.ts` |
| "Please provide your zip" is the only complete error without a full stop           | Copy inconsistency; cosmetic                                              | `checkout.spec.ts` |

## Run it

Needs Node 24, Java 17, the Android SDK and a running emulator or device (`adb devices`).

```sh
npm ci
npm test              # downloads the pinned APK and the Appium driver first
npm run report        # Allure report → reports/allure
```

`npm run test:smoke` runs only the `@smoke` tests.

## Architecture

```mermaid
flowchart LR
  specs[test/specs<br/>login · catalog · cart · checkout · device] --> screens[test/screens<br/>screen objects]
  screens --> wdio[WebdriverIO]
  wdio --> appium[Appium 4<br/>project-local, UiAutomator2]
  appium --> emu[Android emulator]
  emu --> app[My Demo App 2.3.0<br/>pinned, sha256-checked]
  wdio --> allure[Allure<br/>screenshot · video · page source on failure]
```

## CI

| Workflow  | Runs                                                       | When                                |
| --------- | ---------------------------------------------------------- | ----------------------------------- |
| `ci`      | commitlint, format, lint, typecheck; `@smoke` on emulator  | every PR and push                   |
| `nightly` | the full suite on emulator; Allure report to Pages         | 02:00 UTC, merges to `main`, manual |
| `android` | reusable: KVM-accelerated API 34 emulator, cached snapshot | called by the two above             |

**Retries** are for infrastructure flake only: in CI a whole spec file may be retried once
(`specFileRetries: 1`) if the emulator misbehaves. Individual tests are never retried.

## Reports

Live at **https://bill-adepoju.github.io/sauce-mobile-qa/** (Allure, updated nightly, once the
repo is public). Every CI run also uploads the report as an artifact.

## Design decisions

- **Every test starts from a clean app.** `freshApp()` wipes app data (`mobile: clearApp`) and
  relaunches before each test: no login, empty cart. Tests can run in any order, alone or together.
- **Accessibility ids first.** Screens find elements by `content-desc` where the app provides
  one. That's what TalkBack reads, so a test that can't find it has also found an
  accessibility bug. Resource ids come second; visible text is only used for what a test checks.
- **Screen objects hold the how; specs say the what.** `cart.remove()`, `checkout.toPayment()`:
  locators live in one place, and a UI change means editing one file.
- **Project-local Appium.** Appium and its UiAutomator2 driver live in this repo
  (`APPIUM_HOME=.appium`), so the suite never depends on, or changes, a global install.
- **Pinned app build.** `npm run app:download` fetches My Demo App 2.3.0 and checks its SHA-256.
  A new upstream release can't silently change what the tests run against.
- **Evidence on failure only.** Every test is screen-recorded, but the video, a screenshot
  and the page source are attached to Allure only when it fails, so reports stay small and
  failures are diagnosable without re-running.
- **Animations off, cold-start dialogs handled.** Disabled system animations remove timing
  noise; `dismissSystemDialogs()` waits out the "isn't responding" dialogs a cold emulator shows.
- **Money as cents.** Totals are compared in integer cents (`$ 29.99` → `2999`), including the
  $5.99 delivery charge at review.
