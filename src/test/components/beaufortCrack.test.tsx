import { describe, expect, it } from 'vitest'
import { fireEvent, render, screen, within } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import BeaufortTool from '../../components/pages/WorkshopPage/WorkshopTool/Tools/CipherTools/BeaufortTool/BeaufortTool'
import { beaufort } from '../../cryptography/ciphers/beaufort'

const PASSAGE = 'For three hundred years this cipher was called unbreakable because each letter of the keyword uses a different shift, which flattens the letter frequencies. But the keyword repeats, and when the same words line up with the same part of the key they produce the same ciphertext, which gives away the length of the key.'

describe('Beaufort crack panel', () => {
    it('is tucked away until opened, then recovers the key and loads it', () => {
        localStorage.setItem('cryptography-guide:beaufort.input', JSON.stringify(beaufort(PASSAGE, 'ORBIT')))
        const { container } = render(<MemoryRouter><BeaufortTool /></MemoryRouter>)
        expect(screen.queryByRole('region', { name: 'Crack It' })).not.toBeInTheDocument()
        fireEvent.click(screen.getByRole('button', { name: /Crack a Beaufort Ciphertext/ }))
        const panel = screen.getByRole('region', { name: 'Crack It' })
        expect(within(panel).getByText(/plain = key − cipher/)).toBeInTheDocument()
        fireEvent.click(within(panel).getByRole('button', { name: 'Use key ORBIT' }))
        expect((container.querySelector('input.keyword-input') as HTMLInputElement).value).toBe('ORBIT')
        expect(Array.from(container.querySelectorAll('textarea')).map(box => box.value).join(' ')).toMatch(/three hundred years/i)
    })
})
