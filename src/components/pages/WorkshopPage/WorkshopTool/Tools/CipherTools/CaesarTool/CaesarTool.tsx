import { useState } from 'react'
import CipherTextArea from '../../../CipherShared/CipherTextArea/CipherTextArea'
import FrequencySection from '../../../CipherShared/FrequencySection/FrequencySection'
import InfoPanel from '../../../../../Shared/InfoPanel/InfoPanel'
import ShiftKeySlider from '../../../CipherShared/ShiftKeySlider/ShiftKeySlider'
import './CaesarTool.css'
import CaesarBruteForceDecrypter from './CaesarBruteForceDecrypter/CaesarBruteForceDecrypter'
import CaesarConversionSection from './ConversionSection/CaesarConversionSection'
import CipherModeSelector from '../../../CipherShared/CipherModeSelector/CipherModeSelector'
import { useHandoff } from '../../../../../Shared/handoff';
import { decryptCaesar, encryptCaesar } from '../../../../../../../cryptography/ciphers/caesar'
// import CaesarWheelPanel from './CaesarWheelPanel/CaesarWheelPanel'

function CaesarTool() {
    const [mode, setMode] = useState<'encrypt' | 'decrypt'>('encrypt');
    const [shift, setShift] = useState(3);

    const [plaintext, setPlaintext] = useState("");
    const [ciphertext, setCiphertext] = useState("");
    useHandoff("caesar", handoff => {
        setMode("decrypt");
        setCiphertext(handoff.text);
        if (typeof handoff.params?.shift === "number") setShift(handoff.params.shift);
    });

    const displayedPlaintext = 
        mode === "decrypt"
            ? decryptCaesar(ciphertext, shift)
            : plaintext;

    const displayedCiphertext = 
        mode === "encrypt"
            ? encryptCaesar(plaintext, shift)
            : ciphertext;

    const handlePlaintextChange = (text: string) => {
        setPlaintext(text);

        if (mode === 'encrypt') {
            setCiphertext(encryptCaesar(text, shift));
        }
    }

    const handleCiphertextChange = (text: string) => {
        setCiphertext(text);

        if (mode === 'decrypt') {
            setPlaintext(decryptCaesar(text, shift));
        }
    }

    const handleSwap = () => {
        if (mode === 'encrypt') {
            setCiphertext(displayedCiphertext);
            setMode('decrypt');
        } else {
            setPlaintext(displayedPlaintext);
            setMode('encrypt');
        }
    };

    const infoPanelText = "A monoalphabetic substitution cipher which shifts each letter by a fixed number of positions in the alphabet. One of the simplest and most widely known encryption techniques."
    const frequencyNoticeText = "Notice: When a Caesar Cipher shifts text the shape is identical, just displaced by the shift amount. This is why frequency analysis is very effective at breaking monoalphabetic substitutions."

    return (
        <div className="caesar-tool">
            <InfoPanel text={infoPanelText} />

            <CipherModeSelector mode={mode} setMode={setMode} />
            <ShiftKeySlider shift={shift} setShift={setShift} />

            <CipherTextArea
                mode={mode}
                plaintext={displayedPlaintext}
                setPlaintext={handlePlaintextChange}
                ciphertext={displayedCiphertext}
                setCiphertext={handleCiphertextChange}
                onSwap={handleSwap}
            />

            {/* <CaesarWheelPanel 
                mode={mode}
                plaintext={plaintext}
                ciphertext={ciphertext}
                shift={shift}
            /> */}

            <CaesarConversionSection 
                text={mode === 'encrypt' ? plaintext : ciphertext}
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