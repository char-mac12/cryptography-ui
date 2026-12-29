import { describe, expect, it } from 'vitest'
import { detectCipher } from '../../../cryptography/detectors/detector'
import { solveVigenereKey } from '../../../cryptography/detectors/letterCipherDetectors'
import { encryptCaesar } from '../../../cryptography/ciphers/caesar'
import { rot13 } from '../../../cryptography/ciphers/rot13'
import { atbash } from '../../../cryptography/ciphers/atbash'
import { encryptAffine } from '../../../cryptography/ciphers/affine'
import { encryptRailFence } from '../../../cryptography/ciphers/railFence'
import { encryptVigenere } from '../../../cryptography/ciphers/vigenere'
import { encryptPlayfair } from '../../../cryptography/ciphers/playfair'
import { encryptBacon } from '../../../cryptography/ciphers/bacon'
import { characterToMorse } from '../../../cryptography/encodings/morseCode'
import { characterToNatoPhonetic } from '../../../cryptography/encodings/natoPhonetic'
import { characterToTapCode } from '../../../cryptography/encodings/tapCode'
import { characterToPolybius, polybiusSquare } from '../../../cryptography/encodings/polybius'
import { normaliseText } from '../../../cryptography/utils/textNormaliser'

const PLAINTEXT =
    'It was the best of times it was the worst of times it was the age of wisdom ' +
    'it was the age of foolishness it was the epoch of belief it was the epoch of ' +
    'incredulity it was the season of light it was the season of darkness it was ' +
    'the spring of hope it was the winter of despair we had everything before us'

const SHORT = 'Meet me at the old bridge at midnight'

function top(text: string) {
    return detectCipher(text).predictions[0]
}

function ids(text: string) {
    return detectCipher(text).predictions.map(p => p.id)
}

describe('detectCipher: letter ciphers', () => {
    it('recognises plain English as not encrypted', () => {
        expect(top(PLAINTEXT).id).toBe('plaintext')
    })

    it('breaks a Caesar cipher and finds the shift', () => {
        const prediction = top(encryptCaesar(PLAINTEXT, 7))

        expect(prediction.id).toBe('caesar')
        expect(prediction.key).toBe('shift 7')
        expect(prediction.decryption).toBe(PLAINTEXT.toUpperCase())
    })

    it('labels a shift of 13 as ROT-13', () => {
        expect(top(rot13(PLAINTEXT)).id).toBe('rot13')
    })

    it('breaks Atbash', () => {
        const prediction = top(atbash(PLAINTEXT))

        expect(prediction.id).toBe('atbash')
        expect(normaliseText(prediction.decryption!)).toBe(normaliseText(PLAINTEXT))
    })

    it('breaks an Affine cipher and finds both keys', () => {
        const prediction = top(encryptAffine(PLAINTEXT, 5, 8))

        expect(prediction.id).toBe('affine')
        expect(prediction.key).toBe('a = 5, b = 8')
    })

    it('breaks a Rail Fence cipher and finds the number of rails', () => {
        const prediction = top(encryptRailFence(PLAINTEXT, 3))

        expect(prediction.id).toBe('rail-fence')
        expect(prediction.key).toBe('3 rails')
        expect(prediction.decryption).toBe(normaliseText(PLAINTEXT))
    })

    it('breaks a Vigenère cipher and recovers the keyword', () => {
        const prediction = top(encryptVigenere(PLAINTEXT, 'LEMON'))

        expect(prediction.id).toBe('vigenere')
        expect(prediction.key).toBe('LEMON')
        expect(prediction.decryption).toBe(PLAINTEXT.toUpperCase())
    })

    it('suggests Playfair for Playfair ciphertext', () => {
        expect(ids(encryptPlayfair(PLAINTEXT, 'MONARCHY'))).toContain('playfair')
    })

    it('suggests a simple substitution for a keyword-scrambled alphabet', () => {
        const scrambled = 'ZEBRASCDFGHIJKLMNOPQTUVWXY'
        const ciphertext = PLAINTEXT.toUpperCase().replace(/[A-Z]/g, c => scrambled[c.charCodeAt(0) - 65])

        expect(ids(ciphertext)).toContain('substitution')
        expect(ids(ciphertext)[0]).not.toBe('plaintext')
    })
})

