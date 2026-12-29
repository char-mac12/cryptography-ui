import { beforeEach, describe, expect, it } from 'vitest'
import { fireEvent, render, screen, within } from '@testing-library/react'
import { MemoryRouter, Route, Routes, useLocation } from 'react-router-dom'
import LearnPage from '../../components/pages/LearnPage/LearnPage'
import LessonPage from '../../components/pages/LearnPage/LessonPage'
import { LEARNING_PATHS, findLearningPath } from '../../data/lessons'

const PROGRESS_KEY = 'cryptography-guide:learn.progress'

/** Shows where a link went and the text it handed over. */
function Landing() {
    const location = useLocation()
    const handoff = (location.state as { handoff?: { target: string; text: string } } | null)?.handoff
    return <p data-testid="landing">{location.pathname} {handoff?.target} {handoff?.text}</p>
}

function renderAt(path: string) {
    return render(
        <MemoryRouter initialEntries={[path]}>
            <Routes>
                <Route path="/learn" element={<LearnPage />} />
                <Route path="/learn/:pathId" element={<LessonPage />} />
                <Route path="*" element={<Landing />} />
            </Routes>
        </MemoryRouter>,
    )
}

const path = findLearningPath('first-codebreak')!

/** The button heading step `index`. */
function stepHeader(index: number) {
    return within(within(screen.getAllByRole('listitem')[index]).getByRole('heading')).getByRole('button')
}

function answerText(value: string) {
    fireEvent.change(screen.getByRole('textbox'), { target: { value } })
    fireEvent.click(screen.getByRole('button', { name: 'Check' }))
}

describe('learning paths', () => {
    beforeEach(() => localStorage.clear())

    it('lists every path with its progress, then the reference pages', () => {
        localStorage.setItem(PROGRESS_KEY, JSON.stringify({ 'first-codebreak': ['shift', 'brute-force'] }))
        renderAt('/learn')
        const paths = screen.getAllByRole('link', { name: new RegExp(LEARNING_PATHS.map(p => p.title).join('|')) })
        expect(paths).toHaveLength(LEARNING_PATHS.length)
        expect(screen.getByRole('link', { name: /Your first codebreak/ })).toHaveTextContent(`2 of ${path.steps.length} steps done`)
        expect(screen.getByRole('link', { name: /Timeline/ })).toHaveAttribute('href', '/reference/timeline')
    })

    it('opens the first step, locks the rest and checks answers in any case', () => {
        renderAt('/learn/first-codebreak')
        expect(stepHeader(0)).toHaveAttribute('aria-expanded', 'true')
        expect(stepHeader(1)).toBeDisabled()

        answerText('hello')
        expect(screen.getByRole('alert')).toHaveTextContent('Not quite')

        answerText(' khoor ')
        expect(screen.getByRole('status')).toHaveTextContent('KHOOR')
        expect(stepHeader(1)).toBeEnabled()
        expect(JSON.parse(localStorage.getItem(PROGRESS_KEY)!)).toEqual({ 'first-codebreak': ['shift'] })

        fireEvent.click(screen.getByRole('button', { name: /Next: Try every key/ }))
        expect(stepHeader(1)).toHaveAttribute('aria-expanded', 'true')
    })

    it('opens the step\'s message in the tool', () => {
        localStorage.setItem(PROGRESS_KEY, JSON.stringify({ 'first-codebreak': ['shift'] }))
        renderAt('/learn/first-codebreak')
        const step = path.steps[1]
        expect(screen.getByLabelText('Message')).toHaveTextContent(step.text!)
        fireEvent.click(screen.getByRole('link', { name: /Open it in Caesar cipher/ }))
        expect(screen.getByTestId('landing')).toHaveTextContent(`/workshop/caesar caesar ${step.text}`)
    })

    it('handles multiple-choice questions', () => {
        const doneSoFar = path.steps.slice(0, -1).map(step => step.id)
        localStorage.setItem(PROGRESS_KEY, JSON.stringify({ 'first-codebreak': doneSoFar }))
        renderAt('/learn/first-codebreak')
        fireEvent.click(screen.getByRole('button', { name: 'It knows the key in advance' }))
        expect(screen.getByRole('alert')).toHaveTextContent('Not quite')
        fireEvent.click(screen.getByRole('button', { name: /look like English/ }))
        expect(screen.getAllByRole('status').map(s => s.textContent).join(' ')).toMatch(/Path complete/)
        expect(screen.getByRole('link', { name: /Next path:/ })).toHaveAttribute('href', `/learn/${LEARNING_PATHS[1].id}`)
    })

    it('can start a finished path again', () => {
        localStorage.setItem(PROGRESS_KEY, JSON.stringify({ 'first-codebreak': path.steps.map(step => step.id) }))
        renderAt('/learn/first-codebreak')
        fireEvent.click(screen.getByRole('button', { name: 'Start again' }))
        expect(stepHeader(1)).toBeDisabled()
        expect(stepHeader(0)).toHaveAttribute('aria-expanded', 'true')
    })

    it('explains an unknown path', () => {
        renderAt('/learn/nope')
        expect(screen.getByRole('heading', { name: 'Path not found' })).toBeInTheDocument()
    })
})

describe('the crib slider', () => {
    beforeEach(() => localStorage.clear())

    it('marks clashes and finds the position the crib fits', () => {
        const enigmaPath = findLearningPath('how-enigma-fell')!
        const crib = enigmaPath.steps.find(s => s.id === 'crib')!
        localStorage.setItem(PROGRESS_KEY, JSON.stringify({ 'how-enigma-fell': enigmaPath.steps.slice(0, 3).map(s => s.id) }))
        renderAt('/learn/how-enigma-fell')
        const slider = screen.getByLabelText(/Start at letter/)
        const question = crib.question
        if (question.kind !== 'choice') throw new Error('expected a choice')
        const real = Number(question.choices[question.answer])
        fireEvent.change(slider, { target: { value: String(real - 1) } })
        expect(screen.getByText(/No clashes: WEATHER could start at letter/)).toHaveTextContent(`letter ${real}`)
        const clashAt = Number(question.choices.find((_, i) => i !== question.answer))
        fireEvent.change(slider, { target: { value: String(clashAt - 1) } })
        expect(screen.getByText(/can't start here/)).toBeInTheDocument()
        fireEvent.click(screen.getByRole('button', { name: 'Move the crib right' }))
        expect(screen.getByLabelText(/Start at letter/)).toHaveValue(String(clashAt))
    })
})
