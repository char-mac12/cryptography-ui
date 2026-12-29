import './LetterSquare.css';

type Props = {
    rows: string[][];
    /** Labels for the rows and columns, e.g. "12345" or "ADFGVX". */
    labels?: string;
    /** Cells to highlight, as "row,column". */
    highlight?: Set<string>;
    /** Accessible name. */
    caption: string;
    /** Draws the square faded, e.g. the plain-alphabet squares in Four-square. */
    muted?: boolean;
};

/** A key square (Polybius, Four-square, ADFGVX) with optional coordinates and highlighted cells. */
function LetterSquare({ rows, labels, highlight, caption, muted }: Props) {
    return (
        <table className={muted ? 'letter-square muted' : 'letter-square'}>
            <caption className="visually-hidden">{caption}</caption>
            {labels && (
                <thead>
                    <tr><td />{rows[0].map((_, c) => <th key={c} scope="col">{labels[c]}</th>)}</tr>
                </thead>
            )}
            <tbody>
                {rows.map((row, r) => (
                    <tr key={r}>
                        {labels && <th scope="row">{labels[r]}</th>}
                        {row.map((letter, c) => (
                            <td key={c} className={highlight?.has(`${r},${c}`) ? 'on' : undefined}>{letter}</td>
                        ))}
                    </tr>
                ))}
            </tbody>
        </table>
    );
}

export default LetterSquare;
