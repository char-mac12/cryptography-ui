// Base32 (RFC 4648) for text, via UTF-8 bytes: every 5 bytes (40 bits)
// become eight 5-bit values, each picking one of 32 characters.

export const BASE32_ALPHABET = "ABCDEFGHIJKLMNOPQRSTUVWXYZ234567";

export function textToBase32(text: string): string {
    const bytes = new TextEncoder().encode(text);
    let bits = "";
    bytes.forEach(byte => { bits += byte.toString(2).padStart(8, "0"); });
    const chunks = bits.match(/.{1,5}/g) ?? [];
    const output = chunks.map(chunk => BASE32_ALPHABET[parseInt(chunk.padEnd(5, "0"), 2)]).join("");
    return output.padEnd(Math.ceil(output.length / 8) * 8, "=");
}

/** Decodes Base32 to text, or returns null when the input isn't valid Base32. */
export function base32ToText(encoded: string): string | null {
    const compact = encoded.replace(/\s+/g, "").toUpperCase().replace(/=+$/, "");
    if (!/^[A-Z2-7]*$/.test(compact)) return null;
    // Valid unpadded lengths leave 0, 2, 4, 5 or 7 characters in the last group.
    if ([1, 3, 6].includes(compact.length % 8)) return null;
    const bits = [...compact].map(char => BASE32_ALPHABET.indexOf(char).toString(2).padStart(5, "0")).join("");
    const bytes = (bits.match(/.{8}/g) ?? []).map(byte => parseInt(byte, 2));
    try {
        return new TextDecoder("utf-8", { fatal: true }).decode(Uint8Array.from(bytes));
    } catch {
        return null;
    }
}

export interface Base32Group {
    /** Up to five input bytes. */
    bytes: number[];
    /** The 5-bit values they split into. */
    values: number[];
    /** Eight output characters, including any = padding. */
    output: string;
}

/** Splits text into 5-byte groups to show how Base32 works. */
export function base32Groups(text: string): Base32Group[] {
    const bytes = Array.from(new TextEncoder().encode(text));
    const groups: Base32Group[] = [];
    for (let i = 0; i < bytes.length; i += 5) {
        const chunk = bytes.slice(i, i + 5);
        const bits = chunk.map(byte => byte.toString(2).padStart(8, "0")).join("");
        const values = (bits.match(/.{1,5}/g) ?? []).map(value => parseInt(value.padEnd(5, "0"), 2));
        groups.push({ bytes: chunk, values, output: values.map(value => BASE32_ALPHABET[value]).join("").padEnd(8, "=") });
    }
    return groups;
}
