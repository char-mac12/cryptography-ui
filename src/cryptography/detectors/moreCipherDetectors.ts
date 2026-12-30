// Detectors for ciphers the first round of detectors didn't cover: Beaufort,
// autokey, Hill, scytale (letter ciphers), ADFGVX and the straddling
// checkerboard (recognised by their symbols).

import { calculateEnglishScore } from "../analysis/englishScore";
import { beaufort } from "../ciphers/beaufort";
import { decryptAutokey } from "../ciphers/autokey";
import { decryptHill } from "../ciphers/hill";
import { decryptScytale } from "../ciphers/scytale";
import { buildCheckerboard, decryptCheckerboard } from "../ciphers/straddlingCheckerboard";
import { crackAutokey, crackHill, crackPolyalphabetic, crackScytale } from "../solvers/crackers";
import type { LetterProfile } from "./letterCipherDetectors";
import { READABLE_SCORE } from "./letterCipherDetectors";
import type { CipherPrediction } from "./types";

const MONO_IC = 0.055;
const ENGLISH_LETTERS_CHI = 0.6;

const confidence = (score: number) => Math.round(Math.max(0, Math.min(99, score)));

/** Beaufort: like Vigenère, but plain = key − cipher. Only reported when it reads. */
export function detectBeaufort(profile: LetterProfile): CipherPrediction | null {
    if (profile.letterCount < 30 || profile.ic >= MONO_IC + 0.005) return null;
    const crack = crackPolyalphabetic(profile.letters, "beaufort");
    // One repeated letter is a single reversed shift, which Affine covers.
    if (crack.keyLength < 2 || new Set(crack.key).size === 1) return null;
    const decryption = beaufort(profile.text, crack.key);
    const score = calculateEnglishScore(decryption);
    if (score < READABLE_SCORE) return null;
    return {
        id: "beaufort",
        cipher: "Beaufort Cipher",
        confidence: confidence(score),
        reasons: [
            `Index of coincidence ${profile.ic.toFixed(3)} is below English: several alphabets are in use`,
            `Key length ${crack.keyLength}, and each column solves as a Beaufort shift (plain = key − cipher), not a Vigenère one`,
            `The key "${crack.key}" gives readable text`,
        ],
        decryption,
        key: crack.key,
        keyParams: { keyword: crack.key },
        toolId: "beaufort",
        analysisIds: ["friedman-test", "kasiski-examination"],
    };
}

/** Autokey: the plaintext becomes the key, so there's no repeating period. Only reported when it reads. */
export function detectAutokey(profile: LetterProfile): CipherPrediction | null {
    // Below about 60 letters, some primer can make almost anything look English.
    if (profile.letterCount < 60 || profile.ic >= MONO_IC + 0.005) return null;
    const [best] = crackAutokey(profile.letters);
    if (!best) return null;
    const decryption = decryptAutokey(profile.text, best.primer);
    const score = calculateEnglishScore(decryption);
    if (score < READABLE_SCORE) return null;
    return {
        id: "autokey",
        cipher: "Autokey Cipher",
        confidence: confidence(score),
        reasons: [
            `Index of coincidence ${profile.ic.toFixed(3)} is below English, but no repeating key length fits well`,
            `With a ${best.primer.length}-letter primer, each chain of letters ${best.primer.length} apart depends on one primer letter, so each can be solved by letter counts`,
            `The primer "${best.primer}" gives readable text`,
        ],
        decryption,
        key: best.primer,
        keyParams: { keyword: best.primer },
        toolId: "autokey",
    };
}

/** Hill (2×2): each row of the inverse key is found on its own by letter counts. Only reported when it reads. */
export function detectHill(profile: LetterProfile): CipherPrediction | null {
    if (profile.letterCount < 40 || profile.ic >= MONO_IC) return null;
    const [best] = crackHill(profile.letters, 2);
    if (!best) return null;
    const decryption = decryptHill(profile.text, best.key);
    const score = calculateEnglishScore(decryption);
    if (score < READABLE_SCORE) return null;
    return {
        id: "hill",
        cipher: "Hill Cipher (2×2)",
        confidence: confidence(score),
        reasons: [
            "Letters are mixed in pairs, so single-letter statistics look almost random",
            "Each row of the 2×2 decryption matrix was found separately, by which one gives English letter counts",
            `The key "${best.key}" decrypts the text`,
        ],
        decryption,
        key: best.key,
        keyParams: { keyword: best.key },
        toolId: "hill",
    };
}

