import { useEffect, useId, useRef, useState } from "react";
import "../../WorkshopPage/WorkshopTool/Tools/Shared/toolLayout.css";
import { bytesToHex, bytesToText, cribDrag, randomPad, textToBytes, xorBytes } from "../../../../cryptography/modern/xor";

function Bits({ value }: { value: number }) {
    return <>{value.toString(2).padStart(8, "0")}</>;
}

/** Encrypting with XOR, and why a one-time pad must never be reused. */
function OneTimePadDemo() {
    const messageId = useId();
    const secondId = useId();
    const cribId = useId();
    const [message, setMessage] = useState("MEET AT THE BRIDGE");
    const [second, setSecond] = useState("SEND MORE SUPPLIES");
    const [pad, setPad] = useState(() => randomPad(64));
    const [crib, setCrib] = useState("BRIDGE");

    const messageBytes = textToBytes(message).slice(0, 64);
    const ciphertext = xorBytes(messageBytes, pad);
    const decrypted = bytesToText(xorBytes(ciphertext, pad));

    const secondCipher = xorBytes(textToBytes(second).slice(0, 64), pad);
    const leaked = xorBytes(ciphertext, secondCipher);
    const drag = crib ? cribDrag(leaked, crib) : [];
    const firstMatch = drag.findIndex(text => /^[A-Z ]+$/.test(text));
    const dragRef = useRef<HTMLDivElement>(null);

    // Bring the readable position into view in the strip.
    useEffect(() => {
        const strip = dragRef.current;
        const match = strip?.querySelector<HTMLElement>("li.readable");
        if (strip && match) strip.scrollLeft = match.offsetLeft - strip.clientWidth / 2 + match.offsetWidth / 2;
    }, [firstMatch, crib]);

    return (
        <div className="modern-demo">
            <section>
                <h2>XOR: flip the bits the key says to flip</h2>
                <p>Computers encrypt with XOR (exclusive or): where the key has a 1, the message bit flips; where it has a 0, it stays. Doing it twice with the same key flips the bits back, so the same key decrypts.</p>
                <label htmlFor={messageId}>Message</label>
                <input id={messageId} className="modern-input" value={message} maxLength={64} onChange={event => setMessage(event.target.value)} />
                <button type="button" className="tool-button" onClick={() => setPad(randomPad(64))}>New random pad</button>

                <div className="modern-scroll" tabIndex={0} role="region" aria-label="XOR of the first letters, bit by bit">
                    <table className="modern-table">
                        <thead><tr><th scope="col">Letter</th><th scope="col">Message bits</th><th scope="col">Pad bits</th><th scope="col">XOR</th></tr></thead>
                        <tbody>
                            {Array.from(messageBytes.slice(0, 6), (byte, i) => (
                                <tr key={i}>
                                    <th scope="row">{message[i] === " " ? "␣" : message[i]}</th>
                                    <td><Bits value={byte} /></td>
                                    <td><Bits value={pad[i]} /></td>
                                    <td className="accent"><Bits value={ciphertext[i]} /></td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
                <p>Ciphertext (hex): <code className="modern-code">{bytesToHex(ciphertext)}</code></p>
                <p>XOR with the pad again: <strong>{decrypted}</strong></p>
                <p>When the pad is truly random, at least as long as the message, and used only once, this is the <strong>one-time pad</strong>: every possible message of that length is equally likely, so the ciphertext reveals nothing. Claude Shannon proved it in 1949.</p>
            </section>

            <section>
                <h2>What goes wrong when a pad is reused</h2>
                <p>Encrypt a second message with the <em>same</em> pad and XOR the two ciphertexts together: the pad cancels out, leaving the two messages XORed with each other. Now guess a word that might be in one message (a "crib") and slide it along: where the guess is right, the other message appears.</p>
                <label htmlFor={secondId}>Second message, same pad</label>
                <input id={secondId} className="modern-input" value={second} maxLength={64} onChange={event => setSecond(event.target.value)} />
                <p>Ciphertext 1 XOR ciphertext 2 (no pad left): <code className="modern-code">{bytesToHex(leaked)}</code></p>
                <label htmlFor={cribId}>Guessed word</label>
                <input id={cribId} className="modern-input" value={crib} onChange={event => setCrib(event.target.value.toUpperCase())} />
                {drag.length > 0 && (
                    <div ref={dragRef} className="modern-scroll" tabIndex={0} role="region" aria-label="The guessed word tried at each position">
                        <ol className="modern-drag" start={0}>
                            {drag.map((text, position) => (
                                <li key={position} className={/^[A-Z ]+$/.test(text) ? "readable" : undefined}>
                                    <span>at {position}</span> <code>{text}</code>
                                </li>
                            ))}
                        </ol>
                    </div>
                )}
                {firstMatch !== -1 && (
                    <p role="status">At position {firstMatch} the guess turns the other message into readable text: <strong>{drag[firstMatch]}</strong>. Each piece recovered suggests the next guess. This is how the Soviet VENONA messages, which reused pads, were read.</p>
                )}
            </section>
        </div>
    );
}

export default OneTimePadDemo;
