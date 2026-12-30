import '../../Shared/toolLayout.css';
import InfoPanel from '../../../../../Shared/InfoPanel/InfoPanel';
import ToolHeader from '../../../../../Shared/ToolHeader/ToolHeader';
import CipherModeSelector from '../../../CipherShared/CipherModeSelector/CipherModeSelector';
import CipherTextArea from '../../../CipherShared/CipherTextArea/CipherTextArea';
import KeywordInput from '../../../Shared/KeywordInput/KeywordInput';
import NoticeBox from '../../../Shared/NoticeBox/NoticeBox';
import { useCipherText } from '../../../CipherShared/useCipherText';
import { useHandoff } from '../../../../../Shared/handoff';
import { usePersistentState } from '../../../../../Shared/usePersistentState';
import { normaliseText } from '../../../../../../../cryptography/utils/textNormaliser';
import CipherParameter from '../../../CipherShared/CipherParameter/CipherParameter';
import {
    DEFAULT_DISC_ORDER, DISC_COUNT, decryptJefferson, discWindow, encryptJefferson, parseDiscOrder,
} from '../../../../../../../cryptography/ciphers/jeffersonWheel';
import './JeffersonWheelTool.css';

const SHOWN = 15;
const ABOVE = 2;

function shuffled(): number[] {
    const order = [...DEFAULT_DISC_ORDER];
    for (let i = order.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [order[i], order[j]] = [order[j], order[i]];
    }
    return order;
}

function JeffersonWheelTool() {
    const [orderText, setOrderText] = usePersistentState("jefferson-wheel.order", DEFAULT_DISC_ORDER.join(' '));
    const [offset, setOffset] = usePersistentState("jefferson-wheel.offset", 6);
    const order = parseDiscOrder(orderText);
    const { mode, setMode, swap, load, setInput, plaintext, ciphertext } = useCipherText(
        text => order ? encryptJefferson(text, order, offset) : normaliseText(text),
        text => order ? decryptJefferson(text, order, offset) : normaliseText(text),
        "jefferson-wheel",
    );
    useHandoff("jefferson-wheel", handoff => load(handoff.text, "decrypt"));

    const letters = [...normaliseText(plaintext)].slice(0, Math.min(SHOWN, order?.length ?? 0));
    const rows = Math.min(26, offset + ABOVE + 3);

    return (
        <div className="tool-layout">
            <InfoPanel text="Thomas Jefferson described his 'wheel cypher' in the 1790s: a stack of wooden discs on an axle, each with the alphabet around its edge in a different jumbled order. The sender turns the discs until one row spells the message, then copies down the letters from any other row. The receiver, with the same discs in the same order, sets that row and looks around the wheel for the one that reads as English. The key is the order of the discs. Étienne Bazeries reinvented it in 1891, and the US Army used it as the M-94 from 1922 into the Second World War. These 25 discs are this tool's own scrambles." />

            <CipherModeSelector mode={mode} setMode={setMode} />
            <div className="tool-settings">
                <KeywordInput label={`Disc order (numbers 1–${DISC_COUNT})`} placeholder="e.g. 7 3 12 1" value={orderText} onChange={setOrderText} />
                <CipherParameter name="Rows down" value={offset} min={1} max={25} onChange={value => setOffset(Math.min(25, Math.max(1, Number(value) || 1)))} />
                <button type="button" className="tool-button jefferson-shuffle" onClick={() => setOrderText(shuffled().join(' '))}>Shuffle discs</button>
            </div>

            <CipherTextArea mode={mode} plaintext={plaintext} setPlaintext={setInput} ciphertext={ciphertext} setCiphertext={setInput} onSwap={swap} />

            {!order && <NoticeBox text={`Enter disc numbers from 1 to ${DISC_COUNT}, each used once, separated by spaces.`} />}
            {order && order.length < DISC_COUNT && <NoticeBox text={`Using ${order.length} discs. After the last disc, the next letter goes back to the first disc.`} />}

            <section className="tool-section">
                <ToolHeader title="The Wheel" />
                {!order || letters.length === 0 ? (
                    <p className="tool-muted">Enter a message to set the discs.</p>
                ) : (
                    <>
                        <div className="jefferson-wheel" tabIndex={0} role="img" aria-label={`Discs set to the message, with the ciphertext ${offset} rows below`}>
                            {letters.map((letter, i) => {
                                const disc = order[i % order.length];
                                return (
                                    <div className="jefferson-disc" key={i}>
                                        <span className="jefferson-disc-number">{disc}</span>
                                        {discWindow(disc, letter, ABOVE, rows).map((char, r) => (
                                            <span key={r} className={r === ABOVE ? 'plain' : r === ABOVE + offset ? 'cipher' : undefined}>{char}</span>
                                        ))}
                                    </div>
                                );
                            })}
                        </div>
                        <p className="tool-muted">
                            Each column is one disc (its number on top). The <span className="jefferson-key plain">message row</span> is set to the plaintext; the <span className="jefferson-key cipher">row {offset} below</span> is sent as the ciphertext.
                            {normaliseText(plaintext).length > letters.length && ` Only the first ${letters.length} discs are shown.`}
                        </p>
                    </>
                )}
            </section>
        </div>
    );
}

export default JeffersonWheelTool;
