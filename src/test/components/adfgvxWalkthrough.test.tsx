import { describe, expect, it } from 'vitest'
import { render, screen, within } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import AdfgvxTool from '../../components/pages/WorkshopPage/WorkshopTool/Tools/CipherTools/AdfgvxTool/AdfgvxTool'
import { ADFGVX_DEFAULT_SQUARE, adfgvxGrid, encryptAdfgvx } from '../../cryptography/ciphers/adfgvx'

function renderWith(mode: 'encrypt' | 'decrypt', input: string) {
    localStorage.setItem('cryptography-guide:adfgvx.mode', JSON.stringify(mode))
    localStorage.setItem('cryptography-guide:adfgvx.input', JSON.stringify(input))
    return render(<MemoryRouter><AdfgvxTool /></MemoryRouter>)
}

const headings = () => screen.getAllByRole('heading').map(heading => heading.textContent)

describe('ADFGVX walkthrough', () => {
    it('reads the columns off to give exactly the ciphertext', () => {
        const grid = adfgvxGrid('DGXGXGDGGVGDDGXGFXDGVGFFDVXDDVXX', 'PRIVACY')!
        expect(grid.rank).toEqual([4, 5, 3, 6, 1, 2, 7])
        expect(grid.columns.map(column => column.letters).join('')).toBe(encryptAdfgvx('attack at dawn 1918', ADFGVX_DEFAULT_SQUARE, 'PRIVACY'))
    })

    it('shows all three encryption steps', () => {
        renderWith('encrypt', 'attack at dawn 1918')
        expect(headings()).toEqual(expect.arrayContaining(['Step 1: Substitute', 'Step 2: Write Under the Keyword', 'Step 3: Read Off the Columns']))
        const grid = screen.getByRole('table', { name: 'Transposition grid' })
        expect(within(grid).getAllByRole('columnheader').slice(0, 7).map(cell => cell.textContent).join('')).toBe('PRIVACY')
        expect(within(screen.getByRole('list', { name: 'Letter pairs' })).getAllByRole('listitem')[0]).toHaveTextContent('ADG')
    })

    it('shows the steps in reverse when decrypting', () => {
        renderWith('decrypt', encryptAdfgvx('attack at dawn 1918', ADFGVX_DEFAULT_SQUARE, 'PRIVACY'))
        const order = headings().filter(text => text?.startsWith('Step'))
        expect(order).toEqual(['Step 1: Cut Into Columns', 'Step 2: Read the Rows', 'Step 3: Look Up Each Pair'])
        expect(screen.getByText(/has 32 letters and PRIVACY has 7, so the grid has 5 rows, with only the first 4 columns/)).toBeInTheDocument()
    })

    it('explains when the keyword is too short to transpose', () => {
        localStorage.setItem('cryptography-guide:adfgvx.keyword', JSON.stringify('A'))
        renderWith('encrypt', 'attack')
        expect(screen.getByText(/keyword of at least two letters/)).toBeInTheDocument()
    })
})
