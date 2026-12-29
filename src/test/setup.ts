import { afterEach } from 'vitest'
import { cleanup } from '@testing-library/react'
// Registers jest-dom matchers (toBeInTheDocument, toHaveClass, ...) with
// Vitest's expect and adds their TypeScript types.
import '@testing-library/jest-dom/vitest'

// Vitest runs without globals, so Testing Library can't register its own
// automatic cleanup: unmount rendered components between tests here.
afterEach(() => {
    cleanup()
})
