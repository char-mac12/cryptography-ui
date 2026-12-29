import { quadgramScoreTable } from "../analysis/quadgrams";
import { calculateEnglishScore } from "../analysis/englishScore";

export interface PlayfairSolution {
    /** The 25-letter key square, row by row (no J). Usable as the Playfair tool's keyword. */
    square: string;
    plaintext: string;
    /** Average quadgram log10 probability of the plaintext. */
    score: number;
}

export interface PlayfairSolveOptions {
    seed?: number;
    /** Trial keys per temperature step. More is slower but more reliable. */
    stepsPerTemperature?: number;
    /** Independent annealing runs; the best result wins. */
    runs?: number;
    /** Called between runs with progress from 0 to 1. */
    onProgress?: (progress: number, best: PlayfairSolution) => void;
    /** Checked after each run; return true to stop early (e.g. the text reads as English). */
    stopWhen?: (best: PlayfairSolution) => boolean;
}

const SQUARE_LETTERS = "ABCDEFGHIKLMNOPQRSTUVWXYZ"; // no J

const PERMUTATIONS_OF_5: number[][] = (() => {
    const result: number[][] = [];
    const build = (prefix: number[], rest: number[]) => {
        if (rest.length === 0) result.push(prefix);
        rest.forEach((value, i) => build([...prefix, value], [...rest.slice(0, i), ...rest.slice(i + 1)]));
    };
    build([], [0, 1, 2, 3, 4]);
    return result;
})();

