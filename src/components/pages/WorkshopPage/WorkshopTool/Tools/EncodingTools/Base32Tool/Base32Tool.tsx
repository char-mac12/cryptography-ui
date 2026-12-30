import '../../Shared/toolLayout.css';
import InfoPanel from '../../../../../Shared/InfoPanel/InfoPanel';
import ToolHeader from '../../../../../Shared/ToolHeader/ToolHeader';
import EncodingModeSelector from '../../../EncodingShared/EncodingModeSelector/EncodingModeSelector';
import EncodingTextArea from '../../../EncodingShared/EncodingTextArea/EncodingTextArea';
import NoticeBox from '../../../Shared/NoticeBox/NoticeBox';
import { useEncoding } from '../../../EncodingShared/useEncoding';
import { BASE32_ALPHABET, base32Groups, base32ToText, textToBase32 } from '../../../../../../../cryptography/encodings/base32';

function Base32Tool() {
    const { mode, input, setInput, output, plain, invalid, swap, changeMode } = useEncoding("base32", textToBase32, base32ToText);
    const groups = base32Groups(plain).slice(0, 10);

    return (
        <div className="tool-layout">
            <InfoPanel text="Base32 turns data into 32 characters: the capital letters A–Z and the digits 2–7. Every 5 bytes (40 bits) are split into eight 5-bit numbers, and each picks a character; = signs pad the last group. It's longer than Base64, but it has no lowercase letters and avoids 0, 1 and 8, which look like O, I and B, so it survives being read aloud or typed by hand. You'll see it in two-factor authentication secrets." />

            <EncodingModeSelector mode={mode} setMode={changeMode} />

            <EncodingTextArea mode={mode} input={input} output={output} setInput={setInput} onSwap={swap} />

            {invalid && <NoticeBox text="This isn't valid Base32. It should only contain A–Z, 2–7 and = padding." />}

            <section className="tool-section">
                <ToolHeader title="5 Bytes → 8 Characters" />
                {groups.length === 0 ? (
                    <p className="tool-muted">Enter some text to see how it is split into 5-bit groups.</p>
                ) : (
                    <div className="tool-table-wrap" tabIndex={0} role="region" aria-label="Base32 groups (scrolls sideways on small screens)">
                        <table className="tool-table">
                            <thead>
                                <tr><th>Bytes</th><th>Bits</th><th>5-bit values</th><th>Output</th></tr>
                            </thead>
                            <tbody>
                                {groups.map((group, index) => (
                                    <tr key={index}>
                                        <td>{group.bytes.join(' ')}</td>
                                        <td>{(group.bytes.map(byte => byte.toString(2).padStart(8, '0')).join('').match(/.{1,5}/g) ?? []).join(' ')}</td>
                                        <td>{group.values.join(' ')}</td>
                                        <td>{group.output}</td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                )}
            </section>

            <section className="tool-section">
                <ToolHeader title="Base32 Alphabet" />
                <div className="tool-card-grid">
                    {[...BASE32_ALPHABET].map((char, index) => (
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

export default Base32Tool;