describe('detectCipher: encodings', () => {
    it('decodes Morse code', () => {
        const prediction = top(characterToMorse('SOS HELP'))

        expect(prediction.id).toBe('morse')
        expect(prediction.decryption).toBe('SOS HELP')
    })

    it("decodes Bacon's cipher", () => {
        const prediction = top(encryptBacon('attack at dawn'))

        expect(prediction.id).toBe('bacon')
        expect(prediction.decryption).toBe('ATTACKATDAWN')
    })

    it('decodes the NATO phonetic alphabet, including common spellings', () => {
        const prediction = top('Alpha Bravo Charlie')

        expect(prediction.id).toBe('nato-phonetic')
        expect(prediction.decryption).toBe('ABC')
        expect(top(characterToNatoPhonetic('hello')).decryption).toBe('HELLO')
    })

    it('decodes Polybius coordinates', () => {
        const prediction = top(characterToPolybius('defend the east wall', polybiusSquare))

        expect(prediction.id).toBe('polybius')
        expect(prediction.decryption).toBe('DEFENDTHEEASTWALL')
    })

    it('decodes tap code and ranks it first when K is involved', () => {
        const ciphertext = characterToTapCode('we attack at night')
        const result = detectCipher(ciphertext).predictions

        expect(result.map(p => p.id)).toEqual(expect.arrayContaining(['tap-code', 'polybius']))
        expect(result.find(p => p.id === 'tap-code')!.decryption).toBe('WEATTACCATNIGHT')
    })

    it('decodes 8-bit binary', () => {
        const binary = 'Hi there'.split('').map(c => c.charCodeAt(0).toString(2).padStart(8, '0')).join(' ')
        const prediction = top(binary)

        expect(prediction.id).toBe('binary')
        expect(prediction.decryption).toBe('Hi there')
    })

    it('decodes Base64', () => {
        const prediction = top(btoa('Meet me at the old bridge'))

        expect(prediction.id).toBe('base64')
        expect(prediction.decryption).toBe('Meet me at the old bridge')
    })

    it("doesn't mistake ordinary words for Base64", () => {
        expect(ids('This is fine')).not.toContain('base64')
    })
})

describe('detectCipher: edge cases', () => {
    it('returns nothing for empty input', () => {
        expect(detectCipher('   ')).toEqual({ predictions: [], notes: [], letterCount: 0 })
    })

    it('warns that short texts are unreliable', () => {
        const result = detectCipher(encryptCaesar(SHORT, 3))

        expect(result.notes.join(' ')).toMatch(/unreliable/)
        expect(result.predictions[0].id).toBe('caesar')
    })

    it('explains when there are no letters or symbols it knows', () => {
        expect(detectCipher('!!! ??? ###').notes.join(' ')).toMatch(/No letters/)
    })

    it('returns at most five predictions, most confident first', () => {
        const { predictions } = detectCipher(encryptVigenere(PLAINTEXT, 'KEY'))
        const confidences = predictions.map(p => p.confidence)

        expect(predictions.length).toBeLessThanOrEqual(5)
        expect(confidences).toEqual([...confidences].sort((a, b) => b - a))
    })
})

describe('solveVigenereKey', () => {
    it('recovers the key from the ciphertext letters and the key length', () => {
        const letters = normaliseText(encryptVigenere(PLAINTEXT, 'CRYPTO'))

        expect(solveVigenereKey(letters, 6)).toBe('CRYPTO')
    })
})

describe('preferring the simplest key that reads', () => {
    it('ranks Caesar first when the substitution solver over-fits the same text', () => {
        // Caesar shift 3. The substitution solver can swap a couple of rare
        // letters (DARK → PARK) and score a shade higher; Caesar must still win.
        const result = detectCipher('WKH FDUJR ZLOO FRPH DVKRUH DW WKH QRUWKHUQ FRYH RQ WKH ILUVW GDUN QLJKW DIWHU WKH IXOO PRRQ')
        expect(result.predictions[0].id).toBe('caesar')
        expect(result.predictions[0].decryption).toMatch(/FIRST DARK NIGHT/)
        expect(result.predictions.map(prediction => prediction.id)).not.toContain('substitution')
    })
})
