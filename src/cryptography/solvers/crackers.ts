import { decryptAffine } from "../ciphers/affine";
import { decryptVigenere } from "../ciphers/vigenere";
import { beaufort } from "../ciphers/beaufort";
import { decryptScytale } from "../ciphers/scytale";
import { calculateEnglishScore } from "../analysis/englishScore";
import { calculateChiSquared } from "../analysis/chiSquared";
import { getEnglishLetterCounts } from "../utils/alphabet";
import { friedmanTest, likelyKeyLengthFromColumns, splitIntoColumns } from "../analysis/friedman";

/** One possible key and what it decrypts to, scored for how English it looks (0–100). */
export interface CrackCandidate<Key> {
    key: Key;
    text: string;
    score: number;
}

const AFFINE_A = [1, 3, 5, 7, 9, 11, 15, 17, 19, 21, 23, 25];

function hasLetters(text: string) {
    return /[a-z]/i.test(text);
}

/**
 * Candidates are ranked on the start of the text: a few hundred characters
 * is plenty to tell English apart, and it keeps cracking fast as you type.
 */
export const CRACK_SAMPLE_LENGTH = 300;

/** Every affine key (12 values of a × 26 of b), best English first. */
export function crackAffine(ciphertext: string): CrackCandidate<{ a: number; b: number }>[] {
    if (!hasLetters(ciphertext)) return [];
    const sample = ciphertext.slice(0, CRACK_SAMPLE_LENGTH);
    return AFFINE_A.flatMap(a => Array.from({ length: 26 }, (_, b) => {
        const text = decryptAffine(sample, a, b);
        return { key: { a, b }, text, score: calculateEnglishScore(text) };
    })).sort((x, y) => y.score - x.score);
}

// --- Vigenère and Beaufort ------------------------------------------------

export type Polyalphabetic = "vigenere" | "beaufort";

const LETTERS = "ABCDEFGHIJKLMNOPQRSTUVWXYZ";

function onlyLetters(text: string): string {
    return text.toUpperCase().replace(/[^A-Z]/g, "");
}

/** Average index of coincidence of the columns, for each key length. */
export function keyLengthScores(ciphertext: string, maxLength = 12): { length: number; ic: number }[] {
    const letters = onlyLetters(ciphertext);
    const max = Math.max(1, Math.min(maxLength, Math.floor(letters.length / 4)));
    const ics = friedmanTest(letters, max);
    return Object.entries(ics).map(([length, ic]) => ({ length: Number(length), ic }));
}

/** Decrypts one column with key letter k: Vigenère p = c − k, Beaufort p = k − c. */
function decryptColumn(column: string, k: number, kind: Polyalphabetic): string {
    return [...column].map(char => {
        const c = char.charCodeAt(0) - 65;
        const p = kind === "vigenere" ? c - k : k - c;
        return LETTERS[((p % 26) + 26) % 26];
    }).join("");
}

export interface ColumnSolution {
    letter: string;
    /** Chi-squared against English: lower is a better fit. */
    chi: number;
    /** How the column reads with that key letter (start only). */
    preview: string;
}

export interface PolyalphabeticCrack {
    keyLength: number;
    key: string;
    columns: ColumnSolution[];
    decryption: string;
    score: number;
}

/**
 * The classic attack: pick the key length whose columns look most like
 * English (or the one given), then solve each column as a Caesar shift by
 * chi-squared. Each column's best shift is one letter of the key.
 */
export function crackPolyalphabetic(ciphertext: string, kind: Polyalphabetic, keyLength?: number): PolyalphabeticCrack {
    const letters = onlyLetters(ciphertext);
    const length = keyLength ?? likelyKeyLengthFromColumns(Object.fromEntries(keyLengthScores(ciphertext, 16).map(s => [s.length, s.ic]))) ?? 1;

    const columns = splitIntoColumns(letters, length).map(column => {
        let best: ColumnSolution = { letter: "A", chi: Infinity, preview: "" };
        for (let k = 0; k < 26; k++) {
            const plain = decryptColumn(column, k, kind);
            const chi = calculateChiSquared(plain);
            if (chi < best.chi) best = { letter: LETTERS[k], chi, preview: plain.slice(0, 12) };
        }
        return best;
    });

    const key = columns.map(column => column.letter).join("");
    const decryption = kind === "vigenere" ? decryptVigenere(ciphertext, key) : beaufort(ciphertext, key);
    return { keyLength: length, key, columns, decryption, score: calculateEnglishScore(decryption) };
}

