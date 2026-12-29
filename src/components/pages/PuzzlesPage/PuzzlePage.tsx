import { useId, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { PUZZLES, checkAnswer, findPuzzle, type PuzzleLink } from "../../../data/puzzles";
import { handoffState } from "../Shared/handoff";
import { usePuzzleProgress } from "./puzzleProgress";
import "../WorkshopPage/WorkshopTool/Tools/Shared/toolLayout.css";
import "./PuzzlesPage.css";

/** A link that opens a tool or analysis with the puzzle's ciphertext already in it. */
function TryLink({ link, ciphertext }: { link: PuzzleLink; ciphertext: string }) {
    const [area, target = "detector"] = link.to.split("/");
    return (
        <Link to={`/${link.to}`} state={handoffState(area === "detector" ? "detector" : target, ciphertext)} className="tool-chip">
            {link.label} →
        </Link>
    );
}

function PuzzlePage() {
    const { puzzleId = "" } = useParams();
    const puzzle = findPuzzle(puzzleId);
    const { get, update } = usePuzzleProgress();
    const [guess, setGuess] = useState("");
    const [wrong, setWrong] = useState(false);
    const guessId = useId();

    if (!puzzle) {
        return (
            <section className="puzzles-page">
                <Link to="/puzzles" className="puzzle-back">← Puzzles</Link>
                <h1>Puzzle not found</h1>
                <p className="puzzles-intro">That puzzle doesn't exist. <Link to="/puzzles">See all puzzles</Link>.</p>
            </section>
        );
    }

    const progress = get(puzzle.id);
    const index = PUZZLES.indexOf(puzzle);
    const next = index !== -1 ? PUZZLES[index + 1] : undefined;

    const submit = (event: React.FormEvent) => {
        event.preventDefault();
        if (checkAnswer(puzzle, guess)) {
            update(puzzle.id, { solved: true });
            setWrong(false);
        } else {
            setWrong(true);
        }
    };

    return (
        <section className="puzzles-page">
            <Link to="/puzzles" className="puzzle-back">← Puzzles</Link>
            <h1>{puzzle.title}</h1>
            <p className="puzzle-meta">{puzzle.difficulty}</p>

            <div className="puzzle-ciphertext" aria-label="Ciphertext">{puzzle.ciphertext}</div>

            <div className="puzzle-links">
                <span className="puzzle-meta">Open it in:</span>
                {puzzle.links.map(link => <TryLink key={link.to} link={link} ciphertext={puzzle.ciphertext} />)}
            </div>

            <section className="puzzle-hints" aria-label="Hints">
                <h2>Hints</h2>
                {progress.hints > 0 && (
                    <ol>
                        {puzzle.hints.slice(0, progress.hints).map(hint => (
                            <li key={hint.text}>
                                {hint.text}
                                {hint.link && <> <TryLink link={hint.link} ciphertext={puzzle.ciphertext} /></>}
                            </li>
                        ))}
                    </ol>
                )}
                {progress.hints < puzzle.hints.length && !progress.solved && (
                    <button type="button" className="puzzle-button secondary" onClick={() => update(puzzle.id, { hints: progress.hints + 1 })}>
                        {progress.hints === 0 ? "Show a hint" : progress.hints === puzzle.hints.length - 1 ? "Show the last hint" : "Show another hint"}
                    </button>
                )}
            </section>

            {progress.solved ? (
                <section className="puzzle-solved" role="status">
                    <h2>✓ Solved</h2>
                    <p className="puzzle-answer">{puzzle.answer}</p>
                    <p>How it was made: {puzzle.method}</p>
                    <div className="puzzle-links">
                        {next ? <Link to={`/puzzles/${next.id}`} className="puzzle-button">Next puzzle: {next.title} →</Link> : <Link to="/puzzles" className="puzzle-button">All puzzles</Link>}
                    </div>
                </section>
            ) : (
                <form className="puzzle-guess" onSubmit={submit}>
                    <label htmlFor={guessId}>Your answer</label>
                    <textarea id={guessId} rows={3} value={guess} onChange={event => { setGuess(event.target.value); setWrong(false); }} placeholder="Type the decrypted message. Spaces and punctuation don't matter." />
                    <button type="submit" className="puzzle-button">Check</button>
                    {wrong && <p className="puzzle-wrong" role="alert">Not quite. Keep going, or take a hint.</p>}
                </form>
            )}
        </section>
    );
}

export default PuzzlePage;
