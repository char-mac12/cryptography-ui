// Columnar transposition: write the message in rows under a keyword, then
// read the columns off in the alphabetical order of the keyword's letters.
// The last row may be short (an "irregular" grid); no padding is added.

import { normaliseText } from "../utils/textNormaliser";

/**
 * The order columns are read in: entry i is the column read i-th.
 * Repeated keyword letters are read left to right.
 */
export function columnOrder(keyword: string): number[] {
    const letters = normaliseText(keyword).split("");

    return letters
        .map((char, index) => ({ char, index }))
        .sort((a, b) => a.char.localeCompare(b.char) || a.index - b.index)
        .map(entry => entry.index);
}

/** Rows of the grid the plaintext is written into. */
export function columnarGrid(text: string, columns: number): string[][] {
    const letters = normaliseText(text).split("");
    const rows: string[][] = [];

    for (let i = 0; i < letters.length; i += columns) {
        rows.push(letters.slice(i, i + columns));
    }

    return rows;
}

export function encryptColumnar(text: string, keyword: string): string {
    const order = columnOrder(keyword);
    if (order.length < 2) return normaliseText(text);

    const rows = columnarGrid(text, order.length);

    return order
        .map(column => rows.map(row => row[column] ?? "").join(""))
        .join("");
}

export function decryptColumnar(text: string, keyword: string): string {
    const order = columnOrder(keyword);
    const letters = normaliseText(text);
    const columns = order.length;
    if (columns < 2) return letters;

    const fullRows = Math.floor(letters.length / columns);
    const extra = letters.length % columns;
    const columnText: string[] = new Array(columns).fill("");

    let position = 0;
    for (const column of order) {
        const length = fullRows + (column < extra ? 1 : 0);
        columnText[column] = letters.slice(position, position + length);
        position += length;
    }

    let result = "";
    for (let row = 0; row <= fullRows; row++) {
        for (let column = 0; column < columns; column++) {
            result += columnText[column][row] ?? "";
        }
    }

    return result;
}
