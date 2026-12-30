import '../../Shared/toolLayout.css';
import './BinaryTool.css';
import InfoPanel from '../../../../../Shared/InfoPanel/InfoPanel';
import ToolHeader from '../../../../../Shared/ToolHeader/ToolHeader';
import EncodingModeSelector from '../../../EncodingShared/EncodingModeSelector/EncodingModeSelector';
import EncodingTextArea from '../../../EncodingShared/EncodingTextArea/EncodingTextArea';
import NoticeBox from '../../../Shared/NoticeBox/NoticeBox';
import { useHandoff } from '../../../../../Shared/handoff';
import { usePersistentState } from '../../../../../Shared/usePersistentState';
import { binaryToText, textToBinary } from '../../../../../../../cryptography/encodings/binary';

const PLACE_VALUES = [128, 64, 32, 16, 8, 4, 2, 1];

function BinaryTool() {
    const [mode, setMode] = usePersistentState<'encode' | 'decode'>("binary.mode", 'encode');
    const [input, setInput] = usePersistentState("binary.input", "");
    useHandoff("binary", handoff => {
        setMode("decode");
        setInput(handoff.text);
    });

    const output = mode === 'encode' ? textToBinary(input) : binaryToText(input);
    const text = mode === 'encode' ? input : output;
    const characters = Array.from(text).slice(0, 16);

    const handleSwap = () => {
        setInput(output);
        setMode(current => current === 'encode' ? 'decode' : 'encode');
    };

    return (
        <div className="tool-layout">
            <InfoPanel text="Computers store everything as bits, 0 or 1. Eight bits make a byte, which can hold a number from 0 to 255. Each character's code (its ASCII or UTF-8 value) is written in base 2: every position is worth double the one to its right, so 01000001 is 64 + 1 = 65, the letter A." />

            <EncodingModeSelector mode={mode} setMode={newMode => { if (newMode !== mode) handleSwap(); }} />

            <EncodingTextArea mode={mode} input={input} output={output} setInput={setInput} onSwap={handleSwap} />

            <NoticeBox text="Letters and digits take one byte each. Characters outside ASCII, like é or emoji, are stored in UTF-8 as two to four bytes." />

            <section className="tool-section">
                <ToolHeader title="Place Values" />
                {characters.length === 0 ? (
                    <p className="tool-muted">Enter some text to see how each character becomes bits.</p>
                ) : (
                    <div className="tool-table-wrap" tabIndex={0} role="region" aria-label="Character codes (scrolls sideways on small screens)">
                        <table className="tool-table binary-table">
                            <thead>
                                <tr>
                                    <th>Char</th>
                                    {PLACE_VALUES.map(value => <th key={value}>{value}</th>)}
                                    <th>Value</th>
                                </tr>
                            </thead>
                            <tbody>
                                {characters.flatMap((char, charIndex) =>
                                    Array.from(new TextEncoder().encode(char)).map((byte, byteIndex) => (
                                        <tr key={`${charIndex}-${byteIndex}`}>
                                            <td>{byteIndex === 0 ? (char === ' ' ? 'space' : char) : ''}</td>
                                            {PLACE_VALUES.map(value => (
                                                <td key={value} className={byte & value ? 'bit-on' : 'bit-off'}>
                                                    {byte & value ? 1 : 0}
                                                </td>
                                            ))}
                                            <td>{byte}</td>
                                        </tr>
                                    ))
                                )}
                            </tbody>
                        </table>
                    </div>
                )}
            </section>
        </div>
    );
}

export default BinaryTool;
