import { Link } from "react-router-dom";
import NavItem from "../../layout/NavBar/NavItem/NavItem";
import { LEARNING_PATHS, type LearningPath } from "../../../data/lessons";
import { HISTORICAL_MESSAGES } from "../../../data/historicalMessages";
import { countDone, useLessonProgress } from "./lessonProgress";
import "../ReferencePage/ReferencePage.css";
import "./LearnPage.css";

function PathList({ paths, completed }: { paths: LearningPath[]; completed: (path: LearningPath) => Set<string> }) {
    return (
        <ol className="learn-paths">
            {paths.map(path => {
                const done = countDone(path, completed(path));
                const total = path.steps.length;
                const status = done === total ? "✓ Complete" : done === 0 ? `${total} steps` : `${done} of ${total} steps done`;
                const label = "era" in path ? `${path.era} · ${path.level}` : path.level;
                return (
                    <li key={path.id}>
                        <Link to={`/learn/${path.id}`} className={`learn-path-card${done === total ? " complete" : ""}`}>
                            <span className="learn-path-level">{label}</span>
                            <span className="learn-path-title">{path.title}</span>
                            <span className="learn-path-summary">{path.summary}</span>
                            <span className="learn-path-status">{status}</span>
                            <span className="learn-path-bar" aria-hidden="true">
                                <span style={{ width: `${(done / total) * 100}%` }} />
                            </span>
                        </Link>
                    </li>
                );
            })}
        </ol>
    );
}

/** Learning paths, historical messages, then the reference material. */
function LearnPage() {
    const { completed } = useLessonProgress();

    return (
        <section className="reference-page learn-page">
            <h1>Learn</h1>

            <p>
                Guided paths through breaking real ciphers with the tools on this site, plus
                the history, terminology and reference material behind cryptography.
            </p>

            <h2>Learning paths</h2>
            <PathList paths={LEARNING_PATHS} completed={completed} />

            <h2>Historical messages</h2>
            <p>
                Real messages from history, from Julius Caesar to the sculpture outside the CIA. Each
                comes with its story: crack it with the tools here, then find out what happened next.
            </p>
            <PathList paths={HISTORICAL_MESSAGES} completed={completed} />

            <h2>Reference</h2>
            <div className="reference-options">
                <NavItem
                    title="Timeline"
                    description="Explore the history and development of cryptography"
                    path="/reference/timeline"
                />

                <NavItem
                    title="Definitions"
                    description="Learn key cryptography terms and concepts"
                    path="/reference/definitions"
                />

                <NavItem
                    title="Tables"
                    description="View useful cryptography reference tables"
                    path="/reference/tables"
                />

                <NavItem
                    title="Modern Cryptography"
                    description="One-time pad, Diffie–Hellman, RSA and hashing demos"
                    path="/reference/modern"
                />
            </div>
        </section>
    );
}

export default LearnPage;
