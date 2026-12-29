// Solves a Playfair cipher off the main thread, reporting progress.
import { isPlayfairSolved, solvePlayfair, type PlayfairSolution } from "./playfairSolver";

export type PlayfairWorkerMessage =
    | { type: "progress"; progress: number; best: PlayfairSolution }
    | { type: "done"; best: PlayfairSolution; solved: boolean };

const worker = self as unknown as Worker;

worker.addEventListener("message", (event: MessageEvent<{ text: string }>) => {
    const best = solvePlayfair(event.data.text, {
        onProgress: (progress, best) => worker.postMessage({ type: "progress", progress, best } satisfies PlayfairWorkerMessage),
        stopWhen: isPlayfairSolved,
    });
    worker.postMessage({ type: "done", best, solved: isPlayfairSolved(best) } satisfies PlayfairWorkerMessage);
});
