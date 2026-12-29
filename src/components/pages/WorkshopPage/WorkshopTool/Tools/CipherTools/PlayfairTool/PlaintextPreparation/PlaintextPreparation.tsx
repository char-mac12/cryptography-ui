import NoticeBox from '../../../../Shared/NoticeBox/NoticeBox';
import { preparePlaintextSteps } from '../../../../../../../../cryptography/ciphers/playfair';
import './PlaintextPreparation.css'

type Highlight = { kind: 'problem' | 'added'; letters: number[] };

/** A row of letter pairs; highlighted letters are picked out in colour. */
function PairList({ pairs, highlights }: { pairs: string[]; highlights: Map<number, Highlight> }) {
    if (pairs.length === 0) {
        return <div className="plaintext-pairs empty">—</div>;
    }

    return (
        <div className="plaintext-pairs">
            {pairs.map((pair, index) => {
                const highlight = highlights.get(index);
                return (
                    <span key={index} className={highlight ? `plaintext-pair ${highlight.kind}` : 'plaintext-pair'}>
                        {pair.split('').map((letter, position) => (
                            <span key={position} className={highlight?.letters.includes(position) ? 'mark' : undefined}>
                                {letter}
                            </span>
                        ))}
                    </span>
                );
            })}
        </div>
    );
}

function PlaintextPreparation({plaintext}: {plaintext: string}) {
    const {
        cleanedPlaintext,
        initialPairs,
        separatedPairs,
        paddedPairs,
        insertedXPairs,
        paddedFinalPair,
    } = preparePlaintextSteps(plaintext);

    const doubledPairs = new Map<number, Highlight>(
        initialPairs.flatMap((pair, index) =>
            pair.length === 2 && pair[0] === pair[1] ? [[index, { kind: 'problem', letters: [0, 1] }] as const] : []
        )
    );
    const insertedX = new Map<number, Highlight>(
        insertedXPairs.map(index => [index, { kind: 'added', letters: [1] }] as const)
    );
    const padded = new Map<number, Highlight>(
        paddedFinalPair ? [[paddedPairs.length - 1, { kind: 'added', letters: [1] }]] : []
    );

    return (
        <div className="plaintext-preparation">
            <div className="plaintext-step">
                <h4>1. Clean plaintext</h4>
                <div className="plaintext-value">
                    {cleanedPlaintext || '—'}
                </div>
            </div>
            <div className="plaintext-step">
                <h4>2. Create initial letter pairs</h4>
                <PairList pairs={initialPairs} highlights={doubledPairs} />
                {doubledPairs.size > 0 && (
                    <p className="plaintext-explain">
                        <span className="plaintext-key problem" /> {doubledPairs.size} pair{doubledPairs.size === 1 ? '' : 's'} with
                        a repeated letter can't be encrypted.
                    </p>
                )}
            </div>
            <div className="plaintext-step">
                <h4>3. Handle repeated letters</h4>
                <PairList pairs={separatedPairs} highlights={insertedX} />
                <p className="plaintext-explain">
                    {insertedX.size > 0
                        ? <><span className="plaintext-key added" /> An X is inserted after each repeated letter, which shifts all the pairs after it along by one.</>
                        : 'No pair has a repeated letter, so nothing changes.'}
                </p>
            </div>
            <div className="plaintext-step">
                <h4>4. Pad final pair</h4>
                <PairList pairs={paddedPairs} highlights={padded} />
                <p className="plaintext-explain">
                    {paddedFinalPair
                        ? <><span className="plaintext-key added" /> The last letter was on its own, so an X completes the pair.</>
                        : 'The letters already split into complete pairs.'}
                </p>
            </div>
            <NoticeBox text="The Playfair cipher can't encrypt a pair of identical letters, so it inserts X between them, and adds X to the final pair if the result has an odd number of letters." />
        </div>
    )
}

export default PlaintextPreparation
