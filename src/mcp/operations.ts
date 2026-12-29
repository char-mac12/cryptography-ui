// The MCP server's tools, as plain functions over the project's tested
// cryptography code. Kept free of the MCP SDK so they're easy to test and
// reuse; server.ts wires them up as tools.

import { encryptCaesar, decryptCaesar } from "../cryptography/ciphers/caesar";
import { rot13 } from "../cryptography/ciphers/rot13";
import { atbash } from "../cryptography/ciphers/atbash";
import { encryptAffine, decryptAffine } from "../cryptography/ciphers/affine";
import { encryptVigenere, decryptVigenere } from "../cryptography/ciphers/vigenere";
import { beaufort } from "../cryptography/ciphers/beaufort";
import { encryptAutokey, decryptAutokey } from "../cryptography/ciphers/autokey";
import { encryptSubstitution, decryptSubstitution, keywordAlphabet } from "../cryptography/ciphers/substitution";
import { encryptRailFence, decryptRailFence } from "../cryptography/ciphers/railFence";
import { encryptScytale, decryptScytale } from "../cryptography/ciphers/scytale";
import { encryptColumnar, decryptColumnar } from "../cryptography/ciphers/columnarTransposition";
import { encryptPlayfair, decryptPlayfair } from "../cryptography/ciphers/playfair";
import { encryptFourSquare, decryptFourSquare } from "../cryptography/ciphers/fourSquare";
import { encryptBifid, decryptBifid } from "../cryptography/ciphers/bifid";
import { encryptHill, decryptHill } from "../cryptography/ciphers/hill";
import { ADFGVX_DEFAULT_SQUARE, encryptAdfgvx, decryptAdfgvx } from "../cryptography/ciphers/adfgvx";
import { encryptBacon, decryptBacon } from "../cryptography/ciphers/bacon";
import { DEFAULT_ENIGMA_SETTINGS, REFLECTORS, ROTORS, enigma, type EnigmaSettings } from "../cryptography/ciphers/enigma";
import { characterToMorse, morseToCharacter } from "../cryptography/encodings/morseCode";
import { base64ToText, textToBase64 } from "../cryptography/encodings/base64";
import { binaryToText, textToBinary } from "../cryptography/encodings/binary";
import { asciiToText, textToAscii } from "../cryptography/encodings/ascii";
import { characterToNatoPhonetic, natoPhoneticToCharacter } from "../cryptography/encodings/natoPhonetic";
import { characterToPolybius, polybiusSquare, polybiusToCharacter } from "../cryptography/encodings/polybius";
import { characterToTapCode, tapCodeToCharacter } from "../cryptography/encodings/tapCode";
import { characterToSemaphore, semaphoreToCharacter } from "../cryptography/encodings/semaphore";
import { a1z26ToText, textToA1Z26 } from "../cryptography/encodings/a1z26";
import { brailleToText, textToBraille } from "../cryptography/encodings/braille";
import { base32ToText, textToBase32 } from "../cryptography/encodings/base32";
import { textToUrlEncoding, urlEncodingToText } from "../cryptography/encodings/urlEncoding";
import { baudotToText, textToBaudot } from "../cryptography/encodings/baudot";
import { multiTapToText, textToMultiTap } from "../cryptography/encodings/phoneKeypad";
import { decryptRunningKey, encryptRunningKey } from "../cryptography/ciphers/runningKey";
import { decryptDoubleTransposition, encryptDoubleTransposition } from "../cryptography/ciphers/doubleTransposition";
import { buildCheckerboard, decryptCheckerboard, encryptCheckerboard } from "../cryptography/ciphers/straddlingCheckerboard";
import { decryptTurningGrille, encryptTurningGrille } from "../cryptography/ciphers/turningGrille";
import { DEFAULT_DISC_ORDER, decryptJefferson, encryptJefferson, parseDiscOrder } from "../cryptography/ciphers/jeffersonWheel";
import { analyseText } from "../cryptography/analysis/analyser";
import { quadgramScore } from "../cryptography/analysis/quadgramScore";
import { kasiskiReport } from "../cryptography/analysis/kasiski";
import { friedmanKeyLengthEstimate } from "../cryptography/analysis/friedman";
import { detectCipher } from "../cryptography/detectors/detector";
import { calculateEnglishScore } from "../cryptography/analysis/englishScore";
import { cipherAlphabetFromSolution, crackAffine, crackHill, crackHillWithCrib, crackPolyalphabetic, crackScytale, keyLengthScores, keywordForAlphabet } from "../cryptography/solvers/crackers";
import { solveSubstitution } from "../cryptography/solvers/substitutionSolver";
import { solveColumnar } from "../cryptography/solvers/columnarSolver";
import { isPlayfairSolved, solvePlayfair } from "../cryptography/solvers/playfairSolver";

