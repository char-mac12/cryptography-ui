import { describe, expect, it } from 'vitest'
import { fireEvent, render, screen } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import HillTool from '../../components/pages/WorkshopPage/WorkshopTool/Tools/CipherTools/HillTool/HillTool'
import BifidTool from '../../components/pages/WorkshopPage/WorkshopTool/Tools/CipherTools/BifidTool/BifidTool'
import FourSquareTool from '../../components/pages/WorkshopPage/WorkshopTool/Tools/CipherTools/FourSquareTool/FourSquareTool'
import AdfgvxTool from '../../components/pages/WorkshopPage/WorkshopTool/Tools/CipherTools/AdfgvxTool/AdfgvxTool'
import { catalog } from '../../data/catalog'
import { isToolAvailable } from '../../components/pages/WorkshopPage/WorkshopTool/availableTools'
import { TIMELINE } from '../../data/timeline'

function renderTool(Tool: () => React.ReactElement) {
    const { container } = render(<MemoryRouter><Tool /></MemoryRouter>)
    const boxes = () => Array.from(container.querySelectorAll('textarea'))
    return { container, type: (text: string) => fireEvent.change(boxes()[0], { target: { value: text } }), output: () => boxes()[1].value }
}

describe('Hill, Bifid, Four-square and ADFGVX tools', () => {
    it('Hill shows the matrix and the working for each block', () => {
        const tool = renderTool(HillTool)
        tool.type('help')
        expect(tool.output()).toBe('HIAT')
        expect(screen.getByRole('table', { name: 'Key matrix' })).toHaveTextContent('3325')
        expect(document.querySelector('.hill-blocks li')).toHaveTextContent('HE = (7, 4) → (33, 34) mod 26 = (7, 8) = HI')
    })

    it('Hill explains keys that cannot be undone', () => {
        const { container } = render(<MemoryRouter><HillTool /></MemoryRouter>)
        fireEvent.change(container.querySelector('input.keyword-input')!, { target: { value: 'BCCE' } })
        expect(screen.getByText(/can't be undone/)).toBeInTheDocument()
    })

    it('Bifid shows how the first block is mixed', () => {
        const tool = renderTool(BifidTool)
        tool.type('flee at once')
        const rows = Array.from(document.querySelectorAll('.bifid-steps tr')).map(row => row.querySelector('th')!.textContent)
        expect(rows).toEqual(['Letters', 'Rows', 'Columns', 'Pairs', 'Result'])
        expect(tool.output()).toHaveLength(10)
    })

    it('Four-square highlights the last pair across the squares', () => {
        const tool = renderTool(FourSquareTool)
        tool.type('help')
        expect(tool.output()).toBe('FYNF')
        expect(screen.getByText(/Last pair/)).toHaveTextContent('LP → NF')
        expect(document.querySelectorAll('.four-squares td.on')).toHaveLength(4)
    })

    it('ADFGVX shows the substitution step and rejects an incomplete square', () => {
        const { container } = render(<MemoryRouter><AdfgvxTool /></MemoryRouter>)
        fireEvent.change(container.querySelectorAll('textarea')[0], { target: { value: 'attack' } })
        expect(document.querySelectorAll('.letter-square tbody td')).toHaveLength(36)
        fireEvent.change(container.querySelectorAll('input.keyword-input')[0], { target: { value: 'ABC' } })
        expect(screen.getByText(/each letter and digit exactly once/)).toBeInTheDocument()
    })

    it('are all in the catalog, with timeline entries for Hill and ADFGVX', () => {
        for (const id of ['hill', 'bifid', 'four-square', 'adfgvx']) {
            expect(catalog.some(tool => tool.id === id)).toBe(true)
            expect(isToolAvailable(id)).toBe(true)
        }
        expect(TIMELINE.some(event => event.toolId === 'hill')).toBe(true)
        expect(TIMELINE.some(event => event.toolId === 'adfgvx')).toBe(true)
    })
})
