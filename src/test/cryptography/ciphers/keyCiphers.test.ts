import { describe, expect, it } from 'vitest'
import { RUNNING_KEY_PASSAGES, decryptRunningKey, encryptRunningKey, runningKeyStream } from '../../../cryptography/ciphers/runningKey'
import { encryptVigenere } from '../../../cryptography/ciphers/vigenere'
import { decryptDoubleTransposition, encryptDoubleTransposition } from '../../../cryptography/ciphers/doubleTransposition'
import { encryptColumnar } from '../../../cryptography/ciphers/columnarTransposition'
import { buildCheckerboard, checkerboardSymbols, decryptCheckerboard, encryptCheckerboard } from '../../../cryptography/ciphers/straddlingCheckerboard'

describe('running key', () => {
    const book = RUNNING_KEY_PASSAGES[0].text
    it('is Vigenère with the passage as the key', () => {
        const message = 'Attack at dawn'
        expect(encryptRunningKey(message, book)).toBe(encryptVigenere(message, runningKeyStream(book).slice(0, 12)))
        expect(encryptRunningKey('ATTACK', book)).toBe('IMPAUD')
    })
    it('starts at an offset and round-trips', () => {
        const encrypted = encryptRunningKey('Meet me at noon.', book, 7)
        expect(encrypted).not.toBe(encryptRunningKey('Meet me at noon.', book))
        expect(decryptRunningKey(encrypted, book, 7)).toBe('MEET ME AT NOON.')
    })
    it('leaves letters past the end of the key alone', () => {
        expect(encryptRunningKey('ABCDE', 'BB')).toBe('BCCDE')
    })
    it('has passages long enough to be useful', () => {
        for (const passage of RUNNING_KEY_PASSAGES) expect(runningKeyStream(passage.text).length).toBeGreaterThan(200)
    })
})

describe('double transposition', () => {
    it('is two columnar passes, undone in reverse order', () => {
        const message = 'WE ARE DISCOVERED FLEE AT ONCE'
        const encrypted = encryptDoubleTransposition(message, 'ZEBRAS', 'STRIPE')
        expect(encrypted).toBe(encryptColumnar(encryptColumnar(message, 'ZEBRAS'), 'STRIPE'))
        expect(decryptDoubleTransposition(encrypted, 'ZEBRAS', 'STRIPE')).toBe('WEAREDISCOVEREDFLEEATONCE')
    })
})

describe('straddling checkerboard', () => {
    it('builds the board with one-digit codes for the top row', () => {
        const board = buildCheckerboard()
        expect(board.top).toEqual(['E', 'T', null, 'A', 'O', 'N', null, 'R', 'I', 'S'])
        expect(board.rows.map(r => r.digit)).toEqual([2, 6])
        expect(board.rows[0].cells.join('')).toBe('BCDFGHJKLM')
        expect(board.rows[1].cells.join('')).toBe('PQUVWXYZ./')
        expect(board.codes.E).toBe('0')
        expect(board.codes.B).toBe('20')
        expect(board.codes['.']).toBe('68')
    })
    it('encodes in groups of five and decodes back', () => {
        const board = buildCheckerboard()
        expect(checkerboardSymbols('Attack!', board).map(s => s.code)).toEqual(['3', '1', '1', '3', '21', '27'])
        expect(encryptCheckerboard('Attack', board)).toBe('31132 127')
        expect(decryptCheckerboard('31132 127', board)).toBe('ATTACK')
    })
    it('adds a numeric key without carrying', () => {
        const board = buildCheckerboard()
        expect(encryptCheckerboard('Attack', board, '19')).toBe('40223 036')
        expect(decryptCheckerboard('40223 036', board, '19')).toBe('ATTACK')
    })
    it('uses a keyword and other blanks', () => {
        const board = buildCheckerboard('SPY', [0, 9])
        expect(board.top).toEqual([null, 'S', 'P', 'Y', 'E', 'T', 'A', 'O', 'N', null])
        const message = 'MEET AT THE SAFE HOUSE.'
        expect(decryptCheckerboard(encryptCheckerboard(message, board, '7391'), board, '7391')).toBe('MEETATTHESAFEHOUSE.')
    })
    it('rejects the same blank twice', () => {
        expect(() => buildCheckerboard('', [3, 3])).toThrow()
    })
})
