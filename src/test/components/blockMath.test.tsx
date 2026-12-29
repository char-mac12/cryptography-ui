import { describe, expect, it } from 'vitest'
import { render } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import BlockMath from '../../components/pages/Shared/BlockMath/BlockMath'
import Entropy from '../../components/pages/AnalysisPage/AnalysisTool/Tools/Entropy/Entropy'

describe('BlockMath', () => {
    it('typesets a formula with KaTeX', () => {
        const { container } = render(<BlockMath math={String.raw`H = -\sum p_i \log_2 p_i`} />)
        expect(container.querySelector('.katex-display .katex-mathml math')).not.toBeNull()
        expect(container.querySelector('annotation')).toHaveTextContent(String.raw`H = -\sum p_i \log_2 p_i`)
    })

    it('shows bad input as an error instead of crashing', () => {
        const { container } = render(<BlockMath math={String.raw`\frac{`} />)
        expect(container.querySelector('.katex-error')).toBeInTheDocument()
    })

    it('renders the formulas on the analysis pages', () => {
        const { container } = render(<MemoryRouter><Entropy /></MemoryRouter>)
        expect(container.querySelector('.katex-display')).toBeInTheDocument()
    })
})
