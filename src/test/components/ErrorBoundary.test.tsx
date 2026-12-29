import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { fireEvent, render, screen } from '@testing-library/react'
import ErrorBoundary from '../../components/pages/Shared/ErrorBoundary/ErrorBoundary'

let shouldThrow = true

function Bomb() {
    if (shouldThrow) {
        throw new Error('Kaboom')
    }
    return <p>Recovered</p>
}

describe('ErrorBoundary', () => {
    beforeEach(() => {
        shouldThrow = true
        // React logs caught errors; keep the test output readable.
        vi.spyOn(console, 'error').mockImplementation(() => {})
    })

    afterEach(() => {
        vi.restoreAllMocks()
    })

    it('renders its children when nothing throws', () => {
        render(
            <ErrorBoundary>
                <p>All good</p>
            </ErrorBoundary>
        )

        expect(screen.getByText('All good')).toBeInTheDocument()
        expect(screen.queryByRole('alert')).not.toBeInTheDocument()
    })

    it('shows a fallback with the error message when a child throws', () => {
        render(
            <ErrorBoundary label="Test Tool">
                <Bomb />
            </ErrorBoundary>
        )

        expect(screen.getByRole('alert')).toBeInTheDocument()
        expect(screen.getByText('Something went wrong in Test Tool')).toBeInTheDocument()
        expect(screen.getByText('Kaboom')).toBeInTheDocument()
    })

    it('renders the children again after "Try again" once the error is gone', () => {
        render(
            <ErrorBoundary>
                <Bomb />
            </ErrorBoundary>
        )

        shouldThrow = false
        fireEvent.click(screen.getByRole('button', { name: 'Try again' }))

        expect(screen.getByText('Recovered')).toBeInTheDocument()
        expect(screen.queryByRole('alert')).not.toBeInTheDocument()
    })
})
