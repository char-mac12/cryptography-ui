import { beforeEach, describe, expect, it } from 'vitest'
import { fireEvent, render, screen, within } from '@testing-library/react'
import { MemoryRouter, Route, Routes } from 'react-router-dom'
import PuzzlesPage from '../../components/pages/PuzzlesPage/PuzzlesPage'
import PuzzlePage from '../../components/pages/PuzzlesPage/PuzzlePage'
import { PUZZLES, dailyPuzzle } from '../../data/puzzles'

function renderAt(path: string) {
    return render(
        <MemoryRouter initialEntries={[path]}>
            <Routes>
                <Route path="/puzzles" element={<PuzzlesPage />} />
                <Route path="/puzzles/:puzzleId" element={<PuzzlePage />} />
            </Routes>
        </MemoryRouter>,
    )
}

describe('puzzle mode', () => {
    beforeEach(() => localStorage.clear())

    it('lists puzzles by difficulty with today\'s puzzle at the top', () => {
        renderAt('/puzzles')
        expect(screen.getAllByRole('heading', { level: 2 }).map(h => h.textContent)).toEqual(['Beginner', 'Intermediate', 'Advanced'])
        expect(screen.getByRole('link', { name: /Today's puzzle/ })).toHaveAttribute('href', `/puzzles/${dailyPuzzle().id}`)
        expect(screen.getByRole('status')).toHaveTextContent(`0 of ${PUZZLES.length} solved`)
    })

    it('reveals hints one at a time and remembers them', () => {
        const first = PUZZLES[0]
        const { unmount } = renderAt(`/puzzles/${first.id}`)
        fireEvent.click(screen.getByRole('button', { name: 'Show a hint' }))
        expect(screen.getByText(first.hints[0].text)).toBeInTheDocument()
        expect(screen.queryByText(first.hints[1].text)).not.toBeInTheDocument()
        fireEvent.click(screen.getByRole('button', { name: 'Show another hint' }))
        expect(screen.getByText(first.hints[1].text)).toBeInTheDocument()
        unmount()
        renderAt(`/puzzles/${first.id}`)
        expect(screen.getByText(first.hints[1].text)).toBeInTheDocument()
    })

    it('rejects a wrong answer, accepts the right one in any format and links to the next puzzle', () => {
        const first = PUZZLES[0]
        renderAt(`/puzzles/${first.id}`)
        const box = screen.getByLabelText('Your answer')
        fireEvent.change(box, { target: { value: 'hello world' } })
        fireEvent.click(screen.getByRole('button', { name: 'Check' }))
        expect(screen.getByRole('alert')).toHaveTextContent('Not quite')
        fireEvent.change(box, { target: { value: first.answer.toLowerCase().replace(/ /g, '') } })
        fireEvent.click(screen.getByRole('button', { name: 'Check' }))
        expect(screen.getByRole('status')).toHaveTextContent('Solved')
        expect(screen.getByRole('status')).toHaveTextContent(first.method)
        expect(screen.getByRole('link', { name: new RegExp(`Next puzzle: ${PUZZLES[1].title}`) })).toBeInTheDocument()
    })

    it('shows solved puzzles on the list', () => {
        localStorage.setItem('cryptography-guide:puzzles.progress', JSON.stringify({ [PUZZLES[0].id]: { hints: 0, solved: true }, [PUZZLES[1].id]: { hints: 2, solved: false } }))
        renderAt('/puzzles')
        expect(screen.getByRole('status')).toHaveTextContent(`1 of ${PUZZLES.length} solved`)
        expect(screen.getByRole('link', { name: new RegExp(PUZZLES[0].title) })).toHaveTextContent('✓ Solved')
        expect(screen.getByRole('link', { name: new RegExp(PUZZLES[1].title) })).toHaveTextContent('2 hints used')
    })

    it('links to the helpful tools with the ciphertext', () => {
        renderAt(`/puzzles/${PUZZLES[2].id}`)
        expect(screen.getByRole('link', { name: 'Caesar cipher →' })).toHaveAttribute('href', '/workshop/caesar')
        expect(screen.getByRole('link', { name: 'Frequency analysis →' })).toHaveAttribute('href', '/analysis/frequency-analysis')
    })

    it('each hint links to the technique it suggests', () => {
        renderAt(`/puzzles/${PUZZLES[2].id}`)
        fireEvent.click(screen.getByRole('button', { name: 'Show a hint' }))
        const hints = screen.getByRole('region', { name: 'Hints' })
        expect(within(hints).getByRole('link', { name: 'Frequency analysis →' })).toHaveAttribute('href', '/analysis/frequency-analysis')
    })

    it('explains an unknown puzzle', () => {
        renderAt('/puzzles/does-not-exist')
        expect(screen.getByRole('heading', { name: 'Puzzle not found' })).toBeInTheDocument()
    })
})
