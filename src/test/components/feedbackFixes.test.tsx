import { afterEach, describe, expect, it, vi } from 'vitest'
import { act, fireEvent, render, screen, waitFor, within } from '@testing-library/react'
import { Suspense } from 'react'
import App from '../../App'
import PlaintextPreparation from '../../components/pages/WorkshopPage/WorkshopTool/Tools/CipherTools/PlayfairTool/PlaintextPreparation/PlaintextPreparation'
import TextBox from '../../components/pages/Shared/ToolTextArea/TextBox/TextBox'
import { lazyPage } from '../../components/pages/Shared/lazyPage'
import ErrorBoundary from '../../components/pages/Shared/ErrorBoundary/ErrorBoundary'
import { encryptCaesar } from '../../cryptography/ciphers/caesar'

const PLAINTEXT = 'the quick brown fox jumps over the lazy dog near the old mill at midnight'

async function renderAt(path: string) {
    window.location.hash = `#${path}`
    render(<App />)
    await waitFor(() => expect(screen.queryByText('Loading…')).not.toBeInTheDocument(), { timeout: 5000 })
}

function nav() {
    return within(screen.getByRole('navigation', { name: 'Main' }))
}

function visibleTextareas() {
    // Hidden (kept-alive) pages are display:none; only count the visible ones.
    return Array.from(document.querySelectorAll('main textarea')).filter(
        element => !element.closest('[style*="display: none"]')
    ) as HTMLTextAreaElement[]
}

afterEach(() => {
    window.location.hash = ''
})

// These render the whole app and import pages lazily, which can be slow
// while other test files run in parallel.
describe('keeping your work when switching tabs', { timeout: 15000 }, () => {
    it('keeps workshop text after visiting another tab', async () => {
        await renderAt('/workshop/vigenere')
        fireEvent.change(visibleTextareas()[0], { target: { value: 'attack at dawn' } })

        fireEvent.click(nav().getByRole('link', { name: /Analysis/ }))
        await waitFor(() => expect(screen.getByRole('heading', { level: 1, name: 'Analysis' })).toBeVisible(), { timeout: 5000 })

        fireEvent.click(nav().getByRole('link', { name: /Workshop/ }))
        await waitFor(() => expect(screen.getByRole('heading', { level: 1, name: 'Workshop' })).toBeVisible())

        expect(window.location.hash).toBe('#/workshop/vigenere')
        expect(visibleTextareas()[0]).toHaveValue('attack at dawn')
    })

    it('keeps each tool\'s text when switching tools', async () => {
        await renderAt('/workshop/atbash')
        fireEvent.change(visibleTextareas()[0], { target: { value: 'hello' } })

        act(() => { window.location.hash = '#/workshop/rot13' })
        await waitFor(() => expect(visibleTextareas()[0]).toHaveValue(''), { timeout: 5000 })

        act(() => { window.location.hash = '#/workshop/atbash' })
        await waitFor(() => expect(visibleTextareas()[0]).toHaveValue('hello'))
    })
})

describe('detector links carry the text', () => {
    it('opens an analysis page with the ciphertext filled in', async () => {
        await renderAt('/detector')
        const ciphertext = encryptCaesar(PLAINTEXT, 7)
        fireEvent.change(screen.getByPlaceholderText('Paste ciphertext here...'), { target: { value: ciphertext } })

        const top = (await screen.findAllByRole('article'))[0]
        fireEvent.click(within(top).getByRole('link', { name: 'Frequency Analysis' }))

        await waitFor(() => expect(window.location.hash).toBe('#/analysis/frequency-analysis'), { timeout: 5000 })
        await waitFor(() => expect(visibleTextareas()[0]).toHaveValue(ciphertext), { timeout: 5000 })
    })

    it('opens the workshop decrypting with the key it found', async () => {
        await renderAt('/detector')
        const ciphertext = encryptCaesar(PLAINTEXT, 7)
        fireEvent.change(screen.getByPlaceholderText('Paste ciphertext here...'), { target: { value: ciphertext } })

        const top = (await screen.findAllByRole('article'))[0]
        fireEvent.click(within(top).getByRole('link', { name: /Open in Workshop/ }))

        await waitFor(() => expect(window.location.hash).toBe('#/workshop/caesar'), { timeout: 5000 })
        await waitFor(() => expect(visibleTextareas()).toHaveLength(2), { timeout: 5000 })
        const [first, second] = visibleTextareas()
        const values = [first.value, second.value]
        expect(values).toContain(ciphertext)
        expect(values).toContain(PLAINTEXT.toUpperCase())
    })
})

