import {
    detectBacon,
    detectBase64,
    detectBinary,
    detectGridCoordinates,
    detectMorse,
    detectNatoPhonetic,
    detectAscii,
    detectSemaphore,
    detectBookCipher,
} from "./encodingDetectors";
import {
    detectAffine,
    detectAtbash,
    detectCaesar,
    detectPlaintext,
    detectPlayfair,
    detectRailFence,
    detectSubstitution,
    detectTransposition,
    detectVigenere,
    profileLetters,
} from "./letterCipherDetectors";
import type { CipherPrediction, DetectionResult } from "./types";

const MAX_RESULTS = 5;
const MIN_CONFIDENCE = 20;
const SHORT_TEXT = 40;
// Results this far below the best one are noise next to a clear answer.
const MAX_GAP_FROM_BEST = 50;

function isPrediction(value: CipherPrediction | null): value is CipherPrediction {
    return value !== null;
}

export function detectCipher(text: string): DetectionResult {
    const trimmed = text.trim();
    const notes: string[] = [];

    if (!trimmed) {
        return { predictions: [], notes, letterCount: 0 };
    }

    // Encodings are recognised by their character set; if one matches, the
    // letter-cipher statistics would be meaningless, so stop there.
    const encodings = [
        detectMorse(trimmed),
        detectBinary(trimmed),
        detectBacon(trimmed),
        detectNatoPhonetic(trimmed),
        detectBase64(trimmed),
        ...detectGridCoordinates(trimmed),
        ...detectAscii(trimmed),
        detectSemaphore(trimmed),
        detectBookCipher(trimmed),
    ].filter(isPrediction);

    const profile = profileLetters(trimmed);

    if (encodings.length > 0) {
        return {
            predictions: encodings.sort((a, b) => b.confidence - a.confidence).slice(0, MAX_RESULTS),
            notes,
            letterCount: profile.letterCount,
        };
    }

    if (profile.letterCount === 0) {
        notes.push("No letters or known encoding symbols found.");
        return { predictions: [], notes, letterCount: 0 };
    }

    if (profile.letterCount < SHORT_TEXT) {
        notes.push(
            `Only ${profile.letterCount} letters: statistical tests are unreliable on short texts, so treat these results as rough guesses.`
        );
    }

    const plaintext = detectPlaintext(profile);
    const candidates = [
        plaintext,
        detectCaesar(profile),
        detectAtbash(profile),
        detectAffine(profile),
        detectRailFence(profile),
        detectVigenere(profile),
        detectPlayfair(profile),
        detectSubstitution(profile),
        detectTransposition(profile),
    ].filter(isPrediction);

    // If the text already reads as English, decryptions that score lower are noise.
    const sorted = candidates
        .filter(prediction =>
            prediction.confidence >= MIN_CONFIDENCE &&
            (!plaintext || prediction === plaintext || prediction.confidence > plaintext.confidence)
        )
        .sort((a, b) => b.confidence - a.confidence);

    const bestConfidence = sorted[0]?.confidence ?? 0;
    const predictions = sorted
        .filter(prediction => prediction.confidence >= bestConfidence - MAX_GAP_FROM_BEST)
        .slice(0, MAX_RESULTS);

    if (predictions.length === 0) {
        notes.push("No cipher fits well. The text may use a cipher this tool doesn't recognise yet, or not be English.");
    }

    return { predictions, notes, letterCount: profile.letterCount };
}
