import { useEffect, useState } from 'react'
import './UpdateBanner.css'

// Kept in step with src/pwa.ts, which sends these events.
const OFFLINE_READY = 'pwa:offline-ready'
const NEED_REFRESH = 'pwa:need-refresh'

type State =
    | { kind: 'hidden' }
    | { kind: 'offline-ready' }
    | { kind: 'need-refresh'; update: () => void }

/** Tells people when the site is ready offline, and when a new version can be loaded. */
function UpdateBanner() {
    const [state, setState] = useState<State>({ kind: 'hidden' })

    useEffect(() => {
        const onOfflineReady = () => setState({ kind: 'offline-ready' })
        const onNeedRefresh = (event: Event) => {
            const { update } = (event as CustomEvent<{ update: () => void }>).detail
            setState({ kind: 'need-refresh', update })
        }
        window.addEventListener(OFFLINE_READY, onOfflineReady)
        window.addEventListener(NEED_REFRESH, onNeedRefresh)
        return () => {
            window.removeEventListener(OFFLINE_READY, onOfflineReady)
            window.removeEventListener(NEED_REFRESH, onNeedRefresh)
        }
    }, [])

    useEffect(() => {
        if (state.kind !== 'offline-ready') return
        const timer = setTimeout(() => setState({ kind: 'hidden' }), 6000)
        return () => clearTimeout(timer)
    }, [state.kind])

    if (state.kind === 'hidden') return null

    return (
        <div className="update-banner" role="status">
            {state.kind === 'offline-ready' ? (
                <span>Ready to work offline. You can install this site as an app from your browser menu.</span>
            ) : (
                <>
                    <span>A new version is available. Your work is saved.</span>
                    <button type="button" onClick={state.update}>Reload</button>
                </>
            )}
            <button type="button" className="update-banner-close" aria-label="Dismiss" onClick={() => setState({ kind: 'hidden' })}>✕</button>
        </div>
    )
}

export default UpdateBanner