// --- Scytale ----------------------------------------------------------------

/** Every rod size the Scytale tool offers (2–12 letters around), best English first. */
export function crackScytale(ciphertext: string): CrackCandidate<number>[] {
    const letters = ciphertext.replace(/[^a-z]/gi, "");
    if (letters.length < 4) return [];
    const max = Math.min(12, Math.floor(letters.length / 2));
    return Array.from({ length: max - 1 }, (_, i) => {
        const turns = i + 2;
        const text = decryptScytale(ciphertext, turns).slice(0, CRACK_SAMPLE_LENGTH);
        return { key: turns, text, score: calculateEnglishScore(text) };
    }).sort((x, y) => y.score - x.score);
}

// --- Keyword substitution ---------------------------------------------------

const ALPHABET = "ABCDEFGHIJKLMNOPQRSTUVWXYZ";

/**
 * Turns the substitution solver's key (the plaintext letter for each
 * ciphertext letter, "?" for letters that never appear) into a cipher
 * alphabet: the cipher letter for each plaintext letter A–Z. Letters the
 * text doesn't pin down are filled in with the unused ones, in order.
 */
export function cipherAlphabetFromSolution(solvedKey: string): string {
    const cipherFor: (string | null)[] = Array(26).fill(null);
    [...solvedKey].forEach((plain, cipherIndex) => {
        const p = plain.toUpperCase().charCodeAt(0) - 65;
        if (p >= 0 && p < 26 && cipherFor[p] === null) cipherFor[p] = ALPHABET[cipherIndex];
    });
    const unused = [...ALPHABET].filter(letter => !cipherFor.includes(letter));
    return cipherFor.map(letter => letter ?? unused.shift()!).join("");
}

/**
 * The shortest keyword that produces this cipher alphabet: a keyword
 * alphabet is the keyword (repeats dropped) then the remaining letters in
 * order. If the alphabet isn't keyword-shaped, the whole alphabet works as
 * the "keyword".
 */
export function keywordForAlphabet(alphabet: string): string {
    for (let length = 0; length <= 26; length++) {
        const prefix = alphabet.slice(0, length);
        const rest = [...ALPHABET].filter(letter => !prefix.includes(letter)).join("");
        if (alphabet.slice(length) === rest) return prefix || "A";
    }
    return alphabet;
}

// --- Hill ---------------------------------------------------------------------

export interface HillCrack {
    /** The key as the Hill tool takes it: 4 or 9 letters, row by row. */
    key: string;
    plaintext: string;
    /** English score 0–100 of the start of the decryption. */
    score: number;
}

const ENGLISH_PROPORTIONS: number[] = (() => {
    const counts = getEnglishLetterCounts(1) as Record<string, number>;
    return [...LETTERS].map(letter => Number(counts[letter] ?? 0));
})();

const mod26 = (n: number) => ((n % 26) + 26) % 26;

function determinantOf(m: number[][]): number {
    if (m.length === 2) return m[0][0] * m[1][1] - m[0][1] * m[1][0];
    return m[0][0] * (m[1][1] * m[2][2] - m[1][2] * m[2][1])
        - m[0][1] * (m[1][0] * m[2][2] - m[1][2] * m[2][0])
        + m[0][2] * (m[1][0] * m[2][1] - m[1][1] * m[2][0]);
}

const invertible = (m: number[][]) => { const d = mod26(determinantOf(m)); return d % 2 !== 0 && d % 13 !== 0; };

const matrixKey = (m: number[][]) => m.flat().map(value => LETTERS[value]).join("");

