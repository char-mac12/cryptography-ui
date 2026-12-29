import { describe, expect, it, vi } from 'vitest'
import { fireEvent, render, screen, waitFor } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import { applyShareLink, shareLink, storageKeyForPath } from '../../components/pages/Shared/share'
import { STORAGE_PREFIX } from '../../components/pages/Shared/usePersistentState'
import VigenereTool from '../../components/pages/WorkshopPage/WorkshopTool/Tools/CipherTools/VigenereTool/VigenereTool'
import ShareButton from '../../components/pages/Shared/ShareButton/ShareButton'

const LOCATION = { origin: 'https://example.com', pathname: '/cryptography-ui/' }

function hashOf(link: string) {
    return link.slice(link.indexOf('#'))
}

describe('share links', () => {
    it('maps pages to the key their state is saved under', () => {
        expect(storageKeyForPath('/workshop/vigenere')).toBe('vigenere')
        expect(storageKeyForPath('/analysis/n-gram-analysis')).toBe('analysis.n-gram-analysis')
        expect(storageKeyForPath('/catalog')).toBeNull()
    })

    it('round-trips a tool\'s saved state through a link', () => {
        localStorage.setItem(STORAGE_PREFIX + 'vigenere.input', JSON.stringify('attack at dawn ✓ émoji 🙂'))
        localStorage.setItem(STORAGE_PREFIX + 'vigenere.keyword', JSON.stringify('LEMON'))
        localStorage.setItem(STORAGE_PREFIX + 'morse.input', JSON.stringify('not shared'))
        const link = shareLink('/workshop/vigenere', LOCATION)
        expect(link.startsWith('https://example.com/cryptography-ui/#/workshop/vigenere?share=')).toBe(true)

        localStorage.clear()
        const cleaned = applyShareLink(hashOf(link))

        expect(cleaned).toBe('#/workshop/vigenere')
        expect(JSON.parse(localStorage.getItem(STORAGE_PREFIX + 'vigenere.input')!)).toBe('attack at dawn ✓ émoji 🙂')
        expect(JSON.parse(localStorage.getItem(STORAGE_PREFIX + 'vigenere.keyword')!)).toBe('LEMON')
        expect(localStorage.getItem(STORAGE_PREFIX + 'morse.input')).toBeNull()
    })

    it('replaces what the recipient had saved for that tool only', () => {
        localStorage.setItem(STORAGE_PREFIX + 'vigenere.keyword', JSON.stringify('SHARED'))
        const link = shareLink('/workshop/vigenere', LOCATION)
        localStorage.clear()
        localStorage.setItem(STORAGE_PREFIX + 'vigenere.input', JSON.stringify('mine'))
        localStorage.setItem(STORAGE_PREFIX + 'caesar.input', JSON.stringify('also mine'))

        applyShareLink(hashOf(link))

        expect(localStorage.getItem(STORAGE_PREFIX + 'vigenere.input')).toBeNull()
        expect(localStorage.getItem(STORAGE_PREFIX + 'caesar.input')).toBe('"also mine"')
    })

    it('ignores broken links but still tidies the address', () => {
        expect(applyShareLink('#/workshop/vigenere?share=%%%not-base64')).toBe('#/workshop/vigenere')
        expect(localStorage.length).toBe(0)
    })

    it('does nothing for ordinary addresses', () => {
        expect(applyShareLink('#/workshop/vigenere')).toBeNull()
        expect(applyShareLink('#/catalog?difficulty=Beginner')).toBeNull()
    })

    it('keeps other query parameters', () => {
        expect(applyShareLink('#/catalog?q=x&share=e30')).toBe('#/catalog?q=x')
    })

    it('opens a tool with the shared text and keyword', () => {
        localStorage.setItem(STORAGE_PREFIX + 'vigenere.input', JSON.stringify('attack at dawn'))
        localStorage.setItem(STORAGE_PREFIX + 'vigenere.keyword', JSON.stringify('LEMON'))
        const link = shareLink('/workshop/vigenere', LOCATION)
        localStorage.clear()

        applyShareLink(hashOf(link))
        const { container } = render(<MemoryRouter><VigenereTool /></MemoryRouter>)

        const [input, output] = Array.from(container.querySelectorAll('textarea'))
        expect(input).toHaveValue('attack at dawn')
        expect(output).toHaveValue('LXFOPV EF RNHR')
    })

    it('the Share button copies the link', async () => {
        const writeText = vi.fn().mockResolvedValue(undefined)
        Object.defineProperty(navigator, 'clipboard', { value: { writeText }, configurable: true })
        localStorage.setItem(STORAGE_PREFIX + 'morse.input', JSON.stringify('SOS'))
        render(<MemoryRouter initialEntries={['/workshop/morse']}><ShareButton /></MemoryRouter>)

        fireEvent.click(screen.getByRole('button', { name: 'Share' }))

        await waitFor(() => expect(writeText).toHaveBeenCalled())
        expect(writeText.mock.calls[0][0]).toMatch(/#\/workshop\/morse\?share=/)
        expect(await screen.findByText('Link copied ✓')).toBeInTheDocument()
    })
})
