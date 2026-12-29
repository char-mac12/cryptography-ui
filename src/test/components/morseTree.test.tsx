import { describe, expect, it } from 'vitest'
import { fireEvent, render, screen } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import MorseTree from '../../components/pages/WorkshopPage/WorkshopTool/Tools/EncodingTools/MorseTool/MorseReference/MorseTree/MorseTree'
import { treeNodes } from '../../components/pages/WorkshopPage/WorkshopTool/Tools/EncodingTools/MorseTool/MorseReference/MorseTree/treeLayout'
import MorseTool from '../../components/pages/WorkshopPage/WorkshopTool/Tools/EncodingTools/MorseTool/MorseTool'
import { catalog } from '../../data/catalog'

// Highlighted letters, top of the tree first.
const highlighted = () => Array.from(document.querySelectorAll('.morse-tree-node.on'))
    .sort((a, b) => Number(a.getAttribute('data-depth')) - Number(b.getAttribute('data-depth')))
    .map(node => node.getAttribute('data-letter'))

describe('Morse code tree', () => {
    it('has every letter at the position its code describes (dot left, dash right)', () => {
        const nodes = treeNodes()
        expect(nodes).toHaveLength(26)
        const byLetter = Object.fromEntries(nodes.map(node => [node.letter, node]))
        expect(byLetter.E.code).toBe('.')
        expect(byLetter.T.code).toBe('-')
        expect(byLetter.E.x).toBeLessThan(byLetter.T.x)
        expect(byLetter.S.depth).toBe(3)
        expect(byLetter.H.depth).toBe(4)
        // Each node lies between its parent's children range: K (-.-) is right of N (-.)
        expect(byLetter.K.x).toBeGreaterThan(byLetter.N.x)
        expect(byLetter.D.x).toBeLessThan(byLetter.N.x)
    })

    it('lights up the path to a letter', () => {
        render(<MorseTree code=".-." />)
        expect(highlighted()).toEqual(['E', 'A', 'R'])
        expect(document.querySelector('.morse-tree-caption')).toHaveTextContent('R is .-.: left, right, left')
    })

    it('lights nothing without a code', () => {
        render(<MorseTree code="" />)
        expect(highlighted()).toEqual([])
    })

    it('follows the last letter typed when encoding', () => {
        const { container } = render(<MemoryRouter><MorseTool /></MemoryRouter>)
        fireEvent.change(container.querySelector('textarea')!, { target: { value: 'hello' } })
        expect(highlighted()).toEqual(['T', 'M', 'O'])
    })

    it('follows the last code group typed when decoding', () => {
        const { container } = render(<MemoryRouter><MorseTool /></MemoryRouter>)
        fireEvent.click(screen.getByRole('button', { name: /decode/i }))
        fireEvent.change(container.querySelector('textarea')!, { target: { value: '... ..-' } })
        expect(highlighted()).toEqual(['E', 'I', 'U'])
    })

    it('marks Morse as having a visualisation in the catalog', () => {
        expect(catalog.find(tool => tool.id === 'morse')?.hasVisualisation).toBe(true)
    })
})
