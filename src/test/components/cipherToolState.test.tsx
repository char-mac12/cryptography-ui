import { describe, expect, it } from 'vitest'
import { fireEvent, render, screen } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import type { ComponentType } from 'react'
import CaesarTool from '../../components/pages/WorkshopPage/WorkshopTool/Tools/CipherTools/CaesarTool/CaesarTool'
import VigenereTool from '../../components/pages/WorkshopPage/WorkshopTool/Tools/CipherTools/VigenereTool/VigenereTool'
import AtbashTool from '../../components/pages/WorkshopPage/WorkshopTool/Tools/CipherTools/AtbashTool/AtbashTool'
import Rot13Tool from '../../components/pages/WorkshopPage/WorkshopTool/Tools/CipherTools/Rot13Tool/Rot13Tool'
import AffineTool from '../../components/pages/WorkshopPage/WorkshopTool/Tools/CipherTools/AffineTool/AffineTool'
import RailFenceTool from '../../components/pages/WorkshopPage/WorkshopTool/Tools/CipherTools/RailFenceTool/RailFenceTool'
import PlayfairTool from '../../components/pages/WorkshopPage/WorkshopTool/Tools/CipherTools/PlayfairTool/PlayfairTool'
import BaconTool from '../../components/pages/WorkshopPage/WorkshopTool/Tools/CipherTools/BaconTool/BaconTool'

// The main input and output boxes are the first two textareas in each tool.
function boxes(container: HTMLElement) {
    const [input, output] = Array.from(container.querySelectorAll('textarea'))
    return { input, output }
}

function renderTool(Tool: ComponentType) {
    return render(<MemoryRouter><Tool /></MemoryRouter>)
}

const TOOLS: [string, ComponentType][] = [
    ['Caesar', CaesarTool],
    ['Vigenère', VigenereTool],
    ['Atbash', AtbashTool],
    ['ROT-13', Rot13Tool],
    ['Affine', AffineTool],
    ['Rail Fence', RailFenceTool],
    ['Playfair', PlayfairTool],
    ['Bacon', BaconTool],
]

describe.each(TOOLS)('%s tool text', (_name, Tool) => {
    it('carries the output over when you click the Decrypt mode button', () => {
        const { container } = renderTool(Tool)
        fireEvent.change(boxes(container).input, { target: { value: 'attack at dawn' } })
        const encrypted = boxes(container).output.value

        fireEvent.click(screen.getByRole('button', { name: 'Decrypt' }))

        expect(boxes(container).input).toHaveValue(encrypted)
        expect(boxes(container).output.value.replace(/[^A-Z]/gi, '').toUpperCase()).toMatch(/^ATTACKATDAWNX?$/)
    })

    it('swaps back and forth without losing the text', () => {
        const { container } = renderTool(Tool)
        fireEvent.change(boxes(container).input, { target: { value: 'attack at dawn' } })
        const encrypted = boxes(container).output.value

        fireEvent.click(screen.getByRole('button', { name: 'Swap text' }))
        expect(boxes(container).input).toHaveValue(encrypted)

        fireEvent.click(screen.getByRole('button', { name: 'Swap text' }))
        expect(boxes(container).output).toHaveValue(encrypted)
    })
})

describe('changing the key before switching mode', () => {
    it('Caesar uses the current shift', () => {
        const { container } = renderTool(CaesarTool)
        fireEvent.change(boxes(container).input, { target: { value: 'hello' } })
        fireEvent.change(container.querySelector('input[type="range"]')!, { target: { value: '5' } })
        expect(boxes(container).output).toHaveValue('MJQQT')

        fireEvent.click(screen.getByRole('button', { name: 'Decrypt' }))

        expect(boxes(container).input).toHaveValue('MJQQT')
        expect(boxes(container).output).toHaveValue('HELLO')
    })

    it('Vigenère uses the current keyword', () => {
        const { container } = renderTool(VigenereTool)
        fireEvent.change(boxes(container).input, { target: { value: 'attack at dawn' } })
        fireEvent.change(screen.getByLabelText(/keyword/i), { target: { value: 'LEMON' } })
        const encrypted = boxes(container).output.value

        fireEvent.click(screen.getByRole('button', { name: 'Decrypt' }))

        expect(boxes(container).input).toHaveValue(encrypted)
        expect(boxes(container).output.value.replace(/[^A-Z]/gi, '').toUpperCase()).toBe('ATTACKATDAWN')
    })
})