/** Settings a cipher may need; each cipher uses only some of them. */
export interface CipherParams {
    key?: string;
    key2?: string;
    shift?: number;
    a?: number;
    b?: number;
    rails?: number;
    turns?: number;
    period?: number;
    enigma?: {
        rotors?: string[];
        reflector?: string;
        /** Ring settings as letters, e.g. "AAA". */
        rings?: string;
        /** Starting positions as letters, e.g. "AAA". */
        positions?: string;
        plugboard?: string;
    };
}

/** Thrown for bad input; the server reports the message to the model. */
export class InputError extends Error {}

function need<T>(value: T | undefined, name: string, cipher: string): T {
    if (value === undefined || value === "") throw new InputError(`${cipher} needs "${name}".`);
    return value;
}

function lettersToNumbers(letters: string | undefined, name: string): [number, number, number] | undefined {
    if (letters === undefined) return undefined;
    const clean = letters.toUpperCase().replace(/[^A-Z]/g, "");
    if (clean.length !== 3) throw new InputError(`Enigma "${name}" must be three letters, e.g. "AAA".`);
    return [...clean].map(char => char.charCodeAt(0) - 65) as [number, number, number];
}

function enigmaSettings(params: CipherParams): EnigmaSettings {
    const given = params.enigma ?? {};
    const rotors = given.rotors ?? DEFAULT_ENIGMA_SETTINGS.rotors;
    if (rotors.length !== 3 || rotors.some(rotor => !ROTORS[rotor])) {
        throw new InputError(`Enigma "rotors" must be three of ${Object.keys(ROTORS).join(", ")}, left to right.`);
    }
    const reflector = given.reflector ?? DEFAULT_ENIGMA_SETTINGS.reflector;
    if (!REFLECTORS[reflector]) throw new InputError(`Enigma "reflector" must be one of ${Object.keys(REFLECTORS).join(", ")}.`);
    return {
        rotors: rotors as [string, string, string],
        reflector,
        rings: lettersToNumbers(given.rings, "rings") ?? DEFAULT_ENIGMA_SETTINGS.rings,
        positions: lettersToNumbers(given.positions, "positions") ?? DEFAULT_ENIGMA_SETTINGS.positions,
        plugboard: given.plugboard ?? "",
    };
}

interface CipherSpec {
    description: string;
    encrypt: (text: string, params: CipherParams) => string;
    decrypt: (text: string, params: CipherParams) => string;
}

function discOrder(key: string | undefined): number[] {
    if (!key) return DEFAULT_DISC_ORDER;
    const order = parseDiscOrder(key);
    if (!order) throw new InputError("The disc order must be distinct numbers from 1 to 25.");
    return order;
}

const square = (params: CipherParams) => (params.key2 ?? ADFGVX_DEFAULT_SQUARE);

