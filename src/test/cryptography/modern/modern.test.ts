import { describe, expect, it } from 'vitest'
import { bytesToHex, bytesToText, cribDrag, textToBytes, xorBytes } from '../../../cryptography/modern/xor'
import { diffieHellman, modPow } from '../../../cryptography/modern/diffieHellman'
import { decryptRsa, encryptRsa, isPrime, rsaKeys } from '../../../cryptography/modern/rsa'
import { bitDifference, sha256Hex } from '../../../cryptography/modern/hash'

describe('XOR and the one-time pad', () => {
    it('XOR with the same pad twice gives the message back', () => {
        const message = textToBytes('ATTACK AT DAWN')
        const pad = Uint8Array.from(message, (_, i) => (i * 37 + 11) % 256)
        const ciphertext = xorBytes(message, pad)
        expect(bytesToText(xorBytes(ciphertext, pad))).toBe('ATTACK AT DAWN')
    })

    it('formats bytes as hex', () => {
        expect(bytesToHex(Uint8Array.from([0, 15, 255]))).toBe('00 0f ff')
    })

    it('reusing a pad leaks: C1 XOR C2 = M1 XOR M2', () => {
        const pad = Uint8Array.from({ length: 20 }, (_, i) => (i * 91 + 7) % 256)
        const m1 = textToBytes('MEET AT THE BRIDGE')
        const m2 = textToBytes('SEND MORE SUPPLIES')
        const c1 = xorBytes(m1, pad)
        const c2 = xorBytes(m2, pad)
        expect(xorBytes(c1, c2)).toEqual(xorBytes(m1, m2))
    })

    it('crib dragging a guessed word reveals the other message', () => {
        const m1 = textToBytes('MEET AT THE BRIDGE')
        const m2 = textToBytes('SEND MORE SUPPLIES')
        const combined = xorBytes(m1, m2)
        const results = cribDrag(combined, 'BRIDGE')
        // "BRIDGE" sits at position 12 of message 1, so the other message shows "PPLIES" there.
        expect(results[12]).toBe('PPLIES')
    })
})

describe('Diffie–Hellman', () => {
    it('matches the textbook example (p = 23, g = 5)', () => {
        expect(diffieHellman(23n, 5n, 4n, 3n)).toEqual({ alicePublic: 4n, bobPublic: 10n, aliceShared: 18n, bobShared: 18n })
    })

    it('computes modular powers with big numbers', () => {
        expect(modPow(4n, 13n, 497n)).toBe(445n)
        expect(modPow(2n, 1000n, 1000000007n)).toBe(688423210n)
    })
})

describe('toy RSA', () => {
    it('matches the textbook example (p = 61, q = 53, e = 17)', () => {
        const keys = rsaKeys(61n, 53n, 17n)
        if (keys.problem !== null) throw new Error(keys.problem)
        expect(keys).toMatchObject({ n: 3233n, phi: 3120n, e: 17n, d: 2753n })
        expect(encryptRsa(65n, keys)).toBe(2790n)
        expect(decryptRsa(2790n, keys)).toBe(65n)
    })

    it('explains bad choices', () => {
        expect(rsaKeys(61n, 61n, 17n)).toMatchObject({ problem: expect.stringMatching(/different/) })
        expect(rsaKeys(60n, 53n, 17n)).toMatchObject({ problem: expect.stringMatching(/prime/) })
        // e = 3 shares a factor with φ = 3120
        expect(rsaKeys(61n, 53n, 3n)).toMatchObject({ problem: expect.stringMatching(/share a factor/) })
    })

    it('knows small primes', () => {
        expect([2n, 3n, 4n, 97n, 91n].map(isPrime)).toEqual([true, true, false, true, false])
    })
})

describe('hashing', () => {
    it('SHA-256 matches the standard test vector', async () => {
        expect(await sha256Hex('abc')).toBe('ba7816bf8f01cfea414140de5dae2223b00361a396177a9cb410ff61f20015ad')
    })

    it('counts how many bits differ between two hashes', () => {
        expect(bitDifference('00', 'ff')).toBe(8)
        expect(bitDifference('0f0f', '0f0e')).toBe(1)
    })

    it('a one-letter change flips about half the bits', async () => {
        const difference = bitDifference(await sha256Hex('hello'), await sha256Hex('hellp'))
        expect(difference).toBeGreaterThan(90)
        expect(difference).toBeLessThan(166)
    })
})
