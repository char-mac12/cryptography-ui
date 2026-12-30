import '../../Shared/toolLayout.css';
import InfoPanel from '../../../../../Shared/InfoPanel/InfoPanel';
import ToolHeader from '../../../../../Shared/ToolHeader/ToolHeader';
import EncodingModeSelector from '../../../EncodingShared/EncodingModeSelector/EncodingModeSelector';
import EncodingTextArea from '../../../EncodingShared/EncodingTextArea/EncodingTextArea';
import NoticeBox from '../../../Shared/NoticeBox/NoticeBox';
import { useEncoding } from '../../../EncodingShared/useEncoding';
import { textToUrlEncoding, urlEncodingBreakdown, urlEncodingToText } from '../../../../../../../cryptography/encodings/urlEncoding';

function UrlEncodingTool() {
    const { mode, input, setInput, output, plain, invalid, swap, changeMode } = useEncoding("url-encoding", textToUrlEncoding, urlEncodingToText);
    const characters = urlEncodingBreakdown(plain).slice(0, 60);

    return (
        <div className="tool-layout">
            <InfoPanel text="Web addresses can only safely contain letters, digits and a few symbols, and characters like ?, & and / already have jobs there. URL encoding (percent-encoding) writes any other character as a % sign followed by two hex digits for each of its UTF-8 bytes: a space is %20, & is %26, and £, which takes two bytes, is %C2%A3. Web forms also write spaces as +." />

            <EncodingModeSelector mode={mode} setMode={changeMode} />

            <EncodingTextArea mode={mode} input={input} output={output} setInput={setInput} onSwap={swap} />

            {invalid && <NoticeBox text="This contains a % that isn't followed by two hex digits, or bytes that aren't valid UTF-8." />}

            <section className="tool-section">
                <ToolHeader title="Character by Character" />
                {characters.length === 0 ? (
                    <p className="tool-muted">Enter some text to see how each character is encoded.</p>
                ) : (
                    <div className="tool-table-wrap" tabIndex={0} role="region" aria-label="Encoded characters (scrolls sideways on small screens)">
                        <table className="tool-table">
                            <thead>
                                <tr><th>Character</th><th>UTF-8 bytes (hex)</th><th>Encoded</th></tr>
                            </thead>
                            <tbody>
                                {characters.map((entry, index) => (
                                    <tr key={index}>
                                        <td>{entry.char === ' ' ? 'space' : entry.char}</td>
                                        <td>{entry.bytes.map(byte => byte.toString(16).toUpperCase().padStart(2, '0')).join(' ')}</td>
                                        <td>{entry.safe ? <span className="tool-muted">{entry.encoded} (safe)</span> : entry.encoded}</td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                )}
            </section>
        </div>
    );
}

export default UrlEncodingTool;
