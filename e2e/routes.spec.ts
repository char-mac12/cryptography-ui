import { test, expect } from './fixtures'

const ROUTES = [
    '/', '/catalog', '/workshop/caesar', '/workshop/vigenere', '/workshop/playfair', '/workshop/enigma',
    '/workshop/rail-fence', '/workshop/pigpen', '/workshop/semaphore', '/analysis/frequency-analysis',
    '/analysis/index-of-coincidence', '/analysis/kasiski-examination', '/detector', '/puzzles', '/puzzles/first-steps', '/learn', '/learn/first-codebreak', '/learn/beyond-one-alphabet', '/learn/how-enigma-fell', '/learn/babington-plot', '/learn/kryptos-k2', '/learn/gold-bug', '/learn/barbarossa', '/learn/pt-109',
    '/reference/timeline', '/reference/glossary', '/reference/tables',
]

for (const route of ROUTES) {
    test(`${route} loads without errors or sideways scrolling`, async ({ page }) => {
        await page.goto(`#${route}`)
        await expect(page.locator('main')).toBeVisible()
        await expect(page.getByText('Loading…')).toHaveCount(0)
        await expect(page.getByRole('alert')).toHaveCount(0)

        // Compare with the device's screen: on phones the browser zooms out to
        // fit wide content, which also widens window.innerWidth.
        const screenWidth = page.viewportSize()!.width
        const pageWidth = await page.evaluate(() => document.documentElement.scrollWidth)
        expect(pageWidth, 'page is wider than the screen').toBeLessThanOrEqual(screenWidth + 1)
    })
}

test('formulas render with KaTeX', async ({ page }) => {
    await page.goto('#/analysis/index-of-coincidence')
    await expect(page.locator('.katex').first()).toBeVisible()
    await expect(page.locator('.katex-error')).toHaveCount(0)
})

test('an unknown address falls back to the catalog', async ({ page }) => {
    await page.goto('#/no-such-page')
    await expect(page.locator('.tool-card').first()).toBeVisible()
})

// Some panels only appear once there's text, so check those pages with text in.
for (const tool of ['caesar', 'affine', 'vigenere', 'rail-fence', 'playfair', 'bacon', 'morse']) {
    test(`${tool} with text typed in has no sideways scrolling`, async ({ page }) => {
        await page.goto(`#/workshop/${tool}`)
        const keyword = page.locator('input.keyword-input:visible').first()
        if (await keyword.count()) await keyword.fill('LEMON')
        await page.locator('main textarea:visible').first().fill('the quick brown fox jumps over the lazy dog '.repeat(3))

        const screenWidth = page.viewportSize()!.width
        const pageWidth = await page.evaluate(() => document.documentElement.scrollWidth)
        expect(pageWidth, 'page is wider than the screen').toBeLessThanOrEqual(screenWidth + 1)
    })
}

test.describe('main navigation on phones', () => {
    for (const width of [320, 390]) {
        test(`forms two even rows of three tabs at ${width}px`, async ({ page }) => {
            await page.setViewportSize({ width, height: 800 })
            await page.goto('./#/')
            const tabs = page.locator('nav[aria-label="Main"] > *')
            await expect(tabs).toHaveCount(6)
            const boxes = await tabs.evaluateAll(elements => elements.map(element => {
                const box = element.getBoundingClientRect()
                return { x: Math.round(box.x), y: Math.round(box.y), width: Math.round(box.width), height: Math.round(box.height) }
            }))
            const rows = [...new Set(boxes.map(box => box.y))]
            expect(rows).toHaveLength(2)
            for (const row of rows) expect(boxes.filter(box => box.y === row)).toHaveLength(3)
            // Even widths and heights, within a pixel of rounding.
            for (const box of boxes) {
                expect(Math.abs(box.width - boxes[0].width)).toBeLessThanOrEqual(1)
                expect(Math.abs(box.height - boxes[0].height)).toBeLessThanOrEqual(1)
            }
            const overflow = await page.evaluate(limit => ({
                width: document.documentElement.scrollWidth,
                // Name anything sticking out, so a failure says what to fix.
                culprits: [...document.querySelectorAll('body *')]
                    .filter(element => element.getBoundingClientRect().right > limit + 0.5)
                    .slice(-3)
                    .map(element => `${element.tagName.toLowerCase()}.${String(element.className).split(' ')[0]} "${(element.textContent ?? '').trim().slice(0, 30)}"`),
            }), width)
            expect(overflow.width, overflow.culprits.join(', ')).toBeLessThanOrEqual(width)
        })
    }
})
