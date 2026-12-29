import '../../Shared/toolLayout.css';
import './SemaphoreTool.css';
import InfoPanel from '../../../../../Shared/InfoPanel/InfoPanel';
import ToolHeader from '../../../../../Shared/ToolHeader/ToolHeader';
import EncodingModeSelector from '../../../EncodingShared/EncodingModeSelector/EncodingModeSelector';
import EncodingTextArea from '../../../EncodingShared/EncodingTextArea/EncodingTextArea';
import NoticeBox from '../../../Shared/NoticeBox/NoticeBox';
import SemaphoreFigure from './SemaphoreFigure';
import { useHandoff } from '../../../../../Shared/handoff';
import { usePersistentState } from '../../../../../Shared/usePersistentState';
import {
    DIRECTION_ARROWS,
    SEMAPHORE,
    SEMAPHORE_SPACE,
    characterToSemaphore,
    semaphoreToCharacter,
} from '../../../../../../../cryptography/encodings/semaphore';

const LETTERS = Object.keys(SEMAPHORE).sort();

function SemaphoreTool() {
    const [mode, setMode] = usePersistentState<'encode' | 'decode'>("semaphore.mode", 'encode');
    const [input, setInput] = usePersistentState("semaphore.input", "");
    useHandoff("semaphore", handoff => {
        setMode("decode");
        setInput(handoff.text);
    });

    const output = mode === 'encode' ? characterToSemaphore(input) : semaphoreToCharacter(input);
    const text = (mode === 'encode' ? input : output).toUpperCase();
    const signals = Array.from(text)
        .filter(char => SEMAPHORE[char] || char === ' ')
        .slice(0, 60);

    const handleSwap = () => {
        setInput(output);
        setMode(current => current === 'encode' ? 'decode' : 'encode');
    };

    return (
        <div className="tool-layout">
            <InfoPanel text="Flag semaphore spells out letters with the positions of two hand-held flags, each held in one of eight directions. It was used between ships within sight of each other, and the letters fall into 'circles': A to G keep one flag down while the other moves around. Here each position is written as an arrow, as the observer sees the signaller." />

            <EncodingModeSelector mode={mode} setMode={newMode => { if (newMode !== mode) handleSwap(); }} />

            <EncodingTextArea mode={mode} input={input} output={output} setInput={setInput} onSwap={handleSwap} />

            <NoticeBox text={`Each letter is two arrows (${Object.values(DIRECTION_ARROWS).join(' ')}), one per flag, in either order. Letters are separated by spaces and words by /.`} />

            <section className="tool-section">
                <ToolHeader title="Signals" />
                {signals.length === 0 ? (
                    <p className="tool-muted">Enter some text to see the flag positions.</p>
                ) : (
                    <div className="semaphore-signals">
                        {signals.map((char, index) => (
                            <div className="semaphore-signal" key={index}>
                                <SemaphoreFigure
                                    arms={char === ' ' ? SEMAPHORE_SPACE : SEMAPHORE[char]}
                                    label={char === ' ' ? 'Rest (space)' : `Semaphore ${char}`}
                                />
                                <span>{char === ' ' ? 'rest' : char}</span>
                            </div>
                        ))}
                    </div>
                )}
            </section>

            <section className="tool-section">
                <ToolHeader title="Semaphore Alphabet" />
                <div className="tool-card-grid semaphore-alphabet">
                    {LETTERS.map(char => (
                        <div className="tool-card" key={char}>
                            <SemaphoreFigure arms={SEMAPHORE[char]} label={`Semaphore ${char}`} size={60} />
                            <strong>{char}</strong>
                            <span>{SEMAPHORE[char].map(direction => DIRECTION_ARROWS[direction]).join('')}</span>
                        </div>
                    ))}
                </div>
            </section>
        </div>
    );
}

export default SemaphoreTool;
