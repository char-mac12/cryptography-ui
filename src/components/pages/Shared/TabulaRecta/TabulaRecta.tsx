import { ENGLISH_ALPHABET } from "../../../../cryptography/utils/alphabet";
import "./TabulaRecta.css";

const LETTERS = ENGLISH_ALPHABET.split("");

export type TabulaCell = { row: number; column: number };

type Props = {
    /** The highlighted cell: row is the key letter, column the plaintext letter. */
    cell: TabulaCell | null;
    /** Called when a cell is hovered or tapped; omit for a display-only square. */
    onCellChange?: (cell: TabulaCell) => void;
    onLeave?: () => void;
};

/**
 * The Vigenère square: each row is the alphabet shifted one more place.
 * The highlighted cell's row and column are traced back to their headers.
 */
function TabulaRecta({ cell, onCellChange, onLeave }: Props) {
    return (
        <div className="tabula-wrap" tabIndex={0} role="region" aria-label="Vigenère square (scrolls sideways)">
            <table className={onCellChange ? "tabula interactive" : "tabula"} onMouseLeave={onLeave}>
                <thead>
                    <tr>
                        <th aria-label="Key" />
                        {LETTERS.map((letter, column) => (
                            <th key={letter} className={cell?.column === column ? "active" : ""}>{letter}</th>
                        ))}
                    </tr>
                </thead>
                <tbody>
                    {LETTERS.map((rowLetter, row) => (
                        <tr key={rowLetter}>
                            <th className={cell?.row === row ? "active" : ""}>{rowLetter}</th>
                            {LETTERS.map((_, column) => {
                                const inLine = cell && (cell.row === row && column <= cell.column || cell.column === column && row <= cell.row);
                                const isCell = cell?.row === row && cell.column === column;
                                return (
                                    <td
                                        key={column}
                                        className={isCell ? "selected" : inLine ? "path" : ""}
                                        onMouseEnter={onCellChange && (() => onCellChange({ row, column }))}
                                        onClick={onCellChange && (() => onCellChange({ row, column }))}
                                    >
                                        {LETTERS[(row + column) % 26]}
                                    </td>
                                );
                            })}
                        </tr>
                    ))}
                </tbody>
            </table>
        </div>
    );
}

export default TabulaRecta;
