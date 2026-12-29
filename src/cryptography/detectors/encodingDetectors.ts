import { morseAlphabet, morseToCharacter } from "../encodings/morseCode";
import { NATO_PHONETIC, natoPhoneticToCharacter } from "../encodings/natoPhonetic";
import { TAP_CODE_TO_CHARACTER } from "../encodings/tapCode";
import { polybiusSquare, polybiusToCharacter } from "../encodings/polybius";
import { decryptBacon } from "../ciphers/bacon";
import { calculateEnglishScore } from "../analysis/englishScore";
import type { CipherPrediction } from "./types";

// Encodings are recognised by their character set, which is very reliable,
// so a clean match gets a high confidence regardless of the decoded content.

const MORSE_CODES = new Set(Object.values(morseAlphabet));
const NATO_WORDS = new Set(Object.values(NATO_PHONETIC).map(word => word.toUpperCase()));

// Common alternative spellings of the official code words.
const NATO_ALIASES: Record<string, string> = { ALPHA: "Alfa", JULIET: "Juliett", XRAY: "X-ray" };

function normaliseNatoWord(word: string): string {
    return NATO_ALIASES[word.toUpperCase().replace(/-/g, "")] ?? word;
}

function chunk(text: string, size: number): string[] {
    const chunks: string[] = [];
    for (let i = 0; i < text.length; i += size) {
        chunks.push(text.slice(i, i + size));
    }
    return chunks;
}

function printableRatio(text: string): number {
    if (text.length === 0) return 0;
    const printable = text.split("").filter(char => /[\x20-\x7E\n\r\t]/.test(char)).length;
    return printable / text.length;
}

export function detectMorse(text: string): CipherPrediction | null {
    const trimmed = text.trim();

    if (!/^[.\-/\s]+$/.test(trimmed) || !/[.-]/.test(trimmed)) {
        return null;
    }

    const codes = trimmed.split(/\s+/).filter(code => code !== "/");
    const valid = codes.filter(code => MORSE_CODES.has(code)).length;
    const validRatio = valid / codes.length;

    return {
        id: "morse",
        cipher: "Morse Code",
        confidence: Math.round(60 + 39 * validRatio),
        reasons: [
            "Only dots, dashes, spaces and slashes",
            `${valid} of ${codes.length} groups are valid Morse letters`,
        ],
        decryption: morseToCharacter(trimmed.replace(/\s*\/\s*/g, " / ").replace(/\s+/g, " ")),
        toolId: "morse",
    };
}

export function detectBinary(text: string): CipherPrediction | null {
    const compact = text.replace(/\s+/g, "");

    if (!/^[01]+$/.test(compact) || compact.length < 8) {
        return null;
    }

    const byteAligned = compact.length % 8 === 0;
    const decoded = byteAligned
        ? chunk(compact, 8).map(byte => String.fromCharCode(parseInt(byte, 2))).join("")
        : "";
    const readable = printableRatio(decoded);

    return {
        id: "binary",
        cipher: "Binary Encoding",
        confidence: byteAligned ? Math.round(60 + 38 * readable) : 45,
        reasons: [
            "Only 0s and 1s",
            byteAligned
                ? `${compact.length / 8} bytes decode to ${Math.round(readable * 100)}% readable characters`
                : "Length is not a multiple of 8, so it may not be 8-bit ASCII",
        ],
        decryption: decoded || undefined,
        toolId: "binary",
    };
}

export function detectBacon(text: string): CipherPrediction | null {
    const compact = text.replace(/[\s\-.,]+/g, "").toUpperCase();

    if (!/^[AB]+$/.test(compact) || compact.length < 5) {
        return null;
    }

    const aligned = compact.length % 5 === 0;
    const decoded = decryptBacon(chunk(compact, 5).join(" "));

    return {
        id: "bacon",
        cipher: "Bacon's Cipher",
        confidence: aligned ? 95 : 70,
        reasons: [
            "Only the letters A and B",
            aligned
                ? `${compact.length / 5} groups of five, as Bacon's cipher uses`
                : "Length is not a multiple of 5, so some groups may be incomplete",
        ],
        decryption: decoded,
        toolId: "bacon",
    };
}

