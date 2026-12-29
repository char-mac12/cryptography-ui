import { useState } from 'react'
import { isLightNow, readTheme, saveTheme } from '../../../theme'
import './ThemeToggle.css'

/** Switches between the dark and light (parchment) themes. */
function ThemeToggle() {
    const [light, setLight] = useState(() => isLightNow(readTheme()))

    const toggle = () => {
        const next = !light
        saveTheme(next ? 'light' : 'dark')
        setLight(next)
    }

    return (
        <button
            type="button"
            className="theme-toggle"
            onClick={toggle}
            aria-pressed={light}
            aria-label="Light theme"
            title={light ? 'Switch to the dark theme' : 'Switch to the light theme'}
        >
            <span aria-hidden="true">{light ? '☾' : '☀'}</span>
        </button>
    )
}

export default ThemeToggle
