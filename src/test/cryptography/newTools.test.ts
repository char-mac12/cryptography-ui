import { describe, expect, it } from 'vitest'
import { DEFAULT_ENIGMA_SETTINGS, enigma, parsePlugboard, runEnigma, type EnigmaSettings } from '../../cryptography/ciphers/enigma'
import { columnOrder, decryptColumnar, encryptColumnar } from '../../cryptography/ciphers/columnarTransposition'
import { asciiToText, textToAscii } from '../../cryptography/encodings/ascii'
import { binaryToText, textToBinary } from '../../cryptography/encodings/binary'
import { base64Groups, base64ToText, textToBase64 } from '../../cryptography/encodings/base64'
import { SEMAPHORE, characterToSemaphore, semaphoreToCharacter } from '../../cryptography/encodings/semaphore'
import { gridCellWalls, pigpenSymbol } from '../../cryptography/ciphers/pigpen'
import { DECLARATION_OF_INDEPENDENCE, decryptBookCipher, encryptBookCipher, keyTextWords } from '../../cryptography/ciphers/bookCipher'

const settings = (overrides: Partial<EnigmaSettings>): EnigmaSettings => ({ ...DEFAULT_ENIGMA_SETTINGS, ...overrides })

describe('Enigma I', () => {
    it('matches the reference machine output for AAAAA at the default settings', () => {
        expect(enigma('AAAAA')).toBe('BDZGO')
    })

    it('applies ring settings', () => {
        expect(enigma('AAAAA', settings({ rings: [1, 1, 1] }))).toBe('EWTYX')
    })

    it('double-steps the middle rotor', () => {
        const run = runEnigma('AAA', settings({ positions: [0, 3, 20] })) // A D U
        expect(run.paths.map(path => path.windows)).toEqual(['ADV', 'AEW', 'BFX'])
    })

    it('is its own inverse, with a plugboard and other rotors', () => {
        const s = settings({ rotors: ['IV', 'II', 'V'], reflector: 'C', rings: [5, 11, 23], positions: [12, 4, 25], plugboard: 'AB CD EF GH' })
        const message = 'Attack at dawn, hold the bridge!'
        const ciphertext = enigma(message, s)

        expect(ciphertext).not.toBe(message)
        expect(enigma(ciphertext, s)).toBe(message)
    })

    it('never encrypts a letter to itself', () => {
        const text = 'A'.repeat(300) + 'Q'.repeat(300)
        const ciphertext = enigma(text, settings({ plugboard: 'AQ' }))

        for (let i = 0; i < text.length; i++) expect(ciphertext[i]).not.toBe(text[i])
    })

    it('passes non-letters through without turning the rotors', () => {
        expect(enigma('AA AAA')).toBe('BD ZGO')
        expect(runEnigma('A-A', DEFAULT_ENIGMA_SETTINGS).finalPositions).toBe('AAC')
    })

    it('records the signal path through every component', () => {
        const [path] = runEnigma('A', DEFAULT_ENIGMA_SETTINGS).paths

        expect(path.steps.map(step => step.stage)).toEqual([
            'Plugboard', 'Rotor III', 'Rotor II', 'Rotor I', 'Reflector B', 'Rotor I', 'Rotor II', 'Rotor III', 'Plugboard',
        ])
        expect(path.output).toBe('B')
    })

    it('explains plugboard mistakes and ignores the bad pairs', () => {
        const result = parsePlugboard('AB AC D DD XY')

        expect(result.pairs).toEqual(['AB', 'XY'])
        expect(result.errors).toHaveLength(3)
    })
})

describe('columnar transposition', () => {
    it('reads columns in keyword order, left to right for repeated letters', () => {
        expect(columnOrder('ZEBRA')).toEqual([4, 2, 1, 3, 0])
        expect(columnOrder('BAA')).toEqual([1, 2, 0])
    })

    it('matches a worked example', () => {
        expect(encryptColumnar('WE ARE DISCOVERED FLEE AT ONCE', 'ZEBRAS')).toBe('EVLNACDTESEAROFODEECWIREE')
    })

    it('decrypts irregular grids', () => {
        for (const keyword of ['KEY', 'ZEBRAS', 'CRYPTOGRAPHY']) {
            for (const text of ['attack at dawn', 'a', 'the quick brown fox jumps over the lazy dog']) {
                expect(decryptColumnar(encryptColumnar(text, keyword), keyword)).toBe(text.toUpperCase().replace(/[^A-Z]/g, ''))
            }
        }
    })
})

