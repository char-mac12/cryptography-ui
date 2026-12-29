import { describe, expect, it } from 'vitest'
import { autokeyKeystream, decryptAutokey, encryptAutokey } from '../../../cryptography/ciphers/autokey'
import { beaufort } from '../../../cryptography/ciphers/beaufort'
import { decryptScytale, encryptScytale, scytaleGrid } from '../../../cryptography/ciphers/scytale'
import { encryptSubstitution, decryptSubstitution, keywordAlphabet } from '../../../cryptography/ciphers/substitution'

describe('Autokey cipher', () => {
    it('matches the textbook example (key QUEENLY)', () => {
        expect(encryptAutokey('attack at dawn', 'QUEENLY')).toBe('QNXEPV YT WTWP')
        expect(decryptAutokey('QNXEPV YT WTWP', 'QUEENLY')).toBe('ATTACK AT DAWN')
    })

    it('extends the key with the plaintext itself', () => {
        expect(autokeyKeystream('attackatdawn', 'QUEENLY')).toBe('QUEENLYATTAC')
    })

    it('round-trips arbitrary text and keeps punctuation', () => {
        const text = 'Meet me by the old oak tree, at noon!'
        expect(decryptAutokey(encryptAutokey(text, 'KEY'), 'KEY')).toBe(text.toUpperCase())
    })

    it('needs a key', () => {
        expect(() => encryptAutokey('abc', '1 2')).toThrow()
    })
})

describe('Beaufort cipher', () => {
    it('matches the textbook example (key FORTIFICATION)', () => {
        expect(beaufort('DEFEND THE EAST WALL OF THE CASTLE', 'FORTIFICATION')).toBe('CKMPVC PVW PIWU JOGI UA PVW RIWUUK')
    })

    it('is its own inverse', () => {
        const text = 'Attack at dawn, then retreat.'
        expect(beaufort(beaufort(text, 'LEMON'), 'LEMON')).toBe(text.toUpperCase())
    })
})

describe('Keyword substitution', () => {
    it('matches the textbook example (keyword ZEBRAS)', () => {
        const key = keywordAlphabet('ZEBRAS')
        expect(key).toBe('ZEBRASCDFGHIJKLMNOPQTUVWXY')
        expect(encryptSubstitution('FLEE AT ONCE. WE ARE DISCOVERED!', key)).toBe('SIAA ZQ LKBA. VA ZOA RFPBLUAOAR!')
        expect(decryptSubstitution('SIAA ZQ LKBA. VA ZOA RFPBLUAOAR!', key)).toBe('FLEE AT ONCE. WE ARE DISCOVERED!')
    })
})

describe('Scytale', () => {
    it('matches the textbook example (4 letters around the rod)', () => {
        expect(encryptScytale('I am hurt very badly help', 4)).toBe('IRYYATBHMVAEHEDLURLP')
        expect(decryptScytale('IRYYATBHMVAEHEDLURLP', 4)).toBe('IAMHURTVERYBADLYHELP')
    })

    it('round-trips when the message does not fill the last turn', () => {
        for (const turns of [2, 3, 5, 7]) {
            expect(decryptScytale(encryptScytale('the quick brown fox', turns), turns)).toBe('THEQUICKBROWNFOX')
        }
    })

    it('lays the message out in rows around the rod', () => {
        expect(scytaleGrid('ABCDEFG', 3)).toEqual([['A', 'B', 'C'], ['D', 'E', 'F'], ['G', '', '']])
    })

    it('leaves text alone with fewer than two letters around the rod', () => {
        expect(encryptScytale('hello', 1)).toBe('HELLO')
    })
})
