import { test as base, expect } from '@playwright/test'

/** Fails the test if the page logs an error or throws. */
export const test = base.extend<{ errors: string[] }>({
    errors: [async ({ page }, use) => {
        const errors: string[] = []
        page.on('pageerror', error => errors.push(error.message))
        page.on('console', message => {
            if (message.type() === 'error') errors.push(message.text())
        })
        await use(errors)
        expect(errors, 'console errors').toEqual([])
    }, { auto: true }],
})

export { expect }

/** Text areas on screen (pages that stay mounted while hidden are skipped). */
export const visibleTextareas = (page: import('@playwright/test').Page) => page.locator('main textarea:visible')