export const CIPHERS = {
    caesar: {
        description: 'Shift each letter by "shift" (1–25).',
        encrypt: (text, p) => encryptCaesar(text, need(p.shift, "shift", "Caesar")),
        decrypt: (text, p) => decryptCaesar(text, need(p.shift, "shift", "Caesar")),
    },
    rot13: { description: "Caesar shift 13; its own inverse.", encrypt: text => rot13(text), decrypt: text => rot13(text) },
    atbash: { description: "Reverse the alphabet (A↔Z); its own inverse.", encrypt: text => atbash(text), decrypt: text => atbash(text) },
    affine: {
        description: 'E(x) = a·x + b mod 26: "a" coprime with 26 (1,3,5,7,9,11,15,17,19,21,23,25), "b" 0–25.',
        encrypt: (text, p) => encryptAffine(text, need(p.a, "a", "Affine"), need(p.b, "b", "Affine")),
        decrypt: (text, p) => decryptAffine(text, need(p.a, "a", "Affine"), need(p.b, "b", "Affine")),
    },
    vigenere: {
        description: 'Polyalphabetic shift by the letters of "key".',
        encrypt: (text, p) => encryptVigenere(text, need(p.key, "key", "Vigenère")),
        decrypt: (text, p) => decryptVigenere(text, need(p.key, "key", "Vigenère")),
    },
    beaufort: {
        description: 'Like Vigenère but plain = key − cipher; with "key", its own inverse.',
        encrypt: (text, p) => beaufort(text, need(p.key, "key", "Beaufort")),
        decrypt: (text, p) => beaufort(text, need(p.key, "key", "Beaufort")),
    },
    autokey: {
        description: 'Vigenère whose key is "key" followed by the plaintext itself.',
        encrypt: (text, p) => encryptAutokey(text, need(p.key, "key", "Autokey")),
        decrypt: (text, p) => decryptAutokey(text, need(p.key, "key", "Autokey")),
    },
    "keyword-substitution": {
        description: 'Simple substitution with the cipher alphabet built from "key" (repeats dropped) then the rest of the alphabet. A full 26-letter key is used as the alphabet itself.',
        encrypt: (text, p) => encryptSubstitution(text, keywordAlphabet(need(p.key, "key", "Keyword substitution"))),
        decrypt: (text, p) => decryptSubstitution(text, keywordAlphabet(need(p.key, "key", "Keyword substitution"))),
    },
    "rail-fence": {
        description: 'Zig-zag transposition over "rails" rows (2 or more). Removes non-letters.',
        encrypt: (text, p) => encryptRailFence(text, need(p.rails, "rails", "Rail fence")),
        decrypt: (text, p) => decryptRailFence(text, need(p.rails, "rails", "Rail fence")),
    },
    scytale: {
        description: 'Transposition by a rod with "turns" letters around it.',
        encrypt: (text, p) => encryptScytale(text, need(p.turns, "turns", "Scytale")),
        decrypt: (text, p) => decryptScytale(text, need(p.turns, "turns", "Scytale")),
    },
    columnar: {
        description: 'Columnar transposition: write in rows under "key", read columns in its alphabetical order (irregular grid, no padding).',
        encrypt: (text, p) => encryptColumnar(text, need(p.key, "key", "Columnar")),
        decrypt: (text, p) => decryptColumnar(text, need(p.key, "key", "Columnar")),
    },
    "running-key": {
        description: 'Vigenère keyed by a long passage: "key" is the passage text (letters past its end are left unchanged).',
        encrypt: (text, p) => encryptRunningKey(text, need(p.key, "key", "Running key")),
        decrypt: (text, p) => decryptRunningKey(text, need(p.key, "key", "Running key")),
    },
    "double-transposition": {
        description: 'Columnar transposition with "key", then again with "key2".',
        encrypt: (text, p) => encryptDoubleTransposition(text, need(p.key, "key", "Double transposition"), need(p.key2, "key2", "Double transposition")),
        decrypt: (text, p) => decryptDoubleTransposition(text, need(p.key, "key", "Double transposition"), need(p.key2, "key2", "Double transposition")),
    },
    "straddling-checkerboard": {
        description: 'Letters to digits: top row from "key" (default ETAONRIS) with blanks at 2 and 6; optional "key2" is a number added digit by digit without carrying.',
        encrypt: (text, p) => encryptCheckerboard(text, buildCheckerboard(p.key || undefined), p.key2 ?? ""),
        decrypt: (text, p) => decryptCheckerboard(text, buildCheckerboard(p.key || undefined), p.key2 ?? ""),
    },
    "turning-grille": {
        description: 'A 6×6 grille whose holes are picked by "key"; pads with X to whole grids. Removes non-letters.',
        encrypt: (text, p) => encryptTurningGrille(text, need(p.key, "key", "Turning grille")),
        decrypt: (text, p) => decryptTurningGrille(text, need(p.key, "key", "Turning grille")),
    },
    "jefferson-wheel": {
        description: 'The site\'s 25-disc wheel: "key" is the disc order (e.g. "7 3 12 1", default 1–25) and "shift" the rows down to read (1–25).',
        encrypt: (text, p) => encryptJefferson(text, discOrder(p.key), need(p.shift, "shift", "Jefferson wheel")),
        decrypt: (text, p) => decryptJefferson(text, discOrder(p.key), need(p.shift, "shift", "Jefferson wheel")),
    },
    playfair: {
        description: 'Digraph cipher on a 5×5 square from "key" (J merged into I; doubled letters split with X).',
        encrypt: (text, p) => encryptPlayfair(text, need(p.key, "key", "Playfair")),
        decrypt: (text, p) => decryptPlayfair(text, need(p.key, "key", "Playfair")),
    },
    "four-square": {
        description: 'Digraph cipher with two keyed squares from "key" and "key2".',
        encrypt: (text, p) => encryptFourSquare(text, need(p.key, "key", "Four-square"), need(p.key2, "key2", "Four-square")),
        decrypt: (text, p) => decryptFourSquare(text, need(p.key, "key", "Four-square"), need(p.key2, "key2", "Four-square")),
    },
    bifid: {
        description: 'Polybius coordinates mixed and recombined, square from "key"; optional "period" (0 = whole message).',
        encrypt: (text, p) => encryptBifid(text, need(p.key, "key", "Bifid"), p.period ?? 0),
        decrypt: (text, p) => decryptBifid(text, need(p.key, "key", "Bifid"), p.period ?? 0),
    },
    hill: {
        description: 'Matrix cipher: "key" is 4 letters (2×2) or 9 (3×3), row by row, A = 0; must be invertible mod 26.',
        encrypt: (text, p) => encryptHill(text, need(p.key, "key", "Hill")),
        decrypt: (text, p) => decryptHill(text, need(p.key, "key", "Hill")),
    },
    adfgvx: {
        description: `Fractionating cipher: "key" is the transposition keyword; "key2" the 36-character square (default ${ADFGVX_DEFAULT_SQUARE}).`,
        encrypt: (text, p) => encryptAdfgvx(text, square(p), need(p.key, "key", "ADFGVX")),
        decrypt: (text, p) => decryptAdfgvx(text, square(p), need(p.key, "key", "ADFGVX")),
    },
    bacon: { description: "Each letter as five A/B symbols.", encrypt: text => encryptBacon(text), decrypt: text => decryptBacon(text) },
    enigma: {
        description: 'Enigma I with "enigma" settings: rotors (e.g. ["I","II","III"]), reflector, rings and positions as letters ("AAA"), plugboard pairs ("AB CD"). Its own inverse with the same settings.',
        encrypt: (text, p) => enigma(text, enigmaSettings(p)),
        decrypt: (text, p) => enigma(text, enigmaSettings(p)),
    },
} satisfies Record<string, CipherSpec>;

