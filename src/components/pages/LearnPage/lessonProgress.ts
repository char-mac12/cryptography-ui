import { usePersistentState } from "../Shared/usePersistentState";
import type { LearningPath } from "../../../data/lessons";

/** Steps completed in each learning path, saved in the browser. */
export function useLessonProgress() {
    const [progress, setProgress] = usePersistentState<Record<string, string[]>>("learn.progress", {});
    const completed = (path: LearningPath): Set<string> => new Set(progress[path.id] ?? []);
    const complete = (path: LearningPath, stepId: string) =>
        setProgress(current => {
            const done = current[path.id] ?? [];
            return done.includes(stepId) ? current : { ...current, [path.id]: [...done, stepId] };
        });
    const reset = (path: LearningPath) =>
        setProgress(current => Object.fromEntries(Object.entries(current).filter(([id]) => id !== path.id)));
    return { completed, complete, reset };
}

/** How many of a path's steps are done. */
export function countDone(path: LearningPath, done: Set<string>): number {
    return path.steps.filter(step => done.has(step.id)).length;
}
