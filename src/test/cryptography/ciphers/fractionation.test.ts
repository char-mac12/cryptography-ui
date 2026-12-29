import { describe, expect, it } from 'vitest'
import { decryptHill, encryptHill, hillKeyMatrix, hillKeyProblem } from '../../../cryptography/ciphers/hill'
import { decryptBifid, encryptBifid } from '../../../cryptography/ciphers/bifid'
import { decryptFourSquare, encryptFourSquare } from '../../../cryptography/ciphers/fourSquare'
import { ADFGVX_DEFAULT_SQUARE, decryptAdfgvx, encryptAdfgvx } from '../../../cryptography/ciphers/adfgvx'

describe('Hill cipher', () => {
    it('matches the textbook 2×2 example', () => {
        // Key matrix [[3, 3], [2, 5]] = letters D D C F
        expect(hillKeyMatrix('DDCF')).toEqual([[3, 3], [2, 5]])
        expect(encryptHill('help', 'DDCF')).toBe('HIAT')
        expect(decryptHill('HIAT', 'DDCF')).toBe('HELP')
    })

    it('matches the textbook 3×3 example', () => {
        expect(encryptHill('act', 'GYBNQKURP')).toBe('POH')
        expect(decryptHill('POH', 'GYBNQKURP')).toBe('ACT')
    })

    it('pads an odd final block with X', () => {
        expect(decryptHill(encryptHill('hello', 'DDCF'), 'DDCF')).toBe('HELLOX')
    })

    it('explains keys that cannot be undone', () => {
        expect(hillKeyProblem('DDCF')).toBeNull()
        expect(hillKeyProblem('ABC')).toMatch(/4 or 9 letters/)
        // [[1, 2], [2, 4]] has determinant 0
        expect(hillKeyProblem('BCCE')).toMatch(/can't be undone/)
        // [[2, 0], [0, 1]]: determinant 2 shares a factor with 26
        expect(hillKeyProblem('CAAB')).toMatch(/can't be undone/)
    })
})

describe('Bifid cipher', () => {
    const SQUARE = 'BGWKZQPNDSIOAXEFCLUMTHYVR'

    it('matches the textbook example', () => {
        expect(encryptBifid('flee at once', SQUARE)).toBe('UAEOLWRINS')
        expect(decryptBifid('UAEOLWRINS', SQUARE)).toBe('FLEEATONCE')
    })

    it('round-trips with a period, treating J as I', () => {
        const text = 'the jolly quick brown fox jumps'
        expect(decryptBifid(encryptBifid(text, 'KEYWORD', 5), 'KEYWORD', 5)).toBe('THEIOLLYQUICKBROWNFOXIUMPS')
    })
})

describe('Four-square cipher', () => {
    // Squares merge I and J, like the guide's Polybius square. (Wikipedia's
    // example drops Q instead, so its ciphertext differs after the first pair.)
    // Worked by hand: H (row 1, col 2) and E (row 0, col 4) in the plain
    // squares give TR[1][4] = F and BL[0][2] = Y; L and P give N and F.
    it('takes the opposite corners of each rectangle', () => {
        expect(encryptFourSquare('help', 'EXAMPLE', 'KEYWORD')).toBe('FYNF')
        expect(decryptFourSquare('FYNF', 'EXAMPLE', 'KEYWORD')).toBe('HELP')
    })

    it('round-trips a longer message', () => {
        const ciphertext = encryptFourSquare('help me obi wan kenobi', 'EXAMPLE', 'KEYWORD')
        expect(ciphertext.startsWith('FY')).toBe(true)
        expect(decryptFourSquare(ciphertext, 'EXAMPLE', 'KEYWORD')).toBe('HELPMEOBIWANKENOBI')
    })

    it('pads an odd message with X', () => {
        expect(decryptFourSquare(encryptFourSquare('hello', 'ONE', 'TWO'), 'ONE', 'TWO')).toBe('HELLOX')
    })
})

describe('ADFGVX cipher', () => {
    const SQUARE = 'NA1C3H8TB2OME5WRPD4F6G7I9J0KLQSUVXYZ'

    it('matches the textbook example', () => {
        expect(encryptAdfgvx('attack at 1200am', SQUARE, 'PRIVACY')).toBe('DGDDDAGDDGAFADDFDADVDVFAADVX')
        expect(decryptAdfgvx('DGDDDAGDDGAFADDFDADVDVFAADVX', SQUARE, 'PRIVACY')).toBe('ATTACKAT1200AM')
    })

    it('has a default square with every letter and digit once', () => {
        expect([...ADFGVX_DEFAULT_SQUARE].sort().join('')).toBe('0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZ')
    })

    it('round-trips with the default square', () => {
        expect(decryptAdfgvx(encryptAdfgvx('Meet at 9pm by gate 4', ADFGVX_DEFAULT_SQUARE, 'CARGO'), ADFGVX_DEFAULT_SQUARE, 'CARGO')).toBe('MEETAT9PMBYGATE4')
    })
})
