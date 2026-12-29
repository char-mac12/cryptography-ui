import { useNavigate, useParams } from "react-router-dom";
import { analyses } from "../../../data/analysis";
import './AnalysisPage.css'
import ReferencePanel from "../Shared/ReferencePanel/ReferencePanel";
import AnalysisSelector from "./AnalysisSelector/AnalysisSelector";
import AnalysisTool from "./AnalysisTool/AnalysisTool";
import ErrorBoundary from "../Shared/ErrorBoundary/ErrorBoundary";

function AnalysisPage() {
    const { analysisId } = useParams();
    const navigate = useNavigate();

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

                    <AnalysisSelector
                        selectedAnalysisId={analysisId ?? ""}
                        setSelectedAnalysisId={(id) =>
                            navigate(`/analysis/${id}`)
                        }
                    />

                    <ErrorBoundary
                        key={selectedAnalysis.id}
                        label={selectedAnalysis.title}
                    >
                        <AnalysisTool analysis={selectedAnalysis} />
                    </ErrorBoundary>
                </div>
            </div>

            <ReferencePanel />
        </section>
    )
}

export default AnalysisPage