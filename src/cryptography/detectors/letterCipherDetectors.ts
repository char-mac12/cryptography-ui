import { decryptCaesar } from "../ciphers/caesar";
import { atbash } from "../ciphers/atbash";
import { decryptAffine } from "../ciphers/affine";
import { decryptRailFence } from "../ciphers/railFence";
import { decryptVigenere } from "../ciphers/vigenere";
import { calculateEnglishScore } from "../analysis/englishScore";
import { calculateChiSquared } from "../analysis/chiSquared";
import { calculateIndexOfCoincidence } from "../analysis/indexOfCoincidence";
import { friedmanTest, likelyKeyLengthFromColumns, splitIntoColumns } from "../analysis/friedman";
import { kasiskiReport } from "../analysis/kasiski";
import { solveSubstitution } from "../solvers/substitutionSolver";
import { solveColumnar } from "../solvers/columnarSolver";
import { cipherAlphabetFromSolution, keywordForAlphabet } from "../solvers/crackers";
import { normaliseText } from "../utils/textNormaliser";
import { LETTERS } from "../utils/alphabet";
import type { CipherPrediction } from "./types";

/** Statistics shared by the letter-cipher detectors, computed once. */
export interface LetterProfile {
    text: string;
    letters: string;
    letterCount: number;
    /** Index of coincidence: ~0.067 for English and monoalphabetic ciphers, ~0.038 for random. */
    ic: number;
    /** Chi-squared per letter against English frequencies: low when the letters themselves are English. */
    chiPerLetter: number;
    /** English score (0–100) of the text as it stands. */
    englishScore: number;
}

export function profileLetters(text: string): LetterProfile {
    const letters = normaliseText(text);
    const letterCount = letters.length;

    return {
        text,
        letters,
        letterCount,
        ic: calculateIndexOfCoincidence(letters).score,
        chiPerLetter: letterCount === 0 ? Infinity : calculateChiSquared(letters) / letterCount,
        englishScore: calculateEnglishScore(text),
    };
}

// Thresholds, tuned on English test passages.
const MONO_IC = 0.055;          // at or above: one alphabet (mono or transposition)
const ENGLISH_LETTERS_CHI = 0.6; // at or below: letter frequencies are English
export const READABLE_SCORE = 55; // English score of a convincing decryption
const COLUMNAR_SOLVED_SCORE = 70;

function confidenceFromScore(score: number): number {
    return Math.round(Math.max(0, Math.min(99, score)));
}

function bestBy<T>(items: T[], score: (item: T) => number): { item: T; score: number } {
    let best = items[0];
    let bestScore = score(best);

    for (const item of items.slice(1)) {
        const value = score(item);
        if (value > bestScore) {
            best = item;
            bestScore = value;
        }
    }

    return { item: best, score: bestScore };
}

export function detectPlaintext(profile: LetterProfile): CipherPrediction | null {
    if (profile.englishScore < READABLE_SCORE) {
        return null;
    }

    return {
        id: "plaintext",
        cipher: "Not Encrypted (Readable Text)",
        confidence: confidenceFromScore(profile.englishScore),
        reasons: [
            `The text already scores ${profile.englishScore.toFixed(0)}/100 for looking like English`,
        ],
        analysisIds: ["english-score"],
    };
}

export function detectCaesar(profile: LetterProfile): CipherPrediction | null {
    const shifts = Array.from({ length: 25 }, (_, i) => i + 1);
    const { item: shift, score } = bestBy(shifts, s => calculateEnglishScore(decryptCaesar(profile.text, s)));

    if (score <= profile.englishScore) {
        return null;
    }

    const isRot13 = shift === 13;

    return {
        id: isRot13 ? "rot13" : "caesar",
        cipher: isRot13 ? "ROT-13 (Caesar shift 13)" : "Caesar Cipher",
        confidence: confidenceFromScore(score),
        reasons: [
            `Tried all 25 shifts: shift ${shift} gives the most English-like result (${score.toFixed(0)}/100)`,
            profile.ic >= MONO_IC
                ? `Index of coincidence ${profile.ic.toFixed(3)} fits a single-alphabet cipher`
                : `Index of coincidence ${profile.ic.toFixed(3)} is low for a Caesar cipher`,
        ],
        decryption: decryptCaesar(profile.text, shift),
        key: `shift ${shift}`,
        keyParams: { shift },
        toolId: isRot13 ? "rot13" : "caesar",
        analysisIds: ["frequency-analysis", "chi-squared"],
    };
}

export function detectAtbash(profile: LetterProfile): CipherPrediction | null {
    const decryption = atbash(profile.text);
    const score = calculateEnglishScore(decryption);

    if (score <= profile.englishScore) {
        return null;
    }

    return {
        id: "atbash",
        cipher: "Atbash Cipher",
        confidence: confidenceFromScore(score),
        reasons: [`Reversing the alphabet (A↔Z, B↔Y...) gives an English score of ${score.toFixed(0)}/100`],
        decryption,
        key: "A↔Z",
        toolId: "atbash",
        analysisIds: ["frequency-analysis"],
    };
}

