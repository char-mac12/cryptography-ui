import { useId, useState } from "react";
import { decryptRsa, encryptRsa, isPrime, rsaKeys } from "../../../../cryptography/modern/rsa";

const SMALL_PRIMES = Array.from({ length: 120 }, (_, i) => i + 2).filter(n => isPrime(BigInt(n)));

function PrimeSelect({ label, value, onChange }: { label: string; value: number; onChange: (n: number) => void }) {
    const id = useId();
    return (
        <div className="modern-field">
            <label htmlFor={id}>{label}</label>
            <select id={id} className="modern-input" value={value} onChange={event => onChange(Number(event.target.value))}>
                {SMALL_PRIMES.map(n => <option key={n} value={n}>{n}</option>)}
            </select>
        </div>
    );
}

/** Key generation, encryption and decryption with textbook RSA. */
function RsaDemo() {
    const eId = useId();
    const messageId = useId();
    const [p, setP] = useState(61);
    const [q, setQ] = useState(53);
    const [e, setE] = useState(17);
    const [message, setMessage] = useState(65);

    const keys = rsaKeys(BigInt(p), BigInt(q), BigInt(e));
    const valid = keys.problem === null ? keys : null;
    const m = valid ? BigInt(message) % valid.n : 0n;
    const c = valid ? encryptRsa(m, valid) : 0n;

    return (
        <div className="modern-demo">
            <section>
                <h2>Two keys: one to lock, one to unlock</h2>
                <p>RSA (1977) gives each person a public key anyone can encrypt with, and a private key only they can decrypt with. It works because multiplying two primes is easy, but splitting the result back into its primes is very hard when the primes have hundreds of digits.</p>
                <div className="modern-fields">
                    <PrimeSelect label="Prime p" value={p} onChange={setP} />
                    <PrimeSelect label="Prime q" value={q} onChange={setQ} />
                    <div className="modern-field">
                        <label htmlFor={eId}>Public exponent e</label>
                        <input id={eId} type="number" className="modern-input" min={3} value={e} onChange={event => setE(Number(event.target.value) || 3)} />
                    </div>
                </div>
                {keys.problem !== null ? (
                    <p role="alert" className="modern-problem">{keys.problem}</p>
                ) : (
                    <ol className="modern-steps">
                        <li>n = p × q = {p} × {q} = <strong>{String(keys.n)}</strong> (public)</li>
                        <li>φ(n) = (p − 1)(q − 1) = <strong>{String(keys.phi)}</strong> (kept secret)</li>
                        <li>Public key: <strong>(e, n) = ({String(keys.e)}, {String(keys.n)})</strong></li>
                        <li>Private key: d with d × e ≡ 1 (mod φ(n)), so <strong>d = {String(keys.d)}</strong></li>
                    </ol>
                )}
            </section>

            {valid && (
                <section>
                    <h2>Encrypt and decrypt a number</h2>
                    <div className="modern-field">
                        <label htmlFor={messageId}>Message (a number below {String(valid.n)})</label>
                        <input id={messageId} type="number" className="modern-input" min={0} value={message} onChange={event => setMessage(Math.max(0, Number(event.target.value) || 0))} />
                    </div>
                    <ol className="modern-steps">
                        <li>Encrypt with the public key: c = m<sup>e</sup> mod n = {String(m)}<sup>{String(valid.e)}</sup> mod {String(valid.n)} = <strong>{String(c)}</strong></li>
                        <li>Decrypt with the private key: m = c<sup>d</sup> mod n = {String(c)}<sup>{String(valid.d)}</sup> mod {String(valid.n)} = <strong>{String(decryptRsa(c, valid))}</strong></li>
                    </ol>
                    {BigInt(message) >= valid.n && <p className="modern-problem">The message must be smaller than n, so it was reduced to {String(m)}.</p>}
                    <p>Anyone who could factor {String(valid.n)} into {p} × {q} could work out d too. With these tiny primes that's instant; with 2048-bit keys, no known method can do it.</p>
                </section>
            )}
        </div>
    );
}

export default RsaDemo;
