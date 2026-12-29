import type { Analysis } from '../../../../types/analysis';
import { analysisComponents } from './analysisRegistry';
import NoticeBox from '../../WorkshopPage/WorkshopTool/Shared/NoticeBox/NoticeBox';
import './AnalysisTool.css';

type AnalysisToolProps = {
    analysis: Analysis;
};

function AnalysisTool({ analysis }: AnalysisToolProps) {
    const AnalysisComponent = analysisComponents[analysis.id];

    if (!AnalysisComponent) {
        return (
            <NoticeBox
                text={`${analysis.title} is coming soon. Pick another analysis from the list above to get started.`}
            />
        );
    }

    return <AnalysisComponent />;
}

export default AnalysisTool;
