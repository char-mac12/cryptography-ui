import BlockMath from '../../../../Shared/BlockMath/BlockMath';
import TextBox from '../../../../Shared/ToolTextArea/TextBox/TextBox';
import ToolHeader from '../../../../Shared/ToolHeader/ToolHeader';
import InfoPanel from '../../../../Shared/InfoPanel/InfoPanel';
import NoticeBox from '../../../../WorkshopPage/WorkshopTool/Shared/NoticeBox/NoticeBox';
import ParameterSelect from '../../../../WorkshopPage/WorkshopTool/Shared/ParameterSelect/ParameterSelect';
import AnalysisResult from '../Shared/AnalysisResult/AnalysisResult';
import BarChart from '../Shared/BarChart/BarChart';
import StatGrid from '../Shared/StatGrid/StatGrid';
import {
    ENGLISH_IC,
    friedmanKeyLengthEstimate,
    friedmanTest,
    likelyKeyLengthFromColumns,
} from '../../../../../../cryptography/analysis/friedman';
import { calculateIndexOfCoincidence } from '../../../../../../cryptography/analysis/indexOfCoincidence';
import { useHandoff } from '../../../../Shared/handoff';
import { usePersistentState } from '../../../../Shared/usePersistentState';
import { useAnalysisText } from '../../../analysisText';
import '../Shared/analysisLayout.css';

function FriedmanTest() {
    const [text, setText] = useAnalysisText();
    useHandoff("friedman-test", handoff => setText(handoff.text));
    const [maxKeyLength, setMaxKeyLength] = usePersistentState("analysis.friedman-test.maxKeyLength", "12");

    const ic = calculateIndexOfCoincidence(text);
    const hasText = ic.letterCount >= 2;

    const estimate = friedmanKeyLengthEstimate(text);
    const columnICs = hasText ? friedmanTest(text, Number(maxKeyLength)) : {};
    const likely = likelyKeyLengthFromColumns(columnICs);

    const infoPanelText = "The Friedman test uses the index of coincidence (IC) to estimate the key length of a polyalphabetic cipher such as Vigenère. English text has an IC of about 0.067 and random text about 0.038; the more alphabets a cipher uses, the closer its IC gets to random. The formula gives a rough key length, and splitting the text into columns confirms it: when the guess is right, each column was shifted by one key letter and looks like English again.";

    return (
        <div className="analysis-layout">
            <InfoPanel text={infoPanelText} />

            <BlockMath math={String.raw`k \approx \frac{(\kappa_p - \kappa_r)\,N}{(N - 1)\,IC - \kappa_r N + \kappa_p}`} />
            <NoticeBox text="κp ≈ 0.067 is the IC of English, κr ≈ 0.038 is the IC of random letters, N is the number of letters and IC is the index of coincidence of the ciphertext." />

            <div className="analysis-controls">
                <ParameterSelect
                    name="Max key length"
                    value={maxKeyLength}
                    onChange={setMaxKeyLength}
                    options={["8", "12", "16", "20"].map(n => ({ value: n, label: n }))}
                />
            </div>

            <TextBox
                title="Ciphertext"
                value={text}
                placeholder="Enter ciphertext..."
                onChange={setText}
            />

            <AnalysisResult
                title="Estimated Key Length"
                score={undefined}
                description={
                    !hasText
                        ? "Enter ciphertext to estimate the key length."
                        : likely === 1
                            ? "The text already looks like a single alphabet: it is probably plaintext or a monoalphabetic cipher (Caesar, Atbash, Affine, substitution)."
                            : `Splitting the text into ${likely} columns makes it look most like English, so the key is probably ${likely} letters long.`
                }
            >
                {hasText && (
                    <>
                        {likely !== null && <div className="analysis-score analysis-highlight">{likely}</div>}
                        <StatGrid items={[
                            { label: "Index of coincidence", value: ic.score.toFixed(4) },
                            { label: "Friedman formula", value: estimate === null ? "n/a" : estimate.toFixed(2) },
                            { label: "Letters analysed", value: ic.letterCount },
                        ]} />
                    </>
                )}
            </AnalysisResult>

            {hasText && (
                <section>
                    <ToolHeader title="Average Column IC by Key Length" />
                    <BarChart
                        ariaLabel="Average index of coincidence of the columns for each key length"
                        reference={{ value: ENGLISH_IC, label: "English IC" }}
                        items={Object.entries(columnICs).map(([length, value]) => ({
                            label: length,
                            value,
                            displayValue: value.toFixed(4),
                            highlight: Number(length) === likely,
                        }))}
                    />
                    <NoticeBox text="The correct key length and its multiples all reach the English line. Pick the shortest one. With short ciphertexts each column has few letters, so the values are noisy." />
                </section>
            )}
        </div>
    );
}

export default FriedmanTest;
