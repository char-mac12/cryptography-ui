// XOR and the one-time pad. Text is handled as bytes (UTF-8).

export function textToBytes(text: string): Uint8Array {
    return new TextEncoder().encode(text);
}

export function bytesToText(bytes: Uint8Array): string {
    return new TextDecoder().decode(bytes);
}

export function bytesToHex(bytes: Uint8Array): string {
    return Array.from(bytes, byte => byte.toString(16).padStart(2, "0")).join(" ");
}

/** XOR two byte strings, as far as the shorter one goes. */
export function xorBytes(a: Uint8Array, b: Uint8Array): Uint8Array {
    const length = Math.min(a.length, b.length);
    return Uint8Array.from({ length }, (_, i) => a[i] ^ b[i]);
}

/** A random pad, using the browser's cryptographic random number generator. */
export function randomPad(length: number): Uint8Array {
    const pad = new Uint8Array(length);
    crypto.getRandomValues(pad);
    return pad;
}

/**
 * Crib dragging: given M1 XOR M2 (what a reused pad leaks) and a word
 * guessed to be in one message, XOR the guess in at every position. Where
 * the guess is right, the other message's text appears. Unprintable
 * results are shown as "·".
 */
export function cribDrag(combined: Uint8Array, crib: string): string[] {
    const guess = textToBytes(crib);
    const results: string[] = [];
    for (let position = 0; position + guess.length <= combined.length; position++) {
        results.push(Array.from(guess, (byte, i) => {
            const value = byte ^ combined[position + i];
            return value >= 32 && value < 127 ? String.fromCharCode(value) : "·";
        }).join(""));
    }
    return results;
}
