import { generatePolybiusSquare } from "../encodings/polybius";

// Bifid (Delastelle, 1895): each letter becomes its row and column in a
// keyed 5×5 Polybius square; all the rows are written out, then all the
// columns, and the combined digits are read back in pairs as letters.
// Mixing the coordinates of neighbouring letters is "fractionation".
// With a period, the message is processed in blocks of that many letters.

function letters(text: string): string {
    return text.toUpperCase().replace(/J/g, "I").replace(/[^A-Z]/g, "");
}

function coordinates(keyword: string) {
    const square = generatePolybiusSquare(keyword);
    const position = new Map<string, [number, number]>();
    square.forEach((row, r) => row.forEach((letter, c) => position.set(letter, [r, c])));
    return { square, position };
}

function blocks(text: string, period: number): string[] {
    if (period <= 0) return [text];
    const out: string[] = [];
    for (let i = 0; i < text.length; i += period) out.push(text.slice(i, i + period));
    return out;
}

export function encryptBifid(text: string, keyword: string, period = 0): string {
    const { square, position } = coordinates(keyword);
    return blocks(letters(text), period).map(block => {
        const rows = [...block].map(char => position.get(char)![0]);
        const columns = [...block].map(char => position.get(char)![1]);
        const combined = [...rows, ...columns];
        let out = "";
        for (let i = 0; i < combined.length; i += 2) out += square[combined[i]][combined[i + 1]];
        return out;
    }).join("");
}

export function decryptBifid(text: string, keyword: string, period = 0): string {
    const { square, position } = coordinates(keyword);
    return blocks(letters(text), period).map(block => {
        const combined = [...block].flatMap(char => position.get(char)!);
        const half = combined.length / 2;
        let out = "";
        for (let i = 0; i < half; i++) out += square[combined[i]][combined[half + i]];
        return out;
    }).join("");
}
