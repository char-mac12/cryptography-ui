import { afterEach, describe, expect, it, vi } from 'vitest'
import { fireEvent, render, screen } from '@testing-library/react'
import { readFileSync } from 'node:fs'
import { globSync } from 'node:fs'
import ThemeToggle from '../../components/layout/ThemeToggle/ThemeToggle'
import { THEME_STORAGE_KEY, readTheme } from '../../theme'

const css = readFileSync('src/index.css', 'utf8')

function variablesIn(selector: string): Set<string> {
    const start = css.indexOf(selector + ' {')
    const block = css.slice(start, css.indexOf('}', start))
    return new Set([...block.matchAll(/(--[\w-]+):/g)].map(match => match[1]))
}

afterEach(() => {
    document.documentElement.removeAttribute('data-theme')
    vi.unstubAllGlobals()
})

describe('light theme', () => {
    it('defines every colour the dark theme does', () => {
        const dark = [...variablesIn(':root')].filter(name => !name.startsWith('--font'))
        const light = variablesIn(':root[data-theme="light"]')
        expect(dark.filter(name => !light.has(name))).toEqual([])
    })

    it('stylesheets use variables, not fixed colours, apart from illustrations', () => {
        // Colours that are part of a picture, the same in either theme.
        const ILLUSTRATIONS = ['TimelinePage.css', 'EnigmaMachine.css', 'SemaphoreTool.css', 'PaintMixing.css']
        const offenders = globSync('src/**/*.css')
            .filter(path => path !== 'src/index.css' && !ILLUSTRATIONS.some(name => path.endsWith(name)))
            .flatMap(path => {
                const text = readFileSync(path, 'utf8')
                return [...text.matchAll(/#[0-9a-fA-F]{3,8}\b|rgba?\(/g)].map(match => `${path}: ${match[0]}`)
            })
        expect(offenders).toEqual([])
    })

    it('the toggle switches to light and remembers it', () => {
        render(<ThemeToggle />)
        const button = screen.getByRole('button', { name: 'Light theme' })
        expect(button).toHaveAttribute('aria-pressed', 'false')

        fireEvent.click(button)

        expect(document.documentElement).toHaveAttribute('data-theme', 'light')
        expect(localStorage.getItem(THEME_STORAGE_KEY)).toBe('light')
        expect(button).toHaveAttribute('aria-pressed', 'true')

        fireEvent.click(button)
        expect(document.documentElement).toHaveAttribute('data-theme', 'dark')
        expect(readTheme()).toBe('dark')
    })

    it('starts dark when nothing is saved, even if the device prefers light', () => {
        vi.stubGlobal('matchMedia', (query: string) => ({ matches: query.includes('light'), addEventListener() {}, removeEventListener() {} }))
        render(<ThemeToggle />)
        expect(readTheme()).toBe('dark')
        expect(screen.getByRole('button', { name: 'Light theme' })).toHaveAttribute('aria-pressed', 'false')
    })

    it('the stylesheet no longer follows the device setting', () => {
        const all = globSync('src/**/*.css').map(path => readFileSync(path, 'utf8')).join('\n')
        expect(all).not.toContain('prefers-color-scheme')
    })
})

describe('clearing saved work', () => {
    it('keeps the theme choice', async () => {
        const { clearSavedWork, hasSavedWork, STORAGE_PREFIX } = await import('../../components/pages/Shared/usePersistentState')
        localStorage.setItem(THEME_STORAGE_KEY, 'light')
        expect(hasSavedWork()).toBe(false)
        localStorage.setItem(STORAGE_PREFIX + 'caesar.input', '"x"')

        clearSavedWork()

        expect(localStorage.getItem(STORAGE_PREFIX + 'caesar.input')).toBeNull()
        expect(localStorage.getItem(THEME_STORAGE_KEY)).toBe('light')
    })
})
