import { describe, expect, it } from 'vitest'
import { fireEvent, render, screen, waitFor, within } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import KeywordSubstitutionTool from '../../components/pages/WorkshopPage/WorkshopTool/Tools/CipherTools/KeywordSubstitutionTool/KeywordSubstitutionTool'
import { encryptSubstitution, keywordAlphabet } from '../../cryptography/ciphers/substitution'

const NOTE = 'The cargo will come ashore at the northern cove on the first dark night after the full moon. Keep the lanterns covered until you hear three short whistles, then signal twice from the cliff path. Trust nobody from the village, and burn this letter as soon as you have read it.'

describe('Keyword substitution solver panel', () => {
    it('only appears when decrypting', () => {
        render(<MemoryRouter><KeywordSubstitutionTool /></MemoryRouter>)
        expect(screen.queryByRole('region', { name: 'Crack It' })).not.toBeInTheDocument()
    })

    it('solves the note, recovers a working keyword and loads it', async () => {
        localStorage.setItem('cryptography-guide:keyword-substitution.mode', JSON.stringify('decrypt'))
        localStorage.setItem('cryptography-guide:keyword-substitution.input', JSON.stringify(encryptSubstitution(NOTE, keywordAlphabet('SMUGGLER'))))
        const { container } = render(<MemoryRouter><KeywordSubstitutionTool /></MemoryRouter>)
        const panel = screen.getByRole('region', { name: 'Crack It' })
        fireEvent.click(within(panel).getByRole('button', { name: 'Solve' }))
        const use = await waitFor(() => within(panel).getByRole('button', { name: /Use keyword/ }), { timeout: 5000 })
        expect(within(panel).getByRole('status')).toHaveTextContent(/the cargo will come ashore/i)
        fireEvent.click(use)
        expect(Array.from(container.querySelectorAll('textarea')).map(box => box.value).join(' ')).toMatch(/the cargo will come ashore/i)
    })

    it('marks the result out of date when the ciphertext changes', async () => {
        localStorage.setItem('cryptography-guide:keyword-substitution.mode', JSON.stringify('decrypt'))
        localStorage.setItem('cryptography-guide:keyword-substitution.input', JSON.stringify(encryptSubstitution(NOTE, keywordAlphabet('SMUGGLER'))))
        const { container } = render(<MemoryRouter><KeywordSubstitutionTool /></MemoryRouter>)
        const panel = screen.getByRole('region', { name: 'Crack It' })
        fireEvent.click(within(panel).getByRole('button', { name: 'Solve' }))
        await waitFor(() => within(panel).getByRole('button', { name: /Use keyword/ }), { timeout: 5000 })
        fireEvent.change(Array.from(container.querySelectorAll('textarea')).find(box => !box.readOnly)!, { target: { value: 'something else entirely now' } })
        expect(within(panel).getByText(/changed since this was solved/)).toBeInTheDocument()
    })
})