export type CipherId = keyof typeof CIPHERS;
export const CIPHER_IDS = Object.keys(CIPHERS) as [CipherId, ...CipherId[]];

function wrapErrors<T>(run: () => T): T {
    try {
        return run();
    } catch (error) {
        if (error instanceof InputError) throw error;
        throw new InputError(error instanceof Error ? error.message : String(error));
    }
}

export function runCipher(direction: "encrypt" | "decrypt", cipher: CipherId, text: string, params: CipherParams): string {
    return wrapErrors(() => CIPHERS[cipher][direction](text, params));
}

// --- Encodings ----------------------------------------------------------------

interface EncodingSpec {
    description: string;
    encode: (text: string) => string;
    decode: (text: string) => string;
}

export const ENCODINGS = {
    morse: { description: "International Morse: letters separated by spaces, words by /.", encode: characterToMorse, decode: morseToCharacter },
    base64: {
        description: "Base64 of the UTF-8 bytes.",
        encode: textToBase64,
        decode: text => {
            const decoded = base64ToText(text);
            if (decoded === null) throw new InputError("That isn't valid Base64.");
            return decoded;
        },
    },
    binary: { description: "8-bit binary of each byte, space separated.", encode: textToBinary, decode: binaryToText },
    "ascii-decimal": { description: "Character codes in decimal.", encode: text => textToAscii(text, "decimal"), decode: text => asciiToText(text, "decimal") },
    "ascii-hex": { description: "Character codes in hex.", encode: text => textToAscii(text, "hex"), decode: text => asciiToText(text, "hex") },
    nato: { description: "NATO phonetic alphabet (Alfa, Bravo…).", encode: characterToNatoPhonetic, decode: natoPhoneticToCharacter },
    polybius: {
        description: "Row-column pairs on the standard 5×5 square (I/J share a cell).",
        encode: text => characterToPolybius(text, polybiusSquare),
        decode: text => polybiusToCharacter(text, polybiusSquare),
    },
    "tap-code": { description: "Prison tap code as row-column pairs (C/K share a cell).", encode: characterToTapCode, decode: tapCodeToCharacter },
    semaphore: { description: "Flag semaphore as pairs of directions.", encode: characterToSemaphore, decode: semaphoreToCharacter },
    a1z26: { description: "Letter numbers A=1 … Z=26: letters joined by -, words separated by spaces.", encode: textToA1Z26, decode: a1z26ToText },
    braille: { description: "Grade 1 English Braille as Unicode Braille cells (decodes to lowercase).", encode: textToBraille, decode: brailleToText },
    base32: {
        description: "RFC 4648 Base32 of the UTF-8 bytes.",
        encode: textToBase32,
        decode: text => {
            const decoded = base32ToText(text);
            if (decoded === null) throw new InputError("That isn't valid Base32.");
            return decoded;
        },
    },
    url: {
        description: "URL percent-encoding of the UTF-8 bytes.",
        encode: textToUrlEncoding,
        decode: text => {
            const decoded = urlEncodingToText(text);
            if (decoded === null) throw new InputError("That isn't valid percent-encoding.");
            return decoded;
        },
    },
    baudot: { description: "ITA2 Baudot code as 5-bit groups, with LTRS/FIGS shifts.", encode: textToBaudot, decode: baudotToText },
    "phone-keypad": { description: "Phone keypad multi-tap (44 444 = HI), 0 for a space.", encode: textToMultiTap, decode: multiTapToText },
} satisfies Record<string, EncodingSpec>;

