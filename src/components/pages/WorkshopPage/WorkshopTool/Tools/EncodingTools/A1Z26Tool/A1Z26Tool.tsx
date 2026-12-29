import '../../Shared/toolLayout.css';
import InfoPanel from '../../../../../Shared/InfoPanel/InfoPanel';
import ToolHeader from '../../../../../Shared/ToolHeader/ToolHeader';
import EncodingModeSelector from '../../../EncodingShared/EncodingModeSelector/EncodingModeSelector';
import EncodingTextArea from '../../../EncodingShared/EncodingTextArea/EncodingTextArea';
import NoticeBox from '../../../Shared/NoticeBox/NoticeBox';
import { useEncoding } from '../../../EncodingShared/useEncoding';
import { a1z26ToText, textToA1Z26 } from '../../../../../../../cryptography/encodings/a1z26';

const LETTERS = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';

function A1Z26Tool() {
    const { mode, input, setInput, output, plain, swap, changeMode } = useEncoding("a1z26", textToA1Z26, a1z26ToText);
    const used = new Set(plain.toUpperCase());

    return (
        <div className="tool-layout">
            <InfoPanel text="A1Z26 replaces each letter with its position in the alphabet: A is 1, B is 2, up to Z at 26. It's a favourite for puzzle hunts and escape rooms. It hides nothing from anyone who recognises it, and because each letter always gets the same number, it's just as open to frequency analysis as a Caesar cipher." />

            <EncodingModeSelector mode={mode} setMode={changeMode} />

            <EncodingTextArea mode={mode} input={input} output={output} setInput={setInput} onSwap={swap} />

            <NoticeBox text="Letters in a word are joined with dashes and words are separated by spaces. When decoding, any punctuation between numbers works, and / also separates words." />

            <section className="tool-section">
                <ToolHeader title="Letter Numbers" />
                <div className="tool-card-grid">
                    {[...LETTERS].map((letter, index) => (
                        <div className={`tool-card${used.has(letter) ? ' tool-card-active' : ''}`} key={letter}>
                            <strong>{letter}</strong>
                            <span>{index + 1}</span>
                        </div>
                    ))}
                </div>
            </section>
        </div>
    );
}

export default A1Z26Tool;