const AFFINE_A = [3, 5, 7, 9, 11, 15, 17, 19, 21, 23, 25];

export function detectAffine(profile: LetterProfile): CipherPrediction | null {
    // a = 1 is a Caesar shift and (25, 25) is Atbash: both have their own detectors.
    const keys = AFFINE_A.flatMap(a => LETTERS.map((_, b) => ({ a, b })))
        .filter(({ a, b }) => !(a === 25 && b === 25));

    // Score on the letters only: much faster, and spacing doesn't change the ranking.
    const { item: key } = bestBy(keys, ({ a, b }) => calculateEnglishScore(decryptAffine(profile.letters, a, b)));
    const decryption = decryptAffine(profile.text, key.a, key.b);
    const score = calculateEnglishScore(decryption);

    if (score <= profile.englishScore) {
        return null;
    }

    return {
        id: "affine",
        cipher: "Affine Cipher",
        confidence: confidenceFromScore(score),
        reasons: [
            `Tried all ${keys.length} affine keys (excluding Caesar and Atbash): a = ${key.a}, b = ${key.b} is the best fit`,
            `Best decryption scores ${score.toFixed(0)}/100 for English`,
        ],
        decryption,
        key: `a = ${key.a}, b = ${key.b}`,
        keyParams: { a: key.a, b: key.b },
        toolId: "affine",
        analysisIds: ["frequency-analysis"],
    };
}

export function detectRailFence(profile: LetterProfile): CipherPrediction | null {
    const maxRails = Math.min(10, Math.floor(profile.letterCount / 2));

    if (maxRails < 2) {
        return null;
    }

    const rails = Array.from({ length: maxRails - 1 }, (_, i) => i + 2);
    const { item: railCount, score } = bestBy(rails, r => calculateEnglishScore(decryptRailFence(profile.letters, r)));

    if (score <= profile.englishScore) {
        return null;
    }

    return {
        id: "rail-fence",
        cipher: "Rail Fence Cipher",
        // Unreadable, it's only "less bad than as written": don't outrank the general transposition hint.
        confidence: score >= READABLE_SCORE ? confidenceFromScore(score) : Math.min(40, confidenceFromScore(score)),
        reasons: [
            "Letter frequencies match English, but the order doesn't: the hallmark of a transposition cipher",
            `Tried 2–${maxRails} rails: ${railCount} rails gives the most English-like result (${score.toFixed(0)}/100)`,
        ],
        decryption: decryptRailFence(profile.letters, railCount),
        key: `${railCount} rails`,
        keyParams: { rails: railCount },
        toolId: "rail-fence",
        analysisIds: ["english-score"],
    };
}

/** Finds the Caesar shift of one Vigenère column by matching English letter frequencies. */
function solveColumnShift(column: string): number {
    let bestShift = 0;
    let bestChi = Infinity;

    for (let shift = 0; shift < 26; shift++) {
        const chi = calculateChiSquared(decryptCaesar(column, shift));
        if (chi < bestChi) {
            bestChi = chi;
            bestShift = shift;
        }
    }

    return bestShift;
}

export function solveVigenereKey(letters: string, keyLength: number): string {
    return splitIntoColumns(letters, keyLength)
        .map(column => LETTERS[solveColumnShift(column)])
        .join("");
}

export function detectVigenere(profile: LetterProfile): CipherPrediction | null {
    if (profile.letterCount < 30 || profile.ic >= MONO_IC + 0.005) {
        return null;
    }

    const maxKeyLength = Math.min(16, Math.floor(profile.letterCount / 5));
    const columnLength = likelyKeyLengthFromColumns(friedmanTest(profile.letters, maxKeyLength));
    const kasiskiLengths = kasiskiReport(profile.letters, 3, maxKeyLength).likelyKeyLengths;

    const candidates = [...new Set([columnLength, ...kasiskiLengths])]
        .filter((length): length is number => length !== null && length >= 2);

    if (candidates.length === 0) {
        return null;
    }

    const attempts = candidates.map(length => {
        const key = solveVigenereKey(profile.letters, length);
        const decryption = decryptVigenere(profile.text, key);
        return { length, key, decryption, score: calculateEnglishScore(decryption) };
    });
    const best = bestBy(attempts, attempt => attempt.score).item;

    // A key of one repeated letter (like "HH") is just a Caesar shift, which
    // the Caesar detector already reports: listing it twice adds nothing.
    if (new Set(best.key).size === 1) {
        return null;
    }

    // A solved key gives readable text; if it doesn't, it's still probably
    // polyalphabetic, so report it with lower confidence from the statistics.
    const readable = best.score >= READABLE_SCORE;
    // Without a readable decryption, a low IC can't tell a long-key Vigenère
    // from random letters, so keep the confidence modest.
    const statisticalConfidence = 35;

    return {
        id: "vigenere",
        cipher: "Vigenère Cipher",
        confidence: readable ? confidenceFromScore(best.score) : statisticalConfidence,
        reasons: [
            `Index of coincidence ${profile.ic.toFixed(3)} is below English (0.067): several alphabets are in use`,
            `Likely key length ${best.length} (column IC${kasiskiLengths.includes(best.length) ? " and Kasiski agree" : ""})`,
            readable
                ? `Solving each column with frequency analysis gives the key "${best.key}"`
                : `Best key found, "${best.key}", doesn't give readable text. With no repeating key, it may be a running key (a book passage), a machine like Enigma, or a cipher that mixes letters in pairs`,
        ],
        decryption: best.decryption,
        key: best.key,
        keyParams: { keyword: best.key },
        toolId: "vigenere",
        analysisIds: ["friedman-test", "kasiski-examination", "index-of-coincidence"],
    };
}

