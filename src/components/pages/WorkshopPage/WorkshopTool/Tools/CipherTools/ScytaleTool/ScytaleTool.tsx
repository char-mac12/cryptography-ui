import '../../Shared/toolLayout.css';
import './ScytaleTool.css';
import InfoPanel from '../../../../../Shared/InfoPanel/InfoPanel';
import ToolHeader from '../../../../../Shared/ToolHeader/ToolHeader';
import CipherModeSelector from '../../../CipherShared/CipherModeSelector/CipherModeSelector';
import CipherTextArea from '../../../CipherShared/CipherTextArea/CipherTextArea';
import CipherParameter from '../../../CipherShared/CipherParameter/CipherParameter';
import { useCipherText } from '../../../CipherShared/useCipherText';
import { useHandoff } from '../../../../../Shared/handoff';
import { usePersistentState } from '../../../../../Shared/usePersistentState';
import { decryptScytale, encryptScytale, scytaleGrid } from '../../../../../../../cryptography/ciphers/scytale';

function ScytaleTool() {
    const [turns, setTurns] = usePersistentState("scytale.turns", 4);
    const { mode, setMode, swap, load, setInput, plaintext, ciphertext } = useCipherText(
        text => encryptScytale(text, turns),
        text => decryptScytale(text, turns),
        "scytale",
    );
    useHandoff("scytale", handoff => {
        load(handoff.text, "decrypt");
        if (typeof handoff.params?.turns === "number") setTurns(handoff.params.turns);
    });

    const grid = scytaleGrid(plaintext, turns);
    const hasText = grid.some(row => row.some(Boolean));

    return (
        <div className="tool-layout">
            <InfoPanel text="Spartan commanders wound a strip of leather around a rod and wrote along it. Unwound, the strip shows the letters out of order; wrapped around a rod of the same thickness, the message reappears. The key is the rod's thickness: how many letters fit around it. It's a transposition cipher, so the letters themselves are unchanged and their frequencies still look like English." />

            <CipherModeSelector mode={mode} setMode={setMode} />
            <CipherParameter name="Letters around the rod" value={turns} min={2} max={12} onChange={value => setTurns(Math.max(2, Math.min(12, Number(value) || 2)))} />

            <CipherTextArea mode={mode} plaintext={plaintext} setPlaintext={setInput} ciphertext={ciphertext} setCiphertext={setInput} onSwap={swap} />

            {hasText && (
                <section className="tool-section">
                    <ToolHeader title="On the Rod" />
                    <p className="tool-muted">Each row is one face of the rod, written left to right. Unwinding the strip reads down the columns: that's the ciphertext.</p>
                    <div className="scytale-rod" tabIndex={0} role="region" aria-label="Message written around the rod (scrolls sideways)">
                        <table>
                            <tbody>
                                {grid.map((row, r) => (
                                    <tr key={r}>
                                        {row.map((letter, c) => <td key={c} className={c % 2 ? 'odd' : undefined}>{letter}</td>)}
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                </section>
            )}
        </div>
    );
}

export default ScytaleTool;
