import { decryptAffine } from "../ciphers/affine";
import { calculateEnglishScore } from "../analysis/englishScore";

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
