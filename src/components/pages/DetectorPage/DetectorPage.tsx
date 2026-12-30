import { useState } from "react";
import { Link } from "react-router-dom";
import "./DetectorPage.css";

import InfoPanel from "../Shared/InfoPanel/InfoPanel";
import TextBox from "../Shared/ToolTextArea/TextBox/TextBox";
import NoticeBox from "../WorkshopPage/WorkshopTool/Shared/NoticeBox/NoticeBox";
import { useDetection } from "./useDetection";
import PlayfairSolver from "./PlayfairSolver";
import type { CipherPrediction } from "../../../cryptography/detectors/types";
import { isToolAvailable } from "../WorkshopPage/WorkshopTool/availableTools";
import { analyses } from "../../../data/analysis";
import { handoffState, useHandoff } from "../Shared/handoff";
import { encryptCaesar } from "../../../cryptography/ciphers/caesar";
import { encryptVigenere } from "../../../cryptography/ciphers/vigenere";
import { encryptRailFence } from "../../../cryptography/ciphers/railFence";
import { atbash } from "../../../cryptography/ciphers/atbash";
import { characterToMorse } from "../../../cryptography/encodings/morseCode";
import { encryptBacon } from "../../../cryptography/ciphers/bacon";
import { encryptSubstitution, keywordAlphabet } from "../../../cryptography/ciphers/substitution";

const SAMPLE =
    "It was the best of times it was the worst of times it was the age of wisdom " +
    "it was the age of foolishness it was the epoch of belief it was the epoch of " +
    "incredulity it was the season of light it was the season of darkness";

const EXAMPLES: { label: string; text: string }[] = [
    { label: "Caesar", text: encryptCaesar(SAMPLE, 11) },
    { label: "Vigenère", text: encryptVigenere(SAMPLE, "DICKENS") },
    { label: "Rail Fence", text: encryptRailFence(SAMPLE, 4) },
    { label: "Atbash", text: atbash(SAMPLE) },
    { label: "Substitution", text: encryptSubstitution(SAMPLE, keywordAlphabet("TWOCITIES")) },
    { label: "Morse", text: characterToMorse("Meet at the old mill at noon") },
    { label: "Bacon", text: encryptBacon("Hidden in plain sight") },
];

const ANALYSIS_TITLES = Object.fromEntries(analyses.map(a => [a.id, a.title]));

const ALPHABET = "ABCDEFGHIJKLMNOPQRSTUVWXYZ";

/** Two rows: each ciphertext letter above the plaintext letter it stands for. */
function KeyMapping({ mapping }: { mapping: string }) {
    const used = [...ALPHABET].map((letter, i) => [letter, mapping[i]]).filter(([, plain]) => plain !== "?");

    return (
        <table className="prediction-mapping" aria-label="Key: ciphertext letter to plaintext letter">
            <tbody>
                <tr><th scope="row">Cipher</th>{used.map(([cipher]) => <td key={cipher}>{cipher}</td>)}</tr>
                <tr><th scope="row">Plain</th>{used.map(([cipher, plain]) => <td key={cipher}>{plain}</td>)}</tr>
            </tbody>
        </table>
    );
}

function PredictionCard({ prediction, rank, text }: { prediction: CipherPrediction; rank: number; text: string }) {
    const workshopAvailable = prediction.toolId !== undefined && isToolAvailable(prediction.toolId);

    return (
        <article className={rank === 1 ? "prediction top" : "prediction"}>
            <header>
                <span className="prediction-rank">#{rank}</span>
                <h3>{prediction.cipher}</h3>
                {prediction.key && <span className="prediction-key">{prediction.key}</span>}
            </header>

            <div className="prediction-confidence">
                <div
                    className="prediction-confidence-track"
                    role="meter"
                    aria-label="Confidence"
                    aria-valuemin={0}
                    aria-valuemax={100}
                    aria-valuenow={prediction.confidence}
                >
                    <div style={{ width: `${prediction.confidence}%` }} />
                </div>
                <span>{prediction.confidence}% confidence</span>
            </div>

            <ul>
                {prediction.reasons.map(reason => <li key={reason}>{reason}</li>)}
            </ul>

            {prediction.keyMapping && <KeyMapping mapping={prediction.keyMapping} />}

            {prediction.id === "playfair" && <PlayfairSolver key={text} text={text} />}

            {prediction.decryption && (
                <div className="prediction-decryption">
                    <span>{prediction.solved === false ? "Best attempt" : "Decrypted"}</span>
                    <p>{prediction.decryption}</p>
                </div>
            )}

            {(workshopAvailable || prediction.analysisIds?.length) && (
                <footer>
                    {workshopAvailable && (
                        <Link
                            className="prediction-link primary"
                            to={`/workshop/${prediction.toolId}`}
                            state={handoffState(prediction.toolId!, text, prediction.keyParams)}
                        >
                            Open in Workshop →
                        </Link>
                    )}
                    {prediction.analysisIds?.map(id => (
                        <Link key={id} className="prediction-link" to={`/analysis/${id}`} state={handoffState(id, text)}>
                            {ANALYSIS_TITLES[id] ?? id}
                        </Link>
                    ))}
                </footer>
            )}
        </article>
    );
}

function DetectorPage() {
    const [text, setText] = useState("");
    useHandoff("detector", handoff => setText(handoff.text));
    // Detection brute-forces hundreds of keys and can solve substitution
    // ciphers, so it runs in a worker and the results follow a moment behind.
    const { text: detectedText, result, pending } = useDetection(text);
    const hasText = detectedText.trim().length > 0;

    const infoPanelText = "Paste a ciphertext and the detector tests it against most of the ciphers and encodings in this guide. Encodings like Morse, Bacon and Base64, and symbol ciphers like ADFGVX, are recognised by their symbols. For letter ciphers it brute-forces Caesar, Atbash, Affine, Rail Fence and Scytale keys, solves Vigenère, Beaufort and Autokey keys from letter statistics, cracks 2×2 Hill and columnar transposition, breaks simple substitution by hill climbing, and checks structural clues for Playfair, Four-square and Bifid. Each attempt is ranked by how English the result reads. Machine ciphers like Enigma, and ciphers keyed by a book, leave no statistical fingerprint, so it can't spot those.";

    return (
        <section className="detector-page">
            <h1>Cipher Detector</h1>

            <InfoPanel text={infoPanelText} />

            <div className="detector-examples">
                <span>Try an example:</span>
                {EXAMPLES.map(example => (
                    <button key={example.label} type="button" onClick={() => setText(example.text)}>
                        {example.label}
                    </button>
                ))}
            </div>

            <TextBox
                title="Ciphertext"
                value={text}
                placeholder="Paste ciphertext here..."
                onChange={setText}
            />

            {pending && text.trim() && <p className="detector-pending" role="status">Analysing…</p>}

            {result.notes.map(note => <NoticeBox key={note} text={note} />)}

            {hasText && result.predictions.length > 0 && (
                <section className="results" aria-live="polite">
                    <h2>Most likely ciphers</h2>
                    {result.predictions.map((prediction, index) => (
                        <PredictionCard key={prediction.id} prediction={prediction} rank={index + 1} text={detectedText} />
                    ))}
                </section>
            )}
        </section>
    );
}

export default DetectorPage;
