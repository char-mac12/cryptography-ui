import { describe, expect, it } from 'vitest'
import { fireEvent, render, screen, within } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import DetectorPage from '../../components/pages/DetectorPage/DetectorPage'
import { encryptCaesar } from '../../cryptography/ciphers/caesar'

function renderDetector() {
    return render(
        <MemoryRouter>
            <DetectorPage />
        </MemoryRouter>
    )
}

describe('DetectorPage', () => {
    it('shows no results until text is entered', () => {
        renderDetector()

        expect(screen.queryByText('Most likely ciphers')).not.toBeInTheDocument()
    })

    it('detects a Caesar cipher as you type and links to the workshop', () => {
        renderDetector()

        fireEvent.change(screen.getByRole('textbox'), {
            target: { value: encryptCaesar('the quick brown fox jumps over the lazy dog near the river bank', 4) },
        })

        const top = screen.getAllByRole('article')[0]
        expect(within(top).getByText('Caesar Cipher')).toBeInTheDocument()
        expect(within(top).getByText('shift 4')).toBeInTheDocument()
        expect(within(top).getByText('THE QUICK BROWN FOX JUMPS OVER THE LAZY DOG NEAR THE RIVER BANK')).toBeInTheDocument()
        expect(within(top).getByRole('link', { name: /Open in Workshop/ })).toHaveAttribute('href', '/workshop/caesar')
        expect(within(top).getByRole('meter')).toHaveAttribute('aria-valuenow')
    })

    it.each([
        ['Vigenère', 'Vigenère Cipher', 'DICKENS'],
        ['Rail Fence', 'Rail Fence Cipher', '4 rails'],
        ['Morse', 'Morse Code', undefined],
    ])('solves the %s example', (button, cipher, key) => {
        renderDetector()

        fireEvent.click(screen.getByRole('button', { name: button }))

        const top = screen.getAllByRole('article')[0]
        expect(within(top).getByText(cipher)).toBeInTheDocument()
        if (key) expect(within(top).getByText(key)).toBeInTheDocument()
    })

    it('warns when the text is short', () => {
        renderDetector()

        fireEvent.change(screen.getByRole('textbox'), { target: { value: 'KHOOR ZRUOG' } })

        expect(screen.getByText(/unreliable on short texts/)).toBeInTheDocument()
    })
})
