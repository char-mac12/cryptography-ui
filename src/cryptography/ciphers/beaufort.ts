import { ALPHABET_SIZE, LETTERS } from "../utils/alphabet";
import { normaliseText } from "../utils/textNormaliser";

/**
 * Beaufort cipher: like Vigenère but each letter becomes key − letter
 * instead of letter + key. That makes it its own inverse, so the same
 * operation encrypts and decrypts (it was used in the M-209 machine).
 */
export function beaufort(text: string, key: string): string {
    const cleanKey = normaliseText(key);
    if (!cleanKey) throw new Error("Key must contain at least one letter");
    let i = 0;
    return text.toUpperCase().replace(/[A-Z]/g, char => {
        const keyLetter = LETTERS.indexOf(cleanKey[i++ % cleanKey.length]);
        return LETTERS[(keyLetter - LETTERS.indexOf(char) + ALPHABET_SIZE) % ALPHABET_SIZE];
    });
}
