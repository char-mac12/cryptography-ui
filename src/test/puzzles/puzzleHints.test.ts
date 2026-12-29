import { describe, expect, it } from 'vitest'
import { PUZZLES, dailyPuzzle, type Puzzle } from '../../data/puzzles'
import { AVAILABLE_TOOL_IDS } from '../../components/pages/WorkshopPage/WorkshopTool/availableTools'
import { analyses } from '../../data/analysis'

const ANALYSIS_IDS = analyses.map(analysis => analysis.id)

function linkExists(to: string): boolean {
    if (to === 'detector') return true
    const [area, id] = to.split('/')
    if (area === 'workshop') return (AVAILABLE_TOOL_IDS as readonly string[]).includes(id)
    if (area === 'analysis') return ANALYSIS_IDS.includes(id)
    return false
}

// A spread of dates covers every daily cipher type.
const DAILIES = Array.from({ length: 40 }, (_, day) => dailyPuzzle(new Date(2026, 0, 1 + day)))
const ALL: Puzzle[] = [...PUZZLES, ...DAILIES]

describe('puzzle hints teach a method', () => {
    it('cover every daily cipher type in the sample', () => {
        const methods = new Set(DAILIES.map(puzzle => puzzle.method.split(/[,:]| with/)[0]))
        expect(methods.size).toBe(4)
    })

    it('every hint before the last links to a technique to try', () => {
        for (const puzzle of ALL) {
            puzzle.hints.slice(0, -1).forEach((hint, index) => {
                expect(hint.link, `${puzzle.id} hint ${index + 1}: ${hint.text}`).toBeDefined()
            })
        }
    })

    it('the first hint never gives the key away', () => {
        for (const puzzle of ALL) {
            const key = puzzle.method.match(/keyword ([A-Z]+)|shift (\d+)|(\d+) rails|a = (\d+)/)
            const secret = key?.slice(1).find(Boolean)
            if (secret) expect(puzzle.hints[0].text, puzzle.id).not.toContain(secret)
        }
    })

    it('the last hint gives the key or method', () => {
        for (const puzzle of ALL) {
            const last = puzzle.hints[puzzle.hints.length - 1].text
            const key = puzzle.method.match(/keyword ([A-Z]+)|shift (\d+)|(\d+) rails|a = (\d+)/)?.slice(1).find(Boolean)
            expect(key ? last.includes(key) : /Atbash|reversed/.test(last), `${puzzle.id}: ${last}`).toBe(true)
        }
    })

    it('every link points at a real tool or analysis', () => {
        for (const puzzle of ALL) {
            for (const link of [...puzzle.links, ...puzzle.hints.flatMap(hint => hint.link ? [hint.link] : [])]) {
                expect(linkExists(link.to), `${puzzle.id}: ${link.to}`).toBe(true)
            }
        }
    })
})
