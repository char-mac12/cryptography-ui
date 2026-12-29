import { describe, expect, it, vi } from 'vitest'
import { act, fireEvent, render, screen } from '@testing-library/react'
import UpdateBanner from '../../components/layout/UpdateBanner/UpdateBanner'

describe('Update banner', () => {
    it('is hidden until the service worker says something', () => {
        render(<UpdateBanner />)
        expect(screen.queryByRole('status')).not.toBeInTheDocument()
    })

    it('says when the site is ready offline, then goes away', () => {
        vi.useFakeTimers()
        render(<UpdateBanner />)
        act(() => { window.dispatchEvent(new CustomEvent('pwa:offline-ready')) })
        expect(screen.getByRole('status')).toHaveTextContent(/Ready to work offline/)

        act(() => { vi.advanceTimersByTime(6000) })
        expect(screen.queryByRole('status')).not.toBeInTheDocument()
        vi.useRealTimers()
    })

    it('offers to reload when a new version is ready', () => {
        const update = vi.fn()
        render(<UpdateBanner />)
        act(() => { window.dispatchEvent(new CustomEvent('pwa:need-refresh', { detail: { update } })) })

        fireEvent.click(screen.getByRole('button', { name: 'Reload' }))
        expect(update).toHaveBeenCalled()
    })

    it('can be dismissed', () => {
        render(<UpdateBanner />)
        act(() => { window.dispatchEvent(new CustomEvent('pwa:need-refresh', { detail: { update: () => {} } })) })
        fireEvent.click(screen.getByRole('button', { name: 'Dismiss' }))
        expect(screen.queryByRole('status')).not.toBeInTheDocument()
    })
})
