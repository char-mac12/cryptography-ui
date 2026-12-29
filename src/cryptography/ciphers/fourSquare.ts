import { generatePolybiusSquare } from "../encodings/polybius";

// Four-square (Delastelle): two plain alphabet squares (top left, bottom
// right) and two keyed squares (top right, bottom left). Each pair of
// letters is found in the plain squares; the letters at the other corners
// of their rectangle, in the keyed squares, are the ciphertext pair.

const PLAIN = generatePolybiusSquare("");

function letters(text: string): string {
    const clean = text.toUpperCase().replace(/J/g, "I").replace(/[^A-Z]/g, "");
    return clean.length % 2 ? clean + "X" : clean;
}

function find(square: string[][], letter: string): [number, number] {
    for (let r = 0; r < 5; r++) {
        const c = square[r].indexOf(letter);
        if (c !== -1) return [r, c];
    }
    throw new Error(`Letter ${letter} not in square`);
}

/** The four squares: [top left, top right, bottom left, bottom right]. */
export function fourSquares(key1: string, key2: string) {
    return [PLAIN, generatePolybiusSquare(key1), generatePolybiusSquare(key2), PLAIN];
}

function pairs(text: string, from: [string[][], string[][]], to: [string[][], string[][]]): string {
    let out = "";
    for (let i = 0; i < text.length; i += 2) {
        const [r1, c1] = find(from[0], text[i]);
        const [r2, c2] = find(from[1], text[i + 1]);
        out += to[0][r1][c2] + to[1][r2][c1];
    }
    return out;
}

export function encryptFourSquare(text: string, key1: string, key2: string): string {
    const [topLeft, topRight, bottomLeft, bottomRight] = fourSquares(key1, key2);
    return pairs(letters(text), [topLeft, bottomRight], [topRight, bottomLeft]);
}

export function decryptFourSquare(text: string, key1: string, key2: string): string {
    const [topLeft, topRight, bottomLeft, bottomRight] = fourSquares(key1, key2);
    return pairs(letters(text), [topRight, bottomLeft], [topLeft, bottomRight]);
}
