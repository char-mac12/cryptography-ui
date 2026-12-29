import { useState } from 'react';
import CrackPanel, { type CrackRow } from '../../Shared/CrackPanel/CrackPanel';
import { solveColumnar } from '../../../../../../../cryptography/solvers/columnarSolver';
import { calculateEnglishScore } from '../../../../../../../cryptography/analysis/englishScore';

type Result = { forText: string; rows: CrackRow[]; keywords: Record<string, string> };

/** Breaks a columnar transposition on request: every column order up to 8 columns, hill climbing above. */
function ColumnarSolverPanel({ ciphertext, onUse }: { ciphertext: string; onUse: (keyword: string) => void }) {
    const [result, setResult] = useState<Result | null>(null);
    const [running, setRunning] = useState(false);
    const letters = ciphertext.replace(/[^a-z]/gi, '').length;
    const current = result?.forText === ciphertext ? result : null;

    const solve = () => {
        setRunning(true);
        // Let "Solving…" paint first: trying every order of 8 columns takes a moment.
        setTimeout(() => {
            const solution = solveColumnar(ciphertext, { maxColumns: 10 });
            const keywords: Record<string, string> = {};
            const rows = solution.byLength.map(entry => {
                keywords[String(entry.columns)] = entry.keyword;
                return { id: String(entry.columns), label: `${entry.columns} columns (${entry.keyword})`, text: entry.plaintext.slice(0, 300), score: calculateEnglishScore(entry.plaintext.slice(0, 300)) };
            }).sort((a, b) => b.score - a.score);
            setResult({ forText: ciphertext, rows, keywords });
            setRunning(false);
        }, 0);
    };

    return (
        <CrackPanel
            explanation="For each keyword length, the solver tries every order of the columns (all 40,320 for 8 columns), and hill-climbs for longer keywords, keeping the order that reads most like English. The keyword shown is one that gives that order: any word whose letters sort the same way works."
            rows={current?.rows ?? []}
            onUse={id => current && onUse(current.keywords[id])}
            emptyText={letters < 8 ? 'Enter some ciphertext to solve it.' : result ? 'The ciphertext changed: solve again.' : 'Press Solve to try every column order.'}
            initialCount={5}
            actions={letters >= 8 && (
                <div className="tool-settings">
                    <button type="button" className="tool-button" onClick={solve} disabled={running}>{running ? 'Solving…' : current ? 'Solve again' : 'Solve'}</button>
                </div>
            )}
        />
    );
}

export default ColumnarSolverPanel;
