import { describe, expect, it } from 'vitest'
import { encryptAffine } from '../../../cryptography/ciphers/affine'
import { crackAffine, crackPolyalphabetic, crackScytale, keyLengthScores } from '../../../cryptography/solvers/crackers'
import { encryptScytale } from '../../../cryptography/ciphers/scytale'
import { encryptVigenere } from '../../../cryptography/ciphers/vigenere'
import { beaufort } from '../../../cryptography/ciphers/beaufort'

const SENTENCE = 'the quick brown fox jumps over the lazy dog while the farmer watches from the gate'

describe('crackAffine', () => {
    it('ranks the right key first', () => {
        const [best] = crackAffine(encryptAffine(SENTENCE, 5, 8))
        expect(best.key).toEqual({ a: 5, b: 8 })
        expect(best.text).toBe(SENTENCE.toUpperCase().replace(/[^A-Z]/g, ''))
    })

    it('tries all 312 keys, best first', () => {
        const results = crackAffine(encryptAffine(SENTENCE, 17, 3))
        expect(results).toHaveLength(312)
        expect(results[0].key).toEqual({ a: 17, b: 3 })
        expect(results.every((result, i) => i === 0 || results[i - 1].score >= result.score)).toBe(true)
    })

    it('stays fast on long texts by ranking on the start', () => {
        const long = encryptAffine(SENTENCE.repeat(40), 5, 8)
        const start = performance.now()
        const [best] = crackAffine(long)
        expect(best.key).toEqual({ a: 5, b: 8 })
        expect(best.text.length).toBeLessThanOrEqual(300)
        expect(performance.now() - start).toBeLessThan(2000)
    })

    it('returns nothing for text without letters', () => {
        expect(crackAffine('123 !!')).toEqual([])
    })
})

const PASSAGE = 'For three hundred years this cipher was called unbreakable because each letter of the keyword uses a different shift, which flattens the letter frequencies. But the keyword repeats, and when the same words line up with the same part of the key they produce the same ciphertext, which gives away the length of the key.'

describe('crackPolyalphabetic', () => {
    it('finds the Vigenère key length and key', () => {
        const result = crackPolyalphabetic(encryptVigenere(PASSAGE, 'CIPHER'), 'vigenere')
        expect(result.keyLength).toBe(6)
        expect(result.key).toBe('CIPHER')
        expect(result.decryption.toLowerCase()).toContain('three hundred years')
        expect(result.columns).toHaveLength(6)
    })

    it('can be told a key length to try', () => {
        const result = crackPolyalphabetic(encryptVigenere(PASSAGE, 'LEMON'), 'vigenere', 5)
        expect(result.key).toBe('LEMON')
    })

    it('cracks Beaufort with the reversed shift', () => {
        const result = crackPolyalphabetic(beaufort(PASSAGE, 'ORBIT'), 'beaufort')
        expect(result.key).toBe('ORBIT')
        expect(result.decryption.toLowerCase()).toContain('three hundred years')
    })

    it('scores each key length by column IC, with the real length near English', () => {
        const scores = keyLengthScores(encryptVigenere(PASSAGE, 'CIPHER'), 12)
        expect(scores).toHaveLength(12)
        const six = scores.find(score => score.length === 6)!
        expect(six.ic).toBeGreaterThan(0.06)
        expect(scores.find(score => score.length === 1)!.ic).toBeLessThan(0.05)
    })
})

describe('crackScytale', () => {
    it('ranks the right rod size first', () => {
        const [best] = crackScytale(encryptScytale(SENTENCE, 7))
        expect(best.key).toBe(7)
        expect(best.text).toBe(SENTENCE.toUpperCase().replace(/[^A-Z]/g, ''))
    })

    it('tries every size the tool offers, 2 to 12', () => {
        expect(crackScytale(encryptScytale(SENTENCE, 3)).map(result => result.key).sort((a, b) => a - b)).toEqual([2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12])
    })

    it('needs a few letters', () => {
        expect(crackScytale('ab')).toEqual([])
    })
})
