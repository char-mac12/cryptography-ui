export type AsciiFormat = "decimal" | "hex";

/** Character codes separated by spaces, e.g. "Hi" -> "72 105" or "48 69". */
export function textToAscii(text: string, format: AsciiFormat = "decimal"): string {
    return Array.from(text)
        .map(char => {
            const code = char.codePointAt(0)!;
            return format === "hex" ? code.toString(16).toUpperCase().padStart(2, "0") : String(code);
        })
        .join(" ");
}

/** Reverses textToAscii. Codes that aren't valid numbers are skipped. */
export function asciiToText(codes: string, format: AsciiFormat = "decimal"): string {
    return codes
        .trim()
        .split(/[\s,]+/)
        .filter(Boolean)
        .map(code => {
            const value = format === "hex" ? parseInt(code, 16) : Number(code);
            const valid = format === "hex" ? /^[0-9a-f]+$/i.test(code) : /^\d+$/.test(code);
            return valid && value <= 0x10ffff ? String.fromCodePoint(value) : "";
        })
        .join("");
}