describe('Playfair preparation', () => {
    it('marks doubled pairs and the X letters that were added', () => {
        const { container } = render(<PlaintextPreparation plaintext="balloon" />)

        // BA LL OO N -> BA LX LO ON
        expect(Array.from(container.querySelectorAll('.plaintext-pair.problem')).map(el => el.textContent)).toEqual(['LL', 'OO'])
        expect(Array.from(container.querySelectorAll('.plaintext-pair.added')).map(el => el.textContent)).toEqual(['LX'])
    })

    it('shows every pair instead of cutting long text off', () => {
        const { container } = render(<PlaintextPreparation plaintext={'this is my message and it is in english '.repeat(4)} />)
        const steps = container.querySelectorAll('.plaintext-pairs')

        expect(steps[1].querySelectorAll('.plaintext-pair').length).toBeGreaterThan(60)
    })

    it('marks the padding X', () => {
        const { container } = render(<PlaintextPreparation plaintext="cat" />)
        const finalStep = container.querySelectorAll('.plaintext-pairs')[2]

        expect(finalStep.querySelector('.plaintext-pair.added')).toHaveTextContent('TX')
    })
})

describe('copy buttons', () => {
    it('copies the text box contents', async () => {
        const writeText = vi.fn().mockResolvedValue(undefined)
        Object.defineProperty(navigator, 'clipboard', { value: { writeText }, configurable: true })
        render(<TextBox title="Ciphertext" value="KHOOR" placeholder="" />)

        fireEvent.click(screen.getByRole('button', { name: 'Copy ciphertext' }))

        expect(writeText).toHaveBeenCalledWith('KHOOR')
        expect(await screen.findByText('Copied ✓')).toBeInTheDocument()
        expect(screen.getByLabelText('Ciphertext')).toHaveValue('KHOOR')
    })

    it('is disabled when there is nothing to copy', () => {
        render(<TextBox title="Ciphertext" value="" placeholder="" />)

        expect(screen.getByRole('button', { name: 'Copy ciphertext' })).toBeDisabled()
    })
})

describe('lazy pages after a deploy', () => {
    const realLocation = window.location

    afterEach(() => {
        Object.defineProperty(window, 'location', { value: realLocation, configurable: true, writable: true })
    })

    it('keeps showing the loading message and reloads once when a page file is missing', async () => {
        sessionStorage.clear()
        const reload = vi.fn()
        Object.defineProperty(window, 'location', { value: { ...realLocation, reload }, configurable: true, writable: true })
        const Page = lazyPage(() => Promise.reject(new Error('Failed to fetch dynamically imported module')))

        render(<Suspense fallback={<p>Loading…</p>}><Page /></Suspense>)

        await waitFor(() => expect(reload).toHaveBeenCalledTimes(1))
        expect(screen.getByText('Loading…')).toBeInTheDocument()
    })

    it('shows the error if it already reloaded moments ago', async () => {
        sessionStorage.setItem('page-reload-at', String(Date.now()))
        const reload = vi.fn()
        Object.defineProperty(window, 'location', { value: { ...realLocation, reload }, configurable: true, writable: true })
        vi.spyOn(console, 'error').mockImplementation(() => {})
        const Page = lazyPage(() => Promise.reject(new Error('missing')))

        render(
            <ErrorBoundary label="the page">
                <Suspense fallback={<p>Loading…</p>}><Page /></Suspense>
            </ErrorBoundary>
        )

        expect(await screen.findByRole('alert')).toBeInTheDocument()
        expect(reload).not.toHaveBeenCalled()
        vi.restoreAllMocks()
    })
})
