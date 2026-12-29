import { describe, expect, it } from 'vitest'
import { decryptTurningGrille, encryptTurningGrille, grilleHoles, grilleSteps, rotateCell, type Cell } from '../../../cryptography/ciphers/turningGrille'
import { DISCS, decryptJefferson, discWindow, encryptJefferson, parseDiscOrder } from '../../../cryptography/ciphers/jeffersonWheel'

const key = (cell: Cell) => cell.join(',')

describe('turning grille', () => {
    it('rotates cells a quarter turn clockwise', () => {
        expect(rotateCell([0, 0], 6, 1)).toEqual([0, 5])
        expect(rotateCell([0, 0], 6, 2)).toEqual([5, 5])
        expect(rotateCell([1, 2], 6, 4)).toEqual([1, 2])
    })
    it.each([4, 6, 8])('uncovers every square of a %i×%i grid exactly once', size => {
        const steps = grilleSteps(grilleHoles('FLEISSNER', size), size)
        const all = steps.flat().map(key)
        expect(all).toHaveLength(size * size)
        expect(new Set(all).size).toBe(size * size)
        expect(steps.every(step => step.length === (size * size) / 4)).toBe(true)
    })
    it('round-trips, padding with X to whole grids', () => {
        const message = 'Meet me at the old mill at midnight, come alone'
        const encrypted = encryptTurningGrille(message, 'GRILLE', 6)
        expect(encrypted).toHaveLength(72)
        expect(encrypted).not.toContain('MEETME')
        expect(decryptTurningGrille(encrypted, 'GRILLE', 6)).toMatch(/^MEETMEATTHEOLDMILLATMIDNIGHTCOMEALONEX+$/)
    })
    it('different keywords give different grilles', () => {
        expect(grilleHoles('ABC', 6).map(key)).not.toEqual(grilleHoles('XYZ', 6).map(key))
    })
    it('rejects odd sizes', () => {
        expect(() => grilleHoles('A', 5)).toThrow()
    })
})

describe('Jefferson wheel', () => {
    it('has 25 discs, each a full alphabet', () => {
        expect(DISCS).toHaveLength(25)
        for (const disc of DISCS) expect([...disc].sort().join('')).toBe('ABCDEFGHIJKLMNOPQRSTUVWXYZ')
        expect(new Set(DISCS).size).toBe(25)
    })
    it('reads the ciphertext a fixed number of rows below the message', () => {
        const order = [3, 1, 2]
        const encrypted = encryptJefferson('ATTACK', order, 4)
        expect(encrypted[0]).toBe(discWindow(3, 'A', 0, 5)[4])
        expect(encrypted[1]).toBe(discWindow(1, 'T', 0, 5)[4])
        expect(encrypted[3]).toBe(discWindow(3, 'A', 0, 5)[4])
        expect(decryptJefferson(encrypted, order, 4)).toBe('ATTACK')
    })
    it('round-trips a long message with all 25 discs', () => {
        const order = Array.from({ length: 25 }, (_, i) => 25 - i)
        const message = 'The wheel cypher was reinvented by Bazeries and adopted by the US Army'
        expect(decryptJefferson(encryptJefferson(message, order, 11), order, 11)).toBe(message.toUpperCase().replace(/[^A-Z]/g, ''))
    })
    it('parses disc orders and rejects repeats or numbers out of range', () => {
        expect(parseDiscOrder('3, 1 2')).toEqual([3, 1, 2])
        expect(parseDiscOrder('1 1')).toBeNull()
        expect(parseDiscOrder('26')).toBeNull()
        expect(parseDiscOrder('')).toBeNull()
    })
})
