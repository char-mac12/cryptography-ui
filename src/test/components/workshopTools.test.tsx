import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { fireEvent, render } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import { createElement } from 'react'
import { toolComponents } from '../../components/pages/WorkshopPage/WorkshopTool/toolRegistry'
import { AVAILABLE_TOOL_IDS, type AvailableToolId } from '../../components/pages/WorkshopPage/WorkshopTool/availableTools'
import { catalog } from '../../data/catalog'

const SAMPLE = 'Hello World attack at dawn'

function renderTool(id: AvailableToolId) {
    return render(
        <MemoryRouter>
            {createElement(toolComponents[id])}
        </MemoryRouter>
    )
}

function textareas(container: HTMLElement) {
    return Array.from(container.querySelectorAll('textarea'))
}

function fillKeywordInputs(container: HTMLElement) {
    container
        .querySelectorAll<HTMLInputElement>('input[type="text"]')
        .forEach(input => fireEvent.change(input, { target: { value: 'KEYWORD' } }))
}

const toolIds = [...AVAILABLE_TOOL_IDS]

// Pigpen draws symbols instead of producing text, so it has its own tests.
const textTools = toolIds.filter(id => id !== 'pigpen')

describe('workshop tool registry', () => {
    it('only registers tools that exist in the catalog', () => {
        const catalogIds = new Set(catalog.map(tool => tool.id))

        for (const id of toolIds) {
            expect(catalogIds, `registered tool "${id}" is missing from the catalog`).toContain(id)
        }
    })
})

describe.each(textTools)('workshop tool: %s', (id) => {
    let consoleError: ReturnType<typeof vi.spyOn>

    beforeEach(() => {
        consoleError = vi.spyOn(console, 'error').mockImplementation(() => {})
    })

    afterEach(() => {
        // React reports render errors and bad props through console.error.
        expect(consoleError).not.toHaveBeenCalled()
        vi.restoreAllMocks()
    })

    it('renders in its initial empty state', () => {
        const { container } = renderTool(id)

        expect(textareas(container).length).toBeGreaterThanOrEqual(2)
    })

    it('produces output when text is entered', () => {
        const { container } = renderTool(id)
        fillKeywordInputs(container)

        fireEvent.change(textareas(container)[0], { target: { value: SAMPLE } })

        expect(textareas(container)[1].value).not.toBe('')
    })

    it('keeps text in both boxes after swapping', () => {
        const { container, getByRole } = renderTool(id)
        fillKeywordInputs(container)
        fireEvent.change(textareas(container)[0], { target: { value: SAMPLE } })

        fireEvent.click(getByRole('button', { name: 'Swap text' }))

        const [input, output] = textareas(container)
        expect(input.value).not.toBe('')
        expect(output.value).not.toBe('')
    })
})