export type EncodingId = keyof typeof ENCODINGS;
export const ENCODING_IDS = Object.keys(ENCODINGS) as [EncodingId, ...EncodingId[]];

export function runEncoding(direction: "encode" | "decode", encoding: EncodingId, text: string): string {
    return wrapErrors(() => ENCODINGS[encoding][direction](text));
}

// --- Analysis -------------------------------------------------------------------

const round = (value: number, places = 4) => Math.round(value * 10 ** places) / 10 ** places;

function top(counts: Record<string, number>, count: number) {
    return Object.entries(counts).sort((a, b) => b[1] - a[1]).slice(0, count).map(([gram, n]) => ({ gram, count: n }));
}

/** The statistics a codebreaker would look at first. */
export function analyse(text: string) {
    const result = analyseText(text);
    const letters = result.coincidence.letterCount;
    const percentages = Object.entries(result.frequencies.letters)
        .map(([letter, count]) => ({ letter, percent: letters ? round((count / letters) * 100, 2) : 0 }))
        .filter(entry => entry.percent > 0)
        .sort((a, b) => b.percent - a.percent);
    const kasiski = kasiskiReport(text);
    return {
        letterCount: letters,
        indexOfCoincidence: round(result.coincidence.indexOfCoincidence),
        indexOfCoincidenceGuide: "English ≈ 0.0667 (monoalphabetic ciphers keep it); random ≈ 0.0385 (polyalphabetic ciphers move toward it).",
        entropyBitsPerLetter: round(result.entropy.lettersOnly, 3),
        englishScore: Math.round(result.language.englishScore),
        englishScoreGuide: "0–100; readable English usually scores 60+.",
        quadgramScore: round(quadgramScore(text), 3),
        quadgramScoreGuide: "Average log10 probability of four-letter sequences: English ≈ -4.5 or higher, random ≈ -6.",
        letterFrequencies: percentages,
        topBigrams: top(result.ngrams.bigrams, 10),
        topTrigrams: top(result.ngrams.trigrams, 10),
        friedmanKeyLength: friedmanKeyLengthEstimate(text),
        columnIcByKeyLength: keyLengthScores(text, 16).map(entry => ({ keyLength: entry.length, ic: round(entry.ic) })),
        kasiski: {
            likelyKeyLengths: kasiski.likelyKeyLengths.slice(0, 5),
            repeatedSequences: kasiski.sequences.slice(0, 10).map(sequence => ({ ...sequence })),
        },
    };
}

