import CipherTextArea from '../../../CipherShared/CipherTextArea/CipherTextArea'
import FrequencySection from '../../../CipherShared/FrequencySection/FrequencySection'
import InfoPanel from '../../../../../Shared/InfoPanel/InfoPanel'
import ShiftKeySlider from '../../../CipherShared/ShiftKeySlider/ShiftKeySlider'
import './CaesarTool.css'
import CaesarBruteForceDecrypter from './CaesarBruteForceDecrypter/CaesarBruteForceDecrypter'
import CaesarConversionSection from './ConversionSection/CaesarConversionSection'
import CipherModeSelector from '../../../CipherShared/CipherModeSelector/CipherModeSelector'
import { useHandoff } from '../../../../../Shared/handoff';
import { useCipherText } from '../../../CipherShared/useCipherText';
import { usePersistentState } from '../../../../../Shared/usePersistentState';
import { decryptCaesar, encryptCaesar } from '../../../../../../../cryptography/ciphers/caesar'
import CaesarWheelPanel from './CaesarWheelPanel/CaesarWheelPanel'
import CollapsiblePanel from '../../../Shared/CollapsiblePanel/CollapsiblePanel'

function CaesarTool() {
    const [shift, setShift] = usePersistentState("caesar.shift", 3);
    const { mode, setMode, swap, load, input, setInput, plaintext, ciphertext } = useCipherText(
        text => encryptCaesar(text, shift),
        text => decryptCaesar(text, shift),
        "caesar",
    );
    useHandoff("caesar", handoff => {
        load(handoff.text, "decrypt");
        if (typeof handoff.params?.shift === "number") setShift(handoff.params.shift);
    });

    const infoPanelText = "A monoalphabetic substitution cipher which shifts each letter by a fixed number of positions in the alphabet. One of the simplest and most widely known encryption techniques."
    const frequencyNoticeText = "Notice: When a Caesar Cipher shifts text the shape is identical, just displaced by the shift amount. This is why frequency analysis is very effective at breaking monoalphabetic substitutions."

    return (
        <div className="caesar-tool">
            <InfoPanel text={infoPanelText} />

            <CipherModeSelector mode={mode} setMode={setMode} />
            <ShiftKeySlider shift={shift} setShift={setShift} />

            <CipherTextArea
                mode={mode}
                plaintext={plaintext}
                setPlaintext={setInput}
                ciphertext={ciphertext}
                setCiphertext={setInput}
                onSwap={swap}
            />

            <CollapsiblePanel title="Cipher Wheel" defaultOpen>
                <CaesarWheelPanel shift={shift} setShift={setShift} mode={mode} text={input} />
            </CollapsiblePanel>

            <CaesarConversionSection 
                text={input}
                shift={shift}
                mode={mode}
            />

            <FrequencySection 
                mode={mode}
                plaintext={plaintext}
                ciphertext={ciphertext}
                noticeText={frequencyNoticeText}
            />

            {mode === 'decrypt' &&
                <CaesarBruteForceDecrypter ciphertext={ciphertext}/>
            }
        </div>
    )
}

export default CaesarTool