import { afterEach, expect } from 'vitest'
import { cleanup } from '@testing-library/react'
import * as matchers from '@testing-library/jest-dom/matchers'

expect.extend(matchers)

// Vitest runs without globals, so Testing Library can't register its own
// automatic cleanup: unmount rendered components between tests here.
afterEach(() => {
    cleanup()
})
