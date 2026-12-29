import { describe, expect, it } from 'vitest'
import { fireEvent, render, screen, within } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import type { ReactElement } from 'react'
import KasiskiExamination from '../../components/pages/AnalysisPage/AnalysisTool/Tools/KasiskiExamination/KasiskiExamination'
import FriedmanTest from '../../components/pages/AnalysisPage/AnalysisTool/Tools/FriedmanTest/FriedmanTest'
import FrequencyAnalysis from '../../components/pages/AnalysisPage/AnalysisTool/Tools/FrequencyAnalysis/FrequencyAnalysis'
import NGramAnalysis from '../../components/pages/AnalysisPage/AnalysisTool/Tools/NGramAnalysis/NGramAnalysis'
import TextStatistics from '../../components/pages/AnalysisPage/AnalysisTool/Tools/TextStatistics/TextStatistics'
import EnglishScore from '../../components/pages/AnalysisPage/AnalysisTool/Tools/EnglishScore/EnglishScore'
import QuadgramScore from '../../components/pages/AnalysisPage/AnalysisTool/Tools/QuadgramScore/QuadgramScore'
import { encryptVigenere } from '../../cryptography/ciphers/vigenere'

const ENGLISH =
    'It was the best of times it was the worst of times it was the age of wisdom ' +
    'it was the age of foolishness it was the epoch of belief it was the epoch of ' +
    'incredulity it was the season of light it was the season of darkness it was ' +
    'the spring of hope it was the winter of despair we had everything before us ' +
    'we had nothing before us we were all going direct to heaven'

const VIGENERE = encryptVigenere(ENGLISH, 'LEMON')

function renderWithText(page: ReactElement, text: string) {
    const utils = render(<MemoryRouter>{page}</MemoryRouter>)
    fireEvent.change(utils.container.querySelector('textarea')!, { target: { value: text } })
    return utils
}

function resultCard(container: HTMLElement) {
    return within(container.querySelector<HTMLElement>('.analysis-result')!)
}

describe('Kasiski examination page', () => {
    it('suggests the key length of a Vigenère ciphertext', () => {
        const { container } = renderWithText(<KasiskiExamination />, VIGENERE)

        expect(resultCard(container).getByText('5')).toBeInTheDocument()
        expect(screen.getByRole('columnheader', { name: 'Distances' })).toBeInTheDocument()
    })

    it('explains when there are no repeated sequences', () => {
        renderWithText(<KasiskiExamination />, 'ABCDEFGHIJ')

        expect(screen.getByText(/No repeated 3-letter sequences found/)).toBeInTheDocument()
    })
})

describe('Friedman test page', () => {
    it('estimates the key length of a Vigenère ciphertext', () => {
        const { container } = renderWithText(<FriedmanTest />, VIGENERE)

        expect(resultCard(container).getByText('5')).toBeInTheDocument()
        expect(screen.getByText(/key is probably 5 letters long/)).toBeInTheDocument()
    })

    it('identifies a single alphabet for plain English', () => {
        renderWithText(<FriedmanTest />, ENGLISH)

        expect(screen.getByText(/looks like a single alphabet/)).toBeInTheDocument()
    })
})

describe('Frequency analysis page', () => {
    it('ranks letters and shows the rank-for-rank substitution', () => {
        const { container } = renderWithText(<FrequencyAnalysis />, 'BBB AA C')

        expect(screen.getByText(/B appears 3 times/)).toBeInTheDocument()
        expect(container.querySelector('.analysis-output')).toHaveTextContent('EEE TT A')
    })

    it('warns when the text is short', () => {
        renderWithText(<FrequencyAnalysis />, 'HELLO')

        expect(screen.getByText(/works best with at least 100 letters/)).toBeInTheDocument()
    })
})

describe('N-gram analysis page', () => {
    it('counts bigrams by default and switches to trigrams', () => {
        renderWithText(<NGramAnalysis />, 'the the the')

        // TH and HE both appear 3 times; ties are listed alphabetically.
        expect(screen.getByText(/HE appears 3 times/)).toBeInTheDocument()

        fireEvent.change(screen.getByLabelText('N-gram size'), { target: { value: '3' } })

        expect(screen.getByText(/THE appears 3 times/)).toBeInTheDocument()
    })

    it('sorts the table alphabetically', () => {
        const { container } = renderWithText(<NGramAnalysis />, 'zz aa zz')

        fireEvent.change(screen.getByLabelText('Sort by'), { target: { value: 'alphabetical' } })

        const firstCells = Array.from(container.querySelectorAll('.data-table tbody tr td:first-child'))
            .map(cell => cell.textContent)
        expect(firstCells).toEqual([...firstCells].sort())
    })
})

describe('Text statistics page', () => {
    it('counts words and characters', () => {
        const { container } = renderWithText(<TextStatistics />, 'Hello, world 42')
        const stat = (label: string) =>
            within(container.querySelector<HTMLElement>('.stat-grid')!)
                .getByText(label).closest('.stat-grid-item')!.querySelector('dd')!.textContent

        expect(stat('Words')).toBe('3')
        expect(stat('Characters')).toBe('15')
        expect(stat('Digits')).toMatch(/^2/)
    })

    it('recognises Morse code from its character set', () => {
        renderWithText(<TextStatistics />, '.... . .-.. .-.. --- / .-- --- .-. .-.. -..')

        expect(screen.getByText(/looks like Morse code/)).toBeInTheDocument()
    })
})

describe('English score page', () => {
    it('rates English text as English', () => {
        renderWithText(<EnglishScore />, ENGLISH)

        expect(screen.getByRole('meter')).toHaveAttribute('aria-valuetext', expect.stringContaining('English'))
        expect(screen.getByText(/This reads like English/)).toBeInTheDocument()
    })

    it('rates Vigenère ciphertext as not English', () => {
        renderWithText(<EnglishScore />, VIGENERE)

        expect(screen.getByText(/doesn't look like English/)).toBeInTheDocument()
    })
})

describe('Quadgram score page', () => {
    it('scores English text closer to zero than ciphertext', () => {
        const score = (text: string) => {
            const { container, unmount } = renderWithText(<QuadgramScore />, text)
            const value = Number(container.querySelector('.analysis-score')!.textContent)
            unmount()
            return value
        }

        expect(score(ENGLISH)).toBeGreaterThan(score(VIGENERE))
    })
})
