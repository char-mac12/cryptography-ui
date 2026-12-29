import { describe, expect, it } from 'vitest'
import { fireEvent, render, screen, within } from '@testing-library/react'
import { MemoryRouter, Route, Routes, useLocation } from 'react-router-dom'
import AnalysisOverview from '../../components/pages/AnalysisPage/AnalysisTool/Tools/Overview/AnalysisOverview'
import { analyses } from '../../data/analysis'
import { isAnalysisAvailable } from '../../components/pages/AnalysisPage/AnalysisTool/analysisRegistry'
import { encryptVigenere } from '../../cryptography/ciphers/vigenere'

const ENGLISH = 'It was the best of times, it was the worst of times, it was the age of wisdom, it was the age of foolishness, it was the epoch of belief, it was the epoch of incredulity, it was the season of light, it was the season of darkness.'

function LocationProbe() {
    const location = useLocation()
    return <output data-testid="where">{location.pathname}|{(location.state as { handoff?: { text: string } } | null)?.handoff?.text ?? ''}</output>
}

function renderOverview() {
    return render(
        <MemoryRouter initialEntries={['/analysis/overview']}>
            <Routes><Route path="*" element={<><AnalysisOverview /><LocationProbe /></>} /></Routes>
        </MemoryRouter>
    )
}

const card = (title: string) => screen.getByRole('link', { name: new RegExp(title) })

describe('Analysis overview', () => {
    it('is the first analysis and has a page', () => {
        expect(analyses[0].id).toBe('overview')
        expect(isAnalysisAvailable('overview')).toBe(true)
    })

    it('prompts for text when empty', () => {
        renderOverview()
        expect(screen.getByText(/Paste some ciphertext/)).toBeInTheDocument()
        expect(screen.queryByRole('link', { name: /Index of Coincidence/ })).not.toBeInTheDocument()
    })

    it('shows every measure for English text', () => {
        renderOverview()
        fireEvent.change(screen.getByRole('textbox'), { target: { value: ENGLISH } })

        expect(within(card('Letters')).getByText(/^\d+$/)).toBeInTheDocument()
        expect(card('Index of Coincidence')).toHaveTextContent(/0\.0[5-8]\d*/)
        expect(card('Index of Coincidence')).toHaveTextContent(/close to English/i)
        expect(card('English Score')).toHaveTextContent(/reads like English/i)
        expect(card('Chi-Squared')).toBeInTheDocument()
        expect(card('Entropy')).toHaveTextContent(/bits/)
        expect(card('N-grams')).toHaveTextContent(/TH|HE|IT|WA/)
        expect(screen.getByText(/Detector's best guess/)).toBeInTheDocument()
        expect(card('Key length')).toHaveTextContent(/probably no repeating key/)
    })

    it('finds the key length of a Vigenère ciphertext', () => {
        renderOverview()
        const ciphertext = encryptVigenere(ENGLISH.repeat(2), 'LEMON')
        fireEvent.change(screen.getByRole('textbox'), { target: { value: ciphertext } })

        expect(card('Index of Coincidence')).toHaveTextContent(/polyalphabetic|random/i)
        expect(card('Key length')).toHaveTextContent(/\b5\b/)
    })

    it('each card opens its full analysis with the text handed over', () => {
        renderOverview()
        fireEvent.change(screen.getByRole('textbox'), { target: { value: ENGLISH } })

        fireEvent.click(card('Entropy'))

        expect(screen.getByTestId('where')).toHaveTextContent(`/analysis/entropy|${ENGLISH}`)
    })
})

describe('Detector handoff', () => {
    it('the Detector takes text handed to it', async () => {
        const { default: DetectorPage } = await import('../../components/pages/DetectorPage/DetectorPage')
        const { handoffState } = await import('../../components/pages/Shared/handoff')
        render(
            <MemoryRouter initialEntries={[{ pathname: '/detector', state: handoffState('detector', 'KHOOR ZRUOG') }]}>
                <DetectorPage />
            </MemoryRouter>
        )
        expect(screen.getAllByRole('textbox')[0]).toHaveValue('KHOOR ZRUOG')
    })
})
