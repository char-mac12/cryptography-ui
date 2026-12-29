import { describe, expect, it } from 'vitest'
import { fireEvent, render, screen } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import AutokeyTool from '../../components/pages/WorkshopPage/WorkshopTool/Tools/CipherTools/AutokeyTool/AutokeyTool'
import BeaufortTool from '../../components/pages/WorkshopPage/WorkshopTool/Tools/CipherTools/BeaufortTool/BeaufortTool'
import KeywordSubstitutionTool from '../../components/pages/WorkshopPage/WorkshopTool/Tools/CipherTools/KeywordSubstitutionTool/KeywordSubstitutionTool'
import ScytaleTool from '../../components/pages/WorkshopPage/WorkshopTool/Tools/CipherTools/ScytaleTool/ScytaleTool'
import { catalog } from '../../data/catalog'
import { isToolAvailable } from '../../components/pages/WorkshopPage/WorkshopTool/availableTools'
import { TIMELINE } from '../../data/timeline'

function renderTool(Tool: () => React.ReactElement) {
    const { container } = render(<MemoryRouter><Tool /></MemoryRouter>)
    const boxes = () => Array.from(container.querySelectorAll('textarea'))
    return { container, type: (text: string) => fireEvent.change(boxes()[0], { target: { value: text } }), output: () => boxes()[1].value }
}

describe('new classical cipher tools', () => {
    it('Autokey encrypts with the primer and shows the key stream', () => {
        const tool = renderTool(AutokeyTool)
        tool.type('attack at dawn')
        expect(tool.output()).toBe('QNXEPV YT WTWP')
        const keyRow = screen.getByRole('rowheader', { name: 'Key' }).parentElement!
        expect(keyRow).toHaveTextContent('KeyQUEENLYATTAC')
        expect(keyRow.querySelectorAll('td.accent')).toHaveLength(7)
    })

    it('Beaufort has no mode and undoes itself', () => {
        const tool = renderTool(BeaufortTool)
        expect(screen.queryByRole('button', { name: 'Decrypt' })).not.toBeInTheDocument()
        tool.type('DEFEND THE EAST WALL OF THE CASTLE')
        expect(tool.output()).toBe('CKMPVC PVW PIWU JOGI UA PVW RIWUUK')
        tool.type('CKMPVC PVW PIWU JOGI UA PVW RIWUUK')
        expect(tool.output()).toBe('DEFEND THE EAST WALL OF THE CASTLE')
    })

    it('Keyword substitution shows the cipher alphabet', () => {
        const tool = renderTool(KeywordSubstitutionTool)
        tool.type('flee at once')
        expect(tool.output()).toBe('siaa zq lkba')
        expect(screen.getByRole('rowheader', { name: 'Cipher' }).parentElement).toHaveTextContent('CipherZEBRASCDFGHIJKLMNOPQTUVWXY')
        expect(screen.getByRole('link', { name: /substitution solver/ })).toBeInTheDocument()
    })

    it('Scytale shows the message wound around the rod', () => {
        const tool = renderTool(ScytaleTool)
        tool.type('I am hurt very badly help')
        expect(tool.output()).toBe('IRYYATBHMVAEHEDLURLP')
        const rows = Array.from(document.querySelectorAll('.scytale-rod tr')).map(row => row.textContent)
        expect(rows).toEqual(['IAMHU', 'RTVER', 'YBADL', 'YHELP'])
    })

    it('all four are in the catalog and the timeline links the scytale', () => {
        for (const id of ['autokey', 'beaufort', 'keyword-substitution', 'scytale']) {
            expect(catalog.some(tool => tool.id === id)).toBe(true)
            expect(isToolAvailable(id)).toBe(true)
        }
        expect(TIMELINE.find(event => event.title.includes('scytale'))?.toolId).toBe('scytale')
    })
})