export function detectPlayfair(profile: LetterProfile): CipherPrediction | null {
    const { letters, letterCount } = profile;

    if (letterCount < 20 || letterCount % 2 !== 0 || letters.includes("J")) {
        return null;
    }

    const pairs = letters.match(/../g) ?? [];
    const hasDoubledPair = pairs.some(pair => pair[0] === pair[1]);

    if (hasDoubledPair || profile.ic >= 0.065) {
        return null;
    }

    return {
        id: "playfair",
        cipher: "Playfair Cipher",
        confidence: 45,
        reasons: [
            "Even number of letters and no J (Playfair uses a 25-letter square)",
            "No pair of letters is a double like EE: Playfair never produces one",
            "No keyword to try directly, but it can often be solved from 300+ letters: use Try to solve",
        ],
        toolId: "playfair",
        analysisIds: ["n-gram-analysis"],
    };
}

export function detectSubstitution(profile: LetterProfile): CipherPrediction | null {
    if (profile.letterCount < 40 || profile.ic < MONO_IC || profile.chiPerLetter <= ENGLISH_LETTERS_CHI) {
        return null;
    }

    const solution = solveSubstitution(profile.text);
    const solvedScore = calculateEnglishScore(solution.plaintext);
    const solved = solvedScore >= READABLE_SCORE;

    return {
        id: "substitution",
        cipher: "Simple Substitution Cipher",
        // Unsolved, it's still a plausible guess; solved, it's as sure as the decryption reads.
        confidence: solved ? confidenceFromScore(solvedScore) : 40,
        reasons: [
            `Index of coincidence ${profile.ic.toFixed(3)} fits a single alphabet, but the letters aren't English`,
            "No Caesar, Atbash or Affine key fits, so the alphabet is probably scrambled",
            solved
                ? "Solved by hill climbing: swapping key letters until the text scores as English"
                : "Hill climbing didn't find readable English, so the decryption shown is the best attempt",
            ...(profile.letterCount < 100 ? ["Short texts can solve with a few letters wrong; more ciphertext helps"] : []),
        ],
        solved,
        decryption: solution.plaintext,
        keyMapping: solution.key,
        ...(solved ? { keyParams: { keyword: keywordForAlphabet(cipherAlphabetFromSolution(solution.key)) }, toolId: "keyword-substitution" } : {}),
        analysisIds: ["frequency-analysis", "n-gram-analysis"],
    };
}

export function detectTransposition(profile: LetterProfile): CipherPrediction | null {
    if (
        profile.letterCount < 30 ||
        profile.ic < MONO_IC ||
        profile.chiPerLetter > ENGLISH_LETTERS_CHI ||
        profile.englishScore >= READABLE_SCORE
    ) {
        return null;
    }

    const solution = solveColumnar(profile.letters);
    const solvedScore = calculateEnglishScore(solution.plaintext);

    // A true columnar solve reads clearly (85+ on test passages); double
    // transpositions and grilles can reach the high 50s by chance.
    if (solvedScore >= COLUMNAR_SOLVED_SCORE) {
        return {
            id: "columnar-transposition",
            cipher: "Columnar Transposition",
            confidence: confidenceFromScore(solvedScore),
            reasons: [
                "Letter frequencies match English, but the letters are out of order",
                `Rearranging into ${solution.columns} columns and reading them in the right order gives English`,
                "Found by testing column orders and keeping the one that reads most like English",
            ],
            decryption: solution.plaintext,
            key: `${solution.columns} columns, keyword ${solution.keyword}`,
            keyParams: { keyword: solution.keyword },
            toolId: "columnar-transposition",
            analysisIds: ["frequency-analysis", "english-score"],
        };
    }

    return {
        id: "transposition",
        cipher: "Transposition Cipher",
        confidence: 45,
        reasons: [
            "Letter frequencies match English, but the text doesn't read as English",
            "The letters have been rearranged rather than replaced",
            "No rail fence, scytale or columnar key (up to 12 columns) gives English, so it may be a double transposition, a turning grille or another rearrangement",
        ],
        analysisIds: ["frequency-analysis", "english-score"],
    };
}
