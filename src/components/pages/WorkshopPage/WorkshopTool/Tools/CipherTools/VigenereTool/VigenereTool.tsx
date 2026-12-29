import './VigenereTool.css'
import InfoPanel from '../../../../../Shared/InfoPanel/InfoPanel';
import CipherTextArea from '../../../CipherShared/CipherTextArea/CipherTextArea';
import FrequencySection from '../../../CipherShared/FrequencySection/FrequencySection';
import KeywordInput from '../../../Shared/KeywordInput/KeywordInput';
import VigenereConversionSection from './VigenereConversionSection/VigenereConversionSection';
import VigenereVisualisation from './VigenereVisualisation/VigenereVisualisation';
import CollapsiblePanel from '../../../Shared/CollapsiblePanel/CollapsiblePanel';
import ModeSelector from '../../../Shared/ModeSelector/ModeSelector';
import { useHandoff } from '../../../../../Shared/handoff';
import { useCipherText } from '../../../CipherShared/useCipherText';
import PolyalphabeticCrack from '../../Shared/PolyalphabeticCrack/PolyalphabeticCrack';
import { usePersistentState } from '../../../../../Shared/usePersistentState';
import { decryptVigenere, encryptVigenere } from '../../../../../../../cryptography/ciphers/vigenere';

function VigenereTool() {
    const [keyword, setKeyword] = usePersistentState("vigenere.keyword", "");

    // The cipher functions throw on an empty keyword, so pass text through
    // unchanged until the user has entered one.
    const hasKeyword = keyword.replace(/[^a-z]/gi, "").length > 0;

    const { mode, setMode, swap, load, input, setInput, plaintext, ciphertext } = useCipherText(
        text => hasKeyword ? encryptVigenere(text, keyword) : text,
        text => hasKeyword ? decryptVigenere(text, keyword) : text,
        "vigenere",
    );
    useHandoff("vigenere", handoff => {
        load(handoff.text, "decrypt");
        if (typeof handoff.params?.keyword === "string") setKeyword(handoff.params.keyword);
    });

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
                plaintext={plaintext}
                setPlaintext={setInput}
                ciphertext={ciphertext}
                setCiphertext={setInput}
                onSwap={swap}
            />

            {mode === 'decrypt' && <PolyalphabeticCrack ciphertext={ciphertext} kind="vigenere" onUse={setKeyword} />}

            <CollapsiblePanel title="Keyword and Vigenère Square" defaultOpen>
                <VigenereVisualisation text={input} keyword={keyword} mode={mode} />
            </CollapsiblePanel>

            <VigenereConversionSection 
                text={input}
                keyword={keyword}
                mode={mode}
            />

            <FrequencySection 
                mode={mode}
                plaintext={plaintext}
                ciphertext={ciphertext}
                noticeText={frequencyNoticeText}
            />
        </div>
    )
}

export default VigenereTool