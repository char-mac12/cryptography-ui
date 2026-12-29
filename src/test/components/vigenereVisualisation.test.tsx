import { describe, expect, it } from 'vitest'
import { fireEvent, render, screen } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import VigenereVisualisation from '../../components/pages/WorkshopPage/WorkshopTool/Tools/CipherTools/VigenereTool/VigenereVisualisation/VigenereVisualisation'
import VigenereTool from '../../components/pages/WorkshopPage/WorkshopTool/Tools/CipherTools/VigenereTool/VigenereTool'
import { catalog } from '../../data/catalog'

const columns = () => Array.from(document.querySelectorAll('.vigenere-column:not(.labels)')).map(column =>
    Array.from(column.querySelectorAll('span')).map(span => span.textContent).join(' '))
const selectedCell = () => {
    const cell = document.querySelector('.tabula td.selected')!
    const row = cell.parentElement!.querySelector('th')!.textContent
    return { row, letter: cell.textContent }
}

describe('Vigenère visualisation', () => {
    it('repeats the keyword under the message letters only, with each shift', () => {
        render(<VigenereVisualisation text="Hi, you" keyword="ab" mode="encrypt" />)

        expect(columns()).toEqual(['H A 0 H', 'I B 1 J', 'Y A 0 Y', 'O B 1 P', 'U A 0 U'])
    })

    it('follows the last letter by default and shows it in the square', () => {
        render(<VigenereVisualisation text="attack" keyword="LEMON" mode="encrypt" />)

        expect(document.querySelector('.vigenere-column.selected')).toHaveTextContent('KL11V')
        expect(selectedCell()).toEqual({ row: 'L', letter: 'V' })
        expect(document.querySelector('.vigenere-readout')).toHaveTextContent('Key L (shift 11) + K = V')
    })

    it('selecting a column traces that letter instead', () => {
        render(<VigenereVisualisation text="attack" keyword="LEMON" mode="encrypt" />)

        fireEvent.click(screen.getByRole('button', { name: /Letter 1: A with key L/ }))

        expect(selectedCell()).toEqual({ row: 'L', letter: 'L' })
    })

    it('when decrypting, reads the square backwards', () => {
        render(<VigenereVisualisation text="LXFOPV" keyword="LEMON" mode="decrypt" />)

        expect(document.querySelector('.vigenere-readout')).toHaveTextContent('In row L, V is under column K')
        expect(columns()[0]).toBe('L L 11 A')
    })

    it('asks for a keyword when there is none', () => {
        render(<VigenereVisualisation text="attack" keyword="" mode="encrypt" />)
        expect(screen.getByText(/Enter a keyword/)).toBeInTheDocument()
    })

    it('is part of the Vigenère tool', () => {
        const { container } = render(<MemoryRouter><VigenereTool /></MemoryRouter>)
        fireEvent.change(container.querySelector('input.keyword-input')!, { target: { value: 'LEMON' } })
        fireEvent.change(container.querySelector('textarea')!, { target: { value: 'attack' } })
        expect(document.querySelector('.vigenere-column.selected')).toHaveTextContent('KL11V')
    })

    it('marks Vigenère as having a visualisation in the catalog', () => {
        expect(catalog.find(tool => tool.id === 'vigenere')?.hasVisualisation).toBe(true)
    })
})
