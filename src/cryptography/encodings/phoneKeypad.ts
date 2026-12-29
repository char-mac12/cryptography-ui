// Phone keypad multi-tap: press a key once for its first letter, twice for
// the second, and so on. Groups are separated by spaces; 0 is a space.

export const KEYPAD: Record<string, string> = {
    "2": "ABC", "3": "DEF", "4": "GHI", "5": "JKL", "6": "MNO", "7": "PQRS", "8": "TUV", "9": "WXYZ",
};

const LETTER_TO_PRESSES: Record<string, string> = Object.fromEntries(
    Object.entries(KEYPAD).flatMap(([key, letters]) => [...letters].map((letter, i) => [letter, key.repeat(i + 1)])),
);

export function textToMultiTap(text: string): string {
    return [...text.toUpperCase()]
        .map(char => (/\s/.test(char) ? "0" : LETTER_TO_PRESSES[char]))
        .filter(Boolean)
        .join(" ");
}

/** Each group must repeat one key; extra presses wrap round, as on a real phone. */
export function multiTapToText(encoded: string): string {
    return encoded
        .trim()
        .split(/\s+/)
        .map(group => {
            if (/^0+$/.test(group)) return " ".repeat(group.length);
            const letters = KEYPAD[group[0]];
            if (!letters || !/^(\d)\1*$/.test(group)) return "";
            return letters[(group.length - 1) % letters.length];
        })
        .join("");
}

/** The presses for each letter, e.g. S → 7777. */
export function multiTapPresses(letter: string): string | undefined {
    return LETTER_TO_PRESSES[letter.toUpperCase()];
}
