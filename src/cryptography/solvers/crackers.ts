import { decryptAffine } from "../ciphers/affine";
import { decryptVigenere } from "../ciphers/vigenere";
import { beaufort } from "../ciphers/beaufort";
import { decryptScytale } from "../ciphers/scytale";
import { calculateEnglishScore } from "../analysis/englishScore";
import { calculateChiSquared } from "../analysis/chiSquared";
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
