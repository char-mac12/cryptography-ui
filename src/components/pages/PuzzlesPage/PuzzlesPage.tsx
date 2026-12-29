import { Link } from "react-router-dom";
import { PUZZLES, dailyPuzzle, type PuzzleDifficulty } from "../../../data/puzzles";
import { usePuzzleProgress } from "./puzzleProgress";
import "./PuzzlesPage.css";

const LEVELS: PuzzleDifficulty[] = ["Beginner", "Intermediate", "Advanced"];

function PuzzlesPage() {
    const { get } = usePuzzleProgress();
    const daily = dailyPuzzle();
    const solvedCount = PUZZLES.filter(puzzle => get(puzzle.id).solved).length;

    return (
        <section className="puzzles-page">
            <h1>Puzzles</h1>
            <p className="puzzles-intro">
                Messages to crack, from a gentle start to real codebreaking. Use the workshop and analysis tools, and take a hint whenever you're stuck. Your progress is saved in this browser.
            </p>

            <Link to={`/puzzles/${daily.id}`} className="puzzle-daily">
                <span className="puzzle-daily-label">Today's puzzle</span>
                <span className="puzzle-daily-text">{daily.ciphertext.slice(0, 40)}…</span>
                <span className="puzzle-meta">{daily.difficulty}{get(daily.id).solved ? " · ✓ Solved" : ""}</span>
            </Link>

            <p className="puzzle-meta" role="status">{solvedCount} of {PUZZLES.length} solved</p>

            {LEVELS.map(level => (
                <section key={level} className="puzzle-level">
                    <h2>{level}</h2>
                    <ol className="puzzle-list">
                        {PUZZLES.filter(puzzle => puzzle.difficulty === level).map(puzzle => {
                            const progress = get(puzzle.id);
                            return (
                                <li key={puzzle.id}>
                                    <Link to={`/puzzles/${puzzle.id}`} className={progress.solved ? "puzzle-card solved" : "puzzle-card"}>
                                        <span className="puzzle-card-title">{puzzle.title}</span>
                                        <span className="puzzle-card-text" aria-hidden="true">{puzzle.ciphertext.slice(0, 24)}…</span>
                                        <span className="puzzle-meta">
                                            {progress.solved ? "✓ Solved" : progress.hints ? `${progress.hints} hint${progress.hints === 1 ? "" : "s"} used` : "Not started"}
                                        </span>
                                    </Link>
                                </li>
                            );
                        })}
                    </ol>
                </section>
            ))}
        </section>
    );
}

export default PuzzlesPage;
