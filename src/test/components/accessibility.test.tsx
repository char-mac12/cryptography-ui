import { afterEach, describe, expect, it, vi } from 'vitest'
import { fireEvent, render, screen, waitFor, within } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import { readFileSync, globSync } from 'node:fs'
import FrequencyChart from '../../components/pages/WorkshopPage/WorkshopTool/CipherShared/FrequencySection/FrequencyChart/FrequencyChart'
import ExpectedObservedFrequencyChart from '../../components/pages/AnalysisPage/AnalysisTool/Tools/ChiSquaredAnalysis/ExpectedObservedFrequencyChart/ExpectedObservedFrequencyChart'
import TextBox from '../../components/pages/Shared/ToolTextArea/TextBox/TextBox'
import ShareButton from '../../components/pages/Shared/ShareButton/ShareButton'
import DefinitionsPage from '../../components/pages/ReferencePage/DefinitionsPage/DefinitionsPage'
import ToolSelector from '../../components/pages/WorkshopPage/ToolSelector/ToolSelector'

afterEach(() => vi.unstubAllGlobals())

describe('charts have text alternatives', () => {
    it('the letter frequency chart includes its numbers as a table', () => {
        render(<FrequencyChart title="Plaintext Frequencies" text="hello" />)
        const table = screen.getByRole('table', { name: 'Plaintext Frequencies' })
        const rows = within(table).getAllByRole('row').slice(1).map(row => row.textContent)
        // Letters that appear, most frequent first.
        expect(rows).toEqual(['L240.0%', 'E120.0%', 'H120.0%', 'O120.0%'])
    })

    it('the expected/observed chart includes its numbers as a table', () => {
        render(<ExpectedObservedFrequencyChart observed={{ A: 3, B: 1 }} expected={{ A: 2.5, B: 0.4 }} />)
        const table = screen.getByRole('table', { name: /observed and expected/i })
        expect(within(table).getAllByRole('row')[1]).toHaveTextContent('A32.50')
    })
})

describe('announcements', () => {
    it('copying text is announced', async () => {
        Object.defineProperty(navigator, 'clipboard', { value: { writeText: vi.fn().mockResolvedValue(undefined) }, configurable: true })
        render(<TextBox title="Ciphertext" value="KHOOR" placeholder="" readOnly />)
        fireEvent.click(screen.getByRole('button', { name: 'Copy ciphertext' }))
        await waitFor(() => expect(screen.getByRole('status')).toHaveTextContent('Ciphertext copied'))
    })

    it('copying a share link is announced', async () => {
        Object.defineProperty(navigator, 'clipboard', { value: { writeText: vi.fn().mockResolvedValue(undefined) }, configurable: true })
        render(<MemoryRouter initialEntries={['/workshop/caesar']}><ShareButton /></MemoryRouter>)
        fireEvent.click(screen.getByRole('button', { name: 'Share' }))
        await waitFor(() => expect(screen.getByRole('status')).toHaveTextContent('Link copied'))
    })
})

describe('keyboard and motion', () => {
    it('the workshop tool picker has a name', () => {
        render(<ToolSelector selectedToolId="caesar" setSelectedToolId={() => {}} />)
        expect(screen.getByRole('combobox', { name: 'Tool' })).toBeInTheDocument()
    })

    it('jumping to a glossary letter moves focus there, without smooth scrolling when motion is reduced', () => {
        vi.stubGlobal('matchMedia', (query: string) => ({ matches: query.includes('reduce'), addEventListener() {}, removeEventListener() {} }))
        const scrollIntoView = vi.fn()
        Element.prototype.scrollIntoView = scrollIntoView
        render(<MemoryRouter><DefinitionsPage /></MemoryRouter>)

        const link = within(screen.getByRole('navigation', { name: 'Jump to letter' })).getAllByRole('link')[1]
        fireEvent.click(link)

        expect(scrollIntoView).toHaveBeenCalledWith({ behavior: 'auto' })
        expect(document.activeElement).toHaveAttribute('id', `definitions-${link.textContent}`)
    })

    it('no stylesheet hides the focus outline, and there is a visible focus style', () => {
        const removers = globSync('src/**/*.css').filter(path => /outline:\s*(none|0)\b/.test(readFileSync(path, 'utf8')))
        expect(removers).toEqual([])
        const base = readFileSync('src/index.css', 'utf8')
        expect(base).toMatch(/:focus-visible\s*\{[^}]*outline:\s*2px solid var\(--accent-primary\)/)
        expect(base).toMatch(/@media \(prefers-reduced-motion: reduce\)/)
    })
})
