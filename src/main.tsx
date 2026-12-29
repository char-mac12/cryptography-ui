import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import App from './App.tsx'
import { applyShareLinkFromLocation } from './components/pages/Shared/share'
import { registerServiceWorker } from './pwa'

// Opening a share link: save its text and settings before the tools read them.
applyShareLinkFromLocation()
// A share link pasted into a tab already on the site only changes the hash,
// so apply it and reload for the open tools to pick it up.
window.addEventListener('hashchange', () => {
  if (applyShareLinkFromLocation()) window.location.reload()
})

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
)

registerServiceWorker()
