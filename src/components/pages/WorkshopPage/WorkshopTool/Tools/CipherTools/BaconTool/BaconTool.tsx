import CipherTextArea from '../../../CipherShared/CipherTextArea/CipherTextArea'
import FrequencySection from '../../../CipherShared/FrequencySection/FrequencySection'
import InfoPanel from '../../../../../Shared/InfoPanel/InfoPanel'
import './BaconTool.css'
import CipherModeSelector from '../../../CipherShared/CipherModeSelector/CipherModeSelector'
import { decryptBacon, encryptBacon } from '../../../../../../../cryptography/ciphers/bacon'
import { useHandoff } from '../../../../../Shared/handoff';
import { useCipherText } from '../../../CipherShared/useCipherText';
import { usePersistentState } from '../../../../../Shared/usePersistentState';
import ParameterSelect from '../../../Shared/ParameterSelect/ParameterSelect'

function BaconTool() {
    const [format, setFormat] = usePersistentState("bacon.format", 'AB');

    const { mode, setMode, swap, load, setInput, plaintext, ciphertext } = useCipherText(encryptBacon, decryptBacon, "bacon");
    useHandoff("bacon", handoff => load(handoff.text, "decrypt"));

    const infoPanelText =
        "A substitution cipher which represents each letter using a five-character sequence of two symbols. This implementation uses the 26-letter Baconian alphabet.";

    const frequencyNoticeText =
        "Notice: Bacon's cipher replaces each letter with a five-character pattern, preserving the frequency structure of the original message.";

    return (
        <div className="bacon-tool">
            <InfoPanel text={infoPanelText} />

            <CipherModeSelector
                mode={mode}
                setMode={setMode}
            />

            <ParameterSelect
                name="Format"
                value={format}
                onChange={setFormat}
                options={[
                    { value: 'AB', label: 'A / B' }
                ]}
            />

            <CipherTextArea
                mode={mode}
                plaintext={plaintext}
                setPlaintext={setInput}
                ciphertext={ciphertext}
                setCiphertext={setInput}
                onSwap={swap}
            />

            <FrequencySection
                mode={mode}
                plaintext={plaintext}
                ciphertext={ciphertext}
                noticeText={frequencyNoticeText}
            />
        </div>
    );
}

export default BaconTool;