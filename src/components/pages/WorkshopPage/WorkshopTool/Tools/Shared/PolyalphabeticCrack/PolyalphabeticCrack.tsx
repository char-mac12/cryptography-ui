import { useMemo, useState } from 'react';
import ToolHeader from '../../../../../Shared/ToolHeader/ToolHeader';
import { crackPolyalphabetic, keyLengthScores, type Polyalphabetic } from '../../../../../../../cryptography/solvers/crackers';
import { ENGLISH_IC, RANDOM_IC } from '../../../../../../../cryptography/analysis/friedman';
import '../toolLayout.css';
import './PolyalphabeticCrack.css';

type Props = {
    ciphertext: string;
    kind: Polyalphabetic;
    onUse: (key: string) => void;
};

/** Too little text gives meaningless statistics. */
const MIN_LETTERS = 30;

/**
 * Cracks Vigenère or Beaufort step by step: find the key length from the
 * column index of coincidence, then solve each column with chi-squared.
 */
function PolyalphabeticCrack({ ciphertext, kind, onUse }: Props) {
    const [chosenLength, setChosenLength] = useState<number | null>(null);
    const letterCount = ciphertext.replace(/[^a-z]/gi, '').length;
    const enough = letterCount >= MIN_LETTERS;

    const scores = useMemo(() => enough ? keyLengthScores(ciphertext, 12) : [], [ciphertext, enough]);
    const automatic = useMemo(() => enough ? crackPolyalphabetic(ciphertext, kind) : null, [ciphertext, kind, enough]);
    const length = chosenLength !== null && scores.some(score => score.length === chosenLength) ? chosenLength : automatic?.keyLength ?? null;
    const result = useMemo(
        () => enough && length !== null ? (length === automatic?.keyLength ? automatic : crackPolyalphabetic(ciphertext, kind, length)) : null,
        [ciphertext, kind, length, automatic, enough],
    );

    // Bars run from random text (the bottom) to the higher of English and the best column (full height).
    // Starting at zero would squash every bar into the top quarter, where the differences don't show.
    const top = Math.max(ENGLISH_IC, ...scores.map(score => score.ic)) + 0.004;
    const height = (ic: number) => Math.max(0, ((ic - RANDOM_IC) / (top - RANDOM_IC)) * 100);
    const reverse = kind === 'beaufort' ? ' (Beaufort reverses the shift: plain = key − cipher)' : '';

    return (
        <section className="tool-section poly-crack" aria-label="Crack It">
            <ToolHeader title="Crack It" />
            <p className="tool-muted">
                The keyword repeats, so every key-length-th letter is shifted by the same amount. Find the key length, then each column is just a Caesar cipher{reverse}.
            </p>

            {!enough ? (
                <p className="tool-muted">Enter at least {MIN_LETTERS} letters of ciphertext (more is better) to crack it.</p>
            ) : result && (
                <>
                    <h3 className="poly-step">1. Key length</h3>
                    <p className="tool-muted">Split the text into columns for each possible key length. When the length is right, each column is ordinary shifted English, so its index of coincidence jumps towards English ({ENGLISH_IC.toFixed(3)}). Multiples of the real length score well too, so the shortest high bar is the best guess. Click a bar to try another length.</p>
                    <p className="tool-muted poly-scale-note">The scale starts at {RANDOM_IC.toFixed(3)}, what random letters score, not at zero, so that the differences show up.</p>
                    <div className="poly-chart">
                    <div className="poly-axis" aria-hidden="true">
                        <span style={{ bottom: `${height(ENGLISH_IC)}%` }}>{ENGLISH_IC.toFixed(3)}</span>
                        <span style={{ bottom: `${height((ENGLISH_IC + RANDOM_IC) / 2)}%` }}>{((ENGLISH_IC + RANDOM_IC) / 2).toFixed(3)}</span>
                        <span style={{ bottom: '0%' }}>{RANDOM_IC.toFixed(3)}</span>
                    </div>
                    <div className="poly-lengths" role="group" aria-label="Key length">
                        {scores.map(score => (
                            <button
                                key={score.length}
                                type="button"
                                className={score.length === result.keyLength ? 'poly-length chosen' : 'poly-length'}
                                aria-pressed={score.length === result.keyLength}
                                aria-label={`Key length ${score.length}, column IC ${score.ic.toFixed(3)}`}
                                title={`Key length ${score.length}: column IC ${score.ic.toFixed(3)}`}
                                onClick={() => setChosenLength(score.length)}
                            >
                                <span className="poly-plot" aria-hidden="true">
                                    <span className="poly-bar" style={{ height: `${height(score.ic)}%` }}>
                                        {/* Drawn by CSS from data-value, so it isn't part of the button's visible text, which must match its label. */}
                                        <span className="poly-value" data-value={score.ic.toFixed(3).slice(1)} />
                                    </span>
                                </span>
                                <span className="poly-length-label">{score.length}</span>
                            </button>
                        ))}
                        <span className="poly-english" style={{ top: `calc(var(--poly-plot-height) * ${1 - height(ENGLISH_IC) / 100})` }} aria-hidden="true">English</span>
                    </div>
                    </div>

                    <h3 className="poly-step">2. Solve each column</h3>
                    <p className="tool-muted">For each column, try all 26 shifts and keep the one whose letter counts are closest to English (lowest chi-squared). That shift is one letter of the key.</p>
                    <div className="poly-columns" tabIndex={0} role="region" aria-label="Key letter for each column">
                        {result.columns.map((column, index) => (
                            <div key={index} className="poly-column">
                                <span className="poly-column-number">{index + 1}</span>
                                <span className="poly-column-letter">{column.letter}</span>
                                <span className="poly-column-chi">χ² {column.chi.toFixed(0)}</span>
                            </div>
                        ))}
                    </div>

                    <h3 className="poly-step">3. Read it</h3>
                    <p className="poly-preview">{result.decryption.slice(0, 220)}{result.decryption.length > 220 ? '…' : ''}</p>
                    <div className="poly-actions">
                        <button type="button" className="tool-button" onClick={() => onUse(result.key)}>Use key {result.key}</button>
                        <span className="tool-muted">English score {result.score.toFixed(0)}/100{result.score < 50 ? ': not readable yet, so try another key length' : ''}</span>
                    </div>
                </>
            )}
        </section>
    );
}

export default PolyalphabeticCrack;
