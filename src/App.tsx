import './App.css'
import { Activity, Suspense, useEffect, useState, type ReactNode } from 'react'
import { HashRouter, Routes, Route, Navigate, matchPath, useLocation, type Location } from 'react-router-dom'

import Footer from './components/layout/Footer/Footer'
import UpdateBanner from './components/layout/UpdateBanner/UpdateBanner'
import Header from './components/layout/Header/Header'
import NavBar from './components/layout/NavBar/NavBar'

import ToolCatalogPage from './components/pages/ToolCatalogPage/ToolCatalogPage'
import ErrorBoundary from './components/pages/Shared/ErrorBoundary/ErrorBoundary'
import { lazyPage, schedulePagePreload } from './components/pages/Shared/lazyPage'

// The catalog is the landing page; every other page loads on first visit,
// so the quadgram table, KaTeX and the cipher tools aren't in the first download.
const WorkshopPage = lazyPage(() => import('./components/pages/WorkshopPage/WorkshopPage'))
const AnalysisPage = lazyPage(() => import('./components/pages/AnalysisPage/AnalysisPage'))
const DetectorPage = lazyPage(() => import('./components/pages/DetectorPage/DetectorPage'))
const LearnPage = lazyPage(() => import('./components/pages/LearnPage/LearnPage'))
const LessonPage = lazyPage(() => import('./components/pages/LearnPage/LessonPage'))
const TimelinePage = lazyPage(() => import('./components/pages/ReferencePage/TimelinePage/TimelinePage'))
const DefinitionsPage = lazyPage(() => import('./components/pages/ReferencePage/DefinitionsPage/DefinitionsPage'))
const TablesPage = lazyPage(() => import('./components/pages/ReferencePage/TablesPage/TablesPage'))
const ModernPage = lazyPage(() => import('./components/pages/ReferencePage/ModernPage/ModernPage'))
const PuzzlesPage = lazyPage(() => import('./components/pages/PuzzlesPage/PuzzlesPage'))
const PuzzlePage = lazyPage(() => import('./components/pages/PuzzlesPage/PuzzlePage'))

const loading = <p className="page-loading" role="status">Loading…</p>

// Pages where people type: kept alive (hidden, with their state) when you
// switch to another tab, so coming back shows what you were doing.
const KEPT_ALIVE: { path: string; label: string; element: ReactNode }[] = [
    { path: '/workshop/:toolId', label: 'the workshop', element: <WorkshopPage /> },
    { path: '/analysis/:analysisId', label: 'the analysis page', element: <AnalysisPage /> },
    { path: '/detector', label: 'the detector', element: <DetectorPage /> },
]

/**
 * Renders a page once it has been visited and keeps it mounted afterwards.
 * While another tab is open, it is hidden with <Activity> and sees the last
 * location it was shown at, so its route params don't change underneath it.
 */
function KeptAlivePage({ path, label, children }: { path: string; label: string; children: ReactNode }) {
    const location = useLocation()
    const active = matchPath(path, location.pathname) !== null
    const [lastLocation, setLastLocation] = useState<Location | null>(active ? location : null)

    if (active && lastLocation !== location) {
        setLastLocation(location)
    }

    if (!lastLocation) return null

    return (
        <Activity mode={active ? 'visible' : 'hidden'}>
            <ErrorBoundary label={label}>
                <Suspense fallback={loading}>
                    <Routes location={active ? location : lastLocation}>
                        <Route path={path} element={children} />
                    </Routes>
                </Suspense>
            </ErrorBoundary>
        </Activity>
    )
}

// Page-level safety net: keeps the header and nav usable if a page crashes,
// and resets when the user navigates elsewhere.
function PageErrorBoundary({ children }: { children: ReactNode }) {
    const location = useLocation()

    return (
        <ErrorBoundary key={location.pathname} label="this page">
            <Suspense fallback={loading}>
                {children}
            </Suspense>
        </ErrorBoundary>
    )
}

function App() {
    // Fetch the other pages in the background so switching tabs is instant.
    useEffect(() => schedulePagePreload(), []);

    return (
        <HashRouter>
            <div className="site">
                <Header />

                <NavBar />

                <main>
                    {KEPT_ALIVE.map(page => (
                        <KeptAlivePage key={page.path} path={page.path} label={page.label}>
                            {page.element}
                        </KeptAlivePage>
                    ))}

                    <PageErrorBoundary>
                        <Routes>
                            <Route path="/" element={<Navigate to="/catalog" replace />} />
                            <Route path="/catalog" element={<ToolCatalogPage />} />

                            {/* Rendered by KeptAlivePage above. */}
                            {KEPT_ALIVE.map(page => <Route key={page.path} path={page.path} element={null} />)}

                            <Route path="/puzzles" element={<PuzzlesPage />} />
                            <Route path="/puzzles/:puzzleId" element={<PuzzlePage />} />
                            <Route path="/learn" element={<LearnPage />} />
                            <Route path="/learn/:pathId" element={<LessonPage />} />
                            <Route path="/reference" element={<Navigate to="/learn" replace />} />
                            <Route path="/reference/timeline" element={<TimelinePage />} />
                            <Route path="/reference/definitions" element={<DefinitionsPage />} />
                            <Route path="/reference/tables" element={<TablesPage />} />
                            <Route path="/reference/modern" element={<ModernPage />} />
                            <Route path="/reference/modern/:demoId" element={<ModernPage />} />

                            <Route path="*" element={<ToolCatalogPage />} />
                        </Routes>
                    </PageErrorBoundary>
                </main>

                <Footer />
                <UpdateBanner />
            </div>
        </HashRouter>
    )
}

export default App
