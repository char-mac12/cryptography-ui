import { describe, expect, it } from 'vitest'
import { LEARNING_PATHS, checkTextAnswer, cribFits, findLearningPath, mostCommonLetter, mostCommonNGram, type LessonStep } from '../../data/lessons'
import { decryptSubstitution, encryptSubstitution, keywordAlphabet } from '../../cryptography/ciphers/substitution'
import { solveSubstitution } from '../../cryptography/solvers/substitutionSolver'
import { cipherAlphabetFromSolution } from '../../cryptography/solvers/crackers'
import { enigma } from '../../cryptography/ciphers/enigma'
import { normaliseText } from '../../cryptography/utils/textNormaliser'
import { AVAILABLE_TOOL_IDS } from '../../components/pages/WorkshopPage/WorkshopTool/availableTools'
import { analyses } from '../../data/analysis'
import { decryptCaesar } from '../../cryptography/ciphers/caesar'
import { crackPolyalphabetic } from '../../cryptography/solvers/crackers'
import { kasiskiReport } from '../../cryptography/analysis/kasiski'
import { calculateIndexOfCoincidence } from '../../cryptography/analysis/indexOfCoincidence'
import { decryptRailFence } from '../../cryptography/ciphers/railFence'
import { calculateEnglishScore } from '../../cryptography/analysis/englishScore'

const ANALYSIS_IDS = analyses.map(analysis => analysis.id)

function linkExists(to: string): boolean {
    if (to === 'detector') return true
    const [area, id] = to.split('/')
    if (area === 'workshop') return (AVAILABLE_TOOL_IDS as readonly string[]).includes(id)
    if (area === 'analysis') return ANALYSIS_IDS.includes(id)
    return false
}

function step(pathId: string, stepId: string): LessonStep {
    const found = findLearningPath(pathId)?.steps.find(s => s.id === stepId)
    if (!found) throw new Error(`${pathId}/${stepId} missing`)
    return found
}

function answer(s: LessonStep): string {
    if (s.question.kind !== 'text') throw new Error(`${s.id} is not a text question`)
    return s.question.answers[0]
}

describe('learning paths', () => {
    it('have unique ids, valid links and well-formed questions', () => {
        const ids = LEARNING_PATHS.map(path => path.id)
        expect(new Set(ids).size).toBe(ids.length)
        for (const path of LEARNING_PATHS) {
            const stepIds = path.steps.map(s => s.id)
            expect(new Set(stepIds).size, path.id).toBe(stepIds.length)
            for (const s of path.steps) {
                if (s.link) expect(linkExists(s.link.to), `${path.id}/${s.id} → ${s.link.to}`).toBe(true)
                if (s.text && !s.crib) expect(s.link, `${path.id}/${s.id} has text but nowhere to open it`).toBeDefined()
                if (s.question.kind === 'choice') {
                    expect(s.question.answer).toBeGreaterThanOrEqual(0)
                    expect(s.question.answer).toBeLessThan(s.question.choices.length)
                } else {
                    expect(s.question.answers.length).toBeGreaterThan(0)
                }
            }
        }
    })

    it('accepts answers ignoring case, spaces and punctuation', () => {
        const question = { kind: 'text' as const, prompt: '', answers: ['LANTERN'], explain: '' }
        expect(checkTextAnswer(question, ' lantern. ')).toBe(true)
        expect(checkTextAnswer(question, 'lanterns')).toBe(false)
        expect(checkTextAnswer(question, '')).toBe(false)
    })
})

