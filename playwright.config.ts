import { defineConfig, devices } from '@playwright/test';

// Unit tests (tests/unit) and visual tests: screenshots of the site's key states, compared with the
// saved ones in tests/visual/*-snapshots. Runs against a production build on
// port 3200, in the Chrome installed on the machine (no browser download).
//   npm run test:visual          compare with the saved screenshots
//   npm run test:visual:update   save new ones after an intended change
const PORT = 3200;

export default defineConfig({
  testDir: 'tests',
  fullyParallel: true,
  reporter: [['list'], ['html', { open: 'never', outputFolder: 'playwright-report' }]],
  outputDir: 'test-results',
  expect: {
    // Strict: even a thin line coming or going (~0.07% of the page) fails
    // threshold: how different one pixel may be (0-1). Playwright's 0.2 let a
    // change from 100% to 80% white text through
    toHaveScreenshot: { maxDiffPixelRatio: 0.0002, threshold: 0.05, animations: 'disabled' },
  },
  use: {
    baseURL: `http://localhost:${PORT}`,
    channel: 'chrome',
    reducedMotion: 'reduce',
  },
  projects: [
    // Logic without a browser, like the A2UI protocol
    { name: 'unit', testMatch: /unit\/.*\.spec\.ts/ },
    { name: 'desktop', testMatch: /visual\/.*\.spec\.ts/, use: { ...devices['Desktop Chrome'], channel: 'chrome', viewport: { width: 1440, height: 900 } } },
    { name: 'mobile', testMatch: /visual\/.*\.spec\.ts/, use: { ...devices['Pixel 7'], channel: 'chrome' } },
  ],
  webServer: {
    command: `npx next build && npx next start -p ${PORT}`,
    url: `http://localhost:${PORT}`,
    reuseExistingServer: !process.env.CI,
    timeout: 240_000,
    // The design system page is part of the test, so this build shows it.
    // Own build folder, so a running `next start` on .next is left alone
    env: { NEXT_PUBLIC_SHOW_DESIGN_SYSTEM: 'true', NEXT_DIST_DIR: '.next-test' },
  },
});
