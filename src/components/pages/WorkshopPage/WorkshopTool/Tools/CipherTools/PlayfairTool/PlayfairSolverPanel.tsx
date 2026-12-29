import ToolHeader from '../../../../../Shared/ToolHeader/ToolHeader';
import LetterSquare from '../../Shared/LetterSquare/LetterSquare';
import { usePlayfairSolve } from '../../../../../Shared/usePlayfairSolve';
import '../../Shared/toolLayout.css';

/** Below this, Playfair solving is unreliable. */
const COMFORTABLE_LETTERS = 300;

/**
 * Searches for the Playfair key square on request (simulated annealing in a
 * worker), then offers the square as the tool's keyword. Keyed by the
 * ciphertext in the parent, so new text starts afresh.
 */
function PlayfairSolverPanel({ ciphertext, onUse }: { ciphertext: string; onUse: (square: string) => void }) {
    const { state, start, cancel } = usePlayfairSolve(ciphertext);
    const letters = ciphertext.replace(/[^a-z]/gi, '').length;
    const best = state.status === 'idle' ? undefined : state.best;

    return (
        <section className="tool-section" aria-label="Crack It">
            <ToolHeader title="Crack It" />
            <p className="tool-muted">
                A Playfair key is a 5×5 square: about 6 × 10²⁴ possibilities. The solver uses simulated annealing: it keeps making small changes to the square (swapping letters, rows or columns), always accepting improvements and sometimes accepting worse squares early on, so it can climb out of dead ends. It takes a few seconds{letters < COMFORTABLE_LETTERS ? `, and works best with ${COMFORTABLE_LETTERS}+ letters (this has ${letters})` : ''}.
            </p>

            {letters < 20 ? (
                <p className="tool-muted">Enter a paragraph of ciphertext to solve it.</p>
            ) : (
                <div className="tool-settings">
                    {state.status === 'running' ? (
                        <>
                            <div className="playfair-progress" role="progressbar" aria-label="Solving progress" aria-valuemin={0} aria-valuemax={100} aria-valuenow={Math.round(state.progress * 100)}>
                                <div style={{ width: `${Math.round(state.progress * 100)}%` }} />
                            </div>
                            <button type="button" className="tool-button" onClick={cancel}>Cancel</button>
                        </>
                    ) : (
                        <button type="button" className="tool-button" onClick={start}>{state.status === 'done' ? 'Try again' : 'Solve'}</button>
                    )}
                </div>
            )}

            {best && (
                <div className="playfair-solution" role="status">
                    <p className="tool-muted">
                        {state.status === 'running' ? 'Best so far…' : state.status === 'done' && state.solved ? 'Solved: this reads as English.' : 'Best attempt, not solved: try again, or use a longer text.'}
                    </p>
                    <div className="playfair-solution-body">
                        <LetterSquare rows={best.square.match(/.{5}/g)!.map(row => [...row])} caption="Recovered key square" />
                        <p className="playfair-solution-text">{best.plaintext.slice(0, 240)}{best.plaintext.length > 240 ? '…' : ''}</p>
                    </div>
                    {state.status === 'done' && (
                        <div className="tool-settings">
                            <button type="button" className="tool-button" onClick={() => onUse(best.square)}>Use this square</button>
                            <span className="tool-muted">Squares whose rows or columns are rotated encrypt identically, so the square found may look shifted from the original.</span>
                        </div>
                    )}
                </div>
            )}
        </section>
    );
}

export default PlayfairSolverPanel;
