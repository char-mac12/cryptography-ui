import { describe, expect, it } from 'vitest'
import { fireEvent, render, screen, within } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import type { ReactElement } from 'react'
import PigpenTool from '../../components/pages/WorkshopPage/WorkshopTool/Tools/CipherTools/PigpenTool/PigpenTool'
import EnigmaTool from '../../components/pages/WorkshopPage/WorkshopTool/Tools/CipherTools/EnigmaTool/EnigmaTool'
import ColumnarTool from '../../components/pages/WorkshopPage/WorkshopTool/Tools/CipherTools/ColumnarTool/ColumnarTool'
import BookCipherTool from '../../components/pages/WorkshopPage/WorkshopTool/Tools/CipherTools/BookCipherTool/BookCipherTool'
import Base64Tool from '../../components/pages/WorkshopPage/WorkshopTool/Tools/EncodingTools/Base64Tool/Base64Tool'
import SemaphoreTool from '../../components/pages/WorkshopPage/WorkshopTool/Tools/EncodingTools/SemaphoreTool/SemaphoreTool'

function renderTool(tool: ReactElement) {
    return render(<MemoryRouter>{tool}</MemoryRouter>)
}

function textareas(container: HTMLElement) {
    return Array.from(container.querySelectorAll('textarea'))
}

describe('Pigpen tool', () => {
    it('draws one symbol per letter when encrypting', () => {
        renderTool(<PigpenTool />)

        fireEvent.change(screen.getByRole('textbox'), { target: { value: 'hi there' } })

        const message = screen.getByLabelText('Pigpen ciphertext')
        expect(within(message).getAllByRole('img')).toHaveLength(7)
        expect(within(message).getAllByRole('img', { name: 'Pigpen H' })).toHaveLength(2)
    })

    it('decrypts by clicking symbols', () => {
        renderTool(<PigpenTool />)
        fireEvent.click(screen.getByRole('button', { name: 'Decrypt' }))

        for (const letter of ['H', 'I']) fireEvent.click(screen.getByRole('button', { name: `Add ${letter}` }))
        fireEvent.click(screen.getByRole('button', { name: 'Space' }))
        fireEvent.click(screen.getByRole('button', { name: 'Add Y' }))
        fireEvent.click(screen.getByRole('button', { name: 'Delete' }))

        expect(screen.getByRole('textbox')).toHaveValue('HI ')
    })
})

describe('Enigma tool', () => {
    it('encrypts with the default settings and shows the rotor windows', () => {
        const { container } = renderTool(<EnigmaTool />)

        fireEvent.change(textareas(container)[0], { target: { value: 'AAAAA' } })

        expect(textareas(container)[1]).toHaveValue('BDZGO')
        expect(screen.getByLabelText('Rotor windows')).toHaveTextContent('AAA→AAF')
        expect(screen.getByText('Lamp').nextSibling).toHaveTextContent('O')
    })

    it('decrypts its own output after swapping', () => {
        const { container } = renderTool(<EnigmaTool />)
        fireEvent.change(screen.getByLabelText('Middle start'), { target: { value: '7' } })
        fireEvent.change(textareas(container)[0], { target: { value: 'Meet at dawn' } })

        fireEvent.click(screen.getByRole('button', { name: 'Swap text' }))

        expect(textareas(container)[1]).toHaveValue('Meet at dawn')
    })

    it('warns about bad plugboard pairs and repeated rotors', () => {
        renderTool(<EnigmaTool />)

        fireEvent.change(screen.getByPlaceholderText('e.g. AB CD EF'), { target: { value: 'AB AC' } })
        fireEvent.change(screen.getByLabelText('Left rotor'), { target: { value: 'III' } })

        expect(screen.getByText(/AC reuses a letter/)).toBeInTheDocument()
        expect(screen.getByText(/only one of each rotor/)).toBeInTheDocument()
    })
})

describe('Columnar tool', () => {
    it('shows the grid and reading order', () => {
        const { container } = renderTool(<ColumnarTool />)

        fireEvent.change(textareas(container)[0], { target: { value: 'we are discovered flee at once' } })

        expect(textareas(container)[1]).toHaveValue('EVLNACDTESEAROFODEECWIREE')
        expect(screen.getByText(/A → B → E → R → S → Z/)).toBeInTheDocument()
    })
})

describe('Book cipher tool', () => {
    it('highlights the words a message uses', () => {
        const { container } = renderTool(<BookCipherTool />)

        fireEvent.change(textareas(container)[0], { target: { value: 'wit' } })

        expect(textareas(container)[1]).toHaveValue('1 2 3')
        expect(container.querySelectorAll('.book-word.used')).toHaveLength(3)
    })

    it('flags letters the key text cannot spell', () => {
        const { container } = renderTool(<BookCipherTool />)

        fireEvent.change(textareas(container)[0], { target: { value: 'kayak' } })

        expect(screen.getByText(/No word in the key text starts with K/)).toBeInTheDocument()
    })
})

describe('Base64 tool', () => {
    it('explains invalid input when decoding', () => {
        const { container } = renderTool(<Base64Tool />)
        fireEvent.click(screen.getByRole('button', { name: 'Decode' }))

        fireEvent.change(textareas(container)[0], { target: { value: '!!!' } })

        expect(screen.getByText(/isn't valid Base64/)).toBeInTheDocument()
    })
})

describe('Semaphore tool', () => {
    it('draws a figure per letter and the full alphabet', () => {
        const { container } = renderTool(<SemaphoreTool />)

        fireEvent.change(textareas(container)[0], { target: { value: 'sos' } })

        expect(textareas(container)[1]).toHaveValue('←↘ ↖← ←↘')
        expect(screen.getAllByRole('img', { name: 'Semaphore S' })).toHaveLength(3) // two signals + the alphabet
    })
})
