// Base64 for text, via UTF-8 bytes (btoa alone fails on non-Latin-1 text).

export const BASE64_ALPHABET = "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/";

export function textToBase64(text: string): string {
    const bytes = new TextEncoder().encode(text);
    let binary = "";
    bytes.forEach(byte => { binary += String.fromCharCode(byte); });
    return btoa(binary);
}

/** Decodes Base64 to text, or returns null when the input isn't valid Base64. */
export function base64ToText(encoded: string): string | null {
    const compact = encoded.replace(/\s+/g, "");

    if (!/^[A-Za-z0-9+/]*={0,2}$/.test(compact) || compact.length % 4 === 1) {
        return null;
    }

    try {
        const binary = atob(compact);
        const bytes = Uint8Array.from(binary, char => char.charCodeAt(0));
        return new TextDecoder("utf-8", { fatal: true }).decode(bytes);
    } catch {
        return null;
    }
}

export interface Base64Group {
    /** Up to three input bytes. */
    bytes: number[];
    /** The 6-bit values those bytes split into. */
    sextets: number[];
    /** The four output characters, including any = padding. */
    output: string;
}

/** Splits text into 3-byte groups to show how Base64 works. */
export function base64Groups(text: string): Base64Group[] {
    const bytes = Array.from(new TextEncoder().encode(text));
    const groups: Base64Group[] = [];

    for (let i = 0; i < bytes.length; i += 3) {
        const chunk = bytes.slice(i, i + 3);
        const bits = chunk.map(byte => byte.toString(2).padStart(8, "0")).join("").padEnd(Math.ceil(chunk.length * 8 / 6) * 6, "0");
        const sextets = (bits.match(/.{6}/g) ?? []).map(sextet => parseInt(sextet, 2));
        const output = sextets.map(value => BASE64_ALPHABET[value]).join("").padEnd(4, "=");
        groups.push({ bytes: chunk, sextets, output });
    }

    return groups;
}
