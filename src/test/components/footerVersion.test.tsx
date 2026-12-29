import { describe, expect, it } from 'vitest'
import { render, screen } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import Footer from '../../components/layout/Footer/Footer'
import packageJson from '../../../package.json'

describe('footer version', () => {
    it('shows the version from package.json', () => {
        render(<MemoryRouter><Footer /></MemoryRouter>)

        expect(screen.getByText(`v${packageJson.version}`)).toBeInTheDocument()
    })

    it('is a real release, not the placeholder', () => {
        expect(packageJson.version).not.toBe('0.0.0')
    })
})
