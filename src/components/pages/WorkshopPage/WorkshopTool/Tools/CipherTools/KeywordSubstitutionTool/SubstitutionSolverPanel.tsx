import { useState } from 'react';
import ToolHeader from '../../../../../Shared/ToolHeader/ToolHeader';
import { solveSubstitution } from '../../../../../../../cryptography/solvers/substitutionSolver';
import { cipherAlphabetFromSolution, keywordForAlphabet } from '../../../../../../../cryptography/solvers/crackers';
import { decryptSubstitution } from '../../../../../../../cryptography/ciphers/substitution';

const PLAIN = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';
/** Below this the solver often settles on near-English nonsense. */
const COMFORTABLE_LETTERS = 100;

type Result = { forText: string; alphabet: string; keyword: string; preview: string; pinned: Set<string> };

/** Hill-climbs to a key alphabet on request and offers its keyword. */
function SubstitutionSolverPanel({ ciphertext, onUse }: { ciphertext: string; onUse: (keyword: string) => void }) {
    const [result, setResult] = useState<Result | null>(null);
    const [running, setRunning] = useState(false);
    const letters = ciphertext.replace(/[^a-z]/gi, '');
    const stale = result !== null && result.forText !== ciphertext;

    const solve = () => {
        setRunning(true);
        // Let the "Solving…" state paint before the (sub-second) solve.
        setTimeout(() => {
            const solution = solveSubstitution(ciphertext);
            const alphabet = cipherAlphabetFromSolution(solution.key);
            const present = new Set(letters.toUpperCase());
            setResult({
                forText: ciphertext,
                alphabet,
                keyword: keywordForAlphabet(alphabet),
                preview: decryptSubstitution(ciphertext, alphabet).slice(0, 240),
                // Plain letters whose cipher letter actually appears in the text.
                pinned: new Set([...PLAIN].filter((_, i) => present.has(alphabet[i]))),
            });
            setRunning(false);
        }, 0);
    };

    return (
        <section className="tool-section" aria-label="Crack It">
            <ToolHeader title="Crack It" />
            <p className="tool-muted">
                There are 26! (about 4 × 10²⁶) possible alphabets, far too many to try. Instead the solver starts from a frequency-analysis guess and keeps swapping pairs of letters whenever the result looks more like English (scored on four-letter sequences), restarting from small changes to escape dead ends.
            </p>
            {letters.length < 20 ? (
                <p className="tool-muted">Enter a paragraph of ciphertext to solve it.</p>
            ) : (
                <div className="tool-settings">
                    <button type="button" className="tool-button" onClick={solve} disabled={running}>{running ? 'Solving…' : result ? 'Solve again' : 'Solve'}</button>
                    {letters.length < COMFORTABLE_LETTERS && <span className="tool-muted">Short texts may not solve: {COMFORTABLE_LETTERS}+ letters works best.</span>}
                </div>
            )}
            {result && (
                <div className={stale ? 'substitution-solution stale' : 'substitution-solution'} role="status">
                    {stale && <p className="tool-muted">The ciphertext changed since this was solved.</p>}
                    <div className="substitution-alphabets" tabIndex={0} role="region" aria-label="Recovered alphabet (scrolls sideways)">
                        <table>
                            <tbody>
                                <tr><th scope="row">Plain</th>{[...PLAIN].map(letter => <td key={letter}>{letter}</td>)}</tr>
                                <tr>
                                    <th scope="row">Cipher</th>
                                    {[...result.alphabet].map((letter, i) => <td key={letter} className={result.pinned.has(PLAIN[i]) ? 'pinned' : 'guessed'}>{letter}</td>)}
                                </tr>
                            </tbody>
                        </table>
                    </div>
                    <p className="tool-muted">Highlighted letters were worked out from the text; faded ones never appear in it, so they're filled in alphabetically.</p>
                    <p className="substitution-preview">{result.preview}{result.preview.length >= 240 ? '…' : ''}</p>
                    <div className="tool-settings">
                        <button type="button" className="tool-button" onClick={() => onUse(result.keyword)}>Use keyword {result.keyword.length > 12 ? `${result.keyword.slice(0, 12)}…` : result.keyword}</button>
                    </div>
                </div>
            )}
        </section>
    );
}

export default SubstitutionSolverPanel;
