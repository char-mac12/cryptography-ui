import { describe, expect, it } from 'vitest'
import { fireEvent, render, screen, within } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import VigenereTool from '../../components/pages/WorkshopPage/WorkshopTool/Tools/CipherTools/VigenereTool/VigenereTool'
import { encryptVigenere } from '../../cryptography/ciphers/vigenere'

const PASSAGE = 'For three hundred years this cipher was called unbreakable because each letter of the keyword uses a different shift, which flattens the letter frequencies. But the keyword repeats, and when the same words line up with the same part of the key they produce the same ciphertext, which gives away the length of the key.'

function renderDecrypting(text: string) {
    localStorage.setItem('cryptography-guide:vigenere.mode', JSON.stringify('decrypt'))
    localStorage.setItem('cryptography-guide:vigenere.input', JSON.stringify(text))
    return render(<MemoryRouter><VigenereTool /></MemoryRouter>)
}

describe('Vigenère crack panel', () => {
    it('only appears when decrypting', () => {
        render(<MemoryRouter><VigenereTool /></MemoryRouter>)
        expect(screen.queryByRole('region', { name: 'Crack It' })).not.toBeInTheDocument()
    })

    it('asks for more text when there is too little', () => {
        renderDecrypting('ABCDEF')
        expect(within(screen.getByRole('region', { name: 'Crack It' })).getByText(/at least 30 letters/)).toBeInTheDocument()
    })

    it('finds the key length and the key letter by letter, and loads it', () => {
        const { container } = renderDecrypting(encryptVigenere(PASSAGE, 'CIPHER'))
        const panel = screen.getByRole('region', { name: 'Crack It' })
        expect(within(panel).getByRole('button', { name: /Key length 6,/ })).toHaveAttribute('aria-pressed', 'true')
        const letters = Array.from(panel.querySelectorAll('.poly-column-letter')).map(el => el.textContent).join('')
        expect(letters).toBe('CIPHER')
        fireEvent.click(within(panel).getByRole('button', { name: 'Use key CIPHER' }))
        expect((container.querySelector('input.keyword-input') as HTMLInputElement).value).toBe('CIPHER')
        expect(Array.from(container.querySelectorAll('textarea')).map(box => box.value).join(' ')).toMatch(/three hundred years/i)
    })

    it('lets you try another key length', () => {
        renderDecrypting(encryptVigenere(PASSAGE, 'CIPHER'))
        const panel = screen.getByRole('region', { name: 'Crack It' })
        fireEvent.click(within(panel).getByRole('button', { name: /Key length 3,/ }))
        expect(panel.querySelectorAll('.poly-column-letter')).toHaveLength(3)
        expect(within(panel).getByText(/not readable yet/)).toBeInTheDocument()
    })
})