function random(seed: number) {
    let state = seed >>> 0;
    return () => {
        state = (state + 0x6d2b79f5) >>> 0;
        let t = state;
        t = Math.imul(t ^ (t >>> 15), t | 1);
        t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
        return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
}

/**
 * Breaks a Playfair cipher by simulated annealing over the 5×5 square:
 * make a small change (usually swapping two letters, sometimes swapping
 * rows or columns or flipping the square), keep it if the decryption reads
 * more like English, and sometimes keep a worse one too, less often as the
 * "temperature" falls, so the search can climb out of dead ends early on.
 *
 * Needs a few hundred letters of ciphertext to work reliably.
 */
export function solvePlayfair(ciphertext: string, options: PlayfairSolveOptions = {}): PlayfairSolution {
    const { seed = 1, stepsPerTemperature = 15000, runs = 6, onProgress, stopWhen } = options;
    const table = quadgramScoreTable();
    const next = random(seed);

    const letters = ciphertext.toUpperCase().replace(/[^A-Z]/g, "").replace(/J/g, "I");
    const even = letters.length - (letters.length % 2);
    // Letter → index within the 25-letter alphabet (J shares I's cell).
    const toIndex = (char: string) => SQUARE_LETTERS.indexOf(char);
    const cipher = Int8Array.from(letters.slice(0, even), toIndex);
    const length = cipher.length;
    const plain = new Int8Array(length);
    // Quadgram table uses A-Z (26 letters); map square indexes back to that.
    const toAlpha = Int8Array.from(SQUARE_LETTERS, char => char.charCodeAt(0) - 65);

    const position = new Int8Array(25); // letter → cell (0-24)

    const decryptScore = (square: Int8Array) => {
        for (let cell = 0; cell < 25; cell++) position[square[cell]] = cell;

        for (let i = 0; i < length; i += 2) {
            const p1 = position[cipher[i]], p2 = position[cipher[i + 1]];
            const r1 = (p1 / 5) | 0, c1 = p1 % 5, r2 = (p2 / 5) | 0, c2 = p2 % 5;
            if (r1 === r2) {
                plain[i] = square[r1 * 5 + (c1 + 4) % 5];
                plain[i + 1] = square[r2 * 5 + (c2 + 4) % 5];
            } else if (c1 === c2) {
                plain[i] = square[((r1 + 4) % 5) * 5 + c1];
                plain[i + 1] = square[((r2 + 4) % 5) * 5 + c2];
            } else {
                plain[i] = square[r1 * 5 + c2];
                plain[i + 1] = square[r2 * 5 + c1];
            }
        }

        let total = 0;
        let a = toAlpha[plain[0]], b = toAlpha[plain[1]], c = toAlpha[plain[2]];
        for (let i = 3; i < length; i++) {
            const d = toAlpha[plain[i]];
            total += table[((a * 26 + b) * 26 + c) * 26 + d];
            a = b; b = c; c = d;
        }
        return total;
    };

    const mutate = (from: Int8Array, to: Int8Array) => {
        to.set(from);
        const choice = next();
        if (choice < 0.9) {
            const i = (next() * 25) | 0, j = (next() * 25) | 0;
            [to[i], to[j]] = [to[j], to[i]];
        } else if (choice < 0.94) {
            const r1 = (next() * 5) | 0, r2 = (next() * 5) | 0;
            for (let c = 0; c < 5; c++) [to[r1 * 5 + c], to[r2 * 5 + c]] = [to[r2 * 5 + c], to[r1 * 5 + c]];
        } else if (choice < 0.98) {
            const c1 = (next() * 5) | 0, c2 = (next() * 5) | 0;
            for (let r = 0; r < 5; r++) [to[r * 5 + c1], to[r * 5 + c2]] = [to[r * 5 + c2], to[r * 5 + c1]];
        } else {
            // Flip top-to-bottom or left-to-right.
            const vertical = next() < 0.5;
            for (let cell = 0; cell < 25; cell++) {
                const r = (cell / 5) | 0, c = cell % 5;
                to[cell] = from[vertical ? (4 - r) * 5 + c : r * 5 + (4 - c)];
            }
        }
    };

    let best = Int8Array.from({ length: 25 }, (_, i) => i);
    let bestScore = length > 3 ? decryptScore(best) : 0;

    if (length > 3) {
        // Starting temperature scales with length, as the total score does.
        const startTemperature = 10 + 0.087 * Math.max(0, length - 84);
        const temperatureStep = startTemperature / 40;

        for (let run = 0; run < runs; run++) {
            const current = Int8Array.from({ length: 25 }, (_, i) => i);
            for (let i = 24; i > 0; i--) {
                const j = (next() * (i + 1)) | 0;
                [current[i], current[j]] = [current[j], current[i]];
            }
            const candidate = new Int8Array(25);
            let currentScore = decryptScore(current);

            for (let temperature = startTemperature; temperature > 0; temperature -= temperatureStep) {
                for (let step = 0; step < stepsPerTemperature; step++) {
                    mutate(current, candidate);
                    const candidateScore = decryptScore(candidate);
                    const delta = candidateScore - currentScore;
                    if (delta >= 0 || next() < Math.exp(delta / temperature)) {
                        current.set(candidate);
                        currentScore = candidateScore;
                        if (currentScore > bestScore) {
                            bestScore = currentScore;
                            best = Int8Array.from(current);
                        }
                    }
                }
            }

            bestScore = polish(best, bestScore);
            const soFar = result(best, bestScore);
            onProgress?.((run + 1) / runs, soFar);
            if (stopWhen?.(soFar)) break;
        }
    }

    /**
     * Annealing often ends a swap or two from the answer ("ACKNOWLCDGED"),
     * so finish with plain hill climbing: try every swap of two letters, rows
     * or columns, keep any that help, until none do. Updates the square in place.
     */
    function polish(square: Int8Array, total: number): number {
        let improved = true;
        while (improved) {
            improved = false;
            const tryChange = (change: () => void) => {
                change();
                const value = decryptScore(square);
                if (value > total) { total = value; improved = true; }
                else change(); // every change used here undoes itself
            };
            for (let i = 0; i < 24; i++) {
                for (let j = i + 1; j < 25; j++) {
                    tryChange(() => { [square[i], square[j]] = [square[j], square[i]]; });
                }
            }
            // Rows (or columns) can be right but in the wrong order, which
            // can take several swaps to fix, so try every order: 5! = 120 each.
            for (const byRow of [true, false]) {
                const original = Int8Array.from(square);
                let bestOrder: number[] | null = null;
                for (const order of PERMUTATIONS_OF_5) {
                    for (let a = 0; a < 5; a++) {
                        for (let k = 0; k < 5; k++) {
                            if (byRow) square[a * 5 + k] = original[order[a] * 5 + k];
                            else square[k * 5 + a] = original[k * 5 + order[a]];
                        }
                    }
                    const value = decryptScore(square);
                    if (value > total) { total = value; bestOrder = order; improved = true; }
                }
                square.set(original);
                if (bestOrder) {
                    for (let a = 0; a < 5; a++) {
                        for (let k = 0; k < 5; k++) {
                            if (byRow) square[a * 5 + k] = original[bestOrder[a] * 5 + k];
                            else square[k * 5 + a] = original[k * 5 + bestOrder[a]];
                        }
                    }
                }
            }
        }
        return total;
    }

    function result(square: Int8Array, total: number): PlayfairSolution {
        decryptScore(square);
        return {
            square: Array.from(square, index => SQUARE_LETTERS[index]).join(""),
            plaintext: Array.from(plain, index => SQUARE_LETTERS[index]).join(""),
            score: length > 3 ? total / (length - 3) : -Infinity,
        };
    }

    return result(best, bestScore);
}

/**
 * Whether a solution reads as English. Uses both the English score and the
 * quadgram score: short texts can fool the English score alone with
 * gibberish that happens to contain common letters and words.
 */
export function isPlayfairSolved(solution: PlayfairSolution): boolean {
    return solution.score >= SOLVED_QUADGRAM_SCORE && calculateEnglishScore(solution.plaintext) >= 55;
}

/** English text scores about -4.4 here (a little lower for the inserted X's); near misses -4.8. */
const SOLVED_QUADGRAM_SCORE = -4.6;
