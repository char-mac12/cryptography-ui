import { describe, expect, it } from 'vitest'
import { fireEvent, render, screen, waitFor, within } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import HillTool from '../../components/pages/WorkshopPage/WorkshopTool/Tools/CipherTools/HillTool/HillTool'
import { encryptHill } from '../../cryptography/ciphers/hill'

const LETTER = 'The cargo will come ashore at the northern cove on the first dark night after the full moon. Keep the lanterns covered until you hear three short whistles, then signal twice from the cliff path.'

function renderDecrypting(key: string) {
    localStorage.setItem('cryptography-guide:hill.mode', JSON.stringify('decrypt'))
    localStorage.setItem('cryptography-guide:hill.input', JSON.stringify(encryptHill(LETTER, key)))
    const view = render(<MemoryRouter><HillTool /></MemoryRouter>)
    return { ...view, panel: screen.getByRole('region', { name: 'Crack It' }) }
}

const outputs = (container: HTMLElement) => Array.from(container.querySelectorAll('textarea')).map(box => box.value).join(' ')

describe('Hill crack panel', () => {
    it('only appears when decrypting', () => {
        render(<MemoryRouter><HillTool /></MemoryRouter>)
        expect(screen.queryByRole('region', { name: 'Crack It' })).not.toBeInTheDocument()
    })

    it('solves a 2×2 key from the ciphertext and loads it', async () => {
        const { container, panel } = renderDecrypting('HILL')
        fireEvent.click(within(panel).getByRole('button', { name: 'Solve 2×2' }))
        const first = await waitFor(() => within(panel).getAllByRole('row')[1])
        expect(first).toHaveTextContent('HILL')
        fireEvent.click(within(first).getByRole('button', { name: 'Use HILL' }))
        expect(outputs(container)).toContain('THECARGOWILLCOME')
    })

    it('recovers the key from a known word', async () => {
        const { container, panel } = renderDecrypting('DDCF')
        const button = within(panel).getByRole('button', { name: 'Use known word' })
        expect(button).toBeDisabled()
        fireEvent.change(within(panel).getByLabelText('Known word'), { target: { value: 'lanterns' } })
        fireEvent.click(button)
        const first = await waitFor(() => within(panel).getAllByRole('row')[1])
        fireEvent.click(within(first).getByRole('button', { name: 'Use DDCF' }))
        expect(outputs(container)).toContain('THECARGOWILLCOME')
    })

    it('says when a known word does not fit', async () => {
        const { panel } = renderDecrypting('DDCF')
        fireEvent.change(within(panel).getByLabelText('Known word'), { target: { value: 'zebrazebra' } })
        fireEvent.click(within(panel).getByRole('button', { name: 'Use known word' }))
        expect(await within(panel).findByText(/doesn't fit anywhere/)).toBeInTheDocument()
    })
})
