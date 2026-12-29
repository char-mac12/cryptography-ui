import { useEffect, useRef, useState } from "react";
import { isPlayfairSolved, solvePlayfair, type PlayfairSolution } from "../../../cryptography/solvers/playfairSolver";
import type { PlayfairWorkerMessage } from "../../../cryptography/solvers/playfair.worker";

export type PlayfairSolveState =
    | { status: "idle" }
    | { status: "running"; progress: number; best?: PlayfairSolution }
    | { status: "done"; best: PlayfairSolution; solved: boolean };

/**
 * Runs the Playfair solver (simulated annealing) on request, in a worker
 * where possible so the page stays responsive, reporting progress.
 */
export function usePlayfairSolve(text: string) {
    const [state, setState] = useState<PlayfairSolveState>({ status: "idle" });
    const workerRef = useRef<Worker | null>(null);

    // Stop any solve still running when the component goes away.
    useEffect(() => () => workerRef.current?.terminate(), []);

    const start = () => {
        setState({ status: "running", progress: 0 });

        if (typeof Worker === "undefined") {
            // No workers (e.g. tests): solve directly after letting the UI update.
            setTimeout(() => {
                const best = solvePlayfair(text, { stopWhen: isPlayfairSolved });
                setState({ status: "done", best, solved: isPlayfairSolved(best) });
            }, 0);
            return;
        }

        workerRef.current?.terminate();
        const worker = new Worker(new URL("../../../cryptography/solvers/playfair.worker.ts", import.meta.url), { type: "module" });
        worker.addEventListener("message", (event: MessageEvent<PlayfairWorkerMessage>) => {
            const message = event.data;
            if (message.type === "progress") {
                setState({ status: "running", progress: message.progress, best: message.best });
            } else {
                setState({ status: "done", best: message.best, solved: message.solved });
                worker.terminate();
            }
        });
        worker.postMessage({ text });
        workerRef.current = worker;
    };

    const cancel = () => {
        workerRef.current?.terminate();
        setState({ status: "idle" });
    };

    return { state, start, cancel };
}