export function detect(text: string, limit = 5) {
    const result = detectCipher(text);
    return {
        letterCount: result.letterCount,
        notes: result.notes,
        predictions: result.predictions.slice(0, limit).map(prediction => ({
            cipher: prediction.id,
            name: prediction.cipher,
            confidence: Math.round(prediction.confidence),
            solved: prediction.solved,
            key: prediction.key,
            keyParams: prediction.keyParams,
            decryption: prediction.decryption,
            reasons: prediction.reasons,
        })),
    };
}

// --- Cracking --------------------------------------------------------------------

export const CRACK_METHODS = [
    "caesar", "affine", "vigenere", "beaufort", "rail-fence", "scytale",
    "substitution", "columnar", "playfair", "hill-2x2", "hill-3x3", "hill-known-word",
] as const;
export type CrackMethod = typeof CRACK_METHODS[number];

export interface CrackOptions {
    keyLength?: number;
    knownWord?: string;
    limit?: number;
}

interface Candidate { key: string; keyParams?: Record<string, string | number>; score: number; text: string }

const PREVIEW = 400;
const preview = (text: string) => (text.length > PREVIEW ? `${text.slice(0, PREVIEW)}…` : text);
const englishScore = (text: string) => Math.round(calculateEnglishScore(text.slice(0, 300)));

function ranked(candidates: Candidate[], limit: number) {
    return candidates.sort((a, b) => b.score - a.score).slice(0, limit).map(candidate => ({ ...candidate, text: preview(candidate.text) }));
}

