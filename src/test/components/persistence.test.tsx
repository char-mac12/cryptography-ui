import { describe, expect, it, vi } from 'vitest'
import { act, fireEvent, render, renderHook, screen } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import type { ComponentType } from 'react'
import { usePersistentState, clearSavedWork, STORAGE_PREFIX } from '../../components/pages/Shared/usePersistentState'
import CaesarTool from '../../components/pages/WorkshopPage/WorkshopTool/Tools/CipherTools/CaesarTool/CaesarTool'
import VigenereTool from '../../components/pages/WorkshopPage/WorkshopTool/Tools/CipherTools/VigenereTool/VigenereTool'
import MorseTool from '../../components/pages/WorkshopPage/WorkshopTool/Tools/EncodingTools/MorseTool/MorseTool'
import EnigmaTool from '../../components/pages/WorkshopPage/WorkshopTool/Tools/CipherTools/EnigmaTool/EnigmaTool'
import FrequencyAnalysis from '../../components/pages/AnalysisPage/AnalysisTool/Tools/FrequencyAnalysis/FrequencyAnalysis'
import Footer from '../../components/layout/Footer/Footer'

function renderTool(Tool: ComponentType) {
    return render(<MemoryRouter><Tool /></MemoryRouter>)
}

const firstTextarea = (container: HTMLElement) => container.querySelector('textarea') as HTMLTextAreaElement

describe('usePersistentState', () => {
    it('saves changes and restores them in a new component', () => {
        const first = renderHook(() => usePersistentState('test.value', 'default'))
        act(() => first.result.current[1]('changed'))
        first.unmount()

        const second = renderHook(() => usePersistentState('test.value', 'default'))
        expect(second.result.current[0]).toBe('changed')
    })

    it('does not store values left at their default', () => {
        renderHook(() => usePersistentState('test.untouched', 'default'))
        expect(localStorage.getItem(STORAGE_PREFIX + 'test.untouched')).toBeNull()
    })

    it('ignores saved values of the wrong type', () => {
        localStorage.setItem(STORAGE_PREFIX + 'test.number', JSON.stringify('not a number'))
        const { result } = renderHook(() => usePersistentState('test.number', 3))
        expect(result.current[0]).toBe(3)
    })

    it('ignores corrupt saved values', () => {
        localStorage.setItem(STORAGE_PREFIX + 'test.corrupt', '{not json')
        const { result } = renderHook(() => usePersistentState('test.corrupt', 'fine'))
        expect(result.current[0]).toBe('fine')
    })
})

describe('tools keep their work after a refresh', () => {
    it('Caesar keeps its text, mode and shift', () => {
        const first = renderTool(CaesarTool)
        fireEvent.change(firstTextarea(first.container), { target: { value: 'hello' } })
        fireEvent.change(first.container.querySelector('input[type="range"]')!, { target: { value: '5' } })
        fireEvent.click(screen.getByRole('button', { name: 'Decrypt' }))
        first.unmount()

        const second = renderTool(CaesarTool)
        expect(firstTextarea(second.container)).toHaveValue('MJQQT')
        expect(second.container.querySelector('input[type="range"]')).toHaveValue('5')
        expect(second.container.querySelectorAll('textarea')[1]).toHaveValue('HELLO')
    })

    it.each([
        ['Vigenère', VigenereTool],
        ['Morse', MorseTool],
        ['Enigma', EnigmaTool],
        ['Frequency Analysis', FrequencyAnalysis],
    ] as [string, ComponentType][])('%s keeps its text', (_name, Tool) => {
        const first = renderTool(Tool)
        fireEvent.change(firstTextarea(first.container), { target: { value: 'SAVED TEXT' } })
        first.unmount()

        const second = renderTool(Tool)
        expect(firstTextarea(second.container)).toHaveValue('SAVED TEXT')
    })

    it('keeps each tool separate', () => {
        const first = renderTool(MorseTool)
        fireEvent.change(firstTextarea(first.container), { target: { value: 'MORSE ONLY' } })
        first.unmount()

        const other = renderTool(VigenereTool)
        expect(firstTextarea(other.container)).toHaveValue('')
    })
})

describe('clearing', () => {
    it('the Clear button empties the input box', () => {
        const { container } = renderTool(MorseTool)
        fireEvent.change(firstTextarea(container), { target: { value: 'SOS' } })

        fireEvent.click(screen.getAllByRole('button', { name: /^Clear/ })[0])

        expect(firstTextarea(container)).toHaveValue('')
    })

    it('has no Clear button on read-only output boxes', () => {
        renderTool(MorseTool)
        expect(screen.getAllByRole('button', { name: /^Clear/ })).toHaveLength(1)
    })

    it('Clear saved work in the footer removes everything saved', () => {
        localStorage.setItem(STORAGE_PREFIX + 'morse.input', '"SOS"')
        localStorage.setItem('unrelated', 'kept')
        const realLocation = window.location
        const reload = vi.fn()
        Object.defineProperty(window, 'location', { value: { ...realLocation, reload }, configurable: true, writable: true })
        vi.spyOn(window, 'confirm').mockReturnValue(true)
        render(<MemoryRouter><Footer /></MemoryRouter>)

        fireEvent.click(screen.getByRole('button', { name: 'Clear saved work' }))
        Object.defineProperty(window, 'location', { value: realLocation, configurable: true, writable: true })
        vi.restoreAllMocks()
        expect(reload).toHaveBeenCalled()

        expect(localStorage.getItem(STORAGE_PREFIX + 'morse.input')).toBeNull()
        expect(localStorage.getItem('unrelated')).toBe('kept')
    })

    it('Clear saved work does nothing if you cancel', () => {
        localStorage.setItem(STORAGE_PREFIX + 'morse.input', '"SOS"')
        vi.spyOn(window, 'confirm').mockReturnValue(false)
        render(<MemoryRouter><Footer /></MemoryRouter>)

        fireEvent.click(screen.getByRole('button', { name: 'Clear saved work' }))
        vi.restoreAllMocks()

        expect(localStorage.getItem(STORAGE_PREFIX + 'morse.input')).toBe('"SOS"')
    })

    it('clearSavedWork leaves other sites\' data alone', () => {
        localStorage.setItem(STORAGE_PREFIX + 'a', '1')
        localStorage.setItem('other', '2')
        clearSavedWork()
        expect(localStorage.length).toBe(1)
    })
})
