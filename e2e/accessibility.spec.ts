import AxeBuilder from '@axe-core/playwright'
import fs from 'fs'
import { test, expect, visibleTextareas } from './fixtures'

// Every page, in both themes, checked against WCAG 2.1 A and AA with axe.
const LISTED = [
    '/catalog', '/workshop/caesar', '/workshop/vigenere', '/workshop/playfair', '/workshop/enigma',
    '/workshop/morse', '/workshop/autokey', '/workshop/beaufort', '/workshop/keyword-substitution', '/workshop/scytale', '/workshop/hill', '/workshop/bifid', '/workshop/four-square', '/workshop/adfgvx', '/workshop/pigpen', '/workshop/semaphore', '/workshop/rail-fence',
    '/analysis/overview', '/analysis/frequency-analysis', '/analysis/index-of-coincidence',
    '/analysis/kasiski-examination', '/detector', '/puzzles', '/puzzles/first-steps', '/learn', '/learn/first-codebreak', '/learn/beyond-one-alphabet', '/learn/how-enigma-fell', '/learn/babington-plot', '/learn/kryptos-k2', '/learn/gold-bug', '/learn/barbarossa', '/learn/pt-109', '/reference/timeline',
    '/reference/glossary', '/reference/tables', '/reference/modern/one-time-pad', '/reference/modern/diffie-hellman', '/reference/modern/rsa', '/reference/modern/hashing',
]

// Plus every workshop tool and analysis, so a new one is checked automatically.
const toolIds = [...fs.readFileSync('src/components/pages/WorkshopPage/WorkshopTool/availableTools.ts', 'utf8').matchAll(/^\s+"([a-z0-9-]+)",/gm)].map(m => `/workshop/${m[1]}`)
const analysisIds = [...fs.readFileSync('src/data/analysis.ts', 'utf8').matchAll(/id: "([a-z0-9-]+)"/g)].map(m => `/analysis/${m[1]}`)
const PAGES = [...new Set([...LISTED, ...toolIds, ...analysisIds])]

for (const theme of ['dark', 'light'] as const) {
    for (const route of PAGES) {
        test(`${route} (${theme}) has no accessibility violations`, async ({ page }) => {
            await page.addInitScript(value => localStorage.setItem('cryptography-guide:theme', value), theme)
            await page.goto(`#${route}`)
            await expect(page.locator('main')).toBeVisible()
            // Fill the first text box so result panels are checked too.
            const box = page.locator('main textarea:visible').first()
            if (await box.count()) await box.fill('Wkh txlfn eurzq ira mxpsv ryhu wkh odcb grj')
            await page.waitForTimeout(300)

            const results = await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa']).analyze()
            const summary = results.violations.map(v =>
                `${v.id} (${v.impact}): ${v.help}\n` + v.nodes.slice(0, 4).map(n => `    ${n.target.join(' ')} ${n.failureSummary?.split('\n')[1]?.trim() ?? ''}`).join('\n'))
            expect(summary, summary.join('\n')).toEqual([])
        })
    }
}

test('keyboard users can reach controls and see where focus is', async ({ page }) => {
    await page.goto('#/catalog')
    await expect(page.locator('.tool-card').first()).toBeVisible()

    // Tab until the search box is focused, then on to the first filter chip.
    let found = false
    for (let i = 0; i < 25 && !found; i++) {
        await page.keyboard.press('Tab')
        found = await page.evaluate(() => document.activeElement?.getAttribute('aria-label') === 'Search tools')
    }
    expect(found, 'search box reachable by Tab').toBe(true)

    for (let i = 0; i < 4; i++) await page.keyboard.press('Tab')
    const outline = await page.evaluate(() => {
        const style = getComputedStyle(document.activeElement!)
        return `${style.outlineStyle} ${style.outlineWidth}`
    })
    expect(outline).toBe('solid 2px')

    // Filter chips work from the keyboard.
    const chip = page.getByRole('button', { name: 'Beginner' })
    await chip.focus()
    await page.keyboard.press('Enter')
    await expect(chip).toHaveAttribute('aria-pressed', 'true')
})

test('the Enigma keyboard can be typed on with the keyboard', async ({ page }) => {
    await page.goto('#/workshop/enigma')
    await page.getByRole('button', { name: 'Key H' }).focus()
    await page.keyboard.press('Enter')
    await page.keyboard.press('Space')
    await expect(visibleTextareas(page).first()).toHaveValue('HH')
})
