import { useState, type ReactNode } from 'react';
import ToolHeader from '../../../../../Shared/ToolHeader/ToolHeader';
import '../toolLayout.css';
import './CrackPanel.css';

export interface CrackRow {
    /** Stable id for the row, e.g. "5,8". */
    id: string;
    /** How the key is shown, e.g. "a = 5, b = 8". */
    label: string;
    text: string;
    score: number;
}

type Props = {
    title?: string;
    /** How the attack works, in a sentence or two. */
    explanation: ReactNode;
    rows: CrackRow[];
    onUse: (id: string) => void;
    /** Shown before there's any ciphertext. */
    emptyText?: string;
    /** Rows shown before "Show more". */
    initialCount?: number;
    /** Controls shown under the explanation, e.g. a Solve button for slow attacks. */
    actions?: ReactNode;
};

/**
 * A ranked list of candidate keys for a cipher, best English first, with
 * a button to load each one into the tool.
 */
function CrackPanel({ title = 'Crack It', explanation, rows, onUse, emptyText = 'Enter ciphertext to try every key.', initialCount = 8, actions }: Props) {
    const [showAll, setShowAll] = useState(false);
    const shown = showAll ? rows : rows.slice(0, initialCount);

    return (
        <section className="tool-section crack-panel" aria-label={title}>
            <ToolHeader title={title} />
            <p className="tool-muted">{explanation}</p>
            {actions}
            {rows.length === 0 ? (
                <p className="tool-muted">{emptyText}</p>
            ) : (
                <>
                    <div className="tool-table-wrap" tabIndex={0} role="region" aria-label="Candidate keys">
                        <table className="tool-table crack-table">
                            <thead>
                                <tr><th scope="col">Key</th><th scope="col">Score</th><th scope="col">Decryption</th><th scope="col"><span className="visually-hidden">Use</span></th></tr>
                            </thead>
                            <tbody>
                                {shown.map((row, index) => (
                                    <tr key={row.id} className={index === 0 ? 'best' : undefined}>
                                        <td className="crack-key">{row.label}</td>
                                        <td>{row.score.toFixed(0)}</td>
                                        <td className="crack-text" title={row.text}>{row.text}</td>
                                        <td><button type="button" className="tool-button" onClick={() => onUse(row.id)} aria-label={`Use ${row.label}`}>Use</button></td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                    {rows.length > initialCount && (
                        <button type="button" className="tool-button crack-more" onClick={() => setShowAll(value => !value)}>
                            {showAll ? 'Show fewer' : `Show all ${rows.length}`}
                        </button>
                    )}
                </>
            )}
        </section>
    );
}

export default CrackPanel;
