/** The smallest "round" number (1, 1.5, 2, 2.5, 3, 4, 5, 6 or 8 times a power of ten) at or above `value`. */
export function niceMax(value: number): number {
    if (!(value > 0)) return 1;
    const power = Math.pow(10, Math.floor(Math.log10(value)));
    for (const step of [1, 1.5, 2, 2.5, 3, 4, 5, 6, 8, 10]) {
        if (step * power >= value - 1e-9) return step * power;
    }
    return 10 * power;
}

/** Formats an axis value without needless decimals. */
export function formatTick(value: number): string {
    return Number.isInteger(value) ? String(value) : value.toFixed(value < 1 ? 2 : 1);
}
