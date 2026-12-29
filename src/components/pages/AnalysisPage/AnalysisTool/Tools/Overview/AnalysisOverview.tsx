import type { ReactNode } from 'react';
import { Link } from 'react-router-dom';
import TextBox from '../../../../Shared/ToolTextArea/TextBox/TextBox';
import InfoPanel from '../../../../Shared/InfoPanel/InfoPanel';
import { useHandoff, handoffState } from '../../../../Shared/handoff';
import { usePersistentState } from '../../../../Shared/usePersistentState';
import { useDetection } from '../../../../DetectorPage/useDetection';
import { calculateIndexOfCoincidence } from '../../../../../../cryptography/analysis/indexOfCoincidence';
import { calculateChiSquared } from '../../../../../../cryptography/analysis/chiSquared';
import { calculateEntropy } from '../../../../../../cryptography/analysis/entropy';
import { calculateEnglishScore } from '../../../../../../cryptography/analysis/englishScore';
import { friedmanKeyLengthEstimate, friedmanTest, likelyKeyLengthFromColumns } from '../../../../../../cryptography/analysis/friedman';
import { kasiskiReport } from '../../../../../../cryptography/analysis/kasiski';
import { nGramFrequencies } from '../../../../../../cryptography/analysis/nGrams';
import { normaliseText } from '../../../../../../cryptography/utils/textNormaliser';
import './AnalysisOverview.css';

const ENGLISH_IC = 0.0667;
const RANDOM_IC = 0.0385;
/** Key-length measures need enough letters to mean anything. */
const MIN_LETTERS_FOR_KEY_LENGTH = 40;

function topGrams(letters: string, n: number, count: number) {
    return Object.entries(nGramFrequencies(letters, n))
        .sort((a, b) => b[1] - a[1])
        .slice(0, count)
        .filter(([, frequency]) => frequency > 1);
}

function Card({ id, title, text, value, children }: { id: string; title: string; text: string; value: ReactNode; children?: ReactNode }) {
    return (
        <Link className="overview-card" to={`/analysis/${id}`} state={handoffState(id, text)}>
            <span className="overview-card-title">{title}</span>
            <span className="overview-card-value">{value}</span>
            {children && <span className="overview-card-note">{children}</span>}
            <span className="overview-card-open" aria-hidden="true">Open →</span>
        </Link>
    );
}

/** One ciphertext, every analysis at a glance, each linking to its full page. */
function AnalysisOverview() {
    const [text, setText] = usePersistentState("analysis.overview.text", "");
    useHandoff("overview", handoff => setText(handoff.text));
    const detection = useDetection(text);

    const letters = normaliseText(text);
    const hasText = letters.length > 0;

    const ic = calculateIndexOfCoincidence(letters).score;
    const englishLikeIC = Math.abs(ic - ENGLISH_IC) < Math.abs(ic - RANDOM_IC);
    const icVerdict = englishLikeIC
        ? 'Close to English (0.067): likely a transposition or monoalphabetic cipher'
        : 'Close to random (0.038): likely polyalphabetic or random';

    const englishScore = hasText ? calculateEnglishScore(letters) : 0;

    const longEnough = letters.length >= MIN_LETTERS_FOR_KEY_LENGTH;
    // A repeating key only makes sense when the IC looks polyalphabetic.
    const showKeyLength = longEnough && !englishLikeIC;
    const friedman = longEnough ? friedmanKeyLengthEstimate(letters) : null;
    const columns = longEnough ? likelyKeyLengthFromColumns(friedmanTest(letters, 12)) : null;
    const kasiski = longEnough ? kasiskiReport(letters).likelyKeyLengths.slice(0, 3) : [];

    const bigrams = topGrams(letters, 2, 5);
    const trigrams = topGrams(letters, 3, 3);
    const best = detection.result.predictions[0];

    return (
        <div className="analysis-overview">
            <InfoPanel text="Every analysis on one ciphertext at once. Each card is a quick summary: open it for the full page, with your text already filled in." />

            <TextBox title="Ciphertext" value={text} placeholder="Paste ciphertext..." onChange={setText} readOnly={false} />

            {!hasText ? (
                <p className="overview-empty">Paste some ciphertext to see every analysis at once.</p>
            ) : (
                <>
                    {best && (
                        <div className="overview-guess" aria-live="polite">
                            <span>Detector's best guess</span>
                            <strong>{best.cipher}</strong>
                            <span className="overview-guess-confidence">{best.confidence}%</span>
                            <Link to="/detector" state={handoffState('detector', text)}>Open in Detector →</Link>
                        </div>
                    )}

                    <div className="overview-grid">
                        <Card id="text-statistics" title="Letters" text={text} value={letters.length}>
                            {text.length} characters in total
                        </Card>
                        <Card id="index-of-coincidence" title="Index of Coincidence" text={text} value={ic.toFixed(4)}>
                            {icVerdict}
                        </Card>
                        <Card id="english-score" title="English Score" text={text} value={`${Math.round(englishScore)} / 100`}>
                            {englishScore >= 60 ? 'Reads like English' : englishScore >= 35 ? 'Some English-like features' : 'Not like English'}
                        </Card>
                        <Card id="chi-squared" title="Chi-Squared" text={text} value={Math.round(calculateChiSquared(letters))}>
                            Lower means letter counts closer to English
                        </Card>
                        <Card id="entropy" title="Entropy" text={text} value={`${calculateEntropy(letters).toFixed(2)} bits`}>
                            English is about 4.2; random letters about 4.7
                        </Card>
                        <Card
                            id="friedman-test"
                            title="Key length"
                            text={text}
                            value={showKeyLength ? columns ?? '–' : '–'}
                        >
                            {!longEnough
                                ? `Needs at least ${MIN_LETTERS_FOR_KEY_LENGTH} letters`
                                : englishLikeIC
                                ? 'The IC looks monoalphabetic, so there is probably no repeating key'
                                : <>Column IC suggests {columns ?? 'none'}{friedman ? `; Friedman's formula ≈ ${friedman.toFixed(1)}` : ''}{kasiski.length ? `; Kasiski: ${kasiski.join(', ')}` : ''}</>}
                        </Card>
                        <Card
                            id="n-gram-analysis"
                            title="N-grams"
                            text={text}
                            value={bigrams.length ? bigrams.map(([gram]) => gram).join(' ') : '–'}
                        >
                            {trigrams.length ? `Top trigrams: ${trigrams.map(([gram]) => gram).join(', ')}` : 'No repeated trigrams yet'}
                        </Card>
                    </div>
                </>
            )}
        </div>
    );
}

export default AnalysisOverview;
