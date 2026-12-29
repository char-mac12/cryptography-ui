/**
 * The colour theme. "system" follows the device's light/dark setting; the
 * stylesheet does that when <html> has no data-theme attribute.
 */
export type ThemeChoice = 'light' | 'dark' | 'system'

export const THEME_STORAGE_KEY = 'cryptography-guide:theme'

export function readTheme(): ThemeChoice {
    try {
        const saved = localStorage.getItem(THEME_STORAGE_KEY)
        if (saved === 'light' || saved === 'dark') return saved
    } catch {
        // Storage unavailable: follow the system.
    }
    return 'system'
}

export function applyTheme(choice: ThemeChoice) {
    if (choice === 'system') document.documentElement.removeAttribute('data-theme')
    else document.documentElement.setAttribute('data-theme', choice)
}

export function saveTheme(choice: ThemeChoice) {
    try {
        if (choice === 'system') localStorage.removeItem(THEME_STORAGE_KEY)
        else localStorage.setItem(THEME_STORAGE_KEY, choice)
    } catch {
        // Not saved, but still applied for this visit.
    }
    applyTheme(choice)
}

/** Whether the page is currently showing the light theme. */
export function isLightNow(choice: ThemeChoice): boolean {
    if (choice !== 'system') return choice === 'light'
    return typeof window.matchMedia === 'function' && window.matchMedia('(prefers-color-scheme: light)').matches
}