/** Applies a (decryption) matrix to letter codes, block by block. */
function applyMatrix(codes: number[], m: number[][]): string {
    const n = m.length;
    let out = "";
    for (let i = 0; i + n <= codes.length; i += n) {
        for (const row of m) {
            let sum = 0;
            for (let j = 0; j < n; j++) sum += row[j] * codes[i + j];
            out += LETTERS[sum % 26];
        }
    }
    return out;
}

function inverseOf(m: number[][]): number[][] | null {
    const det = mod26(determinantOf(m));
    let detInverse = -1;
    for (let candidate = 1; candidate < 26; candidate++) if ((det * candidate) % 26 === 1) detInverse = candidate;
    if (detInverse < 0) return null;
    if (m.length === 2) return [[m[1][1], -m[0][1]], [-m[1][0], m[0][0]]].map(row => row.map(v => mod26(v * detInverse)));
    const cofactor = (r: number, c: number) => {
        const minor = m.filter((_, i) => i !== r).map(row => row.filter((_, j) => j !== c));
        return ((r + c) % 2 ? -1 : 1) * (minor[0][0] * minor[1][1] - minor[0][1] * minor[1][0]);
    };
    return [0, 1, 2].map(r => [0, 1, 2].map(c => mod26(cofactor(c, r) * detInverse)));
}

/**
 * Ciphertext-only attack on a Hill cipher. Each row of the decryption
 * matrix produces every n-th plaintext letter by itself, so rows can be
 * judged separately: every possible row (676 for 2×2, 17,576 for 3×3) is
 * scored on how English its letters' frequencies look, and the best few
 * are combined into whole matrices, ranked by English score.
 */
export function crackHill(ciphertext: string, size: 2 | 3): HillCrack[] {
    const codes = [...onlyLetters(ciphertext)].map(char => char.charCodeAt(0) - 65);
    const blocks = Math.floor(codes.length / size);
    if (blocks < 8) return [];

    // Chi-squared of each candidate row's output letters.
    const rows: { row: number[]; chi: number }[] = [];
    const counts = new Array<number>(26);
    const total = Math.pow(26, size);
    for (let index = 0; index < total; index++) {
        const row = size === 2 ? [Math.floor(index / 26), index % 26] : [Math.floor(index / 676), Math.floor(index / 26) % 26, index % 26];
        counts.fill(0);
        for (let b = 0; b < blocks; b++) {
            let sum = 0;
            for (let j = 0; j < size; j++) sum += row[j] * codes[b * size + j];
            counts[sum % 26]++;
        }
        let chi = 0;
        for (let letter = 0; letter < 26; letter++) {
            const expected = ENGLISH_PROPORTIONS[letter] * blocks;
            if (expected > 0) chi += (counts[letter] - expected) ** 2 / expected;
        }
        rows.push({ row, chi });
    }
    rows.sort((a, b) => a.chi - b.chi);
    const top = rows.slice(0, size === 2 ? 10 : 8).map(entry => entry.row);

    // Combine distinct rows in every order into invertible matrices.
    const results: HillCrack[] = [];
    const seen = new Set<string>();
    const build = (chosen: number[][]) => {
        if (chosen.length === size) {
            if (!invertible(chosen)) return;
            const inverse = inverseOf(chosen)!; // the encryption key
            const key = matrixKey(inverse);
            if (seen.has(key)) return;
            seen.add(key);
            const plaintext = applyMatrix(codes, chosen);
            results.push({ key, plaintext, score: calculateEnglishScore(plaintext.slice(0, CRACK_SAMPLE_LENGTH)) });
            return;
        }
        for (const row of top) if (!chosen.includes(row)) build([...chosen, row]);
    };
    build([]);
    return results.sort((a, b) => b.score - a.score);
}

/**
 * Known-plaintext attack: if you know (or guess) a word in the message, a
 * 2×2 key follows from just two blocks of it, by solving K·P = C mod 26.
 * Tries the crib at every position and returns the keys that decrypt the
 * whole crib correctly, best English first.
 */
