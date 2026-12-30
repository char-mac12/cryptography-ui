import { test, expect, visibleTextareas } from './fixtures'

test('workshop text survives switching tabs', async ({ page }) => {
    await page.goto('#/workshop/vigenere')
    await visibleTextareas(page).first().fill('attack at dawn')

    await page.getByRole('navigation', { name: 'Main' }).getByRole('link', { name: /Analysis/ }).click()
    await expect(page).toHaveURL(/#\/analysis/)
    await page.getByRole('navigation', { name: 'Main' }).getByRole('link', { name: /Workshop/ }).click()

    await expect(page).toHaveURL(/#\/workshop\/vigenere$/)
    await expect(visibleTextareas(page).first()).toHaveValue('attack at dawn')
})

test('detector decrypts the Caesar example and opens it in the workshop', async ({ page }) => {
    await page.goto('#/detector')
    await page.getByRole('button', { name: /Caesar/ }).first().click()

    const top = page.getByRole('article').first()
    await expect(top).toContainText('Caesar')
    await top.getByRole('link', { name: /Open in Workshop/ }).click()

    await expect(page).toHaveURL(/#\/workshop\/caesar$/)
    await expect(visibleTextareas(page).nth(1)).toHaveValue(/IT WAS THE BEST OF TIMES/)
})

test('detector analysis links carry the text', async ({ page }) => {
    await page.goto('#/detector')
    await page.getByRole('button', { name: /Caesar/ }).first().click()
    const ciphertext = await visibleTextareas(page).first().inputValue()

    await page.getByRole('article').first().getByRole('link', { name: 'Frequency Analysis' }).click()

    await expect(page).toHaveURL(/#\/analysis\/frequency-analysis$/)
    await expect(visibleTextareas(page).first()).toHaveValue(ciphertext)
})

test('copy button copies the output', async ({ page, context, browserName }) => {
    test.skip(browserName !== 'chromium', 'clipboard permissions are Chromium-only')
    await context.grantPermissions(['clipboard-read', 'clipboard-write'])
    await page.goto('#/workshop/caesar')
    await visibleTextareas(page).first().fill('hello')

    await page.getByRole('button', { name: 'Copy ciphertext' }).click()

    await expect(page.getByRole('button', { name: 'Copy ciphertext' })).toHaveText(/Copied/)
    expect(await page.evaluate(() => navigator.clipboard.readText())).toBe('KHOOR')
})

test('detector solves the substitution example in a worker without freezing typing', async ({ page }) => {
    await page.goto('#/detector')
    await page.getByRole('button', { name: 'Substitution' }).click()

    const top = page.getByRole('article').first()
    await expect(top.getByRole('heading')).toHaveText('Simple Substitution Cipher')
    await expect(top).toContainText('It was the best of times it was the worst of times')

    // Typing stays responsive while the detector works.
    const box = visibleTextareas(page).first()
    await box.press('End')
    const start = Date.now()
    for (let i = 0; i < 10; i++) await box.press('KeyQ')
    expect(Date.now() - start).toBeLessThan(1000)
})

test('detector solves a Playfair cipher on request and opens it in the workshop', async ({ page }) => {
    // Opening of Pride and Prejudice, Playfair with keyword MONARCHY.
    const ciphertext = 'KSSXRSMZPDWMFXKMXBSUQCMBGRNVULYKKCPDRSBXGAEQLCRAGAVHXALIXAXSNAHPNIAVRHPHDZWMLCXLSDFKYNRAPRIOXGGFFHUGUFMTKSLPFEANNYPDFGIULUGAIQNMXFGUPAIPMEBOORAONBCINABFPIKATLGMLKAKYQRAFKFYHAZMFHRHPDSXZDZLBFXAPAUGSUPESAKCGAPDLCGABTHPPDILZMMNWMBKYQIOAESEILPDRSCFSXHMAQKBKMKCPDKMKIDPEVPQMNLFDZHNIPNOFMMGNMRPCFMNKPCFKABRWEDPKMLABCIMMOSXLKADGMMGLTBSCYSXSMCB'
    await page.goto('#/detector')
    await visibleTextareas(page).first().fill(ciphertext)

    const card = page.getByRole('article').filter({ hasText: 'Playfair' })
    await card.getByRole('button', { name: 'Try to solve' }).click()
    await expect(card.getByText('Solved', { exact: true })).toBeVisible({ timeout: 30_000 })
    await expect(card).toContainText('ITISATRUTHUNIVERSAL')

    await card.getByRole('link', { name: /Open in Workshop with this key/ }).click()
    await expect(page).toHaveURL(/#\/workshop\/playfair$/)
    await expect(visibleTextareas(page).nth(1)).toHaveValue(/^ITISATRUTHUNIVERSAL/)
})

test('work is still there after refreshing the page', async ({ page }) => {
    await page.goto('#/workshop/vigenere')
    await page.locator('input.keyword-input:visible').first().fill('LEMON')
    await visibleTextareas(page).first().fill('attack at dawn')
    await page.goto('#/analysis/frequency-analysis')
    await visibleTextareas(page).first().fill('some text to analyse')

    await page.reload()
    await expect(visibleTextareas(page).first()).toHaveValue('some text to analyse')

    await page.goto('#/workshop/vigenere')
    await expect(visibleTextareas(page).first()).toHaveValue('attack at dawn')
    await expect(visibleTextareas(page).nth(1)).toHaveValue('LXFOPV EF RNHR')
})

test('a share link opens the tool with the same text and key in a fresh browser', async ({ page, context, browser, browserName }) => {
    test.skip(browserName !== 'chromium', 'Reads the link back from the clipboard, which only Chromium allows in tests')
    await context.grantPermissions(['clipboard-read', 'clipboard-write'])
    await page.goto('#/workshop/vigenere')
    await page.locator('input.keyword-input:visible').first().fill('LEMON')
    await visibleTextareas(page).first().fill('attack at dawn')

    await page.getByRole('button', { name: 'Share' }).click()
    await expect(page.getByRole('button', { name: 'Link copied ✓' })).toBeVisible()
    const link = await page.evaluate(() => navigator.clipboard.readText())

    const fresh = await browser.newContext()
    const other = await fresh.newPage()
    await other.goto(link)
    await expect(other).toHaveURL(/#\/workshop\/vigenere$/)
    await expect(visibleTextareas(other).first()).toHaveValue('attack at dawn')
    await expect(visibleTextareas(other).nth(1)).toHaveValue('LXFOPV EF RNHR')
    await fresh.close()
})

test('the built site installs a service worker and works offline', async ({ page, context }) => {
    await page.goto('#/catalog')
    // Wait for the service worker to finish precaching. It controls pages
    // loaded after that, so reload once.
    await page.evaluate(async () => { await navigator.serviceWorker.ready })
    await page.reload()
    await expect.poll(() => page.evaluate(() => navigator.serviceWorker.controller !== null)).toBe(true)
    const manifest = await page.evaluate(async () => {
        const link = document.querySelector('link[rel="manifest"]') as HTMLLinkElement
        return (await fetch(link.href)).json()
    })
    expect(manifest.name).toBe('Cryptography Guide')

    await context.setOffline(true)
    await page.reload()
    await page.goto('#/workshop/vigenere')
    await expect(page.getByRole('heading', { name: 'Workshop' })).toBeVisible()
    await page.goto('#/detector')
    await expect(visibleTextareas(page).first()).toBeVisible()
    await context.setOffline(false)
})

test('number boxes in the modern demos can be cleared and retyped', async ({ page }) => {
    for (const [route, label] of [['rsa', 'Public exponent e'], ['diffie-hellman', "Alice's secret a"]] as const) {
        await page.goto(`#/reference/modern/${route}`)
        const box = page.getByLabel(label, { exact: false }).first()
        await box.click()
        await box.press('ControlOrMeta+A')
        await box.press('Backspace')
        await expect(box).toHaveValue('')
        await box.pressSequentially('17')
        await expect(box).toHaveValue('17')
    }
})

test('a historical Enigma message opens the machine with its settings', async ({ page }) => {
    await page.goto('#/learn/barbarossa')
    await page.getByRole('link', { name: /Enigma machine/ }).first().click()
    await expect(page).toHaveURL(/#\/workshop\/enigma$/)
    await expect(page.locator('main')).toContainText('AUFKL XABTE ILUNG')
})
