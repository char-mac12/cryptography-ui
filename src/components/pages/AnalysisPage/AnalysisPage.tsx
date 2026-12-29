import { Activity } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { analyses } from "../../../data/analysis";
import './AnalysisPage.css'
import ReferencePanel from "../Shared/ReferencePanel/ReferencePanel";
import AnalysisSelector from "./AnalysisSelector/AnalysisSelector";
import ShareButton from "../Shared/ShareButton/ShareButton";
import AnalysisTool from "./AnalysisTool/AnalysisTool";
import ErrorBoundary from "../Shared/ErrorBoundary/ErrorBoundary";
import { useVisited } from "../Shared/useVisited";

function AnalysisPage() {
    const { analysisId } = useParams();
    const navigate = useNavigate();
    // Analyses you've opened stay mounted (hidden), so switching back keeps your text.
    const visited = useVisited(analysisId);

    const selectedAnalysis = analyses.find(
        (analysis) => analysis.id === analysisId
    );

    if (!selectedAnalysis) {
        return <p>Analysis not found</p>
    }

    return (
        <section className="analysis-page">
            <div className="analysis-content">
                <div className="analysis-main">
                    <h1>Analysis</h1>

                    <div className="tool-picker-row">
                        <AnalysisSelector
                            selectedAnalysisId={analysisId ?? ""}
                            setSelectedAnalysisId={(id) =>
                                navigate(`/analysis/${id}`)
                            }
                        />
                        <ShareButton />
                    </div>

                    {visited.map(id => {
                        const analysis = analyses.find(item => item.id === id);
                        if (!analysis) return null;

                        return (
                            <Activity key={id} mode={id === selectedAnalysis.id ? "visible" : "hidden"}>
                                <ErrorBoundary label={analysis.title}>
                                    <AnalysisTool analysis={analysis} />
                                </ErrorBoundary>
                            </Activity>
                        );
                    })}
                </div>
            </div>

            <ReferencePanel />
        </section>
    )
}

export default AnalysisPage