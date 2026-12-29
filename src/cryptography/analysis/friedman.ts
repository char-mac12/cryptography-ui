import { calculateIndexOfCoincidence } from "./indexOfCoincidence";
import { removeNonLetters } from "../utils/alphabet";

export function splitIntoColumns(text: string, keyLength: number): string[] {
    const columns: string[] = Array(keyLength).fill("");

    for (let i = 0; i < text.length; i++) {
        columns[i % keyLength] += text[i];
    }

    return columns;
}

export function friedmanTest(text: string, maxKeyLength: number): Record<number, number> {
    const cleanText = removeNonLetters(text);
    const results: Record<number, number> = {};

    for (let keyLength = 1; keyLength <= maxKeyLength; keyLength++) {
        const columns = splitIntoColumns(cleanText, keyLength);

        const averageIC =
            columns.reduce(
                (sum, column) => sum + calculateIndexOfCoincidence(column).score,
                0
            ) / columns.length;

        results[keyLength] = averageIC;
    }

    return results;
}
export const ENGLISH_IC = 0.0667;
export const RANDOM_IC = 0.0385;

/**
 * Friedman's formula for the expected key length of a polyalphabetic cipher,
 * from the index of coincidence of the whole text. Returns null when the text
 * is too short or the IC is outside the range the formula can use.
 */
export function friedmanKeyLengthEstimate(text: string): number | null {
    const { score: ic, letterCount: n } = calculateIndexOfCoincidence(text);

    if (n < 2) {
        return null;
    }

    const denominator = (n - 1) * ic - RANDOM_IC * n + ENGLISH_IC;

    if (denominator <= 0) {
        return null;
    }

    return ((ENGLISH_IC - RANDOM_IC) * n) / denominator;
}

/**
 * The shortest key length whose columns look like English (average IC close
 * to the English value). Multiples of the real key length also score well,
 * so the shortest one above the threshold is the best guess. Falls back to
 * the key length with the highest average IC.
 */
export function likelyKeyLengthFromColumns(
    averageICs: Record<number, number>,
    threshold: number = 0.06
): number | null {
    const entries = Object.entries(averageICs)
        .map(([length, ic]) => ({ length: Number(length), ic }))
        .sort((a, b) => a.length - b.length);

    if (entries.length === 0) {
        return null;
    }

    const firstEnglishLike = entries.find(entry => entry.ic >= threshold);

    if (firstEnglishLike) {
        return firstEnglishLike.length;
    }

    return entries.reduce((best, entry) => entry.ic > best.ic ? entry : best).length;
}
