import { describe, expect, it } from 'vitest'
import { fireEvent, render, screen, within } from '@testing-library/react'
import { MemoryRouter, Route, Routes } from 'react-router-dom'
import NavBar from '../../components/layout/NavBar/NavBar'

function renderNav(path: string) {
    render(
        <MemoryRouter initialEntries={[path]}>
            <NavBar />
            <Routes><Route path="*" element={null} /></Routes>
        </MemoryRouter>,
    )
    return within(screen.getByRole('navigation', { name: 'Main' }))
}

describe('nav tabs remember where you were', () => {
    it('Puzzles returns to the puzzle you had open', () => {
        const nav = renderNav('/puzzles/zigzag')
        fireEvent.click(nav.getByRole('link', { name: /Workshop/ }))
        expect(nav.getByRole('link', { name: /Puzzles/ })).toHaveAttribute('href', '/puzzles/zigzag')
    })

    it('Puzzles goes to the list before any puzzle is opened', () => {
        const nav = renderNav('/catalog')
        expect(nav.getByRole('link', { name: /Puzzles/ })).toHaveAttribute('href', '/puzzles')
    })

    it('Workshop and Analysis still remember their last page', () => {
        const nav = renderNav('/workshop/vigenere')
        fireEvent.click(nav.getByRole('link', { name: /Puzzles/ }))
        expect(nav.getByRole('link', { name: /Workshop/ })).toHaveAttribute('href', '/workshop/vigenere')
    })
})
