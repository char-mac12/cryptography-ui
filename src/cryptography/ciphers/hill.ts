import { normaliseText } from "../utils/textNormaliser";

// Hill cipher (1929): each block of n letters is a vector, multiplied by an
// n×n key matrix mod 26. The key is written as 4 letters (2×2) or 9 (3×3),
// row by row, A = 0. Decryption uses the inverse matrix, which exists only
// when the determinant shares no factor with 26.

const A = 65;
const mod = (n: number, m = 26) => ((n % m) + m) % m;

type Matrix = number[][];

export function hillKeyMatrix(key: string): Matrix | null {
    const letters = normaliseText(key);
    const size = letters.length === 4 ? 2 : letters.length === 9 ? 3 : 0;
    if (!size) return null;
    return Array.from({ length: size }, (_, row) =>
        Array.from({ length: size }, (_, column) => letters.charCodeAt(row * size + column) - A)
    );
}

function determinant(m: Matrix): number {
    if (m.length === 2) return m[0][0] * m[1][1] - m[0][1] * m[1][0];
    return m[0][0] * (m[1][1] * m[2][2] - m[1][2] * m[2][1])
        - m[0][1] * (m[1][0] * m[2][2] - m[1][2] * m[2][0])
        + m[0][2] * (m[1][0] * m[2][1] - m[1][1] * m[2][0]);
}

function modularInverse(value: number): number | null {
    for (let candidate = 1; candidate < 26; candidate++) {
        if (mod(value * candidate) === 1) return candidate;
    }
    return null;
}

/** The inverse key matrix mod 26, or null when the key can't be undone. */
export function inverseMatrix(m: Matrix): Matrix | null {
    const detInverse = modularInverse(mod(determinant(m)));
    if (detInverse === null) return null;

    if (m.length === 2) {
        const adjugate = [[m[1][1], -m[0][1]], [-m[1][0], m[0][0]]];
        return adjugate.map(row => row.map(value => mod(value * detInverse)));
    }
    // 3×3: transpose of the cofactor matrix.
    const cofactor = (r: number, c: number) => {
        const minor = m.filter((_, i) => i !== r).map(row => row.filter((_, j) => j !== c));
        return ((r + c) % 2 ? -1 : 1) * (minor[0][0] * minor[1][1] - minor[0][1] * minor[1][0]);
    };
    return [0, 1, 2].map(r => [0, 1, 2].map(c => mod(cofactor(c, r) * detInverse)));
}

/** Why a key can't be used, or null when it's fine. */
export function hillKeyProblem(key: string): string | null {
    const matrix = hillKeyMatrix(key);
    if (!matrix) return "The key must be 4 or 9 letters (a 2×2 or 3×3 matrix).";
    if (!inverseMatrix(matrix)) {
        return `This key can't be undone: its determinant (${mod(determinant(matrix))}) shares a factor with 26, so messages couldn't be decrypted. Try changing a letter.`;
    }
    return null;
}

function apply(text: string, matrix: Matrix): string {
    const size = matrix.length;
    const letters = normaliseText(text);
    const padded = letters + "X".repeat((size - (letters.length % size)) % size);
    let output = "";
    for (let i = 0; i < padded.length; i += size) {
        const block = [...padded.slice(i, i + size)].map(char => char.charCodeAt(0) - A);
        for (const row of matrix) {
            output += String.fromCharCode(A + mod(row.reduce((sum, value, j) => sum + value * block[j], 0)));
        }
    }
    return output;
}

export function encryptHill(text: string, key: string): string {
    const matrix = hillKeyMatrix(key);
    if (!matrix || hillKeyProblem(key)) throw new Error(hillKeyProblem(key) ?? "Invalid key");
    return apply(text, matrix);
}

export function decryptHill(text: string, key: string): string {
    const matrix = hillKeyMatrix(key);
    const inverse = matrix && inverseMatrix(matrix);
    if (!inverse) throw new Error(hillKeyProblem(key) ?? "Invalid key");
    return apply(text, inverse);
}
