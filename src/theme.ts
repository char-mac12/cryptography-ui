/**
 * The colour theme. Dark unless the reader has switched to light; the
 * stylesheet shows dark when <html> has no data-theme attribute.
 */
export type ThemeChoice = 'light' | 'dark'

export const THEME_STORAGE_KEY = 'cryptography-guide:theme'

export function readTheme(): ThemeChoice {
    try {
        if (localStorage.getItem(THEME_STORAGE_KEY) === 'light') return 'light'
    } catch {
        // Storage unavailable: use the default.
    }
    return 'dark'
}

export function applyTheme(choice: ThemeChoice) {
    document.documentElement.setAttribute('data-theme', choice)
}

export function saveTheme(choice: ThemeChoice) {
    try {
        localStorage.setItem(THEME_STORAGE_KEY, choice)
    } catch {
        // Not saved, but still applied for this visit.
    }
    applyTheme(choice)
}

/** Whether the page is currently showing the light theme. */
export function isLightNow(choice: ThemeChoice): boolean {
    return choice === 'light'
}
