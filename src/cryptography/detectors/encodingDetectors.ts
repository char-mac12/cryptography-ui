import { morseAlphabet, morseToCharacter } from "../encodings/morseCode";
import { NATO_PHONETIC, natoPhoneticToCharacter } from "../encodings/natoPhonetic";
import { TAP_CODE_TO_CHARACTER } from "../encodings/tapCode";
import { polybiusSquare, polybiusToCharacter } from "../encodings/polybius";
import { decryptBacon } from "../ciphers/bacon";
import { asciiToText } from "../encodings/ascii";
import { semaphoreToCharacter, DIRECTION_ARROWS } from "../encodings/semaphore";
import { decryptBookCipher, DECLARATION_OF_INDEPENDENCE } from "../ciphers/bookCipher";
import { calculateEnglishScore } from "../analysis/englishScore";
import { a1z26ToText } from "../encodings/a1z26";
import { brailleToText } from "../encodings/braille";
import { base32ToText } from "../encodings/base32";
import { urlEncodingToText } from "../encodings/urlEncoding";
import { baudotToText } from "../encodings/baudot";
import { KEYPAD, multiTapToText } from "../encodings/phoneKeypad";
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

/** Share of characters that are letters, digits, spaces or common punctuation. */
function textLikeRatio(text: string): number {
    if (text.length === 0) return 0;
    return text.split("").filter(char => /[A-Za-z0-9 .,'!?;:\-\n]/.test(char)).length / text.length;
}

function asciiPrediction(format: "decimal" | "hex", codes: string[], decoded: string): CipherPrediction {
    const readable = textLikeRatio(decoded);
    const english = calculateEnglishScore(decoded);

    return {
        id: `ascii-${format}`,
        cipher: format === "hex" ? "ASCII (hexadecimal)" : "ASCII Codes",
        confidence: Math.round(Math.min(98, 50 + 30 * readable + english * 0.2)),
        reasons: [
            format === "hex"
                ? "Pairs of hexadecimal digits (0–9, A–F)"
                : "Numbers between 32 and 126, the range of printable ASCII characters",
            `${codes.length} codes decode to ${Math.round(readable * 100)}% ordinary text`,
        ],
        decryption: decoded,
        toolId: "ascii",
        keyParams: { format },
    };
}

/**
 * Character codes as decimal (e.g. "72 105") or hexadecimal ("48 69" or
 * "4869"). Digit-only hex such as "48 69" is also valid decimal, so both
 * are tried and the more readable one ranks first.
 */
export function detectAscii(text: string): CipherPrediction[] {
    const trimmed = text.trim();
    const predictions: CipherPrediction[] = [];

    const groups = trimmed.split(/[\s,]+/).filter(Boolean);

    if (groups.length >= 3 && groups.every(group => /^\d{1,3}$/.test(group))) {
        const values = groups.map(Number);
        if (values.every(value => (value >= 32 && value <= 126) || value === 9 || value === 10 || value === 13)) {
            predictions.push(asciiPrediction("decimal", groups, asciiToText(groups.join(" "), "decimal")));
        }
    }

    const hexCodes = groups.length >= 3 && groups.every(group => /^[0-9a-f]{2}$/i.test(group))
        ? groups
        : groups.length === 1 && /^([0-9a-f]{2}){4,}$/i.test(trimmed) && /[0-9]/.test(trimmed)
            ? chunk(trimmed, 2)
            : null;

    if (hexCodes) {
        const values = hexCodes.map(code => parseInt(code, 16));
        if (values.every(value => (value >= 32 && value <= 126) || value === 10 || value === 13)) {
            predictions.push(asciiPrediction("hex", hexCodes, asciiToText(hexCodes.join(" "), "hex")));
        }
    }

    return predictions;
}

const SEMAPHORE_ARROWS = new Set(Object.values(DIRECTION_ARROWS));

export function detectSemaphore(text: string): CipherPrediction | null {
    const trimmed = text.trim();
    const symbols = Array.from(trimmed.replace(/[\s/]+/g, ""));

    if (symbols.length < 2 || !symbols.every(symbol => SEMAPHORE_ARROWS.has(symbol))) {
        return null;
    }

    const decoded = semaphoreToCharacter(trimmed);
    const letters = decoded.replace(/\s/g, "");
    const valid = letters.replace(/\?/g, "").length / Math.max(letters.length, 1);

    return {
        id: "semaphore",
        cipher: "Flag Semaphore",
        confidence: Math.round(60 + 38 * valid),
        reasons: [
            "Only arrows, in pairs: one for each flag's position",
            `${Math.round(valid * 100)}% of the pairs are semaphore letters`,
        ],
        decryption: decoded,
        toolId: "semaphore",
    };
}

/**
 * Lists of numbers that aren't character codes are usually a book cipher:
 * each number is a word in a shared text. Without the text it can't be
 * read, but if the numbers decode with the Declaration of Independence (the
 * key for one of the Beale ciphers, and this guide's default), show that.
 */
export function detectBookCipher(text: string): CipherPrediction | null {
    const groups = text.trim().split(/[\s,.;]+/).filter(Boolean);

    if (groups.length < 5 || !groups.every(group => /^\d{1,5}$/.test(group))) {
        return null;
    }

    const values = groups.map(Number);
    // All in the printable range: those are ASCII codes, handled above.
    if (values.some(value => value === 0) || values.every(value => value >= 32 && value <= 126)) {
        return null;
    }

    const decoded = decryptBookCipher(groups.join(" "), DECLARATION_OF_INDEPENDENCE);
    const readable = calculateEnglishScore(decoded) >= 55;
    const largest = Math.max(...values);
    const tooLarge = largest > 126;

    return {
        id: "book-cipher",
        cipher: "Book Cipher",
        confidence: readable ? 90 : 55,
        reasons: [
            tooLarge
                ? `A list of ${groups.length} numbers up to ${largest}, too large to be character codes`
                : `A list of ${groups.length} numbers that aren't all printable character codes`,
            "Each number is probably the position of a word in a shared key text",
            readable
                ? "Decodes to English using the Declaration of Independence as the key text"
                : "Needs the right key text to read; it didn't decode with the Declaration of Independence",
        ],
        decryption: readable ? decoded : undefined,
        toolId: "book-cipher",
    };
}

/** Numbers from 1 to 26, e.g. "8-5-12-12-15 23-15-18-12-4". */
export function detectA1Z26(text: string): CipherPrediction | null {
    const trimmed = text.trim();
    if (!/^[\d\s,.\-/]+$/.test(trimmed)) return null;
    const numbers = trimmed.match(/\d+/g) ?? [];
    if (numbers.length < 3 || !numbers.every(n => Number(n) >= 1 && Number(n) <= 26)) return null;
    const decoded = a1z26ToText(trimmed);
    const english = calculateEnglishScore(decoded);
    return {
        id: "a1z26",
        cipher: "A1Z26",
        confidence: Math.round(Math.min(95, 55 + english * 0.4)),
        reasons: ["Only numbers from 1 to 26: each could be a letter's place in the alphabet", `${numbers.length} numbers`],
        decryption: decoded,
        toolId: "a1z26",
    };
}

/** Unicode Braille cells (U+2800–U+28FF). */
export function detectBraille(text: string): CipherPrediction | null {
    const trimmed = text.trim();
    if (!/^[\u2800-\u28FF\s]+$/.test(trimmed) || !/[\u2801-\u28FF]/.test(trimmed)) return null;
    return {
        id: "braille",
        cipher: "Braille",
        confidence: 97,
        reasons: ["Only Unicode Braille cells, the six-dot patterns used for touch reading"],
        decryption: brailleToText(trimmed),
        toolId: "braille",
    };
}

/** A–Z and 2–7, usually padded with = to a multiple of 8. */
export function detectBase32(text: string): CipherPrediction | null {
    const compact = text.replace(/\s+/g, "");
    if (compact.length < 8 || !/^[A-Z2-7]+=*$/.test(compact)) return null;
    // Plain capitals are valid Base32 too: need padding or its digits.
    if (!/[2-7=]/.test(compact)) return null;
    const decoded = base32ToText(compact);
    if (decoded === null) return null;
    const readable = textLikeRatio(decoded);
    if (readable < 0.8) return null;
    return {
        id: "base32",
        cipher: "Base32",
        confidence: Math.round(Math.min(96, 60 + 30 * readable + (compact.length % 8 === 0 ? 6 : 0))),
        reasons: ["Only capital letters and the digits 2–7, Base32's 32 characters", compact.includes("=") ? "Padded with = signs to a multiple of 8" : "No lowercase letters, and no 0, 1, 8 or 9", `Decodes to ${Math.round(readable * 100)}% ordinary text`],
        decryption: decoded,
        toolId: "base32",
    };
}

/** Text with %XX escapes, e.g. "Fish%20%26%20chips". */
export function detectUrlEncoding(text: string): CipherPrediction | null {
    const trimmed = text.trim();
    const escapes = trimmed.match(/%[0-9A-Fa-f]{2}/g) ?? [];
    if (escapes.length < 2 || /\s/.test(trimmed)) return null;
    const decoded = urlEncodingToText(trimmed);
    if (decoded === null) return null;
    return {
        id: "url-encoding",
        cipher: "URL Encoding",
        confidence: 92,
        reasons: [`${escapes.length} percent escapes such as ${escapes[0]}, which stand for bytes in hex`, "No spaces: they're written as %20 or +"],
        decryption: decoded,
        toolId: "url-encoding",
    };
}

/** Groups of five bits, e.g. "10000 00001". */
export function detectBaudot(text: string): CipherPrediction | null {
    const trimmed = text.trim();
    if (!/^[01]{5}(\s+[01]{5}){2,}$/.test(trimmed)) return null;
    const decoded = baudotToText(trimmed);
    const english = calculateEnglishScore(decoded);
    return {
        id: "baudot",
        cipher: "Baudot Code (ITA2)",
        confidence: Math.round(Math.min(96, 75 + english * 0.25)),
        reasons: ["Groups of exactly five bits: the teleprinter code, not 8-bit binary"],
        decryption: decoded,
        toolId: "baudot",
    };
}

/** Repeated keypad digits, e.g. "44 444 0 7777". */
export function detectMultiTap(text: string): CipherPrediction | null {
    const groups = text.trim().split(/\s+/);
    if (groups.length < 3) return null;
    const valid = groups.every(group => /^0+$/.test(group) || (/^([2-9])\1*$/.test(group) && group.length <= KEYPAD[group[0]].length));
    if (!valid || !groups.some(group => group.length > 1)) return null;
    const decoded = multiTapToText(text);
    const english = calculateEnglishScore(decoded);
    return {
        id: "phone-keypad",
        cipher: "Phone Keypad (Multi-tap)",
        confidence: Math.round(Math.min(94, 55 + english * 0.4)),
        reasons: ["Each group repeats one phone key, 2–9, up to as many times as it has letters", "0 for spaces"],
        decryption: decoded,
        toolId: "phone-keypad",
    };
}
