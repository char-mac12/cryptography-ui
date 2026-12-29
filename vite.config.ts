import { defineConfig } from 'vitest/config'
import react from '@vitejs/plugin-react'
import { VitePWA } from 'vite-plugin-pwa'
import { readFileSync } from 'node:fs'

const { version } = JSON.parse(readFileSync(new URL('./package.json', import.meta.url), 'utf8')) as { version: string }

// https://vite.dev/config/
export default defineConfig({
  plugins: [
    react(),
    // Installable, offline-capable app: a manifest plus a service worker that
    // precaches every page chunk, so the whole site works without a network.
    VitePWA({
      // Ask before switching to a new version, so a deploy never reloads
      // the page under someone mid-way through typing.
      registerType: 'prompt',
      injectRegister: false,
      includeAssets: ['favicon.png'],
      manifest: {
        name: 'Cryptography Guide',
        short_name: 'Cryptography',
        description: 'An interactive toolkit for learning classical ciphers, encodings and cryptanalysis.',
        theme_color: '#0d0b08',
        background_color: '#0d0b08',
        display: 'standalone',
        start_url: '/cryptography-ui/',
        scope: '/cryptography-ui/',
        icons: [
          { src: 'icon-192.png', sizes: '192x192', type: 'image/png' },
          { src: 'icon-512.png', sizes: '512x512', type: 'image/png' },
        ],
      },
      workbox: {
        // woff2 is enough: every browser that runs service workers supports it.
        globPatterns: ['**/*.{js,css,html,png,svg,woff2,txt}'],
        navigateFallback: 'index.html',
        cleanupOutdatedCaches: true,
      },
    }),
  ],
  worker: {
    // Workers fetch the quadgram table as one shared file instead of each
    // bundling a ~300 KB (gzipped) copy: see quadgramTableSource.worker.ts.
    plugins: () => [{
      name: 'worker-quadgram-table',
      enforce: 'pre' as const,
      async resolveId(source: string, importer: string | undefined) {
        if (source !== './quadgramTableSource' || !importer?.includes('/analysis/')) return null
        return this.resolve('./quadgramTableSource.worker.ts', importer, { skipSelf: true })
      },
    }],
  },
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
