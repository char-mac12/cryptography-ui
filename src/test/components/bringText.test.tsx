import { describe, expect, it } from 'vitest'
import { act, fireEvent, render, screen } from '@testing-library/react'
import { MemoryRouter, Route, Routes, useNavigate } from 'react-router-dom'
import WorkshopPage from '../../components/pages/WorkshopPage/WorkshopPage'

const TOOLS = ['caesar', 'affine', 'vigenere', 'atbash']

function Navigator() {
    const navigate = useNavigate()
    return <>{TOOLS.map(id => <button key={id} type="button" onClick={() => navigate(`/workshop/${id}`)}>go {id}</button>)}</>
}

function renderWorkshop(path: string) {
    render(
        <MemoryRouter initialEntries={[path]}>
            <Navigator />
            <Routes><Route path="/workshop/:toolId" element={<WorkshopPage />} /></Routes>
        </MemoryRouter>,
    )
}

async function go(id: string) {
    await act(async () => fireEvent.click(screen.getByRole('button', { name: `go ${id}` })))
}

/** Textareas of the tool currently shown (hidden tools stay mounted). */
function visibleBoxes() {
    return Array.from(document.querySelectorAll<HTMLTextAreaElement>('textarea')).filter(box => box.checkVisibility?.() ?? !box.closest('[style*="display: none"]'))
}

describe('bringing text to another workshop tool', () => {
    it('offers the ciphertext from the tool you left, and loads it in decrypt mode', async () => {
        localStorage.setItem('cryptography-guide:caesar.mode', JSON.stringify('decrypt'))
        localStorage.setItem('cryptography-guide:caesar.input', JSON.stringify('WKLV LV D WHVW'))
        renderWorkshop('/workshop/caesar')
        await go('affine')
        await act(async () => fireEvent.click(screen.getByRole('button', { name: /Bring text from Caesar/ })))
        expect(screen.queryByRole('button', { name: /Bring text from/ })).not.toBeInTheDocument()
        expect(JSON.parse(localStorage.getItem('cryptography-guide:affine.input')!)).toBe('WKLV LV D WHVW')
        expect(JSON.parse(localStorage.getItem('cryptography-guide:affine.mode')!)).toBe('decrypt')
    })

    it("doesn't offer when the tool you left was encrypting", async () => {
        localStorage.setItem('cryptography-guide:caesar.input', JSON.stringify('plain words'))
        renderWorkshop('/workshop/caesar')
        await go('affine')
        expect(screen.queryByRole('button', { name: /Bring text from/ })).not.toBeInTheDocument()
    })

    it("doesn't overwrite a tool that already has text", async () => {
        localStorage.setItem('cryptography-guide:caesar.mode', JSON.stringify('decrypt'))
        localStorage.setItem('cryptography-guide:caesar.input', JSON.stringify('WKLV'))
        localStorage.setItem('cryptography-guide:affine.input', JSON.stringify('already here'))
        renderWorkshop('/workshop/caesar')
        await go('affine')
        expect(screen.queryByRole('button', { name: /Bring text from/ })).not.toBeInTheDocument()
    })

    it('goes away once you start typing in the new tool', async () => {
        localStorage.setItem('cryptography-guide:caesar.mode', JSON.stringify('decrypt'))
        localStorage.setItem('cryptography-guide:caesar.input', JSON.stringify('WKLV'))
        renderWorkshop('/workshop/caesar')
        await go('atbash')
        expect(screen.getByRole('button', { name: /Bring text from Caesar/ })).toBeInTheDocument()
        fireEvent.input(visibleBoxes()[0], { target: { value: 'x' } })
        expect(screen.queryByRole('button', { name: /Bring text from/ })).not.toBeInTheDocument()
    })
})
