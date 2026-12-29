import InfoPanel from "../../../../../Shared/InfoPanel/InfoPanel";
import CipherModeSelector from "../../../CipherShared/CipherModeSelector/CipherModeSelector";
import CipherParameter from "../../../CipherShared/CipherParameter/CipherParameter";
import CipherTextArea from "../../../CipherShared/CipherTextArea/CipherTextArea";
import FrequencySection from "../../../CipherShared/FrequencySection/FrequencySection";
import { decryptRailFence, encryptRailFence } from "../../../../../../../cryptography/ciphers/railFence";
import RailFenceVisualisation from "./RailFenceVisualisation/RailFenceVisualisation";
import { removeNonLetters } from "../../../../../../../cryptography/utils/alphabet";
import { useHandoff } from '../../../../../Shared/handoff';
import { useCipherText } from '../../../CipherShared/useCipherText';
import { usePersistentState } from '../../../../../Shared/usePersistentState';
import RailFenceBruteForceDecrypter from "./RailFenceBruteForceDecrypter/RailFenceBruteForceDecrypter";

function RailFenceTool() {
    const [rails, setRails] = usePersistentState("rail-fence.rails", 3);

    const { mode, setMode, swap, load, setInput, plaintext, ciphertext } = useCipherText(
        text => encryptRailFence(text, rails),
        text => decryptRailFence(text, rails),
        "rail-fence",
    );
    useHandoff("rail-fence", handoff => {
        if (typeof handoff.params?.rails === "number") setRails(handoff.params.rails);
        load(handoff.text, "decrypt");
    });

    const handleRailsChange = (value: string) => setRails(Number(value));

    const infoPanelText = "A transposition cipher which rearranges letters by writing text in a zigzag pattern across multiple rails before reading it row by row."
    const frequencyNoticeText = "Notice: A Rail Fence Cipher is a transposition cipher, meaning the letters are only rearranged and not replaced. This preserves letter frequencies, making frequency analysis useful."

    return (
        <div className="rail-fence-tool">
            <InfoPanel text={infoPanelText} />

            <CipherModeSelector mode={mode} setMode={setMode} />

            <CipherParameter
                name="rails"
                value={rails}
                onChange={handleRailsChange}
                min={2}
                max={plaintext.length - 1}
            />

            <CipherTextArea
                mode={mode}
                plaintext={plaintext}
                setPlaintext={setInput}
                ciphertext={ciphertext}
                setCiphertext={setInput}
                onSwap={swap}
            />

            <RailFenceVisualisation
                mode={mode}
                plaintext={removeNonLetters(plaintext)}
                ciphertext={removeNonLetters(ciphertext)}
                rails={rails}
            />

            <FrequencySection 
                mode={mode}
                plaintext={plaintext}
                ciphertext={ciphertext}
                noticeText={frequencyNoticeText}
            />

            {mode === 'decrypt' &&
                <RailFenceBruteForceDecrypter ciphertext={ciphertext} />
            }
        </div>   
    )
}

export default RailFenceTool