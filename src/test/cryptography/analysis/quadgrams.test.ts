import { describe, expect, it } from 'vitest'
// The raw counts the table is generated from.
import RAW from '../../../../scripts/data/rawQuadgrams.txt?raw'
import { QUADGRAM_TABLE_SIZE, quadgramLogProbability } from '../../../cryptography/analysis/quadgrams'

const counts = new Map(
    RAW.trim().split(/\r?\n/).map((line: string) => {
        const [gram, count] = line.trim().split(/\s+/)
        return [gram, Number(count)] as const
    })
)
const total = [...counts.values()].reduce((sum, count) => sum + count, 0)

describe('quadgram table', () => {
    it('covers every possible quadgram', () => {
        expect(QUADGRAM_TABLE_SIZE).toBe(26 ** 4)
    })

    it('gives the most common English quadgrams the highest probabilities', () => {
        const tion = quadgramLogProbability('TION')!

        expect(tion).toBeLessThan(0)
        expect(tion).toBeGreaterThan(quadgramLogProbability('THEM')!)
    })

    it('matches the raw counts to within the rounding step', () => {
        for (const [gram, count] of counts) {
            const expected = Math.log10(count / total)
            expect(Math.abs(quadgramLogProbability(gram)! - expected)).toBeLessThanOrEqual(0.04 + 1e-9)
        }
    })

    it('knows exactly which quadgrams appear in English', () => {
        let known = 0
        for (let i = 0; i < 26 ** 4; i++) {
            const gram = [17576, 676, 26, 1].map(d => String.fromCharCode(65 + Math.floor(i / d) % 26)).join('')
            if (quadgramLogProbability(gram) !== undefined) known++
        }

        expect(known).toBe(counts.size)
        expect(quadgramLogProbability('QXZJ')).toBeUndefined()
    })

    it('returns undefined for anything that is not four uppercase letters', () => {
        expect(quadgramLogProbability('tion')).toBeUndefined()
        expect(quadgramLogProbability('THE')).toBeUndefined()
        expect(quadgramLogProbability('TH1N')).toBeUndefined()
    })
})
