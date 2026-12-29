import TextBox from '../../../../Shared/ToolTextArea/TextBox/TextBox';
import ToolHeader from '../../../../Shared/ToolHeader/ToolHeader';
import InfoPanel from '../../../../Shared/InfoPanel/InfoPanel';
import NoticeBox from '../../../../WorkshopPage/WorkshopTool/Shared/NoticeBox/NoticeBox';
import AnalysisResult from '../Shared/AnalysisResult/AnalysisResult';
import BarChart from '../Shared/BarChart/BarChart';
import ScoreGauge from '../Shared/ScoreGauge/ScoreGauge';
import { analyseEnglishScore } from '../../../../../../cryptography/analysis/englishScore';
import { normaliseText } from '../../../../../../cryptography/utils/textNormaliser';
import { useHandoff } from '../../../../Shared/handoff';
import { usePersistentState } from '../../../../Shared/usePersistentState';
import '../Shared/analysisLayout.css';

function describeScore(score: number) {
    if (score >= 70) return "This reads like English: likely plaintext or a correct decryption.";
    if (score >= 40) return "Partly English-like: could be a near miss, a transposition cipher (letters right, order wrong) or a very short text.";
    return "This doesn't look like English: probably still encrypted, or not English at all.";
}

function EnglishScore() {
    const [text, setText] = usePersistentState("analysis.english-score.text", "");
    useHandoff("english-score", handoff => setText(handoff.text));

    const letterCount = normaliseText(text).length;
    const hasResults = letterCount >= 4;
    const result = analyseEnglishScore(text);

    // Weights match calculateEnglishScore without a dictionary.
    const components = [
        { label: "Quadgrams", weight: 60, value: result.quadgramNormalised },
        { label: "Chi-squared", weight: 25, value: result.chiSquaredNormalised },
        { label: "Vowel ratio", weight: 15, value: result.vowelRatioScore },
    ];

    const infoPanelText = "The English score combines three measures into one number from 0 to 100: how common the text's four-letter sequences are in English (quadgrams, 60%), how closely its letter frequencies match English (chi-squared, 25%) and whether about 40% of its letters are vowels (15%). The Caesar brute-force decrypter and the cipher detector use it to rank candidate decryptions.";

    return (
        <div className="analysis-layout">
            <InfoPanel text={infoPanelText} />

            <TextBox
                title="Text"
                value={text}
                placeholder="Enter text or a candidate decryption..."
                onChange={setText}
            />

            <AnalysisResult
                title="English Score"
                score={hasResults ? result.overallScore : undefined}
                description={hasResults ? describeScore(result.overallScore) : "Enter at least four letters to score the text."}
            >
                {hasResults && (
                    <ScoreGauge
                        value={result.overallScore}
                        bands={[
                            { upTo: 40, label: "Not English" },
                            { upTo: 70, label: "Partly English" },
                            { upTo: 100, label: "English" },
                        ]}
                    />
                )}
            </AnalysisResult>

            {hasResults && (
                <section>
                    <ToolHeader title="Score Breakdown (points out of weight)" />
                    <BarChart
                        ariaLabel="Points contributed by each measure"
                        maxValue={60}
                        items={components.map(c => ({
                            label: c.label,
                            value: c.value * c.weight,
                            displayValue: `${(c.value * c.weight).toFixed(1)} / ${c.weight}`,
                        }))}
                    />
                    <NoticeBox text="A transposition cipher keeps English letter frequencies and vowels but scrambles the order, so it scores well on chi-squared and vowels but poorly on quadgrams." />
                </section>
            )}
        </div>
    );
}

export default EnglishScore;
