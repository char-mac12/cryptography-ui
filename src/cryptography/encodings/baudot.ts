// Baudot–Murray code as standardised in ITA2 (1930s), the 5-bit code of
// teleprinters and of the Lorenz cipher. 32 codes aren't enough for letters
// and digits, so two shift codes switch between a letters set and a
// figures set. Bits are written in hole order 1–5, 1 = a punched hole.

export const LTRS = "11111";
export const FIGS = "11011";

export const ITA2_LETTERS: Record<string, string> = {
    A: "11000", B: "10011", C: "01110", D: "10010", E: "10000", F: "10110", G: "01011", H: "00101", I: "01100",
    J: "11010", K: "11110", L: "01001", M: "00111", N: "00110", O: "00011", P: "01101", Q: "11101", R: "01010",
    S: "10100", T: "00001", U: "11100", V: "01111", W: "11001", X: "10111", Y: "10101", Z: "10001",
};

/** The figures set shares the letters' codes. */
export const ITA2_FIGURES: Record<string, string> = {
    "-": ITA2_LETTERS.A, "?": ITA2_LETTERS.B, ":": ITA2_LETTERS.C, "3": ITA2_LETTERS.E, "8": ITA2_LETTERS.I,
    "(": ITA2_LETTERS.K, ")": ITA2_LETTERS.L, ".": ITA2_LETTERS.M, ",": ITA2_LETTERS.N, "9": ITA2_LETTERS.O,
    "0": ITA2_LETTERS.P, "1": ITA2_LETTERS.Q, "4": ITA2_LETTERS.R, "'": ITA2_LETTERS.S, "5": ITA2_LETTERS.T,
    "7": ITA2_LETTERS.U, "=": ITA2_LETTERS.V, "2": ITA2_LETTERS.W, "/": ITA2_LETTERS.X, "6": ITA2_LETTERS.Y, "+": ITA2_LETTERS.Z,
};

/** Codes that mean the same in both sets. */
export const ITA2_SHARED: Record<string, string> = { " ": "00100", "\r": "00010", "\n": "01000" };

const CODE_TO_LETTER = Object.fromEntries(Object.entries(ITA2_LETTERS).map(([char, code]) => [code, char]));
const CODE_TO_FIGURE = Object.fromEntries(Object.entries(ITA2_FIGURES).map(([char, code]) => [code, char]));
const CODE_TO_SHARED = Object.fromEntries(Object.entries(ITA2_SHARED).map(([char, code]) => [code, char]));

export interface BaudotSymbol {
    /** The character, or "LTRS"/"FIGS" for a shift. */
    char: string;
    code: string;
    shift?: boolean;
}

/** Each character's code, with LTRS/FIGS shifts inserted where the set changes. Starts in letters. */
export function baudotSymbols(text: string): BaudotSymbol[] {
    const symbols: BaudotSymbol[] = [];
    let figures = false;
    for (const char of text.toUpperCase().replace(/\r\n/g, "\n")) {
        if (ITA2_SHARED[char]) { symbols.push({ char, code: ITA2_SHARED[char] }); continue; }
        const inLetters = ITA2_LETTERS[char];
        const inFigures = ITA2_FIGURES[char];
        if (!inLetters && !inFigures) continue;
        if (inLetters && figures) { symbols.push({ char: "LTRS", code: LTRS, shift: true }); figures = false; }
        if (!inLetters && !figures) { symbols.push({ char: "FIGS", code: FIGS, shift: true }); figures = true; }
        symbols.push({ char, code: inLetters ?? inFigures });
    }
    return symbols;
}

export function textToBaudot(text: string): string {
    return baudotSymbols(text).map(symbol => symbol.code).join(" ");
}

/** Reads 5-bit groups (whitespace ignored), following LTRS/FIGS shifts. */
export function baudotToText(encoded: string): string {
    const compact = encoded.replace(/\s+/g, "");
    if (!/^[01]*$/.test(compact)) return "";
    let figures = false;
    let output = "";
    for (const code of compact.match(/.{5}/g) ?? []) {
        if (code === LTRS) { figures = false; continue; }
        if (code === FIGS) { figures = true; continue; }
        output += CODE_TO_SHARED[code] ?? (figures ? CODE_TO_FIGURE[code] : CODE_TO_LETTER[code]) ?? "";
    }
    return output;
}