export function crackHillWithCrib(ciphertext: string, crib: string): HillCrack[] {
    const codes = [...onlyLetters(ciphertext)].map(char => char.charCodeAt(0) - 65);
    const known = [...onlyLetters(crib)].map(char => char.charCodeAt(0) - 65);
    const results: HillCrack[] = [];
    const seen = new Set<string>();
    for (let start = 0; start + known.length <= codes.length; start++) {
        const skip = start % 2; // the crib's first whole block
        const wholeBlocks = Math.floor((known.length - skip) / 2);
        // Any two whole blocks of the crib whose letters form an invertible
        // matrix pin down the key; some pairs (like AN, TE) don't.
        let key: number[][] | null = null;
        for (let first = 0; first < wholeBlocks && !key; first++) {
            for (let second = first + 1; second < wholeBlocks && !key; second++) {
                const at = [skip + first * 2, skip + second * 2];
                // Columns are blocks: P = [p0 p2; p1 p3], C likewise.
                const p = [known[at[0]], known[at[0] + 1], known[at[1]], known[at[1] + 1]];
                const c = [codes[start + at[0]], codes[start + at[0] + 1], codes[start + at[1]], codes[start + at[1] + 1]];
                const pInverse = inverseOf([[p[0], p[2]], [p[1], p[3]]]);
                if (!pInverse) continue;
                const cm = [[c[0], c[2]], [c[1], c[3]]];
                key = [0, 1].map(r => [0, 1].map(col => mod26(cm[r][0] * pInverse[0][col] + cm[r][1] * pInverse[1][col])));
            }
        }
        if (!key) continue;
        const decrypt = inverseOf(key);
        if (!decrypt) continue;
        const name = matrixKey(key);
        if (seen.has(name)) continue;
        const plaintext = applyMatrix(codes, decrypt);
        // The whole crib (not just the two blocks used) must come out right.
        const cribText = known.map(code => LETTERS[code]).join("");
        if (plaintext.slice(start, start + cribText.length) !== cribText) continue;
        seen.add(name);
        results.push({ key: name, plaintext, score: calculateEnglishScore(plaintext.slice(0, CRACK_SAMPLE_LENGTH)) });
    }
    return results.sort((a, b) => b.score - a.score);
}

export interface AutokeyCrack {
    primer: string;
    plaintext: string;
    /** English score 0–100 of the start of the decryption. */
    score: number;
}

/**
 * Breaks an autokey cipher without its primer. With a primer of length L,
 * plaintext letter i is ciphertext i minus plaintext i − L, so the letters
 * at positions j, j + L, j + 2L… depend only on primer letter j. Each such
 * chain is solved on its own, like a Vigenère column: try all 26 primer
 * letters and keep the one whose chain has the most English letter counts.
 */
export function crackAutokey(ciphertext: string, maxPrimer = 12): AutokeyCrack[] {
    const codes = [...onlyLetters(ciphertext)].map(char => char.charCodeAt(0) - 65);
    if (codes.length < 20) return [];
    const results: AutokeyCrack[] = [];
    for (let length = 1; length <= Math.min(maxPrimer, Math.floor(codes.length / 4)); length++) {
        const plain = new Array<number>(codes.length);
        let primer = "";
        for (let start = 0; start < length; start++) {
            let best = 0;
            let bestChi = Infinity;
            for (let k = 0; k < 26; k++) {
                const counts = new Array<number>(26).fill(0);
                let previous = k;
                let n = 0;
                for (let i = start; i < codes.length; i += length) {
                    previous = (codes[i] - previous + 26) % 26;
                    counts[previous]++;
                    n++;
                }
                let chi = 0;
                for (let letter = 0; letter < 26; letter++) {
                    const expected = ENGLISH_PROPORTIONS[letter] * n;
                    if (expected > 0) chi += (counts[letter] - expected) ** 2 / expected;
                }
                if (chi < bestChi) { bestChi = chi; best = k; }
            }
            primer += String.fromCharCode(65 + best);
            let previous = best;
            for (let i = start; i < codes.length; i += length) {
                previous = (codes[i] - previous + 26) % 26;
                plain[i] = previous;
            }
        }
        const plaintext = plain.map(code => String.fromCharCode(65 + code)).join("");
        results.push({ primer, plaintext, score: calculateEnglishScore(plaintext.slice(0, CRACK_SAMPLE_LENGTH)) });
    }
    return results.sort((a, b) => b.score - a.score);
}
