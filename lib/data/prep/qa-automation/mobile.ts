// QA & Test Automation workbook: mobile testing, concepts only. Appium is
// reviewed against its docs, not executed (no device or emulator here).
import type { PrepSection } from "../types";
import { checked, docTask, qa, S } from "./sources";

export const mobile: PrepSection = {
  slug: "mobile",
  title: "Mobile testing (concepts)",
  intro: "What interviewers ask about mobile testing and Appium. Concepts only: no emulator, device or Appium server ran for this workbook, and the Appium commands are reviewed against its docs, not executed.",
  items: [
    qa("mb01", { level: "Basic", title: "Native, hybrid and mobile web apps", tags: ["mobile", "basics"],
      answer: "- **Native:** built for one platform (Kotlin or Java on Android, Swift on iOS); tested with platform tools (Espresso, XCUITest) or Appium.\n- **Hybrid:** a native shell around web views; tests switch between the native and web *contexts*.\n- **Mobile web:** a website in the phone's browser; you can test layouts with desktop browser emulation (mb05), and real phone browsers for the rest.\n\nMobile adds its own test areas: permissions, interruptions (calls, notifications), going offline and back, rotation, background and resume, battery and data use, many screen sizes and OS versions, and app-store builds." }),
    qa("mb02", { level: "Basic", title: "How Appium is put together", tags: ["mobile", "appium"], volatile: true, sources: [S.appium, S.appiumInstall],
      v: checked("Read on appium.io on 2026-12-29: Appium is split into core, drivers, clients and plugins; `npm install -g appium`; Appium \"does not come bundled with any drivers\"; Node.js ^22.22.2, ^24.15.0 or >=26.0.0 required. npm showed appium 4.1.0 (2026-12-09)."),
      answer: "**Appium** applies the WebDriver idea to mobile and desktop apps. It has four parts:\n\n- **Core:** the Appium server (`npm install -g appium`), which speaks the WebDriver protocol.\n- **Drivers:** one per platform or automation technology (Android, iOS, Windows…), installed separately: Appium ships with **no drivers**.\n- **Clients:** language libraries your tests use (Java, Python, JavaScript and others), like Selenium's bindings.\n- **Plugins:** optional extensions to the server.\n\nYour test, through a client, asks the server for a session with the capabilities you choose (platform, device, app); the matching driver drives the device. The current major version is **Appium 4** (4.1.0 on npm, read 29 December 2026)." }),
    docTask("mb03", { level: "Intermediate", title: "Set up an Appium server (reviewed, not executed)", tags: ["mobile", "appium", "setup"], volatile: true, sources: [S.appiumInstall, S.appium4],
      task: "List the commands to install the Appium server and a driver, and start the server, on a machine with a supported Node.js version.",
      codeLabel: "Terminal", lang: "bash",
      code: "node --version            # Appium 4 needs ^22.22.2, ^24.15.0 or >=26.0.0\nnpm install -g appium\nappium driver install <driver-name>   # pick the driver for your platform from the Appium docs\nappium                    # starts the server; leave it running",
      expected: "The server starts and listens for WebDriver sessions; your test client then connects with capabilities naming the platform, the device or emulator and the app. Android also needs the Android SDK and an emulator or device; iOS needs a Mac with Xcode.",
      needs: "Appium 4 with a platform driver and an emulator or device (none here)", docs: "the Appium install page and the 3-to-4 migration guide",
      after: [{ md: "Driver names are left as a placeholder on purpose: take them from the current Appium driver list, since they change between versions (on Windows, Appium 4 replaced the old Windows driver with WinCore, `appium driver install wincore`)." }] }),
    qa("mb04", { level: "Intermediate", title: "Upgrading to Appium 4", tags: ["mobile", "appium", "upgrade"], volatile: true, sources: [S.appium4],
      v: checked("Read on appium.io (migrating from 3 to 4) on 2026-12-29: Appium 4 drops Node.js 20 and needs ^22.22.2, ^24.15.0 or >=26.0.0; the Windows driver is replaced by WinCore; migration guides exist for 1→2, 2→3 and 3→4."),
      answer: "Appium has migration guides for each major version (to 2, to 3, to 4). For Appium 4 (read 29 December 2026):\n\n- **Node.js 20 is no longer supported:** use ^22.22.2, ^24.15.0 or 26 and newer.\n- **Windows apps:** the old Windows driver is replaced by **WinCore**.\n- Drivers and plugins must be versions that support Appium 4: update them with the server.\n\nIf an interview question assumes drivers come bundled with Appium, that is old behaviour: current Appium ships with no drivers, and you install the ones you need." }),
    qa("mb05", { level: "Basic", title: "Emulators, simulators, real devices and browser emulation", tags: ["mobile", "devices"],
      answer: "- **Browser device emulation** (Playwright's `devices` presets, Chrome DevTools): a desktop browser with a phone's viewport, user agent and touch. Cheap and fast for responsive layouts of a website; **not** a real phone browser.\n- **Emulators (Android) and simulators (iOS):** run the real OS on your computer. Good for most functional testing of apps; free with the platform SDKs.\n- **Real devices:** the only way to see real performance, cameras, sensors, network and manufacturer quirks. Teams keep a few in-house and rent the rest from cloud device farms (named in se09).\n\nA sensible mix: emulation and emulators on every change, a small real-device matrix (the most used models and OS versions from analytics) before release." }),
  ],
};
