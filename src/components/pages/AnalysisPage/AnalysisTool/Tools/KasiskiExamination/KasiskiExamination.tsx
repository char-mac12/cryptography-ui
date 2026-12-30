import TextBox from '../../../../Shared/ToolTextArea/TextBox/TextBox';
import ToolHeader from '../../../../Shared/ToolHeader/ToolHeader';
import InfoPanel from '../../../../Shared/InfoPanel/InfoPanel';
import NoticeBox from '../../../../WorkshopPage/WorkshopTool/Shared/NoticeBox/NoticeBox';
import ParameterSelect from '../../../../WorkshopPage/WorkshopTool/Shared/ParameterSelect/ParameterSelect';
import AnalysisResult from '../Shared/AnalysisResult/AnalysisResult';
import DataTable from '../Shared/DataTable/DataTable';
import BarChart from '../Shared/BarChart/BarChart';
import { kasiskiReport } from '../../../../../../cryptography/analysis/kasiski';
import { useHandoff } from '../../../../Shared/handoff';
import { usePersistentState } from '../../../../Shared/usePersistentState';
import { useAnalysisText } from '../../../analysisText';
import '../Shared/analysisLayout.css';

const MAX_FACTOR = 20;

/** A long list cut to its first few numbers: a sequence repeated n times has n(n−1)/2 distances. */
function shortList(values: number[], limit = 12): string {
    return values.length <= limit
        ? values.join(", ")
        : `${values.slice(0, limit).join(", ")} … (${values.length - limit} more)`;
}

function KasiskiExamination() {
    const [text, setText] = useAnalysisText();
    useHandoff("kasiski-examination", handoff => setText(handoff.text));
    const [sequenceLength, setSequenceLength] = usePersistentState("analysis.kasiski-examination.sequenceLength", "3");

    const report = kasiskiReport(text, Number(sequenceLength), MAX_FACTOR);
    const hasText = report.letterCount > 0;
    const hasRepeats = report.sequences.length > 0;
    const hasCandidates = report.likelyKeyLengths.length > 0;
    const best = report.likelyKeyLengths[0];

    const factorItems = Array.from({ length: MAX_FACTOR - 1 }, (_, i) => i + 2).map(factor => ({
        label: String(factor),
        value: report.factorCounts[factor] ?? 0,
        highlight: report.likelyKeyLengths.includes(factor),
    }));

    const infoPanelText = "The Kasiski examination finds sequences of letters that repeat in a ciphertext. In a Vigenère cipher, the same plaintext encrypted under the same part of the key gives the same ciphertext, so the distance between repeats is usually a multiple of the key length. Factors that divide many distances are the likely key lengths.";

    return (
        <div className="analysis-layout">
            <InfoPanel text={infoPanelText} />

            <div className="analysis-controls">
                <ParameterSelect
                    name="Sequence length"
                    value={sequenceLength}
                    onChange={setSequenceLength}
                    options={["3", "4", "5"].map(n => ({ value: n, label: `${n} letters` }))}
                />
            </div>

            <TextBox
                title="Ciphertext"
                value={text}
                placeholder="Enter ciphertext..."
                onChange={setText}
            />

            <AnalysisResult
                title="Likely Key Length"
                score={undefined}
                description={
                    !hasText
                        ? "Enter ciphertext to look for repeated sequences."
                        : !hasRepeats
                            ? `No repeated ${sequenceLength}-letter sequences found. Try a longer ciphertext or a shorter sequence length.`
                            : !hasCandidates
                                ? `Repeated sequences were found, but none of the distances between them have a factor up to ${MAX_FACTOR}, so there is no key length to suggest. Repeats like these are probably coincidences.`
                                : `The distances between repeats are most often divisible by ${best}. Other candidates: ${report.likelyKeyLengths.slice(1).join(", ") || "none"}.`
                }
            >
                {hasCandidates && (
                    <div className="analysis-score analysis-highlight">{best}</div>
                )}
            </AnalysisResult>

            {hasRepeats && (
                <>
                    {hasCandidates && (
                    <section>
                        <ToolHeader title="Candidate Key Lengths" />
                        <BarChart
                            ariaLabel="Number of distances each key length divides"
                            items={factorItems}
                        />
                        <NoticeBox text="Multiples of the real key length also score well (a key of 3 makes 6, 9 and 12 common too), and small factors like 2 divide many distances by chance. Check the top candidates with the Friedman test." />
                    </section>
                    )}

                    <section>
                        <ToolHeader title="Repeated Sequences" />
                        <DataTable
                            headers={["Sequence", "Positions", "Distances", "Factors (≤ 20)"]}
                            rowKeys={report.sequences.map(s => s.sequence)}
                            rows={report.sequences.map(s => [
                                s.sequence,
                                shortList(s.positions),
                                shortList(s.distances),
                                s.factors.join(", ") || "—",
                            ])}
                        />
                    </section>
                </>
            )}
        </div>
    );
}

export default KasiskiExamination;
