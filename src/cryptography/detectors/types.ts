export interface CipherPrediction {
    /** Stable id for the candidate, e.g. "caesar" or "vigenere". */
    id: string;
    /** Display name, e.g. "Caesar Cipher". */
    cipher: string;
    /** Heuristic confidence from 0 to 100. */
    confidence: number;
    /** Plain-English evidence for the prediction. */
    reasons: string[];
    /** False when the decryption is a best attempt that doesn't read as English yet. */
    solved?: boolean;
    /** Best-guess decryption or decoding, when one could be made. */
    decryption?: string;
    /** The key or setting behind the decryption, e.g. "shift 3". */
    key?: string;
    /**
     * For substitution ciphers: the plaintext letter for each ciphertext
     * letter A–Z ("?" where the letter doesn't appear), shown as a table.
     */
    keyMapping?: string;
    /** The same key as values a workshop tool can use, e.g. { shift: 3 }. */
    keyParams?: Record<string, string | number>;
    /** Catalog tool id for this cipher, for linking to the workshop. */
    toolId?: string;
    /** Analysis page ids that help confirm or break this cipher. */
    analysisIds?: string[];
}

export interface DetectionResult {
    predictions: CipherPrediction[];
    /** General warnings, e.g. that the text is too short to be reliable. */
    notes: string[];
    letterCount: number;
}
