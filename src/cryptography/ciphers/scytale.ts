import { normaliseText } from "../utils/textNormaliser";

// Scytale: a strip wound around a rod, with `turns` letters around it.
// Writing along the rod fills rows; unwinding reads the letters a column
// at a time. Only letters are kept, as on the strip.

/** The message written along the rod: one row per face, read left to right. */
export function scytaleGrid(text: string, turns: number): string[][] {
    const letters = normaliseText(text);
    const rows = Math.max(1, Math.floor(turns));
    const columns = Math.max(1, Math.ceil(letters.length / rows));
    return Array.from({ length: rows }, (_, row) =>
        Array.from({ length: columns }, (_, column) => letters[row * columns + column] ?? "")
    );
}

export function encryptScytale(text: string, turns: number): string {
    if (turns < 2) return normaliseText(text);
    const grid = scytaleGrid(text, turns);
    let output = "";
    for (let column = 0; column < grid[0].length; column++) {
        for (const row of grid) output += row[column];
    }
    return output;
}

export function decryptScytale(text: string, turns: number): string {
    const letters = normaliseText(text);
    if (turns < 2) return letters;
    // Rebuild the grid's shape, then fill it column by column.
    const shape = scytaleGrid(letters, turns);
    let i = 0;
    for (let column = 0; column < shape[0].length; column++) {
        for (const row of shape) {
            if (row[column] !== "") row[column] = letters[i++];
        }
    }
    return shape.map(row => row.join("")).join("");
}
