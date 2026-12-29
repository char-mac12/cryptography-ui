import { useEffect, useId, useState } from "react";
import { bitDifference, sha256Hex } from "../../../../cryptography/modern/hash";

function useSha256(text: string): string {
    const [hash, setHash] = useState("");
    useEffect(() => {
        let current = true;
        sha256Hex(text).then(value => { if (current) setHash(value); });
        return () => { current = false; };
    }, [text]);
    return hash;
}

/** SHA-256 fingerprints, and how a tiny change scrambles them. */
function HashDemo() {
    const firstId = useId();
    const secondId = useId();
    const [first, setFirst] = useState("The quick brown fox");
    const [second, setSecond] = useState("The quick brown fax");
    const hashA = useSha256(first);
    const hashB = useSha256(second);
    const differing = hashA && hashB ? bitDifference(hashA, hashB) : 0;

    return (
        <div className="modern-demo">
            <section>
                <h2>A fingerprint for any text</h2>
                <p>A hash function turns any input into a short, fixed-length fingerprint. SHA-256 gives 256 bits, shown as 64 hex digits. It's one-way (you can't get the text back from the hash), and finding two inputs with the same hash is practically impossible. Websites store password hashes, and downloads publish file hashes so you can check nothing changed.</p>
                <label htmlFor={firstId}>Text</label>
                <input id={firstId} className="modern-input" value={first} onChange={event => setFirst(event.target.value)} />
                <p>SHA-256: <code className="modern-code hash">{hashA}</code></p>
            </section>

            <section>
                <h2>The avalanche effect</h2>
                <p>Change one character and about half of the 256 bits change, with no pattern. Try it:</p>
                <label htmlFor={secondId}>Slightly different text</label>
                <input id={secondId} className="modern-input" value={second} onChange={event => setSecond(event.target.value)} />
                <p>SHA-256: <code className="modern-code hash">{hashB}</code></p>
                {hashA && hashB && (
                    <p role="status">
                        {first === second ? "Same text, same hash." : <><strong>{differing} of 256 bits</strong> differ ({Math.round((differing / 256) * 100)}%).</>}
                    </p>
                )}
                <div className="hash-compare" aria-hidden="true">
                    {[...hashA].map((digit, i) => (
                        <span key={i} className={digit !== hashB[i] ? "changed" : undefined}>{digit}</span>
                    ))}
                </div>
            </section>
        </div>
    );
}

export default HashDemo;
