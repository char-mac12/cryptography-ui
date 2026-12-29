import { describe, expect, it } from 'vitest'
import { kasiskiReport } from '../../../cryptography/analysis/kasiski'
import { friedmanKeyLengthEstimate, friedmanTest, likelyKeyLengthFromColumns } from '../../../cryptography/analysis/friedman'
import { applyFrequencySubstitution, rankLettersByFrequency } from '../../../cryptography/analysis/characterFrequency'
import { quadgramBreakdown } from '../../../cryptography/analysis/quadgramScore'
import { countWords } from '../../../cryptography/analysis/textStatistics'
import { encryptVigenere } from '../../../cryptography/ciphers/vigenere'

// A long English passage gives the statistical tests something to work with.
const ENGLISH =
    'It was the best of times it was the worst of times it was the age of wisdom ' +
    'it was the age of foolishness it was the epoch of belief it was the epoch of ' +
    'incredulity it was the season of light it was the season of darkness it was ' +
    'the spring of hope it was the winter of despair we had everything before us ' +
    'we had nothing before us we were all going direct to heaven we were all going ' +
    'direct the other way in short the period was so far like the present period'

describe('kasiskiReport', () => {
    it('lists repeated sequences with their positions, distances and factors', () => {
        const report = kasiskiReport('ABCXXABCYYABC', 3)
        const abc = report.sequences.find(s => s.sequence === 'ABC')

        expect(abc).toEqual({
            sequence: 'ABC',
            positions: [0, 5, 10],
            distances: [5, 10, 5],
            factors: [2, 5, 10],
        })
    })

    it('ignores spaces, punctuation and case', () => {
        const report = kasiskiReport('abc, xx! ABC yy abc', 3)

        expect(report.letterCount).toBe(13)
        expect(report.sequences.map(s => s.sequence)).toContain('ABC')
    })

    it('suggests the Vigenère key length for a long enough ciphertext', () => {
        const ciphertext = encryptVigenere(ENGLISH, 'LEMON')
        const report = kasiskiReport(ciphertext, 3)

        expect(report.likelyKeyLengths).toContain(5)
    })

    it('returns no sequences or suggestions for text without repeats', () => {
        const report = kasiskiReport('ABCDEFGHIJ', 3)

        expect(report.sequences).toEqual([])
        expect(report.likelyKeyLengths).toEqual([])
    })
})

describe('Friedman helpers', () => {
    it('estimates a key length near the real one for Vigenère ciphertext', () => {
        const estimate = friedmanKeyLengthEstimate(encryptVigenere(ENGLISH, 'LEMON'))

        expect(estimate).not.toBeNull()
        expect(estimate!).toBeGreaterThan(2)
        expect(estimate!).toBeLessThan(9)
    })

    it('estimates a key length of about 1 for plain English', () => {
        const estimate = friedmanKeyLengthEstimate(ENGLISH)

        expect(estimate).not.toBeNull()
        expect(estimate!).toBeLessThan(1.6)
    })

    it('returns null for text that is too short', () => {
        expect(friedmanKeyLengthEstimate('A')).toBeNull()
        expect(friedmanKeyLengthEstimate('')).toBeNull()
    })

    it('picks the shortest English-like column split as the key length', () => {
        const columns = friedmanTest(encryptVigenere(ENGLISH, 'LEMON'), 12)

        expect(likelyKeyLengthFromColumns(columns)).toBe(5)
    })

    it('falls back to the highest average IC when nothing reaches the threshold', () => {
        expect(likelyKeyLengthFromColumns({ 1: 0.04, 2: 0.05, 3: 0.045 })).toBe(2)
    })

    it('returns null when there are no columns', () => {
        expect(likelyKeyLengthFromColumns({})).toBeNull()
    })
})

describe('rankLettersByFrequency', () => {
    it('orders letters by count and pairs them with English letters by rank', () => {
        const ranked = rankLettersByFrequency('BBBAAC')

        expect(ranked.map(r => [r.letter, r.count, r.englishLetter])).toEqual([
            ['B', 3, 'E'],
            ['A', 2, 'T'],
            ['C', 1, 'A'],
        ])
        expect(ranked[0].percentage).toBeCloseTo(50)
    })

    it('breaks ties alphabetically', () => {
        expect(rankLettersByFrequency('CBA').map(r => r.letter)).toEqual(['A', 'B', 'C'])
    })

    it('returns an empty list for text without letters', () => {
        expect(rankLettersByFrequency('123 !?')).toEqual([])
    })
})

describe('applyFrequencySubstitution', () => {
    it('replaces letters by frequency rank and keeps other characters', () => {
        expect(applyFrequencySubstitution('bb a, b')).toBe('EE T, E')
    })
})

describe('quadgramBreakdown', () => {
    it('returns every quadgram with its log probability', () => {
        const breakdown = quadgramBreakdown('the then')

        expect(breakdown.map(q => q.quadgram)).toEqual(['THET', 'HETH', 'ETHE', 'THEN'])
        expect(breakdown.every(q => q.logProbability < 0)).toBe(true)
    })

    it('marks quadgrams missing from the English table as unknown', () => {
        const breakdown = quadgramBreakdown('QXZJ')

        expect(breakdown).toHaveLength(1)
        expect(breakdown[0].known).toBe(false)
    })

    it('returns an empty list for fewer than four letters', () => {
        expect(quadgramBreakdown('abc')).toEqual([])
    })
})

describe('countWords', () => {
    it('counts whitespace-separated words', () => {
        expect(countWords('  the quick  brown\nfox ')).toBe(4)
    })

    it('ignores tokens that are only punctuation', () => {
        expect(countWords('hello - world !')).toBe(2)
    })

    it('returns 0 for empty or blank text', () => {
        expect(countWords('')).toBe(0)
        expect(countWords('   ')).toBe(0)
    })
})
