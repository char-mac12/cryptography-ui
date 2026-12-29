import { columnOrder } from "./columnarTransposition";

// ADFGVX (Germany, 1918): each letter or digit becomes two of the letters
// A D F G V X, its row and column in a mixed 6×6 square, and the result is
// then shuffled with a keyword columnar transposition. Chosen because the
// six letters sound very different in Morse code.

const LABELS = "ADFGVX";

/** A mixed square containing every letter and digit once. */
export const ADFGVX_DEFAULT_SQUARE = "PH0QG64MEA1YL2NOFDXKR3CVS5ZW7BJ9UTI8";

function clean(text: string): string {
    return text.toUpperCase().replace(/[^A-Z0-9]/g, "");
}

function transpose(text: string, keyword: string): string {
    const order = columnOrder(keyword);
    if (order.length < 2) return text;
    const columns = order.length;
    return order.map(column => {
        let out = "";
        for (let i = column; i < text.length; i += columns) out += text[i];
        return out;
    }).join("");
}

/** Undoes the transposition: the letter pairs in their original order. */
export function adfgvxUntranspose(text: string, keyword: string): string {
    const order = columnOrder(keyword);
    if (order.length < 2) return text;
    const columns = order.length;
    const rows = Math.ceil(text.length / columns);
    const fullColumns = text.length % columns || columns;
    const grid: string[][] = Array.from({ length: columns }, () => []);
    let index = 0;
    for (const column of order) {
        const height = column < fullColumns ? rows : rows - 1;
        grid[column] = [...text.slice(index, index + height)];
        index += height;
    }
    let out = "";
    for (let r = 0; r < rows; r++) for (let c = 0; c < columns; c++) out += grid[c][r] ?? "";
    return out;
}

/** The two-letter code for each character, e.g. A → "DA" in the example square. */
export function adfgvxSubstitute(text: string, square: string): string {
    const key = clean(square);
    return [...clean(text)].map(char => {
        const index = key.indexOf(char);
        return index === -1 ? "" : LABELS[Math.floor(index / 6)] + LABELS[index % 6];
    }).join("");
}

export function encryptAdfgvx(text: string, square: string, keyword: string): string {
    return transpose(adfgvxSubstitute(text, square), keyword);
}

export function decryptAdfgvx(text: string, square: string, keyword: string): string {
    const key = clean(square);
    const pairs = adfgvxUntranspose(text.toUpperCase().replace(/[^ADFGVX]/g, ""), keyword);
    let out = "";
    for (let i = 0; i + 1 < pairs.length; i += 2) {
        out += key[LABELS.indexOf(pairs[i]) * 6 + LABELS.indexOf(pairs[i + 1])] ?? "";
    }
    return out;
}

export interface AdfgvxGrid {
    /** The keyword's letters, one per column. */
    header: string[];
    /** Reading position of each column, from 1. */
    rank: number[];
    /** The pairs written row by row under the keyword. */
    rows: string[][];
    /** Each column's letters, in the order they are read off. */
    columns: { column: number; letters: string }[];
}

/** How the pairs sit under the keyword, or null if the keyword is too short to transpose. */
export function adfgvxGrid(pairs: string, keyword: string): AdfgvxGrid | null {
    const header = clean(keyword).replace(/[0-9]/g, "").split("");
    const order = columnOrder(keyword);
    if (order.length < 2) return null;
    const width = order.length;
    const rank = new Array<number>(width);
    order.forEach((column, position) => { rank[column] = position + 1; });
    const rows: string[][] = [];
    for (let i = 0; i < pairs.length; i += width) rows.push([...pairs.slice(i, i + width)]);
    const columns = order.map(column => ({ column, letters: rows.map(row => row[column] ?? "").join("") }));
    return { header, rank, rows, columns };
}
