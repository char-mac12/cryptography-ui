import '../../Shared/toolLayout.css';
import InfoPanel from '../../../../../Shared/InfoPanel/InfoPanel';
import ToolHeader from '../../../../../Shared/ToolHeader/ToolHeader';
import EncodingModeSelector from '../../../EncodingShared/EncodingModeSelector/EncodingModeSelector';
import EncodingTextArea from '../../../EncodingShared/EncodingTextArea/EncodingTextArea';
import NoticeBox from '../../../Shared/NoticeBox/NoticeBox';
import { useEncoding } from '../../../EncodingShared/useEncoding';
import { KEYPAD, multiTapPresses, multiTapToText, textToMultiTap } from '../../../../../../../cryptography/encodings/phoneKeypad';
import './PhoneKeypadTool.css';

const KEYS = ['1', '2', '3', '4', '5', '6', '7', '8', '9', '*', '0', '#'];

function PhoneKeypadTool() {
    const { mode, input, setInput, output, plain, swap, changeMode } = useEncoding("phone-keypad", textToMultiTap, multiTapToText);
    const letters = [...plain.toUpperCase()].filter(char => /[A-Z ]/.test(char)).slice(0, 40);
    const used = new Set(letters.map(letter => letter === ' ' ? '0' : multiTapPresses(letter)?.[0]));

    return (
        <div className="tool-layout">
            <InfoPanel text="Before smartphones, texts were typed on a number keypad with three or four letters on each key from 2 to 9. Multi-tap means pressing a key once for its first letter, twice for the second and so on: 44 444 is HI. Puzzle setters still use it, and the same layout is why some phone numbers spell words. Predictive T9 used one press per letter and a dictionary to guess the word, which makes it ambiguous: 4663 is both GOOD and HOME." />

            <EncodingModeSelector mode={mode} setMode={changeMode} />

            <EncodingTextArea mode={mode} input={input} output={output} setInput={setInput} onSwap={swap} />

            <NoticeBox text="Separate each letter's presses with a space, and use 0 for a space between words." />

            <section className="tool-section">
                <ToolHeader title="Keypad" />
                <div className="keypad" aria-label="Phone keypad">
                    {KEYS.map(key => (
                        <div key={key} className={`keypad-key${used.has(key) ? ' used' : ''}`}>
                            <strong>{key}</strong>
                            <span>{key === '0' ? 'space' : KEYPAD[key] ?? ''}</span>
                        </div>
                    ))}
                </div>
            </section>

            <section className="tool-section">
                <ToolHeader title="Key Presses" />
                {letters.length === 0 ? (
                    <p className="tool-muted">Enter some text to see the presses for each letter.</p>
                ) : (
                    <div className="tool-card-grid">
                        {letters.map((letter, index) => (
                            <div className="tool-card" key={index}>
                                <strong>{letter === ' ' ? '␣' : letter}</strong>
                                <span>{letter === ' ' ? '0' : multiTapPresses(letter)}</span>
                            </div>
                        ))}
                    </div>
                )}
            </section>
        </div>
    );
}

export default PhoneKeypadTool;
