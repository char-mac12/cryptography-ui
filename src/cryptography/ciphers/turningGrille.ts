// Turning grille (Fleissner grille): a square card with holes. Write the
// message through the holes, turn the card a quarter turn clockwise, write
// more, and repeat four times until every square is filled; then read the
// grid row by row. Holes are chosen so each square is uncovered exactly
// once over the four turns.

import { LETTERS } from "../utils/alphabet";
import { normaliseText } from "../utils/textNormaliser";

export type Cell = [row: number, column: number];

/** Where a cell ends up after `turns` quarter turns clockwise. */
export function rotateCell([row, column]: Cell, size: number, turns: number): Cell {
    let cell: Cell = [row, column];
    for (let t = 0; t < ((turns % 4) + 4) % 4; t++) cell = [cell[1], size - 1 - cell[0]];
    return cell;
}

/**
 * The grille's holes for an even `size`, chosen from a keyword: each cell
 * of the top-left quarter has four places its hole could go (its four
 * rotations), and the keyword's letters pick one.
 */
export function grilleHoles(keyword: string, size: number): Cell[] {
    if (size < 2 || size % 2 !== 0) throw new Error("The grille must have an even size");
    const key = normaliseText(keyword) || "A";
    const half = size / 2;
    const holes: Cell[] = [];
    for (let row = 0; row < half; row++) {
        for (let column = 0; column < half; column++) {
            const index = row * half + column;
            const choice = (LETTERS.indexOf(key[index % key.length]) + Math.floor(index / key.length)) % 4;
            holes.push(rotateCell([row, column], size, choice));
        }
    }
    return holes;
}

const byReadingOrder = (a: Cell, b: Cell) => a[0] - b[0] || a[1] - b[1];

/** The squares uncovered at each of the four turns, in writing order. */
export function grilleSteps(holes: Cell[], size: number): Cell[][] {
    return [0, 1, 2, 3].map(turn => holes.map(hole => rotateCell(hole, size, turn)).sort(byReadingOrder));
}

/** Writes letters (padded with X to fill whole grids) and returns each grid. */
export function grilleGrids(text: string, keyword: string, size: number): string[][][] {
    const letters = normaliseText(text);
    const cellsPerGrid = size * size;
    const count = Math.max(1, Math.ceil(letters.length / cellsPerGrid));
    const padded = letters.padEnd(count * cellsPerGrid, "X");
    const order = grilleSteps(grilleHoles(keyword, size), size).flat();
    return Array.from({ length: count }, (_, g) => {
        const grid = Array.from({ length: size }, () => new Array<string>(size).fill(""));
        order.forEach(([row, column], i) => { grid[row][column] = padded[g * cellsPerGrid + i]; });
        return grid;
    });
}

export function encryptTurningGrille(text: string, keyword: string, size = 6): string {
    if (!normaliseText(text)) return "";
    return grilleGrids(text, keyword, size).map(grid => grid.map(row => row.join("")).join("")).join("");
}

export function decryptTurningGrille(text: string, keyword: string, size = 6): string {
    const letters = normaliseText(text);
    const cellsPerGrid = size * size;
    const order = grilleSteps(grilleHoles(keyword, size), size).flat();
    let output = "";
    for (let g = 0; g * cellsPerGrid < letters.length; g++) {
        const block = letters.slice(g * cellsPerGrid, (g + 1) * cellsPerGrid);
        output += order.map(([row, column]) => block[row * size + column] ?? "").join("");
    }
    return output;
}
