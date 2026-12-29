import { afterEach, describe, expect, it, vi } from 'vitest'
import { lazyPage, preloadPages, schedulePagePreload } from '../../components/pages/Shared/lazyPage'

describe('page preloading', () => {
    afterEach(() => vi.useRealTimers())

    it('fetches every lazy page once, ignoring failures', async () => {
        const good = vi.fn(() => Promise.resolve({ default: () => null }))
        const bad = vi.fn(() => Promise.reject(new Error('offline')))
        lazyPage(good)
        lazyPage(bad)
        await expect(preloadPages()).resolves.toBeUndefined()
        expect(good).toHaveBeenCalledTimes(1)
        expect(bad).toHaveBeenCalledTimes(1)
    })

    it('waits until the browser is idle, and can be cancelled', () => {
        vi.useFakeTimers()
        const load = vi.fn(() => Promise.resolve({ default: () => null }))
        lazyPage(load)
        const cancel = schedulePagePreload()
        expect(load).not.toHaveBeenCalled()
        cancel()
        vi.advanceTimersByTime(5000)
        expect(load).not.toHaveBeenCalled()
        schedulePagePreload()
        vi.advanceTimersByTime(5000)
        expect(load).toHaveBeenCalledTimes(1)
    })
})
