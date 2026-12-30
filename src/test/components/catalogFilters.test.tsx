import { describe, expect, it } from 'vitest'
import { fireEvent, render, screen, within } from '@testing-library/react'
import { MemoryRouter, Route, Routes, useLocation } from 'react-router-dom'
import ToolCatalogPage from '../../components/pages/ToolCatalogPage/ToolCatalogPage'
import { catalog } from '../../data/catalog'

function LocationSpy() {
    return <output data-testid="location-search">{useLocation().search}</output>
}

const currentSearch = () => screen.getByTestId('location-search').textContent ?? ''

function renderCatalog(url = '/catalog') {
    return render(
        <MemoryRouter initialEntries={[url]}>
            <Routes><Route path="/catalog" element={<><ToolCatalogPage /><LocationSpy /></>} /></Routes>
        </MemoryRouter>
    )
}

const titles = () => screen.getAllByRole('heading', { level: 2 }).map(heading => heading.textContent)
const filters = () => within(screen.getByRole('group', { name: 'Filters' }))

describe('catalog filters', () => {
    it('filters by difficulty', () => {
        renderCatalog()
        fireEvent.click(filters().getByRole('button', { name: 'Beginner' }))

        const beginner = catalog.filter(tool => tool.difficulty === 'Beginner').map(tool => tool.title)
        expect(titles().sort()).toEqual(beginner.sort())
        expect(filters().getByRole('button', { name: 'Beginner' })).toHaveAttribute('aria-pressed', 'true')
        expect(screen.getByText(`${beginner.length} results`)).toBeInTheDocument()
    })

    it('treats two chips in the same group as either/or', () => {
        renderCatalog()
        fireEvent.click(filters().getByRole('button', { name: 'Beginner' }))
        fireEvent.click(filters().getByRole('button', { name: 'Advanced' }))

        const expected = catalog.filter(tool => ['Beginner', 'Advanced'].includes(tool.difficulty)).length
        expect(titles()).toHaveLength(expected)
    })

    it('combines category, visualisation and search', () => {
        renderCatalog()
        fireEvent.change(filters().getByLabelText('Category'), { target: { value: 'Encoding System' } })
        fireEvent.click(filters().getByRole('button', { name: /Interactive visualisation/ }))
        fireEvent.change(screen.getByRole('searchbox'), { target: { value: 'morse' } })

        expect(titles()).toEqual(['Morse Code'])
    })

    it('search also matches categories and tags', () => {
        renderCatalog()
        fireEvent.change(screen.getByRole('searchbox'), { target: { value: 'polyalphabetic' } })

        expect(titles()).toContain('Vigenère Cipher')
    })

    it('keeps filters in the address so a filtered view can be shared', () => {
        renderCatalog()
        fireEvent.click(filters().getByRole('button', { name: 'Intermediate' }))
        fireEvent.change(screen.getByRole('searchbox'), { target: { value: 'cipher' } })

        expect(new URLSearchParams(currentSearch()).getAll('difficulty')).toEqual(['Intermediate'])
        expect(new URLSearchParams(currentSearch()).get('q')).toBe('cipher')
    })

    it('opens with the filters from the address', () => {
        renderCatalog('/catalog?status=Not+Encryption')

        expect(filters().getByRole('button', { name: 'Not Encryption' })).toHaveAttribute('aria-pressed', 'true')
        expect(titles()).toHaveLength(catalog.filter(tool => tool.status === 'Not Encryption').length)
    })

    it('shows a way out when nothing matches', () => {
        renderCatalog('/catalog?q=zzzz')

        expect(screen.getByText(/No tools match/)).toBeInTheDocument()
        fireEvent.click(screen.getAllByRole('button', { name: 'Clear filters' })[0])

        expect(titles()).toHaveLength(catalog.length)
        expect(screen.getByRole('searchbox')).toHaveValue('')
    })
})

describe('catalog search', () => {
    const search = async (q: string) => {
        const { filterCatalog } = await import('../../components/pages/ToolCatalogPage/catalogFilters')
        return filterCatalog(catalog as never, { q, difficulty: [], status: [], category: '', visualisation: false } as never).map(tool => tool.id)
    }

    it('ignores accents, so vigenere finds Vigenère', async () => {
        expect(await search('vigenere')).toContain('vigenere')
        expect(await search('VIGENERE')).toContain('vigenere')
    })

    it('searches the origin line and description', async () => {
        expect(await search('1918')).toContain('adfgvx')
        expect(await search('world war ii')).toContain('enigma')
    })
})
