import { describe, expect, it } from 'vitest'
import { fireEvent, render, screen, waitFor, within } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import ColumnarTool from '../../components/pages/WorkshopPage/WorkshopTool/Tools/CipherTools/ColumnarTool/ColumnarTool'
import { encryptColumnar } from '../../cryptography/ciphers/columnarTransposition'

describe('Columnar solver panel', () => {
    it('only appears when decrypting', () => {
        render(<MemoryRouter><ColumnarTool /></MemoryRouter>)
        expect(screen.queryByRole('region', { name: 'Crack It' })).not.toBeInTheDocument()
    })

    it('solves on request, ranks the right length first and loads its keyword', async () => {
        localStorage.setItem('cryptography-guide:columnar-transposition.mode', JSON.stringify('decrypt'))
        localStorage.setItem('cryptography-guide:columnar-transposition.input', JSON.stringify(encryptColumnar('meet me at the old mill after dark and bring the lantern with you', 'TIGER')))
        const { container } = render(<MemoryRouter><ColumnarTool /></MemoryRouter>)
        const panel = screen.getByRole('region', { name: 'Crack It' })
        expect(within(panel).getByText('Press Solve to try every column order.')).toBeInTheDocument()
        fireEvent.click(within(panel).getByRole('button', { name: 'Solve' }))
        const first = await waitFor(() => within(panel).getAllByRole('row')[1], { timeout: 10000 })
        expect(first).toHaveTextContent('5 columns')
        fireEvent.click(within(first).getByRole('button', { name: /^Use 5 columns/ }))
        expect(Array.from(container.querySelectorAll('textarea')).map(box => box.value).join(' ')).toContain('MEETMEATTHEOLDMILL')
    }, 20000)
})
