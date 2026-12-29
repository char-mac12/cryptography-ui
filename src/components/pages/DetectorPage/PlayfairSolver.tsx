import { Link } from "react-router-dom";
import { handoffState } from "../Shared/handoff";
import { usePlayfairSolve } from "../Shared/usePlayfairSolve";

/** Runs the Playfair solver on request, in a worker where possible. */
function PlayfairSolver({ text }: { text: string }) {
    // (The parent keys this component by the text, so new text starts afresh.)
    const { state, start, cancel } = usePlayfairSolve(text);

    const letterCount = text.replace(/[^a-z]/gi, "").length;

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
