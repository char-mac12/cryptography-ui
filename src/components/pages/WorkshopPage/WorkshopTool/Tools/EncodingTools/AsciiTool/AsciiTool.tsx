import '../../Shared/toolLayout.css';
import InfoPanel from '../../../../../Shared/InfoPanel/InfoPanel';
import ToolHeader from '../../../../../Shared/ToolHeader/ToolHeader';
import EncodingModeSelector from '../../../EncodingShared/EncodingModeSelector/EncodingModeSelector';
import EncodingTextArea from '../../../EncodingShared/EncodingTextArea/EncodingTextArea';
import ParameterSelect from '../../../Shared/ParameterSelect/ParameterSelect';
import NoticeBox from '../../../Shared/NoticeBox/NoticeBox';
import { useHandoff } from '../../../../../Shared/handoff';
import { usePersistentState } from '../../../../../Shared/usePersistentState';
import { asciiToText, textToAscii, type AsciiFormat } from '../../../../../../../cryptography/encodings/ascii';

const PRINTABLE = Array.from({ length: 95 }, (_, i) => i + 32);

function AsciiTool() {
    const [mode, setMode] = usePersistentState<'encode' | 'decode'>("ascii.mode", 'encode');
    const [format, setFormat] = usePersistentState<AsciiFormat>("ascii.format", 'decimal');
    const [input, setInput] = usePersistentState("ascii.input", "");
    useHandoff("ascii", handoff => {
        setMode("decode");
        setInput(handoff.text);
        if (handoff.params?.format === "hex" || handoff.params?.format === "decimal") setFormat(handoff.params.format);
    });

    const output = mode === 'encode' ? textToAscii(input, format) : asciiToText(input, format);
    const text = mode === 'encode' ? input : output;
    const characters = Array.from(text).slice(0, 60);

    const handleSwap = () => {
        setInput(output);
        setMode(current => current === 'encode' ? 'decode' : 'encode');
    };

    return (
        <div className="tool-layout">
            <InfoPanel text="ASCII (American Standard Code for Information Interchange) gives every letter, digit and symbol a number from 0 to 127, so computers can store text as numbers. Capital A is 65, lowercase a is 97: the two cases are always exactly 32 apart. Numbers above 127 here are Unicode code points, which extend ASCII to every writing system." />

            <div className="tool-settings">
                <EncodingModeSelector mode={mode} setMode={newMode => { if (newMode !== mode) handleSwap(); }} />
                <ParameterSelect
                    name="Number format"
                    value={format}
                    options={[
                        { value: 'decimal', label: 'Decimal (base 10)' },
                        { value: 'hex', label: 'Hexadecimal (base 16)' },
                    ]}
                    onChange={value => setFormat(value as AsciiFormat)}
                />
            </div>

            <EncodingTextArea mode={mode} input={input} output={output} setInput={setInput} onSwap={handleSwap} />

            <NoticeBox text="Separate codes with spaces when decoding, e.g. 72 105 for Hi." />

            <section className="tool-section">
                <ToolHeader title="Character Codes" />
                {characters.length === 0 ? (
                    <p className="tool-muted">Enter some text to see each character's code.</p>
                ) : (
                    <div className="tool-table-wrap" tabIndex={0} role="region" aria-label="Character codes (scrolls sideways on small screens)">
                        <table className="tool-table">
                            <thead>
                                <tr><th>Character</th><th>Decimal</th><th>Hex</th><th>Binary</th></tr>
                            </thead>
                            <tbody>
                                {characters.map((char, index) => {
                                    const code = char.codePointAt(0)!;
                                    return (
                                        <tr key={index}>
                                            <td>{char === ' ' ? 'space' : char}</td>
                                            <td>{code}</td>
                                            <td>{code.toString(16).toUpperCase()}</td>
                                            <td>{code.toString(2).padStart(8, '0')}</td>
                                        </tr>
                                    );
                                })}
                            </tbody>
                        </table>
                    </div>
                )}
            </section>

            <section className="tool-section">
                <ToolHeader title="Printable ASCII (32–126)" />
                <div className="tool-card-grid">
                    {PRINTABLE.map(code => (
                        <div className="tool-card" key={code}>
                            <strong>{code === 32 ? '␠' : String.fromCharCode(code)}</strong>
                            <span>{format === 'hex' ? code.toString(16).toUpperCase() : code}</span>
                        </div>
                    ))}
                </div>
            </section>
        </div>
    );
}

export default AsciiTool;
