import TextBox from '../../../../Shared/ToolTextArea/TextBox/TextBox';
import './IndexOfCoincidence.css';
import ToolHeader from '../../../../Shared/ToolHeader/ToolHeader';
import InfoPanel from '../../../../Shared/InfoPanel/InfoPanel';
import { BlockMath } from 'react-katex';
import 'katex/dist/katex.min.css';
import { calculateIndexOfCoincidence } from '../../../../../../cryptography/analysis/indexOfCoincidence';
import FrequencyChart from '../../../../WorkshopPage/WorkshopTool/CipherShared/FrequencySection/FrequencyChart/FrequencyChart';
import { useHandoff } from '../../../../Shared/handoff';
import { usePersistentState } from '../../../../Shared/usePersistentState';
import AnalysisResult from '../Shared/AnalysisResult/AnalysisResult';

function IndexOfCoincidence() {
    const [text, setText] = usePersistentState("analysis.index-of-coincidence.text", "");
    useHandoff("index-of-coincidence", handoff => setText(handoff.text));

    const hasText = text.trim().length > 0;
    const result = calculateIndexOfCoincidence(text);

    const infoPanelText = "The Index of Coincidence (IC) measures how likely two randomly selected letters are to be the same. It can help identify patterns in ciphertext and distinguish between different types of classical ciphers."

    return (
        <div className="index-of-coincidence">
            <InfoPanel text={infoPanelText} />

            <div className="chi-squared-equation">
                <BlockMath math={String.raw`IC = \frac{\sum_{i=A}^{Z} f_i (f_i - 1)}{N (N - 1)}`} />
            </div>

            <TextBox
                title="Ciphertext"
                value={text}
                placeholder="Enter ciphertext..."
                onChange={setText}
                readOnly={false}
            />

            <AnalysisResult
                title="Index of Coincidence"
                score={hasText ? result.score : undefined}
                description={
                    hasText
                        ? "Values around 0.066 are typical of English text, while values around 0.038 indicate a more random or uniform distribution. Higher values suggest stronger letter-frequency patterns, while lower values suggest a more uniform distribution."
                        : "Enter ciphertext to calculate the index of coincidence."
                }
            >
                {hasText && (
                    <div className="analysis-statistics">
                        <div>
                            <span>Letters analysed: </span>
                            <strong>{result.letterCount}</strong>
                        </div>
                    </div>
                )}
            </AnalysisResult>

            {hasText && (
                <div className="index-of-coincidence-frequency">
                    <ToolHeader title="Letter Frequencies" />

                    <FrequencyChart
                        title=""
                        text={text}
                    />
                </div>
            )}
        </div>
    );
}

export default IndexOfCoincidence;