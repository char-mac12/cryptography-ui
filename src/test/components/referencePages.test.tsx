import { describe, expect, it } from 'vitest'
import { fireEvent, render, screen, within } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import type { ReactElement } from 'react'
import TimelinePage from '../../components/pages/ReferencePage/TimelinePage/TimelinePage'
import DefinitionsPage from '../../components/pages/ReferencePage/DefinitionsPage/DefinitionsPage'
import TablesPage from '../../components/pages/ReferencePage/TablesPage/TablesPage'
import { TIMELINE } from '../../data/timeline'
import { DEFINITIONS } from '../../data/definitions'
import { catalog } from '../../data/catalog'
import { analyses } from '../../data/analysis'

function renderPage(page: ReactElement) {
    return render(<MemoryRouter>{page}</MemoryRouter>)
}

describe('timeline data', () => {
    it('only links to tools and analyses that exist', () => {
        const tools = new Set(catalog.map(tool => tool.id))
        const analysisIds = new Set(analyses.map(analysis => analysis.id))

        for (const event of TIMELINE) {
            if (event.toolId) expect(tools, event.title).toContain(event.toolId)
            if (event.analysisId) expect(analysisIds, event.title).toContain(event.analysisId)
        }
    })

    it('has unique titles', () => {
        expect(new Set(TIMELINE.map(event => event.title)).size).toBe(TIMELINE.length)
    })
})

describe('Timeline page', () => {
    it('shows every event in date order', () => {
        renderPage(<TimelinePage />)

        const titles = screen.getAllByRole('heading', { level: 3 }).map(heading => heading.textContent)
        const expected = [...TIMELINE].sort((a, b) => a.year - b.year).map(event => event.title)
        expect(titles).toEqual(expected)
    })

    it('filters by category', () => {
        renderPage(<TimelinePage />)

        for (const name of ['Ciphers & codes', 'Machines', 'Modern cryptography']) {
            fireEvent.click(screen.getByRole('button', { name }))
        }

        const shown = screen.getAllByRole('heading', { level: 3 })
        expect(shown).toHaveLength(TIMELINE.filter(event => event.category === 'codebreaking').length)
        expect(screen.getByRole('button', { name: 'Machines' })).toHaveAttribute('aria-pressed', 'false')
    })

    it('links events to the workshop', () => {
        renderPage(<TimelinePage />)

        const caesar = screen.getByRole('heading', { name: "Julius Caesar's shift cipher" }).closest('article')!
        expect(within(caesar).getByRole('link', { name: /Try Caesar Cipher/ })).toHaveAttribute('href', '/workshop/caesar')
    })
})

describe('Definitions page', () => {
    it('lists every term and searches terms and explanations', () => {
        renderPage(<DefinitionsPage />)
        expect(screen.getAllByRole('term')).toHaveLength(DEFINITIONS.length)

        fireEvent.change(screen.getByLabelText('Search'), { target: { value: 'enigma' } })

        const terms = screen.getAllByRole('term').map(term => term.textContent)
        expect(terms).toEqual(expect.arrayContaining(['Rotor', 'Reflector', 'Plugboard', 'Crib']))
        expect(terms).not.toContain('Plaintext')
    })

    it('explains when nothing matches', () => {
        renderPage(<DefinitionsPage />)

        fireEvent.change(screen.getByLabelText('Search'), { target: { value: 'zzzz' } })

        expect(screen.getByText(/No terms match/)).toBeInTheDocument()
    })
})

describe('Tables page', () => {
    it('reads the Vigenère square for the hovered cell', () => {
        renderPage(<TablesPage />)

        // Row L (key), column E (plaintext) -> P
        const cells = document.querySelectorAll('.tabula tbody tr')[11].querySelectorAll('td')
        fireEvent.mouseEnter(cells[4])

        expect(document.querySelector('.tabula-readout')).toHaveTextContent('Key L + plaintext E = ciphertext P (a shift of 11)')
    })

    it('shows every encoding of the alphabet', () => {
        renderPage(<TablesPage />)

        // Role queries are slow on a table this size, so read the cells directly.
        const rows = Array.from(document.querySelectorAll('.reference-table tbody tr'))
        const rowA = rows.find(row => row.textContent?.includes('Alfa'))!
        const cells = Array.from(rowA.querySelectorAll('td')).map(cell => cell.textContent)

        expect(cells).toEqual(['A', '1', 'Z', 'N', '65', '01000001', '.-', 'AAAAA', '11', '11', 'Alfa'])
    })
})
