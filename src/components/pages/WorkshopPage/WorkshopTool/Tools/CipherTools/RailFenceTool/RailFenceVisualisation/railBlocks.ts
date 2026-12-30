// Cells are 2rem with a 0.25rem gap (36px), or 1.4rem with a 0.2rem gap
// (about 26px) on narrow screens: see RailFenceVisualisation.css.
export const NARROW_WIDTH = 520;
const GRID_PADDING = 26;

export function cellPitch(width: number): number {
    return width < NARROW_WIDTH ? 26 : 36;
}

/** Columns per block: as many whole zig-zags as fit the width (at least one). */
export function columnsPerBlock(width: number, railCount: number, totalColumns: number): number {
    const cycle = Math.max(1, 2 * (railCount - 1));
    const fit = Math.floor((width - GRID_PADDING) / cellPitch(width));
    return Math.min(totalColumns, Math.max(cycle, Math.floor(fit / cycle) * cycle));
}
