import { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { isPlayfairSolved, solvePlayfair, type PlayfairSolution } from "../../../cryptography/solvers/playfairSolver";
import type { PlayfairWorkerMessage } from "../../../cryptography/solvers/playfair.worker";
import { handoffState } from "../Shared/handoff";

type State =
    | { status: "idle" }
    | { status: "running"; progress: number; best?: PlayfairSolution }
    | { status: "done"; best: PlayfairSolution; solved: boolean };


/** Runs the Playfair solver on request, in a worker where possible. */
function PlayfairSolver({ text }: { text: string }) {
    const [state, setState] = useState<State>({ status: "idle" });
    const workerRef = useRef<Worker | null>(null);

    // Stop any solve still running when the card goes away. (The parent
    // keys this component by the text, so new text starts afresh.)
    useEffect(() => () => workerRef.current?.terminate(), []);

    const letterCount = text.replace(/[^a-z]/gi, "").length;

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

    if (state.status === "idle") {
        return (
            <div className="playfair-solver">
                <button type="button" onClick={start}>Try to solve</button>
                <span>
                    Searches for the key square by simulated annealing. Takes a few seconds
                    {letterCount < 300 ? "; works best with 300+ letters" : ""}.
                </span>
            </div>
        );
    }

    if (state.status === "running") {
        return (
            <div className="playfair-solver" role="status">
                <div className="playfair-solver-progress" aria-label="Solving progress">
                    <div style={{ width: `${Math.round(state.progress * 100)}%` }} />
                </div>
                <span>Searching key squares…</span>
                <button type="button" onClick={cancel}>Cancel</button>
                {state.best && <p className="playfair-solver-attempt">{state.best.plaintext}</p>}
            </div>
        );
    }

    const { best, solved } = state;
    return (
        <div className="playfair-solver">
            <div className="prediction-decryption">
                <span>{solved ? "Solved" : "Best attempt (not solved)"}</span>
                <p>{best.plaintext}</p>
            </div>
            <p className="playfair-solver-square">
                Key square: <code>{best.square.match(/.{5}/g)!.join(" ")}</code>
            </p>
            <div className="playfair-solver-actions">
                {solved && (
                    <Link
                        className="prediction-link primary"
                        to="/workshop/playfair"
                        state={handoffState("playfair", text, { keyword: best.square })}
                    >
                        Open in Workshop with this key →
                    </Link>
                )}
                {!solved && <button type="button" onClick={start}>Try again</button>}
            </div>
        </div>
    );
}

export default PlayfairSolver;
