import { useId, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { checkTextAnswer, type LearningPath, type LessonLink, type LessonStep } from "../../../data/lessons";
import { findLessonOrMessage, isHistoricalMessage, siblingsOf } from "../../../data/historicalMessages";
import { handoffState } from "../Shared/handoff";
import { countDone, useLessonProgress } from "./lessonProgress";
import CribSlider from "./CribSlider";
import "../WorkshopPage/WorkshopTool/Tools/Shared/toolLayout.css";
import "../PuzzlesPage/PuzzlesPage.css";
import "./LearnPage.css";

/** Opens a tool, analysis or the detector, with the step's text in it. */
function OpenLink({ link, text }: { link: LessonLink; text?: string }) {
    const [area, target = "detector"] = link.to.split("/");
    const state = text === undefined ? undefined : handoffState(area === "detector" ? "detector" : target, text, link.params);
    return (
        <Link to={`/${link.to}`} state={state} className="puzzle-button secondary">
            {text === undefined ? `Open ${link.label}` : `Open it in ${link.label}`} →
        </Link>
    );
}

function Question({ step, done, onCorrect }: { step: LessonStep; done: boolean; onCorrect: () => void }) {
    const question = step.question;
    const [guess, setGuess] = useState("");
    const [wrong, setWrong] = useState(false);
    const [picked, setPicked] = useState<number | null>(null);
    const inputId = useId();

    if (done) {
        return (
            <div className="lesson-correct" role="status">
                <p><strong>✓ {question.kind === "choice" ? question.choices[question.answer] : question.answers[0]}</strong></p>
                <p>{question.explain}</p>
            </div>
        );
    }

    if (question.kind === "choice") {
        return (
            <fieldset className="lesson-question">
                <legend>{question.prompt}</legend>
                <div className="lesson-choices">
                    {question.choices.map((choice, index) => (
                        <button
                            key={choice}
                            type="button"
                            className={`lesson-choice${picked === index ? " wrong" : ""}`}
                            onClick={() => {
                                if (index === question.answer) onCorrect();
                                else setPicked(index);
                            }}
                        >
                            {choice}
                        </button>
                    ))}
                </div>
                {picked !== null && <p className="puzzle-wrong" role="alert">Not quite. Have another look and try again.</p>}
            </fieldset>
        );
    }

    return (
        <form
            className="lesson-question"
            onSubmit={event => {
                event.preventDefault();
                if (checkTextAnswer(question, guess)) onCorrect();
                else setWrong(true);
            }}
        >
            <label htmlFor={inputId}>{question.prompt}</label>
            <div className="lesson-answer-row">
                <input
                    id={inputId}
                    value={guess}
                    autoComplete="off"
                    spellCheck={false}
                    onChange={event => { setGuess(event.target.value); setWrong(false); }}
                />
                <button type="submit" className="puzzle-button">Check</button>
            </div>
            {wrong && <p className="puzzle-wrong" role="alert">Not quite. Try again.</p>}
        </form>
    );
}

function NextPath({ path }: { path: LearningPath }) {
    const siblings = siblingsOf(path);
    const next = siblings[siblings.indexOf(path) + 1];
    const kind = isHistoricalMessage(path) ? "message" : "path";
    if (next) return <Link to={`/learn/${next.id}`} className="puzzle-button">Next {kind}: {next.title} →</Link>;
    return isHistoricalMessage(path)
        ? <Link to="/learn" className="puzzle-button">Back to Learn →</Link>
        : <Link to="/puzzles" className="puzzle-button">Try the puzzles →</Link>;
}

function LessonPage() {
    const { pathId = "" } = useParams();
    const path = findLessonOrMessage(pathId);
    const { completed, complete, reset } = useLessonProgress();
    const done = path ? completed(path) : new Set<string>();
    const firstUndone = path ? path.steps.findIndex(step => !done.has(step.id)) : -1;
    const [openIndex, setOpenIndex] = useState<number | null>(null);

    if (!path) {
        return (
            <section className="puzzles-page">
                <Link to="/learn" className="puzzle-back">← Learn</Link>
                <h1>Path not found</h1>
                <p className="puzzles-intro">That learning path doesn't exist. <Link to="/learn">See all paths</Link>.</p>
            </section>
        );
    }

    const total = path.steps.length;
    const doneCount = countDone(path, done);
    const finished = firstUndone === -1;
    // The step being shown: the one picked, else the first unfinished one.
    const current = openIndex ?? (finished ? null : firstUndone);

    return (
        <section className="puzzles-page lesson-page">
            <Link to="/learn" className="puzzle-back">← Learn</Link>
            <h1>{path.title}</h1>
            <p className="puzzle-meta">
                {isHistoricalMessage(path) ? `${path.era} · ` : ""}{path.level} · {doneCount} of {total} steps done
            </p>
            <p className="puzzles-intro">{path.summary}</p>

            {isHistoricalMessage(path) && (
                <section className="lesson-story" aria-labelledby="lesson-story-heading">
                    <h2 id="lesson-story-heading">The story</h2>
                    {path.story.map(paragraph => <p key={paragraph}>{paragraph}</p>)}
                    <p className="lesson-note"><strong>About this ciphertext:</strong> {path.note}</p>
                </section>
            )}

            <ol className="lesson-steps">
                {path.steps.map((step, index) => {
                    const stepDone = done.has(step.id);
                    const reachable = stepDone || index === firstUndone;
                    const open = index === current;
                    const headingId = `lesson-step-${step.id}`;
                    return (
                        <li key={step.id} className={`lesson-step${open ? " open" : ""}${stepDone ? " done" : ""}`}>
                            <h2 id={headingId}>
                                <button
                                    type="button"
                                    className="lesson-step-header"
                                    aria-expanded={open}
                                    disabled={!reachable}
                                    onClick={() => setOpenIndex(open ? (finished ? null : -1) : index)}
                                >
                                    <span className="lesson-step-number" aria-hidden="true">{stepDone ? "✓" : index + 1}</span>
                                    <span>{step.title}</span>
                                    <span className="visually-hidden">{stepDone ? " (done)" : reachable ? "" : " (locked)"}</span>
                                </button>
                            </h2>

                            {open && (
                                <div className="lesson-step-body" role="region" aria-labelledby={headingId}>
                                    {step.body.map(paragraph => <p key={paragraph}>{paragraph}</p>)}
                                    {step.text && !step.crib && <div className="puzzle-ciphertext" aria-label="Message">{step.text}</div>}
                                    {step.crib && step.text && <CribSlider ciphertext={step.text} crib={step.crib} />}
                                    {step.link && <div className="puzzle-links"><OpenLink link={step.link} text={step.text} /></div>}
                                    <Question
                                        key={step.id}
                                        step={step}
                                        done={stepDone}
                                        onCorrect={() => { complete(path, step.id); setOpenIndex(index); }}
                                    />
                                    {stepDone && index + 1 < total && (
                                        <button type="button" className="puzzle-button" onClick={() => setOpenIndex(index + 1)}>
                                            Next: {path.steps[index + 1].title} →
                                        </button>
                                    )}
                                </div>
                            )}
                        </li>
                    );
                })}
            </ol>

            {finished && (
                <section className="puzzle-solved" role="status">
                    {isHistoricalMessage(path) ? (
                        <>
                            <h2>✓ Solved: what happened next</h2>
                            {path.aftermath.map(paragraph => <p key={paragraph}>{paragraph}</p>)}
                        </>
                    ) : (
                        <>
                            <h2>✓ Path complete</h2>
                            <p>Nice work. You can reopen any step above to go over it again.</p>
                        </>
                    )}
                    <div className="puzzle-links">
                        <NextPath path={path} />
                        <button type="button" className="puzzle-button secondary" onClick={() => { reset(path); setOpenIndex(null); }}>
                            Start again
                        </button>
                    </div>
                </section>
            )}
        </section>
    );
}

export default LessonPage;
