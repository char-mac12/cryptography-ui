import { BlockMath } from 'react-katex';
import 'katex/dist/katex.min.css';
import TextBox from '../../../../Shared/ToolTextArea/TextBox/TextBox';
import ToolHeader from '../../../../Shared/ToolHeader/ToolHeader';
import InfoPanel from '../../../../Shared/InfoPanel/InfoPanel';
import NoticeBox from '../../../../WorkshopPage/WorkshopTool/Shared/NoticeBox/NoticeBox';
import AnalysisResult from '../Shared/AnalysisResult/AnalysisResult';
import BarChart from '../Shared/BarChart/BarChart';
import ScoreGauge from '../Shared/ScoreGauge/ScoreGauge';
import { quadgramBreakdown, quadgramScore } from '../../../../../../cryptography/analysis/quadgramScore';
import { useHandoff } from '../../../../Shared/handoff';
import { usePersistentState } from '../../../../Shared/usePersistentState';
import '../Shared/analysisLayout.css';

// Same range the English score uses: about -7.5 for random letters and
// -4 for typical English (average log10 probability per quadgram).
const RANDOM_LOG_PROB = -7.5;
const ENGLISH_LOG_PROB = -4.0;
// Bars show log probability shifted so the floor (-6) is near zero length.
const BAR_OFFSET = 6.5;
const CHART_LIMIT = 12;

function toPercent(avgLogProb: number) {
    return Math.max(0, Math.min(100,
        ((avgLogProb - RANDOM_LOG_PROB) / (ENGLISH_LOG_PROB - RANDOM_LOG_PROB)) * 100
    ));
}

function QuadgramScore() {
    const [text, setText] = usePersistentState("analysis.quadgram-score.text", "");
    useHandoff("quadgram-score", handoff => setText(handoff.text));

    const breakdown = quadgramBreakdown(text);
    const hasResults = breakdown.length > 0;
    const score = hasResults ? quadgramScore(text) : 0;

    // Unique quadgrams, so a repeated word doesn't fill the whole chart.
    const unique = [...new Map(breakdown.map(q => [q.quadgram, q])).values()];
    const mostEnglish = [...unique].sort((a, b) => b.logProbability - a.logProbability).slice(0, CHART_LIMIT);
    const leastEnglish = [...unique].sort((a, b) => a.logProbability - b.logProbability).slice(0, CHART_LIMIT);
    const unknownCount = breakdown.filter(q => !q.known).length;

    const toItems = (list: typeof unique) => list.map(q => ({
        label: q.quadgram,
        value: Math.max(0, q.logProbability + BAR_OFFSET),
        displayValue: q.logProbability.toFixed(2),
    }));

    const infoPanelText = "A quadgram score measures how English a text looks by checking every run of four letters against how often it appears in a large body of English. Common quadgrams like TION and THER have a high probability, while QXZJ never appears. Averaging the log probabilities gives a fitness score: the closer to zero, the more English-like. Automatic code breakers use this score to tell a correct decryption from gibberish.";

    return (
        <div className="analysis-layout">
            <InfoPanel text={infoPanelText} />

            <BlockMath math={String.raw`\text{score} = \frac{1}{N - 3} \sum_{i=1}^{N-3} \log_{10} P(q_i)`} />

            <TextBox
                title="Text"
                value={text}
                placeholder="Enter text or a candidate decryption..."
                onChange={setText}
            />

            <AnalysisResult
                title="Average Quadgram Log Probability"
                score={hasResults ? score : undefined}
                description={
                    hasResults
                        ? "Typical English scores around -4 to -4.5; random letters score below -6. Scores are only comparable between texts of similar length."
                        : "Enter at least four letters to calculate the quadgram score."
                }
            >
                {hasResults && (
                    <>
                        <ScoreGauge
                            value={toPercent(score)}
                            bands={[
                                { upTo: 40, label: "Random" },
                                { upTo: 75, label: "Some structure" },
                                { upTo: 100, label: "English-like" },
                            ]}
                        />
                        <div className="analysis-statistics">
                            <span>Quadgrams scored: </span>
                            <strong>{breakdown.length}</strong>
                            <span> · not found in English: </span>
                            <strong>{unknownCount}</strong>
                        </div>
                    </>
                )}
            </AnalysisResult>

            {hasResults && (
                <>
                    <section>
                        <ToolHeader title="Most English-like Quadgrams" />
                        <BarChart ariaLabel="Quadgrams with the highest log probability" items={toItems(mostEnglish)} />
                    </section>

                    <section>
                        <ToolHeader title="Least English-like Quadgrams" />
                        <BarChart ariaLabel="Quadgrams with the lowest log probability" items={toItems(leastEnglish)} />
                        <NoticeBox text="Quadgrams that never appear in the English reference are given a floor value of -6, so one unusual word doesn't send the score to minus infinity." />
                    </section>
                </>
            )}
        </div>
    );
}

export default QuadgramScore;
