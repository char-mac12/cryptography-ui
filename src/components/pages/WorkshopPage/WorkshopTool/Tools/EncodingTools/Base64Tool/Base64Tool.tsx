import '../../Shared/toolLayout.css';
import InfoPanel from '../../../../../Shared/InfoPanel/InfoPanel';
import ToolHeader from '../../../../../Shared/ToolHeader/ToolHeader';
import EncodingModeSelector from '../../../EncodingShared/EncodingModeSelector/EncodingModeSelector';
import EncodingTextArea from '../../../EncodingShared/EncodingTextArea/EncodingTextArea';
import NoticeBox from '../../../Shared/NoticeBox/NoticeBox';
import { useHandoff } from '../../../../../Shared/handoff';
import { usePersistentState } from '../../../../../Shared/usePersistentState';
import { BASE64_ALPHABET, base64Groups, base64ToText, textToBase64 } from '../../../../../../../cryptography/encodings/base64';

function Base64Tool() {
    const [mode, setMode] = usePersistentState<'encode' | 'decode'>("base64.mode", 'encode');
    const [input, setInput] = usePersistentState("base64.input", "");
    useHandoff("base64", handoff => {
        setMode("decode");
        setInput(handoff.text);
    });

    const decoded = mode === 'decode' ? base64ToText(input) : null;
    const invalid = mode === 'decode' && input.trim() !== '' && decoded === null;
    const output = mode === 'encode' ? textToBase64(input) : decoded ?? '';
    const groups = base64Groups(mode === 'encode' ? input : output).slice(0, 12);

    const handleSwap = () => {
        setInput(output);
        setMode(current => current === 'encode' ? 'decode' : 'encode');
    };

    return (
        <div className="tool-layout">
            <InfoPanel text="Base64 turns any data into 64 safe characters (A–Z, a–z, 0–9, + and /) so it can travel through systems built for text, such as email and web addresses. Every 3 bytes (24 bits) are split into four 6-bit numbers, and each number picks a character. When the input doesn't fill the last group, = signs pad the output. It hides nothing: anyone can decode it." />

            <EncodingModeSelector mode={mode} setMode={newMode => { if (newMode !== mode) handleSwap(); }} />

            <EncodingTextArea mode={mode} input={input} output={output} setInput={setInput} onSwap={handleSwap} />

            {invalid && <NoticeBox text="This isn't valid Base64. Check for characters outside A–Z, a–z, 0–9, + and /, or missing = padding." />}

            <section className="tool-section">
                <ToolHeader title="3 Bytes → 4 Characters" />
                {groups.length === 0 ? (
                    <p className="tool-muted">Enter some text to see how it is split into 6-bit groups.</p>
                ) : (
                    <div className="tool-table-wrap" tabIndex={0} role="region" aria-label="Base64 groups (scrolls sideways on small screens)">
                        <table className="tool-table">
                            <thead>
                                <tr><th>Bytes</th><th>Bits</th><th>6-bit values</th><th>Output</th></tr>
                            </thead>
                            <tbody>
                                {groups.map((group, index) => (
                                    <tr key={index}>
                                        <td>{group.bytes.join(' ')}</td>
                                        <td>{group.bytes.map(byte => byte.toString(2).padStart(8, '0')).join(' ')}</td>
                                        <td>{group.sextets.join(' ')}</td>
                                        <td>{group.output}</td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                )}
            </section>

            <section className="tool-section">
                <ToolHeader title="Base64 Alphabet" />
                <div className="tool-card-grid">
                    {BASE64_ALPHABET.split('').map((char, index) => (
                        <div className="tool-card" key={char}>
                            <strong>{char}</strong>
                            <span>{index}</span>
                        </div>
                    ))}
                </div>
            </section>
        </div>
    );
}

export default Base64Tool;
