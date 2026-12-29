import { normaliseText } from "../utils/textNormaliser";

export function getLetterFrequencies(text: string): Record<string, number> {
    const letters = normaliseText(text);
    const frequencies: Record<string, number> = {};

    for (const letter of letters) {
        frequencies[letter] = (frequencies[letter] || 0) + 1;
    }

    return frequencies;
}

export function getPercentageFrequencies(text: string): Record<string, number> {
    const frequencies = getLetterFrequencies(text);
    const total = Object.values(frequencies).reduce<number>((sum, count) => sum + count, 0);

    if (total === 0) return {};

    const percentages: Record<string, number> = {};

    for (const letter in frequencies) {
        percentages[letter] = (frequencies[letter] / total) * 100;
    }

    return percentages;
}

export function getLetterProbabilities(text: string): Record<string, number> {
    const frequencies = getLetterFrequencies(text);
    const total = Object.values(frequencies).reduce<number>((sum, count) => sum + count, 0);

    if (total === 0) return {};

    const probabilities: Record<string, number> = {};

    for (const letter in frequencies) {
        probabilities[letter] = frequencies[letter] / total;
    }

    return probabilities;
}
export const ENGLISH_FREQUENCY_ORDER = "ETAOINSHRDLCUMWFGYPBVKJXQZ";

export interface RankedLetter {
    letter: string;
    count: number;
    percentage: number;
    /** The English letter with the same frequency rank. */
    englishLetter: string;
}

/**
 * Letters of the text from most to least frequent, each paired with the
 * English letter of the same rank: the first guess in a frequency attack.
 * Ties are broken alphabetically so the result is stable.
 */
export function rankLettersByFrequency(text: string): RankedLetter[] {
    const frequencies = getLetterFrequencies(text);
    const total = Object.values(frequencies).reduce((sum, count) => sum + count, 0);

    return Object.entries(frequencies)
        .sort(([a, countA], [b, countB]) => countB - countA || a.localeCompare(b))
        .map(([letter, count], index) => ({
            letter,
            count,
            percentage: total === 0 ? 0 : (count / total) * 100,
            englishLetter: ENGLISH_FREQUENCY_ORDER[index],
        }));
}

/**
 * Applies the rank-for-rank substitution from rankLettersByFrequency to the
 * text. Letters are upper-cased and replaced; spaces and punctuation are kept.
 */
export function applyFrequencySubstitution(text: string): string {
    const mapping = Object.fromEntries(
        rankLettersByFrequency(text).map(({ letter, englishLetter }) => [letter, englishLetter])
    );

    return text
        .toUpperCase()
        .split("")
        .map(char => mapping[char] ?? char)
        .join("");
}
