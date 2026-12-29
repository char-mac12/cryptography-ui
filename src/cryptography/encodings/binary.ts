// Text <-> 8-bit binary using UTF-8, so plain ASCII text gives one byte per
// character and other characters (é, emoji) take several bytes.

export function textToBinary(text: string): string {
    return Array.from(new TextEncoder().encode(text))
        .map(byte => byte.toString(2).padStart(8, "0"))
        .join(" ");
}

export function binaryToText(binary: string): string {
    const bits = binary.replace(/[^01]/g, "");
    const bytes: number[] = [];

    for (let i = 0; i + 8 <= bits.length; i += 8) {
        bytes.push(parseInt(bits.slice(i, i + 8), 2));
    }

    return new TextDecoder().decode(new Uint8Array(bytes));
}
