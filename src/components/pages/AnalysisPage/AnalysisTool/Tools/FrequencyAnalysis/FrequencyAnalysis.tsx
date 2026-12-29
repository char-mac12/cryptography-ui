import TextBox from '../../../../Shared/ToolTextArea/TextBox/TextBox';
import ToolHeader from '../../../../Shared/ToolHeader/ToolHeader';
import InfoPanel from '../../../../Shared/InfoPanel/InfoPanel';
import NoticeBox from '../../../../WorkshopPage/WorkshopTool/Shared/NoticeBox/NoticeBox';
import AnalysisResult from '../Shared/AnalysisResult/AnalysisResult';
import DataTable from '../Shared/DataTable/DataTable';
import ExpectedObservedFrequencyChart from '../ChiSquaredAnalysis/ExpectedObservedFrequencyChart/ExpectedObservedFrequencyChart';
import {
    applyFrequencySubstitution,
    getPercentageFrequencies,
    rankLettersByFrequency,
} from '../../../../../../cryptography/analysis/characterFrequency';
import { ENGLISH_LETTER_PROBABILITIES } from '../../../../../../cryptography/utils/alphabet';
import { useHandoff } from '../../../../Shared/handoff';
import { usePersistentState } from '../../../../Shared/usePersistentState';
import '../Shared/analysisLayout.css';

const ENGLISH_PERCENTAGES = Object.fromEntries(
    Object.entries(ENGLISH_LETTER_PROBABILITIES).map(([letter, p]) => [letter, p * 100])
);

function FrequencyAnalysis() {
    const [text, setText] = usePersistentState("analysis.frequency-analysis.text", "");
    useHandoff("frequency-analysis", handoff => setText(handoff.text));

    const ranked = rankLettersByFrequency(text);
    const hasText = ranked.length > 0;
    const observed = getPercentageFrequencies(text);
    const letterCount = ranked.reduce((sum, r) => sum + r.count, 0);

    const infoPanelText = "Frequency analysis counts how often each letter appears and compares it with normal English. In a simple substitution cipher every letter is always replaced by the same symbol, so the most common ciphertext letter is probably E, the next T, and so on. The rank-for-rank guess below is only a starting point: short texts rarely follow the English order exactly.";

    return (
        <div className="analysis-layout">
            <InfoPanel text={infoPanelText} />

            <TextBox
                title="Ciphertext"
                value={text}
                placeholder="Enter ciphertext..."
                onChange={setText}
            />

            <AnalysisResult
                title="Most Common Letter"
                score={undefined}
                description={
                    hasText
                        ? `${ranked[0].letter} appears ${ranked[0].count} times (${ranked[0].percentage.toFixed(1)}%). In English the most common letter is E at about 12%.`
                        : "Enter ciphertext to count its letters."
                }
            >
                {hasText && (
                    <div className="analysis-statistics">
                        <span>Letters analysed: </span>
                        <strong>{letterCount}</strong>
                        {letterCount < 100 && (
                            <NoticeBox text="Frequency analysis works best with at least 100 letters. With fewer, the counts are dominated by chance." />
                        )}
                    </div>
                )}
            </AnalysisResult>

            {hasText && (
                <>
                    <section>
                        <ToolHeader title="Observed vs English Frequencies (%)" />
                        <ExpectedObservedFrequencyChart
                            observed={Object.fromEntries(
                                Object.entries(observed).map(([l, v]) => [l, Number(v.toFixed(1))])
                            )}
                            expected={ENGLISH_PERCENTAGES}
                        />
                    </section>

                    <section>
                        <ToolHeader title="Letters Ranked by Frequency" />
                        <DataTable
                            headers={["Cipher", "Count", "Percent", "English letter at this rank"]}
                            rowKeys={ranked.map(r => r.letter)}
                            rows={ranked.map(r => [
                                r.letter,
                                r.count,
                                `${r.percentage.toFixed(1)}%`,
                                r.englishLetter,
                            ])}
                        />
                    </section>

                    <section>
                        <ToolHeader title="Rank-for-Rank Substitution" />
                        <div className="analysis-output">{applyFrequencySubstitution(text)}</div>
                        <NoticeBox text="Each ciphertext letter is replaced by the English letter with the same frequency rank. Look for words that are almost right, then fix individual letters: this is how substitution ciphers are broken by hand." />
                    </section>
                </>
            )}
        </div>
    );
}

export default FrequencyAnalysis;
