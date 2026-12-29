import { usePersistentState } from "../Shared/usePersistentState";

export interface PuzzleProgress {
    /** How many hints have been revealed. */
    hints: number;
    solved: boolean;
}

const NONE: PuzzleProgress = { hints: 0, solved: false };

/** Hints revealed and puzzles solved, saved in the browser. */
export function usePuzzleProgress() {
    const [progress, setProgress] = usePersistentState<Record<string, PuzzleProgress>>("puzzles.progress", {});
    const get = (id: string): PuzzleProgress => ({ ...NONE, ...progress[id] });
    const update = (id: string, change: Partial<PuzzleProgress>) =>
        setProgress(current => ({ ...current, [id]: { ...NONE, ...current[id], ...change } }));
    return { get, update };
}
