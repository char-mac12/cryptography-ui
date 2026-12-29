import { describe, expect, it } from 'vitest'
import { fireEvent, render, screen, waitFor } from '@testing-library/react'
import { MemoryRouter, Route, Routes } from 'react-router-dom'
import ModernPage from '../../components/pages/ReferencePage/ModernPage/ModernPage'
import { TIMELINE } from '../../data/timeline'

function renderDemo(path: string) {
    return render(
        <MemoryRouter initialEntries={[path]}>
            <Routes>
                <Route path="/reference/modern" element={<ModernPage />} />
                <Route path="/reference/modern/:demoId" element={<ModernPage />} />
            </Routes>
        </MemoryRouter>,
    )
}

describe('modern cryptography demos', () => {
    it('labels every demo as teaching-only and links between them', () => {
        renderDemo('/reference/modern/rsa')
        expect(screen.getByRole('note')).toHaveTextContent('Teaching demos only')
        const tabs = screen.getByRole('navigation', { name: 'Demos' })
        expect(tabs.querySelectorAll('a')).toHaveLength(4)
        expect(tabs.querySelector('a.active')).toHaveTextContent('Toy RSA')
    })

    it('goes to the first demo from /reference/modern', () => {
        renderDemo('/reference/modern')
        expect(screen.getByRole('heading', { name: /XOR: flip the bits/ })).toBeInTheDocument()
    })

    it('one-time pad: XOR decrypts, and crib dragging a reused pad finds the other message', () => {
        renderDemo('/reference/modern/one-time-pad')
        expect(screen.getByText(/XOR with the pad again/)).toHaveTextContent('MEET AT THE BRIDGE')
        expect(screen.getByRole('status')).toHaveTextContent('At position 12')
        expect(screen.getByRole('status')).toHaveTextContent('PPLIES')
    })

    it('Diffie–Hellman: both sides reach the same secret', () => {
        renderDemo('/reference/modern/diffie-hellman')
        expect(screen.getByRole('status')).toHaveTextContent('Both get 18')
        fireEvent.change(screen.getByLabelText("Bob's secret b"), { target: { value: '6' } })
        // 5^(4·6) mod 23 = 2
        expect(screen.getByRole('status')).toHaveTextContent('Both get 2.')
    })

    it('RSA: builds keys, round-trips a number and explains a bad e', () => {
        renderDemo('/reference/modern/rsa')
        expect(screen.getByText(/Private key/)).toHaveTextContent('d = 2753')
        expect(screen.getByText(/Decrypt with the private key/)).toHaveTextContent('= 65')
        fireEvent.change(screen.getByLabelText('Public exponent e'), { target: { value: '3' } })
        expect(screen.getByRole('alert')).toHaveTextContent('share a factor')
    })

    it('hashing: shows SHA-256 and how many bits a small change flips', async () => {
        renderDemo('/reference/modern/hashing')
        await waitFor(() => expect(screen.getByRole('status')).toHaveTextContent(/of 256 bits/))
        fireEvent.change(screen.getByLabelText('Slightly different text'), { target: { value: 'The quick brown fox' } })
        await waitFor(() => expect(screen.getByRole('status')).toHaveTextContent('Same text, same hash.'))
    })

    it('the timeline links to the demos', () => {
        expect(TIMELINE.filter(event => event.demoId).map(event => event.demoId)).toEqual(['one-time-pad', 'diffie-hellman', 'rsa'])
    })
})
