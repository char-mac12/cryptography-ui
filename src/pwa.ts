import { registerSW } from 'virtual:pwa-register'

/**
 * Registers the service worker (production builds only) and tells the page
 * about it through window events, which UpdateBanner listens for:
 * - "pwa:offline-ready": everything is cached and the site works offline.
 * - "pwa:need-refresh": a new version is ready; detail.update() switches to it.
 */
export const PWA_OFFLINE_READY = 'pwa:offline-ready'
export const PWA_NEED_REFRESH = 'pwa:need-refresh'

export function registerServiceWorker() {
  if (!('serviceWorker' in navigator) || import.meta.env.DEV) return

  const updateSW = registerSW({
    onOfflineReady() {
      window.dispatchEvent(new CustomEvent(PWA_OFFLINE_READY))
    },
    onNeedRefresh() {
      window.dispatchEvent(new CustomEvent(PWA_NEED_REFRESH, { detail: { update: () => updateSW(true) } }))
    },
    onRegisteredSW(_url, registration) {
      // Check for a new version every hour for tabs left open.
      if (registration) setInterval(() => registration.update(), 60 * 60 * 1000)
    },
  })
}
