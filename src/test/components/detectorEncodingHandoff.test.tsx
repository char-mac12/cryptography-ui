import { afterEach, describe, expect, it } from 'vitest'
import { fireEvent, render, screen, waitFor, within } from '@testing-library/react'
import App from '../../App'
import { textToAscii } from '../../cryptography/encodings/ascii'

function visibleTextareas() {
    return Array.from(document.querySelectorAll('main textarea')).filter(
        element => !element.closest('[style*="display: none"]')
    ) as HTMLTextAreaElement[]
}

afterEach(() => {
    window.location.hash = ''
})

describe('detector → ASCII tool', () => {
    it('opens hex codes in the ASCII tool set to hexadecimal', async () => {
        window.location.hash = '#/detector'
        render(<App />)
        const hex = textToAscii('Meet at noon', 'hex')
        fireEvent.change(await screen.findByPlaceholderText('Paste ciphertext here...', {}, { timeout: 5000 }), { target: { value: hex } })

        const top = (await screen.findAllByRole('article'))[0]
        expect(top).toHaveTextContent('ASCII (hexadecimal)')
        fireEvent.click(within(top).getByRole('link', { name: /Open in Workshop/ }))

        await waitFor(() => expect(window.location.hash).toBe('#/workshop/ascii'), { timeout: 5000 })
        await waitFor(() => expect(visibleTextareas()[0]).toHaveValue(hex), { timeout: 5000 })
        expect(visibleTextareas()[1]).toHaveValue('Meet at noon')
    })
})

describe('detector → Columnar tool', () => {
    it('opens with the keyword the detector found and shows the plaintext', async () => {
        const { encryptColumnar } = await import('../../cryptography/ciphers/columnarTransposition')
        const message = 'It is a truth universally acknowledged that a single man in possession of a good fortune must be in want of a wife'
        const ciphertext = encryptColumnar(message, 'castle')
        window.location.hash = '#/detector'
        render(<App />)
        fireEvent.change(await screen.findByPlaceholderText('Paste ciphertext here...', {}, { timeout: 5000 }), { target: { value: ciphertext } })

        const top = (await screen.findAllByRole('article', {}, { timeout: 5000 }))[0]
        expect(top).toHaveTextContent('Columnar Transposition')
        fireEvent.click(within(top).getByRole('link', { name: /Open in Workshop/ }))

        await waitFor(() => expect(window.location.hash).toBe('#/workshop/columnar-transposition'), { timeout: 5000 })
        await waitFor(() => expect(visibleTextareas()[1]).toHaveValue(message.toUpperCase().replace(/[^A-Z]/g, '')), { timeout: 5000 })
    })
})