describe('the answers are what the tools show', () => {
    it('first codebreak: the brute-force shift reads as English', () => {
        const s = step('first-codebreak', 'brute-force')
        expect(decryptCaesar(s.text!, Number(answer(s)))).toMatch(/^THE TREASURE IS BURIED/)
    })

    it('first codebreak: the commonest letter is E moved by the shift', () => {
        const frequency = step('first-codebreak', 'frequency')
        const shift = step('first-codebreak', 'shift-from-frequency')
        expect(answer(frequency)).toBe(mostCommonLetter(frequency.text!))
        expect(answer(frequency)).toBe('K')
        expect(answer(shift)).toBe('6')
        expect(decryptCaesar(shift.text!, 6)).toMatch(/^MEET ME BY THE OLD LIGHTHOUSE/)
    })

    it('beyond one alphabet: the IoC is closer to random than English', () => {
        const s = step('beyond-one-alphabet', 'ioc')
        const ic = calculateIndexOfCoincidence(s.text!).score
        expect(Math.abs(ic - 0.038)).toBeLessThan(Math.abs(ic - 0.067))
    })

    it('beyond one alphabet: Kasiski and the crack panel agree on the key', () => {
        const length = step('beyond-one-alphabet', 'key-length')
        const repeat = kasiskiReport(length.text!).sequences[0]
        expect(repeat.positions.length).toBeGreaterThanOrEqual(3)
        const question = length.question
        if (question.kind !== 'choice') throw new Error('expected a choice')
        question.choices.forEach((choice, index) => {
            expect(repeat.distances.every(d => d % Number(choice) === 0), `key length ${choice}`).toBe(index === question.answer)
        })
        const crack = step('beyond-one-alphabet', 'crack')
        const result = crackPolyalphabetic(crack.text!, 'vigenere')
        expect(result.keyLength).toBe(7)
        expect(result.key).toBe(answer(crack))
    })

    it('shuffled letters: the rail count reads as English and beats every other', () => {
        const s = step('shuffled-letters', 'rails')
        const rails = Number(answer(s))
        expect(decryptRailFence(s.text!, rails)).toMatch(/^THEFERRYLEAVES/)
        const best = [2, 3, 4, 5, 6, 7, 8].sort((a, b) => calculateEnglishScore(decryptRailFence(s.text!, b)) - calculateEnglishScore(decryptRailFence(s.text!, a)))[0]
        expect(best).toBe(rails)
    })

    it('shuffled letters: the zigzag answer is the start of the ciphertext', () => {
        expect(answer(step('shuffled-letters', 'zigzag'))).toBe('WECRE')
    })
})

describe('the later paths', () => {
    it('letters in disguise: E and THE stand out, and the solver reads it', () => {
        const top = step('letters-in-disguise', 'frequency')
        const trigram = step('letters-in-disguise', 'the')
        const key = keywordAlphabet('NIGHTFALL')
        expect(answer(top)).toBe(key[4])
        expect(answer(trigram)).toBe(encryptSubstitution('THE', key))
        expect(answer(trigram)).toBe(mostCommonNGram(trigram.text!, 3))
        const solution = solveSubstitution(step('letters-in-disguise', 'solve').text!)
        expect(decryptSubstitution(step('letters-in-disguise', 'solve').text!, cipherAlphabetFromSolution(solution.key))).toContain('THURSDAY')
    })

    it('how Enigma fell: answers match the machine at its standard settings', () => {
        expect(enigma(answer(step('how-enigma-fell', 'stepping')))).toBe('AAAAA')
        expect(enigma(step('how-enigma-fell', 'inverse').text!)).toBe('HELLO')
    })

    it('how Enigma fell: exactly one crib position fits, and it is the real one', () => {
        const crib = step('how-enigma-fell', 'crib')
        const question = crib.question
        if (question.kind !== 'choice') throw new Error('expected a choice')
        expect(question.choices).toHaveLength(4)
        const fits = question.choices.map(choice => cribFits(crib.text!, 'WEATHER', Number(choice) - 1))
        expect(fits.filter(Boolean)).toHaveLength(1)
        expect(fits[question.answer]).toBe(true)
        expect(normaliseText(enigma(crib.text!)).slice(Number(question.choices[question.answer]) - 1)).toMatch(/^WEATHER/)
    })
})
