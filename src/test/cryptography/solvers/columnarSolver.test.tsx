import { describe, expect, it } from 'vitest'
import { encryptColumnar, decryptColumnar } from '../../../cryptography/ciphers/columnarTransposition'
import { solveColumnar } from '../../../cryptography/solvers/columnarSolver'
import { detectCipher } from '../../../cryptography/detectors/detector'
import { encryptRailFence } from '../../../cryptography/ciphers/railFence'

const PASSAGE =
    'It is a truth universally acknowledged, that a single man in possession of a good fortune, ' +
    'must be in want of a wife. However little known the feelings or views of such a man may be ' +
    'on his first entering a neighbourhood, this truth is so well fixed in the minds of the surrounding families.'

const letters = (text: string) => text.toUpperCase().replace(/[^A-Z]/g, '')

describe('columnar transposition solver', () => {
    it.each(['zebra', 'castle', 'germany', 'tortoise', 'cryptogram', 'blacksmith'])(
        'recovers a passage encrypted with keyword %s',
        keyword => {
            const ciphertext = encryptColumnar(PASSAGE, keyword)

            const result = solveColumnar(ciphertext)

            expect(result.plaintext).toBe(letters(PASSAGE))
            expect(result.columns).toBe(keyword.length)
        }
    )

    it('returns a keyword that decrypts the ciphertext in the Columnar tool', () => {
        const ciphertext = encryptColumnar(PASSAGE, 'germany')

        const result = solveColumnar(ciphertext)

        expect(decryptColumnar(ciphertext, result.keyword)).toBe(letters(PASSAGE))
    })

    it('handles a short message', () => {
        const message = 'we are discovered flee at once and meet at the old mill'
        const result = solveColumnar(encryptColumnar(message, 'zebras'))

        expect(result.plaintext).toBe(letters(message))
    })

    it('is quick enough to run in the detector', () => {
        const ciphertext = encryptColumnar(PASSAGE, 'cryptogram')
        const start = performance.now()
        solveColumnar(ciphertext)
        expect(performance.now() - start).toBeLessThan(1500)
    })
})

describe('detector', () => {
    it('solves a columnar transposition and links to the tool with the keyword', () => {
        const ciphertext = encryptColumnar(PASSAGE, 'castle')

        const top = detectCipher(ciphertext).predictions[0]

        expect(top.id).toBe('columnar-transposition')
        expect(top.decryption).toBe(letters(PASSAGE))
        expect(top.toolId).toBe('columnar-transposition')
        expect(decryptColumnar(ciphertext, String(top.keyParams?.keyword))).toBe(letters(PASSAGE))
        expect(top.confidence).toBeGreaterThanOrEqual(70)
    })

    it('still finds Rail Fence ciphers', () => {
        // Rail Fence is a transposition too; it has its own brute force.
        const top = detectCipher(encryptRailFence(PASSAGE, 4)).predictions.map(p => p.id)
        expect(top).toContain('rail-fence')
    })
})
