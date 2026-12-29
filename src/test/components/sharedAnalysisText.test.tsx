import { describe, expect, it } from 'vitest'
import { act, fireEvent, render, screen } from '@testing-library/react'
import { MemoryRouter, Route, Routes, useNavigate } from 'react-router-dom'
import AnalysisPage from '../../components/pages/AnalysisPage/AnalysisPage'
import { applyShareLink, shareLink } from '../../components/pages/Shared/share'

const PAGES = ['frequency-analysis', 'index-of-coincidence', 'kasiski-examination', 'entropy', 'chi-squared']

/** Buttons that navigate, standing in for the analysis selector. */
function Navigator() {
    const navigate = useNavigate()
    return <>{PAGES.map(id => <button key={id} type="button" onClick={() => navigate(`/analysis/${id}`)}>go {id}</button>)}</>
}

async function go(path: string) {
    await act(async () => fireEvent.click(screen.getByRole('button', { name: `go ${path.replace('/analysis/', '')}` })))
}

function renderAnalysis(path: string) {
    return render(
        <MemoryRouter initialEntries={[path]}>
            <Navigator />
            <Routes><Route path="/analysis/:analysisId" element={<AnalysisPage />} /></Routes>
        </MemoryRouter>,
    )
}

/** The text box of the analysis currently shown. */
function visibleText(): HTMLTextAreaElement {
    const boxes = Array.from(document.querySelectorAll<HTMLTextAreaElement>('textarea')).filter(box => !box.closest('[hidden], [style*="display: none"]'))
    return boxes[0]
}

describe('one text for every analysis', () => {
    it('keeps the text when switching analysis type', async () => {
        renderAnalysis('/analysis/frequency-analysis')
        fireEvent.change(visibleText(), { target: { value: 'LXFOPVEFRNHR' } })
        await go('/analysis/index-of-coincidence')
        expect(visibleText()).toHaveValue('LXFOPVEFRNHR')
        await go('/analysis/kasiski-examination')
        expect(visibleText()).toHaveValue('LXFOPVEFRNHR')
    })

    it('editing in one analysis updates the others already open', async () => {
        renderAnalysis('/analysis/entropy')
        await go('/analysis/chi-squared')
        fireEvent.change(visibleText(), { target: { value: 'changed here' } })
        await go('/analysis/entropy')
        expect(visibleText()).toHaveValue('changed here')
    })

    it('picks up text saved by the old per-analysis boxes', () => {
        localStorage.setItem('cryptography-guide:analysis.kasiski-examination.text', JSON.stringify('old saved text'))
        renderAnalysis('/analysis/frequency-analysis')
        expect(visibleText()).toHaveValue('old saved text')
        expect(localStorage.getItem('cryptography-guide:analysis.kasiski-examination.text')).toBeNull()
    })

    it('share links carry the shared text', () => {
        localStorage.setItem('cryptography-guide:analysis.text', JSON.stringify('secret message'))
        const link = shareLink('/analysis/entropy', { origin: 'https://x.test', pathname: '/app/' })
        localStorage.clear()
        applyShareLink(link.slice(link.indexOf('#')))
        expect(JSON.parse(localStorage.getItem('cryptography-guide:analysis.text')!)).toBe('secret message')
    })

    it('settings that belong to one analysis stay separate', () => {
        localStorage.setItem('cryptography-guide:analysis.friedman-test.maxKeyLength', JSON.stringify('20'))
        localStorage.setItem('cryptography-guide:analysis.text', JSON.stringify('shared text'))
        renderAnalysis('/analysis/friedman-test')
        expect(visibleText()).toHaveValue('shared text')
        expect(screen.getByDisplayValue('20')).toBeInTheDocument()
        expect(localStorage.getItem('cryptography-guide:analysis.friedman-test.maxKeyLength')).toBe('"20"')
    })
})
