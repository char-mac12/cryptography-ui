import { describe, expect, it } from 'vitest'
import { detectCipher } from '../../../cryptography/detectors/detector'
import { crackAutokey } from '../../../cryptography/solvers/crackers'
import { encryptAutokey } from '../../../cryptography/ciphers/autokey'
import { runCipher, type CipherParams } from '../../../mcp/operations'

const TEXT = 'THE CONVOY WILL LEAVE THE NORTHERN HARBOUR AT DAWN ON FRIDAY. WATCH THE ROAD FROM THE HILL AND SEND WORD IF YOU SEE ANY SOLDIERS NEAR THE BRIDGE.'

const top = (cipher: string, params: CipherParams) => detectCipher(runCipher('encrypt', cipher as never, TEXT, params)).predictions[0]

describe('detecting more ciphers', () => {
    it.each([
        ['beaufort', { key: 'ORBIT' }, 'beaufort'],
        ['autokey', { key: 'QUEEN' }, 'autokey'],
        ['hill', { key: 'DDCF' }, 'hill'],
        ['scytale', { turns: 5 }, 'scytale'],
        ['adfgvx', { key: 'PRIVACY' }, 'adfgvx'],
        ['straddling-checkerboard', {}, 'straddling-checkerboard'],
        ['keyword-substitution', { key: 'ZEBRAS' }, 'keyword-substitution'],
        ['four-square', { key: 'EXAMPLE', key2: 'KEYWORD' }, 'four-square'],
    ] as const)('puts %s first', (cipher, params, toolId) => {
        expect(top(cipher, params).toolId).toBe(toolId)
    })

    it('decrypts the ones it can solve', () => {
        for (const [cipher, params] of [['beaufort', { key: 'ORBIT' }], ['autokey', { key: 'QUEEN' }], ['hill', { key: 'DDCF' }], ['scytale', { turns: 5 }]] as const) {
            expect(top(cipher, params).decryption?.replace(/[^A-Z]/g, '')).toContain('NORTHERNHARBOUR')
        }
    })

    it('still finds Vigenère and rail fence, and not Beaufort for a Vigenère text', () => {
        expect(top('vigenere', { key: 'LANTERN' }).toolId).toBe('vigenere')
        expect(top('rail-fence', { rails: 4 }).toolId).toBe('rail-fence')
    })

    it('calls a double transposition a transposition rather than a wrong rail fence', () => {
        expect(top('double-transposition', { key: 'ZEBRAS', key2: 'STRIPE' }).id).toBe('transposition')
    })

    it('hands the keyword to the keyword substitution tool', () => {
        const prediction = top('keyword-substitution', { key: 'ZEBRAS' })
        expect(prediction.keyParams?.keyword).toMatch(/^ZEBRAS/)
    })

    it('cracks an autokey primer from letter counts alone', () => {
        const [best] = crackAutokey(encryptAutokey(TEXT, 'QUEEN'))
        expect(best.primer).toBe('QUEEN')
    })
})

describe('no duplicate answers', () => {
    it("doesn't also offer a Vigenère with a one-letter key for a Caesar text", () => {
        const predictions = detectCipher(runCipher('encrypt', 'caesar' as never, TEXT, { shift: 7 })).predictions
        expect(predictions[0].toolId).toBe('caesar')
        expect(predictions.some(p => p.id === 'vigenere')).toBe(false)
    })
})