describe('ASCII, binary and Base64', () => {
    it('converts to decimal and hex codes and back', () => {
        expect(textToAscii('Hi!')).toBe('72 105 33')
        expect(textToAscii('Hi!', 'hex')).toBe('48 69 21')
        expect(asciiToText('72 105 33')).toBe('Hi!')
        expect(asciiToText('48 69 21', 'hex')).toBe('Hi!')
        expect(asciiToText('72 nope 105')).toBe('Hi')
    })

    it('converts text to 8-bit UTF-8 binary and back', () => {
        expect(textToBinary('Hi')).toBe('01001000 01101001')
        expect(binaryToText('0100100001101001')).toBe('Hi')
        expect(binaryToText(textToBinary('café ☕'))).toBe('café ☕')
    })

    it('encodes Base64 like the standard, including Unicode', () => {
        expect(textToBase64('Man')).toBe('TWFu')
        expect(textToBase64('Ma')).toBe('TWE=')
        expect(base64ToText(textToBase64('naïve 🙂'))).toBe('naïve 🙂')
    })

    it('rejects invalid Base64', () => {
        expect(base64ToText('not base64!')).toBeNull()
        expect(base64ToText('TWFuX')).toBeNull()
    })

    it('shows the 6-bit groups behind Base64', () => {
        expect(base64Groups('Ma')).toEqual([{ bytes: [77, 97], sextets: [19, 22, 4], output: 'TWE=' }])
    })
})

describe('semaphore', () => {
    it('gives every letter a different pair of flag positions', () => {
        const pairs = Object.values(SEMAPHORE).map(pair => [...pair].sort().join('+'))

        expect(Object.keys(SEMAPHORE)).toHaveLength(26)
        expect(new Set(pairs).size).toBe(26)
    })

    it('encodes and decodes, keeping word breaks', () => {
        const encoded = characterToSemaphore('Abc def')

        expect(encoded).toBe('↙↓ ←↓ ↖↓ / ↑↓ ↓↗ ↓→')
        expect(semaphoreToCharacter(encoded)).toBe('ABC DEF')
    })

    it('accepts the arms in either order and marks unknown groups', () => {
        expect(semaphoreToCharacter('↓↙ ↓↓ ↗↙ ↑')).toBe('A L?')
    })
})

describe('pigpen', () => {
    it('places letters in the two grids and two Xs', () => {
        expect(pigpenSymbol('a')).toEqual({ letter: 'A', shape: 'grid', cell: 0, dot: false })
        expect(pigpenSymbol('N')).toEqual({ letter: 'N', shape: 'grid', cell: 4, dot: true })
        expect(pigpenSymbol('S')).toEqual({ letter: 'S', shape: 'x', cell: 0, dot: false })
        expect(pigpenSymbol('Z')).toEqual({ letter: 'Z', shape: 'x', cell: 3, dot: true })
        expect(pigpenSymbol('!')).toBeNull()
    })

    it('draws the centre cell as a closed box and corners as two lines', () => {
        expect(gridCellWalls(4)).toEqual([true, true, true, true])
        expect(gridCellWalls(0)).toEqual([false, true, true, false])
    })
})

describe('book cipher', () => {
    it('numbers the words of the key text', () => {
        expect(keyTextWords("When in the course of human events, it's").slice(0, 3)).toEqual(['When', 'in', 'the'])
    })

    it('uses different numbers for repeated letters and decrypts back', () => {
        const { output, missingLetters } = encryptBookCipher('meet at the old mill', DECLARATION_OF_INDEPENDENCE)
        const numbers = output.split(' ')

        expect(missingLetters).toEqual([])
        expect(numbers[1]).not.toBe(numbers[2]) // the two Es in "meet"
        expect(decryptBookCipher(output, DECLARATION_OF_INDEPENDENCE)).toBe('MEETATTHEOLDMILL')
    })

    it('reports letters the key text cannot spell', () => {
        const result = encryptBookCipher('quiz', 'the quick brown fox')

        expect(result.missingLetters).toEqual(['I', 'U', 'Z'])
        expect(result.output).toBe('2 ? ? ?')
    })

    it('decodes word numbers to their first letters', () => {
        // "When in the course of human events"
        expect(decryptBookCipher('1 2 3 4, 5 6 7 999', DECLARATION_OF_INDEPENDENCE)).toBe('WITCOHE?')
    })
})
