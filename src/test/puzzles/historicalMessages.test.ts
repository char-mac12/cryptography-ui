import { describe, expect, it } from 'vitest'
import { HISTORICAL_MESSAGES, HISTORICAL_PLAINTEXTS, findLessonOrMessage, siblingsOf } from '../../data/historicalMessages'
import { LEARNING_PATHS, type LessonStep } from '../../data/lessons'
import { AVAILABLE_TOOL_IDS } from '../../components/pages/WorkshopPage/WorkshopTool/availableTools'
import { analyses } from '../../data/analysis'
import { normaliseText } from '../../cryptography/utils/textNormaliser'
import { calculateEnglishScore } from '../../cryptography/analysis/englishScore'
import { decryptCaesar } from '../../cryptography/ciphers/caesar'
import { solveSubstitution } from '../../cryptography/solvers/substitutionSolver'
import { crackPolyalphabetic } from '../../cryptography/solvers/crackers'
import { friedmanTest, likelyKeyLengthFromColumns } from '../../cryptography/analysis/friedman'
import { detectCipher } from '../../cryptography/detectors/detector'
import { getLetterFrequencies } from '../../cryptography/analysis/characterFrequency'

const ANALYSIS_IDS = analyses.map(analysis => analysis.id)
const message = (id: string) => HISTORICAL_MESSAGES.find(m => m.id === id)!
const step = (id: string, stepId: string): LessonStep => message(id).steps.find(s => s.id === stepId)!
const answer = (s: LessonStep) => (s.question.kind === 'text' ? s.question.answers[0] : s.question.choices[s.question.answer])
const textOf = (id: string) => message(id).steps.find(s => s.text)!.text!

describe('historical messages', () => {
    it('are well formed, with ids that don\'t clash with learning paths', () => {
        const ids = [...LEARNING_PATHS, ...HISTORICAL_MESSAGES].map(path => path.id)
        expect(new Set(ids).size).toBe(ids.length)
        for (const m of HISTORICAL_MESSAGES) {
            expect(m.story.length, m.id).toBeGreaterThan(0)
            expect(m.aftermath.length, m.id).toBeGreaterThan(0)
            expect(m.note, m.id).not.toBe('')
            expect(HISTORICAL_PLAINTEXTS[m.id], m.id).toBeDefined()
            for (const s of m.steps) {
                if (s.link) {
                    const [area, target] = s.link.to.split('/')
                    const ok = s.link.to === 'detector' || (area === 'workshop' ? (AVAILABLE_TOOL_IDS as readonly string[]).includes(target) : ANALYSIS_IDS.includes(target))
                    expect(ok, `${m.id}/${s.id} → ${s.link.to}`).toBe(true)
                }
                if (s.text) expect(s.link, `${m.id}/${s.id}`).toBeDefined()
            }
        }
    })

    it('open on the lesson page and link to the next message', () => {
        expect(findLessonOrMessage('kryptos-k2')?.title).toMatch(/Kryptos/)
        expect(findLessonOrMessage('first-codebreak')).toBeDefined()
        expect(siblingsOf(message('caesars-cipher'))).toBe(HISTORICAL_MESSAGES)
    })

    it('Caesar: the best brute-force shift is 3 and reads Suetonius', () => {
        const text = textOf('caesars-cipher')
        const best = Array.from({ length: 25 }, (_, i) => i + 1).sort((a, b) => calculateEnglishScore(decryptCaesar(text, b)) - calculateEnglishScore(decryptCaesar(text, a)))[0]
        expect(String(best)).toBe(answer(step('caesars-cipher', 'brute-force')))
        expect(decryptCaesar(text, best)).toContain('CHANGING THE ORDER OF THE LETTERS')
    })

    it('Babington: the most common letter is the answer, and the solver reads the postscript', () => {
        const text = textOf('babington-plot')
        const counts = getLetterFrequencies(text)
        const top = Object.keys(counts).sort((a, b) => counts[b] - counts[a])[0]
        expect(top).toBe(answer(step('babington-plot', 'count')))
        const solved = normaliseText(solveSubstitution(text).plaintext)
        expect(solved).toContain('SIXGENTLEMEN')
    })

    it('Kryptos K2: the key length is 8 and the Vigenère cracker finds ABSCISSA', () => {
        const letters = normaliseText(textOf('kryptos-k2'))
        expect(likelyKeyLengthFromColumns(friedmanTest(letters, 16))).toBe(8)
        expect(crackPolyalphabetic(letters, 'vigenere').key).toBe(answer(step('kryptos-k2', 'crack')))
    })

    it('Kryptos K3: the Detector finds 7 columns and reads Carter', () => {
        const prediction = detectCipher(textOf('kryptos-k3')).predictions[0]
        expect(prediction.id).toBe('columnar-transposition')
        expect(prediction.key).toMatch(/^7 columns/)
        expect(normaliseText(prediction.decryption ?? '')).toContain('CANYOUSEEANYTHING')
    })
})
