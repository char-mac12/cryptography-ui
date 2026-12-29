// Straddling checkerboard: turns letters into digits, giving the most
// common letters one digit and the rest two. Its top row has two blank
// columns; their digits start the two-digit codes. Soviet spies (the VIC
// cipher) then added a secret number to the digits, digit by digit
// without carrying, which is what made it hard to break.

import { normaliseText } from "../utils/textNormaliser";

/** The letters the top row is filled from after the keyword: English's commonest first. */
const FREQUENCY_ORDER = "ETAONRISHDLFCMUGYPWBVKJXQZ";
export const DEFAULT_TOP_ROW_KEY = "ETAONRIS";
export const DEFAULT_BLANKS: [number, number] = [2, 6];

export interface Checkerboard {
    /** Ten cells; null at the blank columns. */
    top: (string | null)[];
    /** The rows under the blank digits, ten cells each. */
    rows: { digit: number; cells: string[] }[];
    /** Every symbol's digits. */
    codes: Record<string, string>;
}

export function buildCheckerboard(topRowKey = DEFAULT_TOP_ROW_KEY, blanks: [number, number] = DEFAULT_BLANKS): Checkerboard {
    const [first, second] = [...blanks].sort((a, b) => a - b);
    if (first === second || first < 0 || second > 9) throw new Error("The blanks must be two different digits");

    const topLetters = [...new Set(normaliseText(topRowKey + FREQUENCY_ORDER))].slice(0, 8);
    const rest = [..."ABCDEFGHIJKLMNOPQRSTUVWXYZ"].filter(letter => !topLetters.includes(letter)).concat([".", "/"]);

    const top: (string | null)[] = [];
    let next = 0;
    for (let digit = 0; digit < 10; digit++) top.push(digit === first || digit === second ? null : topLetters[next++]);

    const rows = [first, second].map((digit, i) => ({ digit, cells: rest.slice(i * 10, i * 10 + 10) }));

    const codes: Record<string, string> = {};
    top.forEach((letter, digit) => { if (letter) codes[letter] = String(digit); });
    rows.forEach(row => row.cells.forEach((symbol, digit) => { codes[symbol] = `${row.digit}${digit}`; }));

    return { top, rows, codes };
}

function addKey(digits: string, numericKey: string, direction: 1 | -1): string {
    const key = numericKey.replace(/\D/g, "");
    if (!key) return digits;
    return [...digits].map((digit, i) => String((Number(digit) + direction * Number(key[i % key.length]) + 10) % 10)).join("");
}

export interface CheckerboardSymbol {
    symbol: string;
    code: string;
}

/** Each symbol and its code (letters and full stops; everything else is dropped). */
export function checkerboardSymbols(text: string, board: Checkerboard): CheckerboardSymbol[] {
    return [...text.toUpperCase()]
        .filter(char => board.codes[char] && char !== "/")
        .map(symbol => ({ symbol, code: board.codes[symbol] }));
}

/** Digits in groups of five, after adding the numeric key if there is one. */
export function encryptCheckerboard(text: string, board: Checkerboard, numericKey = ""): string {
    const digits = checkerboardSymbols(text, board).map(s => s.code).join("");
    return (addKey(digits, numericKey, 1).match(/.{1,5}/g) ?? []).join(" ");
}

export function decryptCheckerboard(text: string, board: Checkerboard, numericKey = ""): string {
    const digits = addKey(text.replace(/\D/g, ""), numericKey, -1);
    const blanks = new Map(board.rows.map(row => [row.digit, row.cells]));
    let output = "";
    for (let i = 0; i < digits.length; i++) {
        const digit = Number(digits[i]);
        const row = blanks.get(digit);
        if (row) {
            if (i + 1 >= digits.length) break;
            const symbol = row[Number(digits[++i])];
            if (symbol !== "/") output += symbol;
        } else {
            output += board.top[digit] ?? "";
        }
    }
    return output;
}
