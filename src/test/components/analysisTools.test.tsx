import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { fireEvent, render } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import { createElement } from 'react'
import { analysisComponents } from '../../components/pages/AnalysisPage/AnalysisTool/analysisRegistry'
import { analyses } from '../../data/analysis'
import { encryptVigenere } from '../../cryptography/ciphers/vigenere'

const PLAINTEXT =
    'It was the best of times it was the worst of times it was the age of wisdom ' +
    'it was the age of foolishness it was the epoch of belief it was the epoch of ' +
    'incredulity it was the season of light it was the season of darkness'

// Long enough to contain repeats, so every analysis has something to show.
const CIPHERTEXT = encryptVigenere(PLAINTEXT, 'LEMON')

const analysisIds = Object.keys(analysisComponents)

function renderAnalysis(id: string) {
    return render(
        <MemoryRouter>
            {createElement(analysisComponents[id])}
        </MemoryRouter>
    )
}

describe('analysis registry', () => {
    it('only registers analyses that exist in the analysis list', () => {
        const ids = new Set(analyses.map(analysis => analysis.id))

        for (const id of analysisIds) {
            expect(ids, `registered analysis "${id}" is missing from data/analysis`).toContain(id)
        }
    })
})

describe.each(analysisIds)('analysis tool: %s', (id) => {
    let consoleError: ReturnType<typeof vi.spyOn>

    beforeEach(() => {
        consoleError = vi.spyOn(console, 'error').mockImplementation(() => {})
    })

    afterEach(() => {
        expect(consoleError).not.toHaveBeenCalled()
        vi.restoreAllMocks()
    })

    it('renders in its initial empty state', () => {
        const { container } = renderAnalysis(id)

        expect(container.querySelector('textarea')).not.toBeNull()
    })

    it('shows results when ciphertext is entered', () => {
        const { container } = renderAnalysis(id)
        const before = container.textContent

        fireEvent.change(container.querySelector('textarea')!, { target: { value: CIPHERTEXT } })

        expect(container.textContent).not.toBe(before)
        expect(container.textContent).toMatch(/\d+\.\d+/)
    })
})
