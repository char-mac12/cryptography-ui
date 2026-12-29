import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import App from './App.tsx'

// Pages are loaded on demand. If a deploy happened since this tab opened,
// the old page files are gone: reload once to pick up the new version
// instead of showing an error. The timestamp stops a reload loop if the
// file is genuinely missing.
window.addEventListener('vite:preloadError', (event) => {
  const lastReload = Number(sessionStorage.getItem('chunk-reload-at') ?? 0)

  if (Date.now() - lastReload > 10_000) {
    event.preventDefault()
    sessionStorage.setItem('chunk-reload-at', String(Date.now()))
    window.location.reload()
  }
})

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
)
