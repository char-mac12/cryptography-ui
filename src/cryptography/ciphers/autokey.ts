import { ALPHABET_SIZE, LETTERS } from "../utils/alphabet";
import { normaliseText } from "../utils/textNormaliser";

// Autokey (Vigenère's own cipher): a short primer key, then the message
// itself as the rest of the key. The key never repeats, so Kasiski and
// Friedman, which look for a repeating key, don't apply.

function requireKey(key: string): string {
    const clean = normaliseText(key);
    if (!clean) throw new Error("Key must contain at least one letter");
    return clean;
}

/** The key letters used for each plaintext letter: the primer, then the plaintext. */
export function autokeyKeystream(plaintext: string, key: string): string {
    const letters = normaliseText(plaintext);
    return (requireKey(key) + letters).slice(0, letters.length);
}

export function encryptAutokey(text: string, key: string): string {
    const stream = autokeyKeystream(text, key);
    let i = 0;
    return text.toUpperCase().replace(/[A-Z]/g, char => {
        const shifted = (LETTERS.indexOf(char) + LETTERS.indexOf(stream[i++])) % ALPHABET_SIZE;
        return LETTERS[shifted];
    });
}

export function decryptAutokey(text: string, key: string): string {
    // Each recovered letter becomes key for a later one.
    const stream = requireKey(key).split("");
    let i = 0;
    return text.toUpperCase().replace(/[A-Z]/g, char => {
        const plain = LETTERS[(LETTERS.indexOf(char) - LETTERS.indexOf(stream[i++]) + ALPHABET_SIZE) % ALPHABET_SIZE];
        stream.push(plain);
        return plain;
    });
}
