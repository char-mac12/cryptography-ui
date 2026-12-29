import { defineConfig } from 'vitest/config'
import react from '@vitejs/plugin-react'
import { readFileSync } from 'node:fs'

const { version } = JSON.parse(readFileSync(new URL('./package.json', import.meta.url), 'utf8')) as { version: string }

// https://vite.dev/config/
export default defineConfig({
  plugins: [react()],
  base: '/cryptography-ui/',
  define: {
    // The version shown in the footer, taken from package.json at build time.
    __APP_VERSION__: JSON.stringify(version),
  },
  test: {
    environment: 'jsdom',
    setupFiles: './src/test/setup.ts',
    // Browser tests in e2e/ run with Playwright (npm run test:e2e).
    exclude: ['**/node_modules/**', 'e2e/**']
  }
})
