import TextBox from '../../../../Shared/ToolTextArea/TextBox/TextBox';
import ToolHeader from '../../../../Shared/ToolHeader/ToolHeader';
import InfoPanel from '../../../../Shared/InfoPanel/InfoPanel';
import NoticeBox from '../../../../WorkshopPage/WorkshopTool/Shared/NoticeBox/NoticeBox';
import BarChart from '../Shared/BarChart/BarChart';
import StatGrid from '../Shared/StatGrid/StatGrid';
import FrequencyChart from '../../../../WorkshopPage/WorkshopTool/CipherShared/FrequencySection/FrequencyChart/FrequencyChart';
import { calculateVowelRatio, countWords, getTextStatistics } from '../../../../../../cryptography/analysis/textStatistics';
import { useHandoff } from '../../../../Shared/handoff';
import { usePersistentState } from '../../../../Shared/usePersistentState';
import '../Shared/analysisLayout.css';

function percent(part: number, whole: number) {
    return whole === 0 ? "0%" : `${((part / whole) * 100).toFixed(1)}%`;
}

/** Character-set patterns that point to a specific encoding. */
function encodingHints(text: string): string[] {
    const compact = text.replace(/\s+/g, "");
    if (compact.length === 0) return [];

    const hints: string[] = [];
    if (/^[.\-/]+$/.test(compact)) hints.push("Only dots, dashes and slashes: this looks like Morse code.");
    if (/^[01]+$/.test(compact)) hints.push("Only 0s and 1s: this looks like binary.");
    else if (/^[1-5]+$/.test(compact)) hints.push("Only the digits 1–5: this could be a Polybius square or tap code.");
    if (/^[ABab]+$/.test(compact) && compact.length >= 5) hints.push("Only A and B: this looks like Bacon's cipher.");
    if (/^[A-Za-z0-9+/]+={0,2}$/.test(compact) && compact.length % 4 === 0 && /[0-9+/=]/.test(compact) && /[a-z]/.test(compact) && /[A-Z]/.test(compact)) {
        hints.push("Mixed case letters, digits and + / = padding: this could be Base64.");
    }
    return hints;
}

function TextStatistics() {
    const [text, setText] = usePersistentState("analysis.text-statistics.text", "");
    useHandoff("text-statistics", handoff => setText(handoff.text));

    const stats = getTextStatistics(text);
    const hasText = stats.length > 0;
    const words = countWords(text);
    const vowelRatio = calculateVowelRatio(text);
    const uniqueCharacters = new Set(text).size;
    const hints = encodingHints(text);

    const composition = [
        { label: "Letters", value: stats.letters },
        { label: "Digits", value: stats.digits },
        { label: "Whitespace", value: stats.spaces },
        { label: "Punctuation", value: stats.punctuation },
    ];

    const infoPanelText = "Basic statistics are the first thing to check with an unknown ciphertext. The character set alone often gives the cipher away: only dots and dashes means Morse, only A and B means Bacon, digits 1 to 5 suggest a Polybius square. Preserved spaces and punctuation suggest a classical cipher that only changes letters, and a vowel ratio near 40% suggests a transposition cipher, which keeps the original letters.";

    return (
        <div className="analysis-layout">
            <InfoPanel text={infoPanelText} />

            <TextBox
                title="Text"
                value={text}
                placeholder="Enter text or ciphertext..."
                onChange={setText}
            />

            {!hasText && <p>Enter some text to see its statistics.</p>}

            {hasText && (
                <>
                    <StatGrid items={[
                        { label: "Characters", value: stats.length },
                        { label: "Words", value: words },
                        { label: "Letters", value: stats.letters, detail: percent(stats.letters, stats.length) },
                        { label: "Digits", value: stats.digits, detail: percent(stats.digits, stats.length) },
                        { label: "Whitespace", value: stats.spaces, detail: percent(stats.spaces, stats.length) },
                        { label: "Punctuation", value: stats.punctuation, detail: percent(stats.punctuation, stats.length) },
                        { label: "Uppercase", value: stats.uppercase, detail: percent(stats.uppercase, stats.letters) },
                        { label: "Lowercase", value: stats.lowercase, detail: percent(stats.lowercase, stats.letters) },
                        { label: "Unique letters", value: stats.uniqueLetters.length, detail: "of 26" },
                        { label: "Unique characters", value: uniqueCharacters },
                        { label: "Vowel ratio", value: stats.letters ? `${(vowelRatio * 100).toFixed(1)}%` : "n/a", detail: "English ≈ 40%" },
                    ]} />

                    {hints.map(hint => <NoticeBox key={hint} text={hint} />)}

                    <section>
                        <ToolHeader title="Character Composition" />
                        <BarChart
                            ariaLabel="Share of letters, digits, whitespace and punctuation"
                            maxValue={stats.length}
                            items={composition.map(c => ({
                                label: c.label,
                                value: c.value,
                                displayValue: percent(c.value, stats.length),
                            }))}
                        />
                    </section>

                    {stats.letters > 0 && (
                        <section>
                            <ToolHeader title="Letter Frequencies" />
                            <FrequencyChart title="" text={text} />
                        </section>
                    )}
                </>
            )}
        </div>
    );
}

export default TextStatistics;