/**
 * Polybius squares and tap code both turn letters into pairs of digits 1–5
 * and only differ in which letter shares a cell (I/J vs C/K), so both are
 * decoded and the more English-looking result ranks first.
 */
export function detectGridCoordinates(text: string): CipherPrediction[] {
    const compact = text.replace(/\s+/g, "");

    if (!/^[1-5]+$/.test(compact) || compact.length < 4 || compact.length % 2 !== 0) {
        return [];
    }

    const pairs = chunk(compact, 2);
    const spacedPairs = /^\s*[1-5]{2}(\s+[1-5]{2})+\s*$/.test(text);

    const polybiusText = polybiusToCharacter(compact, polybiusSquare);
    const tapText = pairs.map(pair => TAP_CODE_TO_CHARACTER[pair] ?? "").join("");

    const polybiusScore = calculateEnglishScore(polybiusText);
    const tapScore = calculateEnglishScore(tapText);

    const base = [
        "Only the digits 1–5",
        `${pairs.length} coordinate pairs (row, column) in a 5×5 grid`,
    ];

    return [
        {
            id: "polybius",
            cipher: "Polybius Square",
            // Small nudges: spaced pairs are the usual tap code notation.
            confidence: Math.round(70 + polybiusScore * 0.2 - (spacedPairs ? 3 : 0)),
            reasons: [...base, "Polybius combines I and J in one cell"],
            decryption: polybiusText,
            toolId: "polybius",
        },
        {
            id: "tap-code",
            cipher: "Tap Code",
            confidence: Math.round(70 + tapScore * 0.2 + (spacedPairs ? 3 : 0)),
            reasons: [...base, "Tap code combines C and K in one cell"],
            decryption: tapText,
            toolId: "tap-code",
        },
    ];
}

export function detectNatoPhonetic(text: string): CipherPrediction | null {
    const words = text.trim().split(/\s+/).filter(word => word !== "/");

    if (words.length < 2) {
        return null;
    }

    const normalised = words.map(normaliseNatoWord);
    const matches = normalised.filter(word => NATO_WORDS.has(word.toUpperCase())).length;
    const ratio = matches / words.length;

    if (ratio < 0.6) {
        return null;
    }

    return {
        id: "nato-phonetic",
        cipher: "NATO Phonetic Alphabet",
        confidence: Math.round(60 + 38 * ratio),
        reasons: [`${matches} of ${words.length} words are NATO code words (Alpha, Bravo, Charlie...)`],
        decryption: natoPhoneticToCharacter(
            text.trim().split(/\s+/).map(word => word === "/" ? word : normaliseNatoWord(word)).join(" ")
        ),
        toolId: "nato-phonetic",
    };
}

export function detectBase64(text: string): CipherPrediction | null {
    const compact = text.replace(/\s+/g, "");

    if (
        compact.length < 8 ||
        compact.length % 4 !== 0 ||
        !/^[A-Za-z0-9+/]+={0,2}$/.test(compact) ||
        // Ordinary words are valid Base64 characters too: require the mix
        // of cases and digits/padding that real Base64 nearly always has.
        !(/[a-z]/.test(compact) && /[A-Z]/.test(compact) && /[0-9+/=]/.test(compact))
    ) {
        return null;
    }

    let decoded: string;
    try {
        decoded = atob(compact);
    } catch {
        return null;
    }

    const readable = printableRatio(decoded);

    if (readable < 0.9) {
        return null;
    }

    return {
        id: "base64",
        cipher: "Base64",
        confidence: Math.round(70 + 25 * readable),
        reasons: [
            "Letters, digits and + / characters in groups of four",
            `Decodes to ${Math.round(readable * 100)}% readable text`,
        ],
        decryption: decoded,
        toolId: "base64",
    };
}
