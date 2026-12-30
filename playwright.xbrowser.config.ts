import { defineConfig, devices } from '@playwright/test'
import base from './playwright.config'

// Optional: the same browser tests in Safari (desktop and iPhone) and Firefox.
// Run with `npm run test:e2e:browsers` after `npx playwright install webkit firefox`.
export default defineConfig({
    ...base,
    reporter: 'line',
    projects: [
        { name: 'webkit', use: { ...devices['Desktop Safari'], viewport: { width: 1440, height: 900 } } },
        { name: 'iphone', use: { ...devices['iPhone 14'] } },
        { name: 'firefox', use: { ...devices['Desktop Firefox'], viewport: { width: 1440, height: 900 } } },
    ],
})
