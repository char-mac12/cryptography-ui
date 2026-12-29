import { useId, useState } from "react";
import { diffieHellman } from "../../../../cryptography/modern/diffieHellman";
import { isPrime } from "../../../../cryptography/modern/rsa";
import "./PaintMixing.css";

const PRIMES = [23, 47, 97, 199, 499, 997];

function NumberField({ label, value, onChange, max }: { label: string; value: number; onChange: (n: number) => void; max: number }) {
    const id = useId();
    return (
        <div className="modern-field">
            <label htmlFor={id}>{label}</label>
            <input id={id} type="number" className="modern-input" min={1} max={max} value={value} onChange={event => onChange(Math.max(1, Math.min(max, Number(event.target.value) || 1)))} />
        </div>
    );
}

/** Two people agree a secret over a public channel. */
function DiffieHellmanDemo() {
    const primeId = useId();
    const [p, setP] = useState(23);
    const [g, setG] = useState(5);
    const [a, setA] = useState(4);
    const [b, setB] = useState(3);

    const result = diffieHellman(BigInt(p), BigInt(g), BigInt(a), BigInt(b));

    return (
        <div className="modern-demo">
            <section>
                <h2>Agreeing a secret in public</h2>
                <p>Before 1976, two people had to meet (or trust a courier) to share a key. Diffie and Hellman showed they can agree one over a channel anyone can listen to.</p>

                <div className="paint" aria-hidden="true">
                    <div><span className="swatch common" /><span>Public paint</span></div>
                    <div><span className="swatch alice" /><span>Alice's secret</span></div>
                    <div><span className="swatch bob" /><span>Bob's secret</span></div>
                    <div><span className="swatch shared" /><span>Same final mix for both</span></div>
                </div>
                <p>The paint version: both start with the same public paint. Each mixes in a secret colour and sends the mix. Each then adds their own secret to the mix they received, and both end up with the same colour. An eavesdropper sees only the mixes, and un-mixing paint is hard. In the maths, mixing is raising to a power mod p, and un-mixing (the discrete logarithm) is hard for big numbers.</p>
            </section>

            <section>
                <h2>The maths with small numbers</h2>
                <div className="modern-fields">
                    <div className="modern-field">
                        <label htmlFor={primeId}>Public prime p</label>
                        <select id={primeId} className="modern-input" value={p} onChange={event => setP(Number(event.target.value))}>
                            {PRIMES.filter(n => isPrime(BigInt(n))).map(n => <option key={n} value={n}>{n}</option>)}
                        </select>
                    </div>
                    <NumberField label="Public base g" value={g} onChange={setG} max={p - 1} />
                    <NumberField label="Alice's secret a" value={a} onChange={setA} max={p - 2} />
                    <NumberField label="Bob's secret b" value={b} onChange={setB} max={p - 2} />
                </div>
                <ol className="modern-steps">
                    <li>Alice sends <strong>A = g<sup>a</sup> mod p</strong> = {g}<sup>{a}</sup> mod {p} = <strong>{String(result.alicePublic)}</strong></li>
                    <li>Bob sends <strong>B = g<sup>b</sup> mod p</strong> = {g}<sup>{b}</sup> mod {p} = <strong>{String(result.bobPublic)}</strong></li>
                    <li>Alice works out B<sup>a</sup> mod p = {String(result.bobPublic)}<sup>{a}</sup> mod {p} = <strong>{String(result.aliceShared)}</strong></li>
                    <li>Bob works out A<sup>b</sup> mod p = {String(result.alicePublic)}<sup>{b}</sup> mod {p} = <strong>{String(result.bobShared)}</strong></li>
                </ol>
                <p role="status">Both get <strong>{String(result.aliceShared)}</strong>. An eavesdropper knows p, g, A and B, but to get the secret they must find a from A, which for real 2048-bit primes would take longer than the age of the universe.</p>
            </section>
        </div>
    );
}

export default DiffieHellmanDemo;
