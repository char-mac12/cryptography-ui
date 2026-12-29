import { useState } from 'react'
import './VigenereTool.css'
import InfoPanel from '../../../../../Shared/InfoPanel/InfoPanel';
import CipherTextArea from '../../../CipherShared/CipherTextArea/CipherTextArea';
import FrequencySection from '../../../CipherShared/FrequencySection/FrequencySection';
import KeywordInput from '../../../Shared/KeywordInput/KeywordInput';
import VigenereConversionSection from './VigenereConversionSection/VigenereConversionSection';
import ModeSelector from '../../../Shared/ModeSelector/ModeSelector';
import { useHandoff } from '../../../../../Shared/handoff';
import { decryptVigenere, encryptVigenere } from '../../../../../../../cryptography/ciphers/vigenere';

function VigenereTool() {
    const [mode, setMode] = useState<'encrypt' | 'decrypt'>('encrypt');
    
    const [keyword, setKeyword] = useState("");

    const [plaintext, setPlaintext] = useState("");
    const [ciphertext, setCiphertext] = useState("");
    useHandoff("vigenere", handoff => {
        setMode("decrypt");
        setCiphertext(handoff.text);
        if (typeof handoff.params?.keyword === "string") setKeyword(handoff.params.keyword);
    });

    // The cipher functions throw on an empty keyword, so pass text through
    // unchanged until the user has entered one.
    const hasKeyword = keyword.replace(/[^a-z]/gi, "").length > 0;

    const encrypt = (text: string) =>
        hasKeyword ? encryptVigenere(text, keyword) : "";

    const decrypt = (text: string) =>
        hasKeyword ? decryptVigenere(text, keyword) : "";

    const displayedPlaintext =
        mode === "decrypt" ? decrypt(ciphertext) : plaintext;

    const displayedCiphertext =
        mode === "encrypt" ? encrypt(plaintext) : ciphertext;

    const handleSwap = () => {
        if (mode === 'encrypt') {
            setCiphertext(displayedCiphertext);
            setMode('decrypt');
        } else {
            setPlaintext(displayedPlaintext);
            setMode('encrypt');
        }
    };

    const infoPanelText = "A polyalphabetic substitution cipher which uses a repeating keyword to shift letters by different amounts in the alphabet."
    const frequencyNoticeText = "Notice: When a Vigenère Cipher encrypts text, each letter may be shifted by a different amount depending on the keyword. This spreads letter frequencies across multiple ciphertext letters, making patterns much harder to detect than in monoalphabetic ciphers."

    return (
        <div className="vigenere-tool">
            <InfoPanel text={infoPanelText} />

            <ModeSelector 
                mode={mode} 
                setMode={setMode} 
                options={[
                    { value: "encrypt", label: "Encrypt" },
                    { value: "decrypt", label: "Decrypt" },
                ]}
            />

            <KeywordInput 
                label="Keyword"
                placeholder="Enter keyword..."
                value={keyword}
                onChange={setKeyword}
            />

            <CipherTextArea
                mode={mode}
                plaintext={displayedPlaintext}
                setPlaintext={setPlaintext}
                ciphertext={displayedCiphertext}
                setCiphertext={setCiphertext}
                onSwap={handleSwap}
            />

            <VigenereConversionSection 
                text={mode === 'encrypt' ? plaintext : ciphertext}
                keyword={keyword}
                mode={mode}
            />

            <FrequencySection 
                mode={mode}
                plaintext={displayedPlaintext}
                ciphertext={displayedCiphertext}
                noticeText={frequencyNoticeText}
            />
        </div>
    )
}

export default VigenereTool