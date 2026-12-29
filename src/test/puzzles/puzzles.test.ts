import { describe, expect, it } from 'vitest'
import { PUZZLES, checkAnswer, dailyPuzzle, findPuzzle } from '../../data/puzzles'

describe('puzzles', () => {
    it('go from beginner to advanced', () => {
        const order = { Beginner: 0, Intermediate: 1, Advanced: 2 }
        const levels = PUZZLES.map(puzzle => order[puzzle.difficulty])
        expect(levels).toEqual([...levels].sort((a, b) => a - b))
        expect(new Set(PUZZLES.map(puzzle => puzzle.id)).size).toBe(PUZZLES.length)
    })

    it('each ciphertext decrypts back to its answer', () => {
        for (const puzzle of PUZZLES) {
            expect(checkAnswer(puzzle, puzzle.solve()), puzzle.id).toBe(true)
            expect(puzzle.ciphertext, puzzle.id).not.toBe(puzzle.answer)
        }
    })

    it('every puzzle has at least three hints and a tool to try', () => {
        for (const puzzle of PUZZLES) {
            expect(puzzle.hints.length, puzzle.id).toBeGreaterThanOrEqual(3)
            expect(puzzle.links.length, puzzle.id).toBeGreaterThan(0)
        }
    })

    it('checks answers ignoring case, spaces and punctuation', () => {
        const puzzle = PUZZLES[0]
        expect(checkAnswer(puzzle, puzzle.answer.toLowerCase().replace(/ /g, ''))).toBe(true)
        expect(checkAnswer(puzzle, `  ${puzzle.answer}!! `)).toBe(true)
        expect(checkAnswer(puzzle, 'something else')).toBe(false)
        expect(checkAnswer(puzzle, '')).toBe(false)
    })

    it('the daily puzzle is the same all day and changes between days', () => {
        const today = dailyPuzzle(new Date(2026, 11, 29, 8))
        expect(dailyPuzzle(new Date(2026, 11, 29, 23)).ciphertext).toBe(today.ciphertext)
        expect(today.id).toBe('daily-2026-12-29')
        const week = Array.from({ length: 7 }, (_, day) => dailyPuzzle(new Date(2026, 11, 22 + day)).ciphertext)
        expect(new Set(week).size).toBe(7)
        expect(checkAnswer(today, today.solve())).toBe(true)
    })

    it('finds puzzles by id, including past daily puzzles', () => {
        expect(findPuzzle(PUZZLES[2].id)).toBe(PUZZLES[2])
        expect(findPuzzle('daily-2026-01-05')?.ciphertext).toBe(dailyPuzzle(new Date(2026, 0, 5)).ciphertext)
        expect(findPuzzle('daily-nonsense')).toBeUndefined()
        expect(findPuzzle('nope')).toBeUndefined()
    })
})
