import './AtbashTool.css'
import InfoPanel from '../../../../../Shared/InfoPanel/InfoPanel';
import CipherTextArea from '../../../CipherShared/CipherTextArea/CipherTextArea';
import FrequencySection from '../../../CipherShared/FrequencySection/FrequencySection';
import AtbashTable from './AtbashTable/AtbashTable';
import CipherModeSelector from '../../../CipherShared/CipherModeSelector/CipherModeSelector';
import { useHandoff } from '../../../../../Shared/handoff';
import { useCipherText } from '../../../CipherShared/useCipherText';
import { atbash } from '../../../../../../../cryptography/ciphers/atbash';

function AtbashTool() {
    const { mode, setMode, swap, load, setInput, plaintext, ciphertext } = useCipherText(atbash, atbash, "atbash");
    useHandoff("atbash", handoff => load(handoff.text, "decrypt"));

    const infoPanelText = "Maps each letter to its alphabetic mirror: A↔Z, B↔Y."
    const frequencyNoticeText = "Notice: When an Atbash Cipher transforms text, the alphabet is completely reversed. This leaves the overall letter frequencies unchanged and visually mirrors the alphabet horizontally around its center.";

    return (
        <div className="caesar-tool">
            <InfoPanel text={infoPanelText} />

            <CipherModeSelector mode={mode} setMode={setMode} />

            <CipherTextArea
                mode={mode}
                plaintext={plaintext}
                setPlaintext={setInput}
                ciphertext={ciphertext}
                setCiphertext={setInput}
                onSwap={swap}
            />

            <AtbashTable />

            <FrequencySection 
                mode={mode}
                plaintext={plaintext}
                ciphertext={ciphertext}
                noticeText={frequencyNoticeText}
            />
        </div>
    )
}

export default AtbashTool