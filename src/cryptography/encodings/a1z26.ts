// A1Z26: each letter becomes its place in the alphabet (A = 1 … Z = 26).
// Letters in a word are joined with "-", words are separated by spaces.

export function textToA1Z26(text: string): string {
    return text
        .toUpperCase()
        .split(/\s+/)
        .map(word => [...word].filter(char => /[A-Z]/.test(char)).map(char => char.charCodeAt(0) - 64).join("-"))
        .filter(word => word !== "")
        .join(" ");
}

/** Numbers outside 1–26 are skipped. Any non-digit separates letters; spaces (or /) separate words. */
export function a1z26ToText(encoded: string): string {
    return encoded
        .trim()
        .split(/\s*\/\s*|\s+/)
        .map(word => (word.match(/\d+/g) ?? [])
            .map(Number)
            .filter(n => n >= 1 && n <= 26)
            .map(n => String.fromCharCode(64 + n))
            .join(""))
        .filter(word => word !== "")
        .join(" ");
}
