import { describe, expect, it } from 'vitest'
import { a1z26ToText, textToA1Z26 } from '../../../cryptography/encodings/a1z26'
import { BRAILLE_LETTERS, brailleToText, cellToDots, readBraille, textToBraille } from '../../../cryptography/encodings/braille'
import { base32Groups, base32ToText, textToBase32 } from '../../../cryptography/encodings/base32'
import { textToUrlEncoding, urlEncodingBreakdown, urlEncodingToText } from '../../../cryptography/encodings/urlEncoding'
import { FIGS, LTRS, baudotSymbols, baudotToText, textToBaudot } from '../../../cryptography/encodings/baudot'
import { multiTapPresses, multiTapToText, textToMultiTap } from '../../../cryptography/encodings/phoneKeypad'

describe('A1Z26', () => {
    it('numbers letters, joining a word with dashes', () => {
        expect(textToA1Z26('Hello world!')).toBe('8-5-12-12-15 23-15-18-12-4')
    })
    it('decodes any separators and skips numbers outside 1–26', () => {
        expect(a1z26ToText('8-5-12-12-15 23-15-18-12-4')).toBe('HELLO WORLD')
        expect(a1z26ToText('8,5,12,12,15 / 27 23.15')).toBe('HELLO WO')
    })
})

describe('Braille', () => {
    it('uses the standard dot patterns', () => {
        expect(cellToDots(BRAILLE_LETTERS.A)).toEqual([1])
        expect(cellToDots(BRAILLE_LETTERS.W)).toEqual([2, 4, 5, 6])
        expect(textToBraille('hi')).toBe('⠓⠊')
    })
    it('writes digits after a number sign, and reads them back', () => {
        expect(textToBraille('10')).toBe('⠼⠁⠚')
        expect(brailleToText(textToBraille('room 101, floor 2.'))).toBe('room 101, floor 2.')
    })
    it('reads cell by cell', () => {
        expect(readBraille(textToBraille('a1 b')).map(r => r.meaning)).toEqual(['a', 'number sign', '1', 'space', 'b'])
    })
    it('a letter after a space is a letter again', () => {
        expect(brailleToText(textToBraille('7 a'))).toBe('7 a')
    })
})

describe('Base32', () => {
    it('matches the RFC 4648 test vectors', () => {
        const vectors: [string, string][] = [['', ''], ['f', 'MY======'], ['fo', 'MZXQ===='], ['foo', 'MZXW6==='], ['foob', 'MZXW6YQ='], ['fooba', 'MZXW6YTB'], ['foobar', 'MZXW6YTBOI======']]
        for (const [plain, encoded] of vectors) {
            expect(textToBase32(plain)).toBe(encoded)
            expect(base32ToText(encoded)).toBe(plain)
        }
    })
    it('round-trips Unicode and accepts lowercase without padding', () => {
        expect(base32ToText(textToBase32('héllo ✓'))).toBe('héllo ✓')
        expect(base32ToText('mzxw6')).toBe('foo')
    })
    it('rejects invalid input', () => {
        expect(base32ToText('MZXW1')).toBeNull()
        expect(base32ToText('M')).toBeNull()
    })
    it('shows 5-byte groups', () => {
        expect(base32Groups('fooba')).toEqual([{ bytes: [102, 111, 111, 98, 97], values: [12, 25, 23, 22, 30, 24, 19, 1], output: 'MZXW6YTB' }])
    })
})

describe('URL encoding', () => {
    it('percent-encodes unsafe characters as UTF-8 bytes', () => {
        expect(textToUrlEncoding("Fish & chips? £5 (it's)")).toBe('Fish%20%26%20chips%3F%20%C2%A35%20%28it%27s%29')
        expect(urlEncodingToText('Fish%20%26%20chips%3F+%C2%A35')).toBe('Fish & chips? £5')
    })
    it('returns null for broken escapes', () => {
        expect(urlEncodingToText('100%')).toBeNull()
    })
    it('breaks text into characters and bytes', () => {
        expect(urlEncodingBreakdown('a£')).toEqual([
            { char: 'a', bytes: [97], encoded: 'a', safe: true },
            { char: '£', bytes: [0xc2, 0xa3], encoded: '%C2%A3', safe: false },
        ])
    })
})

describe('Baudot (ITA2)', () => {
    it('encodes letters and shifts to figures for digits', () => {
        expect(textToBaudot('RY')).toBe('01010 10101')
        const symbols = baudotSymbols('A1 B')
        expect(symbols.map(s => s.char)).toEqual(['A', 'FIGS', '1', ' ', 'LTRS', 'B'])
        expect(symbols[1].code).toBe(FIGS)
        expect(symbols[4].code).toBe(LTRS)
    })
    it('round-trips text and drops characters it has no code for', () => {
        expect(baudotToText(textToBaudot('Meet at 10:30, pier 4.'))).toBe('MEET AT 10:30, PIER 4.')
        expect(baudotToText(textToBaudot('a*b'))).toBe('AB')
    })
})

describe('phone keypad (multi-tap)', () => {
    it('presses a key once per letter position', () => {
        expect(textToMultiTap('Hi Sam')).toBe('44 444 0 7777 2 6')
        expect(multiTapPresses('z')).toBe('9999')
    })
    it('decodes, wrapping extra presses', () => {
        expect(multiTapToText('44 444 0 7777 2 6')).toBe('HI SAM')
        expect(multiTapToText('2222')).toBe('A')
        expect(multiTapToText('23')).toBe('')
    })
})
