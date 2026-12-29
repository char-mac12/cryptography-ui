import { describe, expect, it, vi } from 'vitest'
import { fireEvent, render, screen, waitFor, within } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import { decryptPlayfair, encryptPlayfair, generateKeywordSquare } from '../../cryptography/ciphers/playfair'

// The solver itself is tested in playfairSolver.test.tsx; here it returns the
// right square at once so the panel can be tested quickly.
vi.mock('../../cryptography/solvers/playfairSolver', () => ({
    solvePlayfair: (text: string) => {
        const square = generateKeywordSquare('MONARCHY').flat().join('')
        return { square, plaintext: decryptPlayfair(text, square), score: -2 }
    },
    isPlayfairSolved: () => true,
}))

const { default: PlayfairTool } = await import('../../components/pages/WorkshopPage/WorkshopTool/Tools/CipherTools/PlayfairTool/PlayfairTool')

const TEXT = 'hide the gold in the tree stump behind the chapel and meet me at the old bridge after midnight'

describe('Playfair solver panel', () => {
    it('only appears when decrypting', () => {
        render(<MemoryRouter><PlayfairTool /></MemoryRouter>)
        expect(screen.queryByRole('region', { name: 'Crack It' })).not.toBeInTheDocument()
    })

    it('solves on request, shows the square and loads it as the key', async () => {
        localStorage.setItem('cryptography-guide:playfair.mode', JSON.stringify('decrypt'))
        localStorage.setItem('cryptography-guide:playfair.input', JSON.stringify(encryptPlayfair(TEXT, 'MONARCHY')))
        const { container } = render(<MemoryRouter><PlayfairTool /></MemoryRouter>)
        const panel = screen.getByRole('region', { name: 'Crack It' })
        expect(within(panel).getByText(/works best with 300\+ letters/)).toBeInTheDocument()
        fireEvent.click(within(panel).getByRole('button', { name: 'Solve' }))
        const use = await waitFor(() => within(panel).getByRole('button', { name: 'Use this square' }))
        expect(within(panel).getByText(/Solved: this reads as English/)).toBeInTheDocument()
        expect(within(panel).getByRole('table', { name: 'Recovered key square' })).toHaveTextContent('MONARCHY')
        fireEvent.click(use)
        expect((container.querySelector('input.keyword-input') as HTMLInputElement).value).toMatch(/^MONARCHY/)
        expect(Array.from(container.querySelectorAll('textarea')).map(box => box.value).join(' ')).toMatch(/HIDETHEGOLDINTHETREXESTUMP/)
    })
})

describe('Playfair odd-length ciphertext', () => {
    it('decrypts with padding and a notice instead of crashing', () => {
        localStorage.setItem('cryptography-guide:playfair.mode', JSON.stringify('decrypt'))
        localStorage.setItem('cryptography-guide:playfair.input', JSON.stringify('BMODZ'))
        render(<MemoryRouter><PlayfairTool /></MemoryRouter>)
        expect(screen.getByText(/always has an even number of letters/)).toBeInTheDocument()
    })
})
