import { describe, expect, it } from 'vitest'
import { detectCipher } from '../../../cryptography/detectors/detector'
import { textToA1Z26 } from '../../../cryptography/encodings/a1z26'
import { textToBraille } from '../../../cryptography/encodings/braille'
import { textToBase32 } from '../../../cryptography/encodings/base32'
import { textToUrlEncoding } from '../../../cryptography/encodings/urlEncoding'
import { textToBaudot } from '../../../cryptography/encodings/baudot'
import { textToMultiTap } from '../../../cryptography/encodings/phoneKeypad'
import { textToBinary } from '../../../cryptography/encodings/binary'

const MESSAGE = 'Meet me at the station at noon'

describe('the detector recognises the new encodings', () => {
    const cases: [string, string, string][] = [
        ['A1Z26', textToA1Z26(MESSAGE), 'a1z26'],
        ['Braille', textToBraille(MESSAGE), 'braille'],
        ['Base32', textToBase32(MESSAGE), 'base32'],
        ['URL encoding', textToUrlEncoding("Meet me at the station? Yes & bring £5"), 'url-encoding'],
        ['Baudot', textToBaudot(MESSAGE), 'baudot'],
        ['multi-tap', textToMultiTap(MESSAGE), 'phone-keypad'],
    ]
    it.each(cases)('%s ranks first and decodes', (_, encoded, id) => {
        const [top] = detectCipher(encoded).predictions
        expect(top.id).toBe(id)
        expect(top.toolId).toBe(id)
        expect(top.decryption!.toUpperCase()).toContain('MEET ME AT THE STATION')
    })

    it('still reads 8-bit binary as binary', () => {
        expect(detectCipher(textToBinary(MESSAGE)).predictions[0].id).toBe('binary')
    })

    it("doesn't call ordinary capitals Base32", () => {
        expect(detectCipher('WKLV LV D VHFUHW PHVVDJH').predictions.map(p => p.id)).not.toContain('base32')
    })
})
