import { useId, useState } from "react";

/**
 * Slides a crib along a ciphertext and marks every letter that lines up
 * with itself, which rules that position out for Enigma.
 */
function CribSlider({ ciphertext, crib }: { ciphertext: string; crib: string }) {
    const [offset, setOffset] = useState(0);
    const sliderId = useId();
    const max = Math.max(0, ciphertext.length - crib.length);
    const clashes = [...crib].map((letter, i) => ciphertext[offset + i] === letter);
    const clashCount = clashes.filter(Boolean).length;

    return (
        <div className="crib-slider">
            <p className="visually-hidden">Ciphertext: {ciphertext}</p>
            <div className="crib-rows" aria-hidden="true">
                <div className="crib-row">
                    {[...ciphertext].map((letter, i) => {
                        const under = i - offset;
                        const inCrib = under >= 0 && under < crib.length;
                        return <span key={i} className={`crib-cell${inCrib ? " covered" : ""}${inCrib && clashes[under] ? " clash" : ""}`}>{letter}</span>;
                    })}
                </div>
                <div className="crib-row">
                    {[...ciphertext].map((_, i) => {
                        const under = i - offset;
                        const inCrib = under >= 0 && under < crib.length;
                        return <span key={i} className={`crib-cell crib-guess${inCrib && clashes[under] ? " clash" : ""}`}>{inCrib ? crib[under] : ""}</span>;
                    })}
                </div>
            </div>
            <div className="crib-controls">
                <button type="button" className="puzzle-button secondary" onClick={() => setOffset(o => Math.max(0, o - 1))} disabled={offset === 0} aria-label="Move the crib left">←</button>
                <label htmlFor={sliderId}>Start at letter {offset + 1}</label>
                <input id={sliderId} type="range" min={0} max={max} value={offset} onChange={event => setOffset(Number(event.target.value))} />
                <button type="button" className="puzzle-button secondary" onClick={() => setOffset(o => Math.min(max, o + 1))} disabled={offset === max} aria-label="Move the crib right">→</button>
            </div>
            <p className={`crib-status${clashCount ? " clash" : " fits"}`} role="status">
                {clashCount
                    ? `✗ ${clashCount} clash${clashCount === 1 ? "" : "es"}: ${[...crib].filter((_, i) => clashes[i]).join(", ")} would encrypt as itself, so ${crib} can't start here.`
                    : `✓ No clashes: ${crib} could start at letter ${offset + 1}.`}
            </p>
        </div>
    );
}

export default CribSlider;
