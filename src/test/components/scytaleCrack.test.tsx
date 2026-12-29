import { describe, expect, it } from 'vitest'
import { fireEvent, render, screen, within } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import ScytaleTool from '../../components/pages/WorkshopPage/WorkshopTool/Tools/CipherTools/ScytaleTool/ScytaleTool'
import { encryptScytale } from '../../cryptography/ciphers/scytale'

describe('Scytale crack panel', () => {
    it('ranks the right rod size first and loads it', () => {
        localStorage.setItem('cryptography-guide:scytale.mode', JSON.stringify('decrypt'))
        localStorage.setItem('cryptography-guide:scytale.input', JSON.stringify(encryptScytale('send more soldiers to the northern gate before nightfall', 6)))
        const { container } = render(<MemoryRouter><ScytaleTool /></MemoryRouter>)
        const panel = screen.getByRole('region', { name: 'Crack It' })
        const first = within(panel).getAllByRole('row')[1]
        expect(first).toHaveTextContent('6 around')
        fireEvent.click(within(first).getByRole('button', { name: 'Use 6 around' }))
        expect(Array.from(container.querySelectorAll('textarea')).map(box => box.value).join(' ')).toContain('SENDMORESOLDIERS')
    })
})
