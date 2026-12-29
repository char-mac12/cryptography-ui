import { describe, expect, it } from 'vitest'
import { encryptSubstitution, decryptSubstitution, keywordAlphabet } from '../../../cryptography/ciphers/substitution'
import { solveSubstitution } from '../../../cryptography/solvers/substitutionSolver'
import { detectCipher } from '../../../cryptography/detectors/detector'
import { quadgramScore } from '../../../cryptography/analysis/quadgramScore'

const PASSAGE =
    'It is a truth universally acknowledged, that a single man in possession of a good fortune, ' +
    'must be in want of a wife. However little known the feelings or views of such a man may be ' +
    'on his first entering a neighbourhood, this truth is so well fixed in the minds of the surrounding families.'

const letters = (text: string) => text.toUpperCase().replace(/[^A-Z]/g, '')

describe('substitution cipher', () => {
    it('builds a keyword alphabet', () => {
        expect(keywordAlphabet('zebras')).toBe('ZEBRASCDFGHIJKLMNOPQTUVWXY')
        expect(keywordAlphabet('balloon')).toBe('BALONCDEFGHIJKMPQRSTUVWXYZ')
    })

    it('encrypts with a key alphabet and decrypts back, keeping spacing', () => {
        const key = keywordAlphabet('zebras')
        expect(encryptSubstitution('Flee at once!', key)).toBe('Siaa zq lkba!')
        expect(decryptSubstitution('Siaa zq lkba!', key)).toBe('Flee at once!')
    })
})

describe('substitution solver', () => {
    it.each(['zebras', 'cryptography', 'quickbrown'])('recovers a passage encrypted with keyword %s', keyword => {
        const ciphertext = encryptSubstitution(PASSAGE, keywordAlphabet(keyword))

        const result = solveSubstitution(ciphertext, { seed: 1 })

        expect(letters(result.plaintext)).toBe(letters(PASSAGE))
    })

    const DICKENS = 'It was the best of times, it was the worst of times, it was the age of wisdom, it was the age of foolishness, ' +
        'it was the epoch of belief, it was the epoch of incredulity, it was the season of Light, it was the season of Darkness, ' +
        'it was the spring of hope, it was the winter of despair, we had everything before us, we had nothing before us. '
    const dickens = (length: number) => DICKENS.repeat(8).slice(0, Math.round(length * 1.27))

    it.each([250, 800])('recovers a repetitive passage of %i letters', length => {
        const plain = dickens(length)
        const result = solveSubstitution(encryptSubstitution(plain, keywordAlphabet('zebras')), { seed: 3 })

        const wrong = [...letters(plain)].filter((char, i) => char !== letters(result.plaintext)[i]).length
        expect(wrong / letters(plain).length).toBeLessThan(0.02)
    })

    // Very short texts can have a wrong answer that looks more English than
    // the real one, so check the search finds an answer at least that good.
    it.each([[60, 1], [60, 3], [60, 7], [120, 1], [120, 3], [120, 7]])(
        'finds a decryption at least as English as the original in %i letters (seed %i)',
        (length, seed) => {
            const plain = dickens(length)
            const result = solveSubstitution(encryptSubstitution(plain, keywordAlphabet('zebras')), { seed })

            expect(quadgramScore(result.plaintext)).toBeGreaterThanOrEqual(quadgramScore(plain) - 0.01)
        }
    )

    it('returns the key as the plaintext letter for each ciphertext letter', () => {
        const key = keywordAlphabet('zebras')
        const ciphertext = encryptSubstitution(PASSAGE, key)

        const result = solveSubstitution(ciphertext, { seed: 1 })

        // Letters that appear in the text must map back correctly.
        for (const cipherLetter of new Set(letters(ciphertext))) {
            const plainLetter = String.fromCharCode(65 + key.indexOf(cipherLetter))
            expect(result.key[cipherLetter.charCodeAt(0) - 65]).toBe(plainLetter)
        }
    })

    it('is quick enough to run as you type', () => {
        const ciphertext = encryptSubstitution(PASSAGE, keywordAlphabet('zebras'))
        // Best of three, so a busy machine (other test files run in parallel)
        // doesn't fail the check: it's about the solver's speed, not the CPU's.
        const times = [1, 2, 3].map(() => {
            const start = performance.now()
            solveSubstitution(ciphertext, { seed: 2 })
            return performance.now() - start
        })
        expect(Math.min(...times)).toBeLessThan(400)
    })
})

describe('detector', () => {
    it('solves a keyword substitution instead of only guessing', () => {
        const ciphertext = encryptSubstitution(PASSAGE, keywordAlphabet('cryptography'))

        const top = detectCipher(ciphertext).predictions[0]

        expect(top.id).toBe('substitution')
        expect(letters(top.decryption ?? '')).toBe(letters(PASSAGE))
        expect(top.confidence).toBeGreaterThanOrEqual(70)
        expect(top.keyMapping).toMatch(/^[A-Z?]{26}$/)
    })
})

describe('detector page', () => {
    it('shows the solved substitution with its key table', async () => {
        const { render, screen, fireEvent, within } = await import('@testing-library/react')
        const { MemoryRouter } = await import('react-router-dom')
        const { default: DetectorPage } = await import('../../../components/pages/DetectorPage/DetectorPage')
        render(<MemoryRouter><DetectorPage /></MemoryRouter>)

        fireEvent.click(screen.getByRole('button', { name: 'Substitution' }))

        const top = (await screen.findAllByRole('article'))[0]
        expect(within(top).getByRole('heading')).toHaveTextContent('Simple Substitution Cipher')
        expect(within(top).getByText('Decrypted')).toBeInTheDocument()
        expect(within(top).getByText(/^It was the best of times/)).toBeInTheDocument()
        expect(within(top).getByRole('table', { name: /ciphertext letter to plaintext letter/ })).toBeInTheDocument()
    })
})
