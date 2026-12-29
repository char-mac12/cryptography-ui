import { describe, expect, it } from 'vitest'
import { fireEvent, render, screen, within } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import AffineTool from '../../components/pages/WorkshopPage/WorkshopTool/Tools/CipherTools/AffineTool/AffineTool'
import { encryptAffine } from '../../cryptography/ciphers/affine'

const SENTENCE = 'the quick brown fox jumps over the lazy dog while the farmer watches from the gate'

describe('Affine crack panel', () => {
    it('only appears when decrypting', () => {
        render(<MemoryRouter><AffineTool /></MemoryRouter>)
        expect(screen.queryByRole('region', { name: 'Crack It' })).not.toBeInTheDocument()
    })

    it('ranks the right key first and loads it', () => {
        localStorage.setItem('cryptography-guide:affine.mode', JSON.stringify('decrypt'))
        localStorage.setItem('cryptography-guide:affine.input', JSON.stringify(encryptAffine(SENTENCE, 5, 8)))
        const { container } = render(<MemoryRouter><AffineTool /></MemoryRouter>)
        const panel = screen.getByRole('region', { name: 'Crack It' })
        const firstRow = within(panel).getAllByRole('row')[1]
        expect(firstRow).toHaveTextContent('a = 5, b = 8')
        fireEvent.click(within(firstRow).getByRole('button', { name: 'Use a = 5, b = 8' }))
        const output = Array.from(container.querySelectorAll('textarea')).map(box => box.value).join(' ')
        expect(output).toContain('THEQUICKBROWNFOX')
        expect(within(panel).getByRole('button', { name: 'Show all 312' })).toBeInTheDocument()
    })
})
