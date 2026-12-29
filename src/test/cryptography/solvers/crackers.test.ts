import { decryptPlayfair, prepareCiphertext } from '../../../cryptography/ciphers/playfair'
import { crackHill, crackHillWithCrib } from '../../../cryptography/solvers/crackers'
import { encryptHill } from '../../../cryptography/ciphers/hill'
import { solveColumnar } from '../../../cryptography/solvers/columnarSolver'
import { encryptColumnar } from '../../../cryptography/ciphers/columnarTransposition'
import { cipherAlphabetFromSolution, keywordForAlphabet } from '../../../cryptography/solvers/crackers'
import { encryptSubstitution, keywordAlphabet } from '../../../cryptography/ciphers/substitution'
import { solveSubstitution } from '../../../cryptography/solvers/substitutionSolver'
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


const NOTE = 'The cargo will come ashore at the northern cove on the first dark night after the full moon. Keep the lanterns covered until you hear three short whistles, then signal twice from the cliff path. Trust nobody from the village, and burn this letter as soon as you have read it.'

describe('keyword substitution helpers', () => {
    it('recovers the keyword from a keyword alphabet', () => {
        expect(keywordForAlphabet(keywordAlphabet('SMUGGLER'))).toBe('SMUGLER')
        expect(keywordForAlphabet(keywordAlphabet('zebras'))).toBe('ZEBRAS')
    })

    it('uses the whole alphabet when it is not keyword-shaped', () => {
        const scrambled = 'QWERTYUIOPASDFGHJKLZXCVBNM'
        expect(keywordAlphabet(keywordForAlphabet(scrambled))).toBe(scrambled)
    })

    it('turns a solver key into the cipher alphabet', () => {
        const alphabet = keywordAlphabet('SMUGGLER')
        const solved = solveSubstitution(encryptSubstitution(NOTE, alphabet))
        const recovered = cipherAlphabetFromSolution(solved.key)
        // Every letter the note uses is mapped correctly.
        for (const letter of new Set(NOTE.toUpperCase().replace(/[^A-Z]/g, ''))) {
            expect(recovered[letter.charCodeAt(0) - 65], letter).toBe(alphabet[letter.charCodeAt(0) - 65])
        }
    })
})

describe('solveColumnar by key length', () => {
    it('reports the best order for every key length, with the real one winning', () => {
        const ciphertext = encryptColumnar('the garden gate will be left open after midnight on friday so come quietly', 'GARDEN')
        const solution = solveColumnar(ciphertext, { maxColumns: 8 })
        expect(solution.columns).toBe(6)
        expect(solution.byLength.map(entry => entry.columns)).toEqual([2, 3, 4, 5, 6, 7, 8])
        const six = solution.byLength.find(entry => entry.columns === 6)!
        // Quadgram scoring can prefer a rotation of the text by a letter (also a valid
        // decryption, under a different keyword), so check the body and the round trip.
        expect(six.plaintext).toContain('GARDENGATEWILLBELEFTOPEN')
        expect(encryptColumnar(six.plaintext, six.keyword)).toBe(ciphertext)
    })
})

describe('Hill attacks', () => {
    const LETTER = 'The cargo will come ashore at the northern cove on the first dark night after the full moon. Keep the lanterns covered until you hear three short whistles, then signal twice from the cliff path. Trust nobody from the village, and burn this letter as soon as you have read it.'
    const plain = LETTER.toUpperCase().replace(/[^A-Z]/g, '')

    it('cracks a 2x2 key from ciphertext alone', () => {
        const [best] = crackHill(encryptHill(LETTER, 'HILL'), 2)
        expect(best.key).toBe('HILL')
        expect(best.plaintext.startsWith(plain.slice(0, 40))).toBe(true)
    })

    it('cracks a 3x3 key from ciphertext alone', () => {
        const start = performance.now()
        const [best] = crackHill(encryptHill(LETTER, 'GYBNQKURP'), 3)
        expect(best.key).toBe('GYBNQKURP')
        expect(performance.now() - start).toBeLessThan(3000)
    })

    it('needs a few blocks of text', () => {
        expect(crackHill('ABCDEF', 2)).toEqual([])
    })

    it('recovers a 2x2 key from a known word', () => {
        const results = crackHillWithCrib(encryptHill(LETTER, 'DDCF'), 'lanterns')
        expect(results[0].key).toBe('DDCF')
        expect(results[0].plaintext.startsWith(plain.slice(0, 40))).toBe(true)
    })

    it('finds nothing for a word that is not there', () => {
        expect(crackHillWithCrib(encryptHill(LETTER, 'DDCF'), 'zebrazebra')).toEqual([])
    })
})

describe('Playfair odd-length ciphertext', () => {
    it('pads the lone last letter instead of throwing', () => {
        expect(prepareCiphertext('ABC')).toEqual(['AB', 'CX'])
        expect(prepareCiphertext('ABX')).toEqual(['AB', 'XZ'])
        expect(() => decryptPlayfair('BMODZ', 'MONARCHY')).not.toThrow()
    })
})
