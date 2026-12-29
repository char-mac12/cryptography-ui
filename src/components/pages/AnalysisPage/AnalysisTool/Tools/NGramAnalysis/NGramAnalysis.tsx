import TextBox from '../../../../Shared/ToolTextArea/TextBox/TextBox';
import ToolHeader from '../../../../Shared/ToolHeader/ToolHeader';
import InfoPanel from '../../../../Shared/InfoPanel/InfoPanel';
import NoticeBox from '../../../../WorkshopPage/WorkshopTool/Shared/NoticeBox/NoticeBox';
import ParameterSelect from '../../../../WorkshopPage/WorkshopTool/Shared/ParameterSelect/ParameterSelect';
import AnalysisResult from '../Shared/AnalysisResult/AnalysisResult';
import BarChart from '../Shared/BarChart/BarChart';
import DataTable from '../Shared/DataTable/DataTable';
import { nGramFrequencies } from '../../../../../../cryptography/analysis/nGrams';
import { normaliseText } from '../../../../../../cryptography/utils/textNormaliser';
import { COMMON_ENGLISH_NGRAMS } from '../../../../../../data/englishNgrams';
import { useHandoff } from '../../../../Shared/handoff';
import { usePersistentState } from '../../../../Shared/usePersistentState';
import { useAnalysisText } from '../../../analysisText';
import '../Shared/analysisLayout.css';

const SIZE_LABELS: Record<string, string> = {
    "1": "Unigrams (1)",
    "2": "Bigrams (2)",
    "3": "Trigrams (3)",
    "4": "Quadgrams (4)",
};

const COMMON_ENGLISH = COMMON_ENGLISH_NGRAMS;

const CHART_LIMIT = 15;

function NGramAnalysis() {
    const [text, setText] = useAnalysisText();
    useHandoff("n-gram-analysis", handoff => setText(handoff.text));
    const [size, setSize] = usePersistentState("analysis.n-gram-analysis.size", "2");
    const [sort, setSort] = usePersistentState("analysis.n-gram-analysis.sort", "frequency");

    const cleanText = normaliseText(text);
    const frequencies = nGramFrequencies(cleanText, Number(size));
    const total = Object.values(frequencies).reduce((sum, count) => sum + count, 0);

    const entries = Object.entries(frequencies).sort(([a, countA], [b, countB]) =>
        sort === "frequency"
            ? countB - countA || a.localeCompare(b)
            : a.localeCompare(b)
    );
    const byFrequency = sort === "frequency"
        ? entries
        : [...entries].sort(([a, countA], [b, countB]) => countB - countA || a.localeCompare(b));

    const hasResults = total > 0;

    const infoPanelText = "An n-gram is a run of n consecutive letters: bigrams are pairs, trigrams are triples. Every language has characteristic n-grams (TH, HE and THE in English). Comparing the most common n-grams of a ciphertext with English helps guess substitutions, and repeated n-grams are what the Kasiski examination uses to find Vigenère key lengths. Spaces and punctuation are removed first.";

    return (
        <div className="analysis-layout">
            <InfoPanel text={infoPanelText} />

            <div className="analysis-controls">
                <ParameterSelect
                    name="N-gram size"
                    value={size}
                    onChange={setSize}
                    options={Object.entries(SIZE_LABELS).map(([value, label]) => ({ value, label }))}
                />
                <ParameterSelect
                    name="Sort by"
                    value={sort}
                    onChange={setSort}
                    options={[
                        { value: "frequency", label: "Frequency" },
                        { value: "alphabetical", label: "Alphabetical" },
                    ]}
                />
            </div>

            <TextBox
                title="Text"
                value={text}
                placeholder="Enter text or ciphertext..."
                onChange={setText}
            />

            <AnalysisResult
                title={`Most Common ${SIZE_LABELS[size].replace(/ \(\d\)/, "").replace(/s$/, "")}`}
                score={undefined}
                description={
                    hasResults
                        ? `${byFrequency[0][0]} appears ${byFrequency[0][1]} times out of ${total}. There are ${entries.length} different ${SIZE_LABELS[size].replace(/ \(\d\)/, "").toLowerCase()} in the text.`
                        : `Enter at least ${size} letter${size === "1" ? "" : "s"} to generate n-grams.`
                }
            >
                <NoticeBox text={`Most common in English: ${COMMON_ENGLISH[size]}`} />
            </AnalysisResult>

            {hasResults && (
                <>
                    <section>
                        <ToolHeader title={`Top ${Math.min(CHART_LIMIT, byFrequency.length)} by Frequency`} />
                        <BarChart
                            ariaLabel="Most frequent n-grams"
                            items={byFrequency.slice(0, CHART_LIMIT).map(([gram, count]) => ({
                                label: gram,
                                value: count,
                                displayValue: `${count} · ${((count / total) * 100).toFixed(1)}%`,
                                highlight: COMMON_ENGLISH[size].split(" ").includes(gram),
                            }))}
                        />
                        <NoticeBox text="Highlighted bars are also among the most common English n-grams of this size." />
                    </section>

                    <section>
                        <ToolHeader title="All N-grams" />
                        <DataTable
                            headers={["N-gram", "Count", "Percent"]}
                            rowKeys={entries.map(([gram]) => gram)}
                            rows={entries.map(([gram, count]) => [
                                gram,
                                count,
                                `${((count / total) * 100).toFixed(2)}%`,
                            ])}
                        />
                    </section>
                </>
            )}
        </div>
    );
}

export default NGramAnalysis;