/** Scytale: letters written around a rod. Only reported when a rod size reads. */
export function detectScytale(profile: LetterProfile): CipherPrediction | null {
    if (profile.letterCount < 20 || profile.ic < MONO_IC || profile.chiPerLetter > ENGLISH_LETTERS_CHI) return null;
    const [best] = crackScytale(profile.letters);
    if (!best) return null;
    const decryption = decryptScytale(profile.letters, best.key);
    const score = calculateEnglishScore(decryption);
    if (score < READABLE_SCORE) return null;
    return {
        id: "scytale",
        cipher: "Scytale",
        // Just below an equally readable rail fence or columnar answer.
        confidence: confidence(score - 1),
        reasons: [
            "Letter frequencies match English, but the letters are out of order",
            `Winding the strip around a rod ${best.key} letters round gives English`,
        ],
        decryption,
        key: `${best.key} letters around the rod`,
        keyParams: { turns: best.key },
        toolId: "scytale",
        analysisIds: ["frequency-analysis"],
    };
}

/** ADFGVX (or ADFGX): only those six (or five) letters. */
export function detectAdfgvx(text: string): CipherPrediction | null {
    const letters = text.toUpperCase().replace(/[^A-Z]/g, "");
    if (letters.length < 10 || /[^A-Z\s]/i.test(text.replace(/[\s.,]/g, "")) || !/^[ADFGVX]+$/.test(letters)) return null;
    const usesV = letters.includes("V");
    return {
        id: "adfgvx",
        cipher: usesV ? "ADFGVX Cipher" : "ADFGX Cipher",
        confidence: letters.length % 2 === 0 ? 93 : 85,
        reasons: [
            `Only the letters ${usesV ? "A, D, F, G, V and X" : "A, D, F, G and X"}: the row and column labels of the ${usesV ? "6×6" : "5×5"} square`,
            "They were chosen because they sound very different in Morse code",
            "Decrypting needs both the square and the transposition keyword: open it in the workshop to try them",
        ],
        toolId: "adfgvx",
    };
}

/** Digits in groups of five: a straddling checkerboard, perhaps with a number added. */
export function detectStraddlingCheckerboard(text: string): CipherPrediction | null {
    const trimmed = text.trim();
    if (!/^[\d\s]+$/.test(trimmed)) return null;
    const groups = trimmed.split(/\s+/);
    const digits = groups.join("");
    if (digits.length < 15) return null;
    const fives = groups.length > 1 && groups.slice(0, -1).every(group => group.length === 5) && groups[groups.length - 1].length <= 5;
    const decryption = decryptCheckerboard(digits, buildCheckerboard());
    const score = calculateEnglishScore(decryption);
    const readable = score >= READABLE_SCORE;
    if (!readable && !fives) return null;
    return {
        id: "straddling-checkerboard",
        cipher: "Straddling Checkerboard",
        confidence: readable ? confidence(score) : 50,
        reasons: [
            fives ? "Only digits, sent in groups of five like spy messages" : "Only digits",
            readable
                ? "Reading it with the standard ETAONRIS board (blanks at 2 and 6) gives English"
                : "The standard ETAONRIS board doesn't give English, so the board has a different keyword or a secret number was added",
        ],
        solved: readable,
        decryption: readable ? decryption : undefined,
        toolId: "straddling-checkerboard",
    };
}

/**
 * No J in a long text points to a 25-letter square, as in Playfair,
 * Four-square and Bifid. Playfair has its own detector (it also never makes
 * a doubled pair); this covers the others.
 */
export function detectSquareCipher(profile: LetterProfile): CipherPrediction | null {
    const { letters, letterCount } = profile;
    if (letterCount < 80 || letters.includes("J") || profile.ic >= MONO_IC) return null;
    const pairs = letters.length % 2 === 0 ? letters.match(/../g) ?? [] : [];
    const doubledPair = pairs.some(pair => pair[0] === pair[1]);
    // Playfair's detector covers even texts without doubled pairs.
    if (pairs.length > 0 && !doubledPair) return null;
    // J is rare in English anyway: expect about 0.15% of letters.
    const expectedJ = letterCount * 0.0015;
    return {
        id: "square-cipher",
        cipher: "Four-square or Bifid",
        confidence: Math.round(Math.min(48, 36 + expectedJ * 4)),
        reasons: [
            `No J in ${letterCount} letters: these ciphers use a 25-letter square, with I and J sharing a cell`,
            "Single-letter statistics look almost random, which fits letters being mixed in pairs or by coordinates",
            letters.length % 2 === 0 ? "Even length, as Four-square needs" : "Odd length, which rules out Four-square: Bifid is more likely",
            "Solving needs the keyword squares: try them in the workshop",
        ],
        toolId: letters.length % 2 === 0 ? "four-square" : "bifid",
    };
}
