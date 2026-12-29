import './App.css'
import { lazy, Suspense, type ReactNode } from 'react'
import { HashRouter, Routes, Route, Navigate, useLocation } from 'react-router-dom'

import Footer from './components/layout/Footer/Footer'
import Header from './components/layout/Header/Header'
import NavBar from './components/layout/NavBar/NavBar'

import ToolCatalogPage from './components/pages/ToolCatalogPage/ToolCatalogPage'
import ErrorBoundary from './components/pages/Shared/ErrorBoundary/ErrorBoundary'

// The catalog is the landing page; every other page loads on first visit,
// so the quadgram table, KaTeX and the cipher tools aren't in the first download.
const WorkshopPage = lazy(() => import('./components/pages/WorkshopPage/WorkshopPage'))
const AnalysisPage = lazy(() => import('./components/pages/AnalysisPage/AnalysisPage'))
const DetectorPage = lazy(() => import('./components/pages/DetectorPage/DetectorPage'))
const ReferencePage = lazy(() => import('./components/pages/ReferencePage/ReferencePage'))
const TimelinePage = lazy(() => import('./components/pages/ReferencePage/TimelinePage/TimelinePage'))
const DefinitionsPage = lazy(() => import('./components/pages/ReferencePage/DefinitionsPage/DefinitionsPage'))
const TablesPage = lazy(() => import('./components/pages/ReferencePage/TablesPage/TablesPage'))

// Page-level safety net: keeps the header and nav usable if a page crashes,
// and resets when the user navigates elsewhere.
function PageErrorBoundary({ children }: { children: ReactNode }) {
    const location = useLocation()

    return (
        <ErrorBoundary key={location.pathname} label="this page">
            <Suspense fallback={<p className="page-loading" role="status">Loading…</p>}>
                {children}
            </Suspense>
        </ErrorBoundary>
    )
}

function App() {
    return (
        <HashRouter>
            <div className="site">
                <Header />

                <NavBar />

                <main>
                    <PageErrorBoundary>
                        <Routes>
                            <Route 
                                path="/" 
                                element={<Navigate to="/catalog" replace />} 
                            />
                            <Route 
                                path="/catalog" 
                                element={<ToolCatalogPage />} 
                            />

                            <Route 
                                path="/workshop/:toolId" 
                                element={<WorkshopPage />} 
                            />

                            <Route 
                                path="/analysis/:analysisId"
                                element={<AnalysisPage />}
                            />

                            <Route 
                                path="/detector"
                                element={<DetectorPage />}
                            />

                            <Route 
                                path="/reference" 
                                element={<ReferencePage />} 
                            />

                            <Route 
                                path="/reference/timeline"
                                element={<TimelinePage />}
                            />

                            <Route 
                                path="/reference/definitions"
                                element={<DefinitionsPage />}
                            />

                            <Route 
                                path="/reference/tables"
                                element={<TablesPage />}
                            />

                            <Route 
                                path="*" 
                                element={<ToolCatalogPage />} 
                            />
                        </Routes>
                    </PageErrorBoundary>
                </main>

                <Footer />
            </div>
        </HashRouter>
    )
}

export default App