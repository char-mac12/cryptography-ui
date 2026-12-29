const ALPHABET = "ABCDEFGHIJKLMNOPQRSTUVWXYZ";

/**
 * A simple substitution key written as the cipher alphabet: the letter at
 * position i replaces the i-th letter of the plain alphabet. "ZEBRAS..."
 * means A→Z, B→E, C→B and so on.
 */
export type KeyAlphabet = string;

/** The keyword (repeats dropped) followed by the rest of the alphabet in order. */
export function keywordAlphabet(keyword: string): KeyAlphabet {
    const seen = new Set<string>();
    for (const char of keyword.toUpperCase() + ALPHABET) {
        if (char >= "A" && char <= "Z") seen.add(char);
    }
    return [...seen].join("");
}

function substitute(text: string, from: string, to: string): string {
    return text.replace(/[a-z]/gi, char => {
        const index = from.indexOf(char.toUpperCase());
        if (index === -1) return char;
        const replacement = to[index];
        return char === char.toUpperCase() ? replacement : replacement.toLowerCase();
    });
}

/** Replaces each letter using the key, keeping case, spaces and punctuation. */
export function encryptSubstitution(text: string, key: KeyAlphabet): string {
    return substitute(text, ALPHABET, key.toUpperCase());
}

export function decryptSubstitution(text: string, key: KeyAlphabet): string {
    return substitute(text, key.toUpperCase(), ALPHABET);
}
