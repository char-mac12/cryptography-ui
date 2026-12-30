import {
    createRails,
    placePlaintextOnRails,
    readRailsByRow,
    markRailPositions,
    fillRailsFromCiphertext,
    readRailsInZigZagOrder,
    type Rails,
    readRailsByRowAsList,
} from "../../../../../../../../cryptography/ciphers/railFence";
import { useCallback, useRef, useState } from "react";
import { NARROW_WIDTH, columnsPerBlock } from './railBlocks'
import './RailFenceVisualisation.css'

type RailFenceVisualisationProps = {
    mode: "encrypt" | "decrypt";
    plaintext: string;
    ciphertext: string;
    rails: number;
};

/** The container's width, kept up to date as it resizes. */
function useWidth(): [(element: HTMLDivElement | null) => void, number] {
    const [width, setWidth] = useState(0);
    const observer = useRef<ResizeObserver | null>(null);
    const ref = useCallback((element: HTMLDivElement | null) => {
        observer.current?.disconnect();
        if (!element) return;
        setWidth(element.clientWidth);
        if (typeof ResizeObserver === "undefined") return;
        observer.current = new ResizeObserver(([entry]) => setWidth(entry.contentRect.width));
        observer.current.observe(element);
    }, []);
    return [ref, width];
}

/**
 * The zig-zag, wrapped onto new blocks when it's wider than the space, so
 * long messages stay readable. Blocks break after a whole zig-zag, so each
 * one starts on the top rail just as the first does.
 */
function RailGrid({ rails, firstBlockOnly = false }: { rails: Rails; firstBlockOnly?: boolean }) {
    const [ref, width] = useWidth();
    const total = rails[0]?.length ?? 0;
    const perBlock = width > 0 ? columnsPerBlock(width, rails.length, total) : total;
    const allStarts = Array.from({ length: Math.ceil(total / perBlock) }, (_, i) => i * perBlock);
    const starts = firstBlockOnly ? allStarts.slice(0, 1) : allStarts;
    const narrow = width > 0 && width < NARROW_WIDTH;

    return (
        <div className={`rail-fence-blocks${narrow ? " narrow" : ""}`} ref={ref}>
            {starts.map(start => (
                <div className="rail-fence-block" key={start}>
                    {allStarts.length > 1 && !firstBlockOnly && (
                        <span className="rail-fence-block-label">
                            Letters {start + 1}–{Math.min(total, start + perBlock)}
                        </span>
                    )}
                    <div className="rail-fence-grid">
                        {rails.map((rail, railIndex) => (
                            <div className="rail-fence-row" key={railIndex}>
                                {rail.slice(start, start + perBlock).map((character, offset) => (
                                    <div
                                        className={character === null ? "rail-fence-cell empty" : "rail-fence-cell"}
                                        key={start + offset}
                                    >
                                        {character}
                                    </div>
                                ))}
                            </div>
                        ))}
                    </div>
                </div>
            ))}
            {firstBlockOnly && allStarts.length > 1 && (
                <p className="rail-fence-block-label">The same pattern repeats for all {total} letters.</p>
            )}
        </div>
    );
}

function RailFenceVisualisation({
    mode,
    plaintext,
    ciphertext,
    rails: numRails,
}: RailFenceVisualisationProps) {
    const text =
        mode === "encrypt"
            ? plaintext
            : ciphertext;

    if (
        !text ||
        numRails <= 1 ||
        numRails >= text.length
    ) {
        return null;
    }

    if (mode === "encrypt") {
        const rails = createRails(
            numRails,
            text.length
        );

        placePlaintextOnRails(rails, text);

        const ciphertextFromRails =
            readRailsByRow(rails);

        return (
            <div className="rail-fence-visualisation">
                <div className="rail-fence-step">
                    <h3>1. Place plaintext in a zig-zag</h3>

                    <RailGrid rails={rails} />
                </div>

                <div className="rail-fence-step">
                    <h3>2. Read each rail by row</h3>

                    <div className="rail-fence-rows">
                        {readRailsByRowAsList(rails).map((row, index) => (
                            <div
                                className="rail-fence-row-result"
                                key={index}
                            >
                                <span className="rail-fence-row-label">
                                    Rail {index + 1}
                                </span>

                                <span className="rail-fence-row-text">
                                    {row}
                                </span>
                            </div>
                        ))}
                    </div>
                </div>

                <div className="rail-fence-step">
                    <h3>3. Ciphertext</h3>

                    <div className="rail-fence-output">
                        {ciphertextFromRails}
                    </div>
                </div>
            </div>
        );
    }

    const emptyRails = createRails(
        numRails,
        text.length
    );

    markRailPositions(
        emptyRails
    );

    const filledRails = createRails(
        numRails,
        text.length
    );

    markRailPositions(
        filledRails
    );

    fillRailsFromCiphertext(
        filledRails,
        text
    );

    const plaintextFromRails =
        readRailsInZigZagOrder(
            filledRails
        );

    return (
        <div className="rail-fence-visualisation">
            <div className="rail-fence-step">
                <h3>1. Mark the zig-zag positions</h3>

                <RailGrid
                    rails={emptyRails}
                    firstBlockOnly
                />
            </div>

            <div className="rail-fence-step">
                <h3>2. Fill the rails with ciphertext</h3>

                <RailGrid
                    rails={filledRails}
                />
            </div>

            <div className="rail-fence-step">
                <h3>3. Read in zig-zag order</h3>

                <div className="rail-fence-output">
                    {plaintextFromRails}
                </div>
            </div>
        </div>
    );
}

export default RailFenceVisualisation;