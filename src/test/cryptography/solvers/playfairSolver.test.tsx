import { describe, expect, it } from 'vitest'
import { fireEvent, render, screen, within } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import { decryptPlayfair, encryptPlayfair, preparePlaintext } from '../../../cryptography/ciphers/playfair'
import { isPlayfairSolved, solvePlayfair } from '../../../cryptography/solvers/playfairSolver'
import DetectorPage from '../../../components/pages/DetectorPage/DetectorPage'

const TEXT =
    'It is a truth universally acknowledged that a single man in possession of a good fortune must be in want of a wife ' +
    'however little known the feelings or views of such a man may be on his first entering a neighbourhood this truth is ' +
    'so well fixed in the minds of the surrounding families that he is considered the rightful property of some one or ' +
    'other of their daughters my dear mister bennet said his lady'

describe('Playfair solver', () => {
    it('recovers the plaintext and a square that decrypts it', () => {
        const ciphertext = encryptPlayfair(TEXT, 'monarchy')

        const result = solvePlayfair(ciphertext, { stopWhen: isPlayfairSolved })

        expect(result.plaintext).toBe(preparePlaintext(TEXT).join(''))
        expect(result.square).toMatch(/^[A-IK-Z]{25}$/)
        expect(new Set(result.square).size).toBe(25)
        // The square works as the Playfair tool's keyword.
        expect(decryptPlayfair(ciphertext, result.square)).toBe(result.plaintext)
    }, 30000)

    it('reports progress and stops early once solved', () => {
        const progress: number[] = []
        solvePlayfair(encryptPlayfair(TEXT, 'keyword'), {
            runs: 6,
            onProgress: value => progress.push(value),
            stopWhen: isPlayfairSolved,
        })

        expect(progress.length).toBeGreaterThan(0)
        expect(progress.length).toBeLessThan(6)
    }, 30000)

    it('does not call a short, unsolved text solved', () => {
        const short = encryptPlayfair(TEXT.slice(0, 166), 'zebras')

        const result = solvePlayfair(short, { runs: 2, seed: 5 })
        const truth = preparePlaintext(TEXT.slice(0, 166)).join('')

        expect(isPlayfairSolved(result)).toBe(result.plaintext === truth)
    }, 30000)
})

describe('detector page', () => {
    it('solves a Playfair cipher on request and links to the tool with the key', async () => {
        render(<MemoryRouter><DetectorPage /></MemoryRouter>)
        fireEvent.change(screen.getByPlaceholderText('Paste ciphertext here...'), { target: { value: encryptPlayfair(TEXT, 'monarchy') } })

        const card = (await screen.findAllByRole('article')).find(article => /Playfair/.test(article.textContent ?? ''))!
        expect(card).toBeDefined()
        fireEvent.click(within(card).getByRole('button', { name: 'Try to solve' }))

        expect(await within(card).findByText('Solved', {}, { timeout: 30000 })).toBeInTheDocument()
        expect(within(card).getByText(/^ITISATRUTHUNIVERSAL/)).toBeInTheDocument()
        expect(within(card).getByRole('link', { name: /Open in Workshop with this key/ })).toHaveAttribute('href', '/workshop/playfair')
    }, 40000)
})
