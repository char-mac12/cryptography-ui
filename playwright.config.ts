import { defineConfig, devices } from '@playwright/test'

// Browser tests against the production build (`vite preview`), to catch what
// jsdom can't: layout overflow, real navigation, lazy loading, KaTeX.
export default defineConfig({
    testDir: './e2e',
    fullyParallel: true,
    forbidOnly: !!process.env.CI,
    retries: process.env.CI ? 1 : 0,
    reporter: process.env.CI ? [['github'], ['list']] : 'list',
    use: {
        baseURL: 'http://localhost:4173/cryptography-ui/',
        trace: 'retain-on-failure',
    },
    projects: [
        { name: 'desktop', use: { ...devices['Desktop Chrome'], viewport: { width: 1440, height: 900 } } },
        { name: 'mobile', use: { ...devices['Pixel 7'] } },
    ],
    webServer: {
        command: 'npm run build && npx vite preview --port 4173 --strictPort',
        url: 'http://localhost:4173/cryptography-ui/',
        reuseExistingServer: !process.env.CI,
        timeout: 180_000,
    },
})
