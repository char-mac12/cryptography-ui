import { describe, expect, it } from 'vitest'
import { encryptAffine } from '../../../cryptography/ciphers/affine'
import { crackAffine } from '../../../cryptography/solvers/crackers'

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
