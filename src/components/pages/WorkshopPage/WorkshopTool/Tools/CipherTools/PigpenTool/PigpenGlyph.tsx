import { gridCellWalls, type PigpenSymbol } from '../../../../../../../cryptography/ciphers/pigpen';

interface PigpenGlyphProps {
    symbol: PigpenSymbol;
    size?: number;
}

// Drawn in a 40×40 box with a 6px margin.
const LOW = 6;
const HIGH = 34;
const MID = 20;

function gridLines(cell: number): [number, number, number, number][] {
    const [top, right, bottom, left] = gridCellWalls(cell);
    const lines: [number, number, number, number][] = [];
    if (top) lines.push([LOW, LOW, HIGH, LOW]);
    if (right) lines.push([HIGH, LOW, HIGH, HIGH]);
    if (bottom) lines.push([LOW, HIGH, HIGH, HIGH]);
    if (left) lines.push([LOW, LOW, LOW, HIGH]);
    return lines;
}

/** The two lines of an X segment, meeting at the point facing the X's centre. */
function xLines(cell: number): { lines: [number, number, number, number][]; dot: [number, number] } {
    switch (cell) {
        case 0: // top: a V
            return { lines: [[LOW, LOW, MID, HIGH], [MID, HIGH, HIGH, LOW]], dot: [MID, 14] };
        case 1: // left: a >
            return { lines: [[LOW, LOW, HIGH, MID], [HIGH, MID, LOW, HIGH]], dot: [14, MID] };
        case 2: // right: a <
            return { lines: [[HIGH, LOW, LOW, MID], [LOW, MID, HIGH, HIGH]], dot: [26, MID] };
        default: // bottom: a ^
            return { lines: [[LOW, HIGH, MID, LOW], [MID, LOW, HIGH, HIGH]], dot: [MID, 26] };
    }
}

function PigpenGlyph({ symbol, size = 40 }: PigpenGlyphProps) {
    const { lines, dot } = symbol.shape === 'grid'
        ? { lines: gridLines(symbol.cell), dot: [MID, MID] as [number, number] }
        : xLines(symbol.cell);

    return (
        <svg viewBox="0 0 40 40" width={size} height={size} role="img" aria-label={`Pigpen ${symbol.letter}`} className="pigpen-glyph">
            {lines.map(([x1, y1, x2, y2], index) => (
                <line key={index} x1={x1} y1={y1} x2={x2} y2={y2} />
            ))}
            {symbol.dot && <circle cx={dot[0]} cy={dot[1]} r={2.6} />}
        </svg>
    );
}

export default PigpenGlyph;
