import { useState } from 'react';
import CrackPanel from '../../Shared/CrackPanel/CrackPanel';
import { crackHill, crackHillWithCrib, type HillCrack } from '../../../../../../../cryptography/solvers/crackers';

type Result = { forText: string; how: string; candidates: HillCrack[] };

/** Ciphertext-only (row by row) and known-word attacks on the Hill cipher. */
function HillCrackPanel({ ciphertext, onUse }: { ciphertext: string; onUse: (key: string) => void }) {
    const [crib, setCrib] = useState('');
    const [result, setResult] = useState<Result | null>(null);
    const [running, setRunning] = useState(false);
    const letters = ciphertext.replace(/[^a-z]/gi, '').length;
    const current = result?.forText === ciphertext ? result : null;

    const run = (how: string, attack: () => HillCrack[]) => {
        setRunning(true);
        // Let the button state paint first: the 3×3 search takes a moment.
        setTimeout(() => {
            setResult({ forText: ciphertext, how, candidates: attack() });
            setRunning(false);
        }, 0);
    };

    const cribLetters = crib.replace(/[^a-z]/gi, '').length;
    const empty = letters < 24
        ? 'Enter a few lines of ciphertext to crack it.'
        : current
            ? (current.how === 'crib' ? `“${crib}” doesn't fit anywhere with a 2×2 key: try another word you expect in the message.` : 'Nothing readable found: the text may be too short.')
            : 'Choose an attack above.';

    return (
        <CrackPanel
            explanation="Each row of the decryption matrix makes every second (or third) plaintext letter by itself, so the rows can be found one at a time: try every possible row (676 for 2×2, 17,576 for 3×3), keep those whose letters have English-like frequencies, then combine the best into whole keys. If you know a word in the message, a 2×2 key falls out of just two of its blocks by solving the matrix equation."
            rows={(current?.candidates ?? []).map(candidate => ({ id: candidate.key, label: candidate.key, text: candidate.plaintext.slice(0, 300), score: candidate.score }))}
            onUse={onUse}
            emptyText={empty}
            initialCount={5}
            actions={letters >= 24 && (
                <div className="tool-settings">
                    <button type="button" className="tool-button" disabled={running} onClick={() => run('2', () => crackHill(ciphertext, 2))}>Solve 2×2</button>
                    <button type="button" className="tool-button" disabled={running} onClick={() => run('3', () => crackHill(ciphertext, 3))}>Solve 3×3</button>
                    <label className="tool-muted">
                        Known word{' '}
                        <input className="keyword-input" value={crib} onChange={event => setCrib(event.target.value)} placeholder="e.g. ATTACK" aria-label="Known word" />
                    </label>
                    <button type="button" className="tool-button" disabled={running || cribLetters < 5} onClick={() => run('crib', () => crackHillWithCrib(ciphertext, crib))}>Use known word</button>
                    {running && <span className="tool-muted" role="status">Searching…</span>}
                </div>
            )}
        />
    );
}

export default HillCrackPanel;
