import { describe, expect, it } from 'vitest'
import { fireEvent, render, screen } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import EnigmaMachine from '../../components/pages/WorkshopPage/WorkshopTool/Tools/CipherTools/EnigmaTool/EnigmaMachine/EnigmaMachine'
import EnigmaTool from '../../components/pages/WorkshopPage/WorkshopTool/Tools/CipherTools/EnigmaTool/EnigmaTool'
import { DEFAULT_ENIGMA_SETTINGS, runEnigma } from '../../cryptography/ciphers/enigma'
import { STORAGE_PREFIX } from '../../components/pages/Shared/usePersistentState'
import { catalog } from '../../data/catalog'

const windows = () => Array.from(document.querySelectorAll('.enigma-drum-window')).map(window => window.textContent).join('')
const litLamp = () => document.querySelector('.enigma-lamp.lit')?.textContent

function machineFor(text: string, positions: [number, number, number] = [0, 0, 0]) {
    const settings = { ...DEFAULT_ENIGMA_SETTINGS, positions }
    const run = runEnigma(text, settings, 200)
    const path = run.paths[run.paths.length - 1]
    const before = run.paths[run.paths.length - 2]?.windows ?? positions.map(p => String.fromCharCode(65 + p)).join('')
    return render(<EnigmaMachine path={path} windowsBefore={before} onKey={() => {}} />)
}

describe('Enigma machine visualisation', () => {
    it('lights the lamp for the last key pressed and shows the rotor windows', () => {
        // AAAAA → BDZGO with the default machine
        machineFor('AAAAA')
        expect(litLamp()).toBe('O')
        expect(document.querySelector('.enigma-key.pressed')).toHaveTextContent('A')
        expect(windows()).toBe('AAF')
    })

    it('draws the signal through every stage and back', () => {
        machineFor('A')
        const path = document.querySelector('.enigma-wire.forward')!.getAttribute('points')!.trim().split(/\s+/)
        const back = document.querySelector('.enigma-wire.back')!.getAttribute('points')!.trim().split(/\s+/)
        // key → plugboard → R → M → L → reflector, then back the other way to the lamp
        expect(path).toHaveLength(6)
        expect(back).toHaveLength(6)
        expect(screen.getByRole('img', { name: /A goes in.*lights B/ })).toBeInTheDocument()
    })

    it('calls out the double step of the middle rotor', () => {
        // Start ADU: presses go ADV, AEW, then BFX (middle and left step together).
        machineFor('AA', [0, 3, 20])
        expect(screen.queryByText(/double step/i)).not.toBeInTheDocument()

        machineFor('AAA', [0, 3, 20])
        expect(windows()).toContain('BFX')
        expect(screen.getByText(/double step/i)).toBeInTheDocument()
    })

    it('shows a ready machine before any key is pressed', () => {
        render(<EnigmaMachine path={undefined} windowsBefore="AAA" onKey={() => {}} />)
        expect(litLamp()).toBeUndefined()
        expect(windows()).toBe('AAA')
    })

    it('typing on the on-screen keyboard adds to the message', () => {
        render(<MemoryRouter><EnigmaTool /></MemoryRouter>)
        fireEvent.click(screen.getByRole('button', { name: 'Key H' }))
        fireEvent.click(screen.getByRole('button', { name: 'Key I' }))

        expect(JSON.parse(localStorage.getItem(STORAGE_PREFIX + 'enigma.input')!)).toBe('HI')
        expect(litLamp()).toBe(runEnigma('HI', DEFAULT_ENIGMA_SETTINGS).output[1])
    })

    it('marks Enigma as having a visualisation in the catalog', () => {
        expect(catalog.find(tool => tool.id === 'enigma')?.hasVisualisation).toBe(true)
    })
})
