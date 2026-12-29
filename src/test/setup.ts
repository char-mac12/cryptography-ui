import { afterEach } from 'vitest'
import { cleanup } from '@testing-library/react'
// Registers jest-dom matchers (toBeInTheDocument, toHaveClass, ...) with
// Vitest's expect and adds their TypeScript types.
import '@testing-library/jest-dom/vitest'

// Newer Node versions define their own `localStorage` global, which is
// undefined unless Node is started with --localstorage-file and hides
// jsdom's. Use jsdom's storage so tests behave the same on every Node.
const jsdomStorage = (globalThis as unknown as { jsdom?: { window: Window } }).jsdom?.window.localStorage
if (jsdomStorage && typeof globalThis.localStorage === 'undefined') {
    Object.defineProperty(globalThis, 'localStorage', { value: jsdomStorage, configurable: true })
}

// Vitest runs without globals, so Testing Library can't register its own
// automatic cleanup: unmount rendered components between tests here.
afterEach(() => {
    cleanup()
    // Tools save their state in localStorage; start each test fresh. (Tests
    // in the node environment, such as the MCP server's, have no storage.)
    if (typeof localStorage !== 'undefined' && localStorage) localStorage.clear()
})
