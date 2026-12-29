import EncodingModeSelector from '../../../EncodingShared/EncodingModeSelector/EncodingModeSelector';
import EncodingTextArea from '../../../EncodingShared/EncodingTextArea/EncodingTextArea';
import InfoPanel from '../../../../../Shared/InfoPanel/InfoPanel'
import NoticeBox from '../../../Shared/NoticeBox/NoticeBox';
import './MorseTool.css'
import MorseConversionSection from './MorseConversionSection/MorseConversionSection';
import MorseReference from './MorseReference/MorseReference';
import { useHandoff } from '../../../../../Shared/handoff';
import { usePersistentState } from '../../../../../Shared/usePersistentState';
import { characterToMorse, morseToCharacter } from '../../../../../../../cryptography/encodings/morseCode';

function MorseTool() {
    const [mode, setMode] = usePersistentState<'encode' | 'decode'>("morse.mode", 'encode');

    const [input, setInput] = usePersistentState("morse.input", "");
    useHandoff("morse", handoff => {
        setMode("decode");
        setInput(handoff.text);
    });
    const output =
        mode === "encode"
            ? characterToMorse(input)
            : morseToCharacter(input);

    // The letter to trace in the tree: the last one typed (or its code when decoding).
    const treeCode = mode === "encode"
        ? characterToMorse([...input.toUpperCase()].reverse().find(char => /[A-Z]/.test(char)) ?? "")
        : (input.trim().split(/[\s/]+/).pop() ?? "");

    const handleSwap = () => {
        setInput(output);

        setMode(currentMode =>
            currentMode === "encode"
                ? "decode"
                : "encode"
        );
    };

    const infoPanelText = "Morse code encodes text characters and numbers as standardised sequences of two different signal durations, short and long. These are represented as dots and dashes.";
    const spacingNoticeText = "In Morse Code, a space is used to separate individual letters, while a / represents a space between words.";

    return (
        <div className="morse-tool">
            <InfoPanel text={infoPanelText} />

            <EncodingModeSelector mode={mode} setMode={newMode => { if (newMode !== mode) handleSwap(); }} />            
            
            <EncodingTextArea
                mode={mode}
                input={input}
                output={output}
                setInput={setInput}
                onSwap={handleSwap}
            />

            <NoticeBox text={spacingNoticeText} />

            <MorseConversionSection text={input} mode={mode} />

            <MorseReference treeCode={treeCode} />
        </div>
    )
}

export default MorseTool