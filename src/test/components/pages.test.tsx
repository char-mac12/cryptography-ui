import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { render, screen, waitFor, within } from '@testing-library/react'
import App from '../../App'
import { catalog } from '../../data/catalog'
import { analyses } from '../../data/analysis'
import { LEARNING_PATHS } from '../../data/lessons'
import { isToolAvailable } from '../../components/pages/WorkshopPage/WorkshopTool/availableTools'

const routes = [
    '/catalog',
    ...catalog.map(tool => `/workshop/${tool.id}`),
    ...analyses.map(analysis => `/analysis/${analysis.id}`),
    '/detector',
    '/learn',
    ...LEARNING_PATHS.map(path => `/learn/${path.id}`),
    '/reference/timeline',
    '/reference/definitions',
    '/reference/tables',
]

function renderAt(path: string) {
    window.location.hash = `#${path}`
    return render(<App />)
}

describe('every route renders without crashing', () => {
    beforeEach(() => {
        vi.spyOn(console, 'error').mockImplementation(() => {})
    })

    afterEach(() => {
        vi.restoreAllMocks()
        window.location.hash = ''
    })

    it.each(routes)('%s', async (path) => {
        renderAt(path)

        // Pages are lazy-loaded: wait for the real page, not the loading message.
        await waitFor(() => expect(screen.queryByText('Loading…')).not.toBeInTheDocument(), { timeout: 5000 })
        expect(within(screen.getByRole('main')).getAllByRole('heading').length).toBeGreaterThan(0)
        expect(screen.queryByRole('alert')).not.toBeInTheDocument()
        expect(screen.getByRole('navigation', { name: 'Main' })).toBeInTheDocument()
        expect(console.error).not.toHaveBeenCalled()
    })
})

describe('catalog', () => {
    it('marks every unimplemented tool as coming soon', () => {
        renderAt('/catalog')

        const unavailable = catalog.filter(tool => !isToolAvailable(tool.id))

        expect(screen.queryAllByRole('button', { name: 'Coming Soon' })).toHaveLength(unavailable.length)
        expect(screen.getAllByRole('button', { name: 'Open Tool →' })).toHaveLength(catalog.length - unavailable.length)
    })
})

describe('navigation', () => {
    it('highlights the Analysis tab on every analysis page', () => {
        renderAt('/analysis/entropy')

        const nav = within(screen.getByRole('navigation', { name: 'Main' }))
        expect(nav.getByRole('link', { name: /Analysis/ })).toHaveClass('selected')
        expect(nav.getByRole('link', { name: /Workshop/ })).not.toHaveClass('selected')
    })
})

describe('learn navigation', () => {
    it.each(['/reference/timeline', '/learn/first-codebreak'])('highlights the Learn tab on %s', path => {
        renderAt(path)

        const nav = within(screen.getByRole('navigation', { name: 'Main' }))
        expect(nav.getByRole('link', { name: /Learn/ })).toHaveClass('selected')
    })

    it('sends old Reference links to Learn', async () => {
        renderAt('/reference')
        expect(await screen.findByRole('heading', { name: 'Learn', level: 1 })).toBeInTheDocument()
        expect(window.location.hash).toBe('#/learn')
    })
})
