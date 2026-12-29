// The common (Freemason) Pigpen layout: two noughts-and-crosses grids for
// A–I and J–R (the second with dots) and two X shapes for S–V and W–Z (the
// second with dots). Each letter is drawn as the lines around its cell.

export type PigpenShape = "grid" | "x";

/** For grids, cells 0–8 left to right, top to bottom. For Xs: 0 top, 1 left, 2 right, 3 bottom. */
export interface PigpenSymbol {
    letter: string;
    shape: PigpenShape;
    cell: number;
    dot: boolean;
}

export function pigpenSymbol(char: string): PigpenSymbol | null {
    const letter = char.toUpperCase();
    const index = letter.charCodeAt(0) - 65;

    if (letter.length !== 1 || index < 0 || index > 25) return null;
    if (index < 9) return { letter, shape: "grid", cell: index, dot: false };
    if (index < 18) return { letter, shape: "grid", cell: index - 9, dot: true };
    if (index < 22) return { letter, shape: "x", cell: index - 18, dot: false };
    return { letter, shape: "x", cell: index - 22, dot: true };
}

export const PIGPEN_LETTERS = "ABCDEFGHIJKLMNOPQRSTUVWXYZ".split("");

/** Which sides of a grid cell have walls: [top, right, bottom, left]. */
export function gridCellWalls(cell: number): [boolean, boolean, boolean, boolean] {
    const row = Math.floor(cell / 3);
    const column = cell % 3;
    return [row > 0, column < 2, row < 2, column > 0];
}