export function crack(method: CrackMethod, ciphertext: string, options: CrackOptions = {}) {
    const limit = options.limit ?? 5;
    const letters = ciphertext.replace(/[^a-z]/gi, "").length;
    if (letters < 4) throw new InputError("Give at least a few letters of ciphertext.");

    return wrapErrors(() => {
        switch (method) {
            case "caesar":
                return { candidates: ranked(Array.from({ length: 25 }, (_, i) => {
                    const text = decryptCaesar(ciphertext, i + 1);
                    return { key: `shift ${i + 1}`, keyParams: { shift: i + 1 }, score: englishScore(text), text };
                }), limit) };
            case "affine":
                return { candidates: ranked(crackAffine(ciphertext).map(c => ({ key: `a=${c.key.a}, b=${c.key.b}`, keyParams: c.key, score: Math.round(c.score), text: c.text })), limit) };
            case "vigenere":
            case "beaufort": {
                const result = crackPolyalphabetic(ciphertext, method, options.keyLength);
                return {
                    keyLength: result.keyLength,
                    key: result.key,
                    keyParams: { key: result.key },
                    englishScore: Math.round(result.score),
                    decryption: preview(result.decryption),
                    columnIcByKeyLength: keyLengthScores(ciphertext, 16).map(entry => ({ keyLength: entry.length, ic: round(entry.ic) })),
                    note: "Key length chosen from column index of coincidence; pass keyLength to try another. Each key letter is the shift whose column best matches English letter frequencies.",
                };
            }
            case "rail-fence": {
                const max = Math.min(12, Math.floor(letters / 2));
                return { candidates: ranked(Array.from({ length: Math.max(0, max - 1) }, (_, i) => {
                    const text = decryptRailFence(ciphertext, i + 2);
                    return { key: `${i + 2} rails`, keyParams: { rails: i + 2 }, score: englishScore(text), text };
                }), limit) };
            }
            case "scytale":
                return { candidates: ranked(crackScytale(ciphertext).map(c => ({ key: `${c.key} around`, keyParams: { turns: c.key }, score: Math.round(c.score), text: c.text })), limit) };
            case "substitution": {
                const solution = solveSubstitution(ciphertext);
                const alphabet = cipherAlphabetFromSolution(solution.key);
                return {
                    plaintext: preview(solution.plaintext),
                    englishScore: englishScore(solution.plaintext),
                    cipherLetterToPlain: solution.key,
                    cipherAlphabet: alphabet,
                    keyParams: { key: keywordForAlphabet(alphabet) },
                    note: 'cipherLetterToPlain: the plaintext letter for each ciphertext letter A–Z ("?" if absent). keyParams.key reproduces it with the keyword-substitution cipher. Hill climbing on quadgrams; texts under ~100 letters may not solve, and rare letters may be swapped.',
                };
            }
            case "columnar": {
                const solution = solveColumnar(ciphertext, { maxColumns: 10 });
                return { candidates: ranked(solution.byLength.map(entry => ({ key: `${entry.columns} columns (${entry.keyword})`, keyParams: { key: entry.keyword }, score: englishScore(entry.plaintext), text: entry.plaintext })), limit),
                    note: "Every column order up to 8 columns, hill climbing to 10. The keyword is one that gives that order." };
            }
            case "playfair": {
                const best = solvePlayfair(ciphertext, { stopWhen: isPlayfairSolved });
                return {
                    solved: isPlayfairSolved(best),
                    square: best.square.match(/.{5}/g),
                    keyParams: { key: best.square },
                    plaintext: preview(best.plaintext),
                    note: "Simulated annealing over key squares; works best with 300+ letters. Rotated rows/columns of the square encrypt identically. Run again if not solved.",
                };
            }
            case "hill-2x2":
            case "hill-3x3":
                return { candidates: ranked(crackHill(ciphertext, method === "hill-2x2" ? 2 : 3).map(c => ({ key: c.key, keyParams: { key: c.key }, score: Math.round(c.score), text: c.plaintext })), limit) };
            case "hill-known-word": {
                const word = need(options.knownWord, "knownWord", "The known-word Hill attack");
                if (word.replace(/[^a-z]/gi, "").length < 5) throw new InputError("knownWord needs at least 5 letters.");
                const candidates = crackHillWithCrib(ciphertext, word);
                return { candidates: ranked(candidates.map(c => ({ key: c.key, keyParams: { key: c.key }, score: Math.round(c.score), text: c.plaintext })), limit),
                    note: candidates.length ? undefined : "No 2×2 key places that word anywhere in the message." };
            }
        }
    });
}
