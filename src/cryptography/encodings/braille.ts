// Grade 1 (uncontracted) English Braille, written with Unicode Braille
// Patterns. Each cell is six dots numbered 1–3 down the left, 4–6 down the
// right; Unicode sets bit (n − 1) for dot n, from U+2800.

const LETTER_DOTS: Record<string, number[]> = {
    A: [1], B: [1, 2], C: [1, 4], D: [1, 4, 5], E: [1, 5], F: [1, 2, 4], G: [1, 2, 4, 5], H: [1, 2, 5], I: [2, 4], J: [2, 4, 5],
    K: [1, 3], L: [1, 2, 3], M: [1, 3, 4], N: [1, 3, 4, 5], O: [1, 3, 5], P: [1, 2, 3, 4], Q: [1, 2, 3, 4, 5], R: [1, 2, 3, 5], S: [2, 3, 4], T: [2, 3, 4, 5],
    U: [1, 3, 6], V: [1, 2, 3, 6], W: [2, 4, 5, 6], X: [1, 3, 4, 6], Y: [1, 3, 4, 5, 6], Z: [1, 3, 5, 6],
};

const PUNCTUATION_DOTS: Record<string, number[]> = {
    ",": [2], ";": [2, 3], ":": [2, 5], ".": [2, 5, 6], "!": [2, 3, 5], "?": [2, 3, 6], "'": [3], "-": [3, 6],
};

/** Dots 3, 4, 5, 6: the next letters a–j mean the digits 1–0. */
export const NUMBER_SIGN_DOTS = [3, 4, 5, 6];

export function dotsToCell(dots: number[]): string {
    return String.fromCharCode(0x2800 + dots.reduce((bits, dot) => bits | (1 << (dot - 1)), 0));
}

/** The dots raised in a Braille cell. */
export function cellToDots(cell: string): number[] {
    const bits = cell.charCodeAt(0) - 0x2800;
    return [1, 2, 3, 4, 5, 6].filter(dot => bits & (1 << (dot - 1)));
}

export const BRAILLE_LETTERS: Record<string, string> = Object.fromEntries(
    Object.entries(LETTER_DOTS).map(([letter, dots]) => [letter, dotsToCell(dots)]),
);
const BRAILLE_PUNCTUATION: Record<string, string> = Object.fromEntries(
    Object.entries(PUNCTUATION_DOTS).map(([mark, dots]) => [mark, dotsToCell(dots)]),
);
const NUMBER_SIGN = dotsToCell(NUMBER_SIGN_DOTS);
const DIGIT_LETTERS = "JABCDEFGHI"; // 0 is written as J, 1 as A, …

const CELL_TO_LETTER = Object.fromEntries(Object.entries(BRAILLE_LETTERS).map(([letter, cell]) => [cell, letter]));
const CELL_TO_PUNCTUATION = Object.fromEntries(Object.entries(BRAILLE_PUNCTUATION).map(([mark, cell]) => [cell, mark]));

export function textToBraille(text: string): string {
    let output = "";
    let inNumber = false;
    for (const char of text.toUpperCase()) {
        if (/[0-9]/.test(char)) {
            if (!inNumber) output += NUMBER_SIGN;
            inNumber = true;
            output += BRAILLE_LETTERS[DIGIT_LETTERS[Number(char)]];
            continue;
        }
        inNumber = false;
        if (BRAILLE_LETTERS[char]) output += BRAILLE_LETTERS[char];
        else if (BRAILLE_PUNCTUATION[char]) output += BRAILLE_PUNCTUATION[char];
        else if (/\s/.test(char)) output += char === "\n" ? "\n" : " ";
    }
    return output;
}

export interface BrailleReading {
    cell: string;
    /** What it reads as: a character, "space", "number sign", or "" if unknown. */
    meaning: string;
    /** The text it adds ("" for a number sign or an unknown cell). */
    text: string;
}

/** Reads each cell in turn, following number signs. */
export function readBraille(braille: string): BrailleReading[] {
    const readings: BrailleReading[] = [];
    let inNumber = false;
    for (const cell of braille) {
        if (cell === NUMBER_SIGN) { inNumber = true; readings.push({ cell, meaning: "number sign", text: "" }); continue; }
        if (cell === " " || cell === "\u2800" || cell === "\n") {
            inNumber = false;
            readings.push({ cell, meaning: cell === "\n" ? "new line" : "space", text: cell === "\n" ? "\n" : " " });
            continue;
        }
        const letter = CELL_TO_LETTER[cell];
        if (letter && inNumber && DIGIT_LETTERS.includes(letter)) {
            const digit = String(DIGIT_LETTERS.indexOf(letter));
            readings.push({ cell, meaning: digit, text: digit });
            continue;
        }
        inNumber = false;
        const text = letter ? letter.toLowerCase() : CELL_TO_PUNCTUATION[cell] ?? "";
        readings.push({ cell, meaning: text, text });
    }
    return readings;
}

/** Decodes to lowercase text (Grade 1 Braille without capital signs has no case). */
export function brailleToText(braille: string): string {
    return readBraille(braille).map(reading => reading.text).join("");
}
