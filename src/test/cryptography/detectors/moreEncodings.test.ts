import { describe, expect, it } from 'vitest'
import { detectCipher } from '../../../cryptography/detectors/detector'
import { textToAscii } from '../../../cryptography/encodings/ascii'
import { characterToSemaphore } from '../../../cryptography/encodings/semaphore'
import { encryptBookCipher, DECLARATION_OF_INDEPENDENCE } from '../../../cryptography/ciphers/bookCipher'

const MESSAGE = 'Meet me at the old mill at noon'
const top = (text: string) => detectCipher(text).predictions[0]

describe('ASCII codes', () => {
    it('recognises decimal codes', () => {
        const result = top(textToAscii(MESSAGE, 'decimal'))

        expect(result.id).toBe('ascii-decimal')
        expect(result.decryption).toBe(MESSAGE)
        expect(result.toolId).toBe('ascii')
        expect(result.keyParams).toEqual({ format: 'decimal' })
        expect(result.confidence).toBeGreaterThanOrEqual(85)
    })

    it('recognises hex codes, spaced or not', () => {
        for (const text of [textToAscii(MESSAGE, 'hex'), textToAscii(MESSAGE, 'hex').replace(/ /g, '')]) {
            const result = top(text)
            expect(result.id).toBe('ascii-hex')
            expect(result.decryption).toBe(MESSAGE)
            expect(result.keyParams).toEqual({ format: 'hex' })
        }
    })

    it('picks hex over decimal when the codes have no letters but only hex reads', () => {
        // "Hi" in hex is "48 69", which as decimal would be "0E".
        expect(top('48 65 6C 6C 6F').id).toBe('ascii-hex')
        expect(top('48 69 20 74 68 65 72 65').decryption).toBe('Hi there')
    })

    it('accepts commas between codes', () => {
        expect(top('72, 101, 108, 108, 111').decryption).toBe('Hello')
    })
})

describe('semaphore', () => {
    it('recognises arrow pairs', () => {
        const result = top(characterToSemaphore(MESSAGE))

        expect(result.id).toBe('semaphore')
        expect(result.decryption).toBe(MESSAGE.toUpperCase())
        expect(result.toolId).toBe('semaphore')
        expect(result.confidence).toBeGreaterThanOrEqual(90)
    })
})

describe('book cipher', () => {
    it('decodes numbers with the Declaration of Independence when that is the key', () => {
        // The key text has no word starting with K, so avoid that letter.
        const { output } = encryptBookCipher('retreat at dawn', DECLARATION_OF_INDEPENDENCE)

        const result = top(output)

        expect(result.id).toBe('book-cipher')
        expect(result.decryption?.replace(/\s/g, '').toUpperCase()).toBe('RETREATATDAWN')
        expect(result.toolId).toBe('book-cipher')
    })

    it('suggests a book cipher for numbers too large to be ASCII, even without the key', () => {
        const result = top('115 73 24 807 37 52 49 17 31 62 647 22 7 15 140 47 29 107 79 84 56 239 10 26 811 5')

        expect(result.id).toBe('book-cipher')
        expect(result.reasons.join(' ')).toMatch(/key text/i)
    })

    it('does not call small numbers a book cipher when they are ASCII', () => {
        expect(top(textToAscii('Hello world', 'decimal')).id).toBe('ascii-decimal')
    })
})

describe('existing encodings still win', () => {
    it('keeps Polybius for digit pairs 1-5', () => {
        expect(['polybius', 'tap-code']).toContain(top('23 15 31 31 34').id)
    })

    it('keeps binary for 0s and 1s', () => {
        expect(top('01001000 01101001').id).toBe('binary')
    })
})
