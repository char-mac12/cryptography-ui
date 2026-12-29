import { HEIGHT, MAX_DEPTH, NODES, TOP, WIDTH, place } from './treeLayout';
import './MorseTree.css';

type Props = {
    /** Dots and dashes of the letter to trace, e.g. ".-." (empty for none). */
    code: string;
};

/**
 * Morse code as a binary tree: start at the top, go left for a dot and
 * right for a dash. The path to the current letter lights up.
 */
function MorseTree({ code }: Props) {
    const valid = /^[.-]{1,4}$/.test(code)
    const onPath = (nodeCode: string) => valid && code.startsWith(nodeCode)
    const target = valid ? NODES.find(node => node.code === code) : undefined

    return (
        <div className="morse-tree">
            <div className="tree-key">
                <span><strong>•</strong> dot = left</span>
                <span><strong>—</strong> dash = right</span>
            </div>

            <div className="morse-tree-scroll" tabIndex={0} role="region" aria-label="Morse code tree (scrolls sideways)">
            <svg
                className="morse-tree-svg"
                viewBox={`0 0 ${WIDTH} ${HEIGHT}`}
                role="img"
                aria-label="Morse code tree: from the start, go left for a dot and right for a dash to reach each letter."
            >
                {/* Branches from each node (and the start) to its children. */}
                {[{ code: '' }, ...NODES].flatMap(parent =>
                    ['.', '-'].map(symbol => {
                        const childCode = parent.code + symbol
                        if (!NODES.some(node => node.code === childCode)) return null
                        const from = place(parent.code)
                        const to = place(childCode)
                        return (
                            <line
                                key={childCode}
                                className={onPath(childCode) ? 'morse-tree-branch on' : 'morse-tree-branch'}
                                x1={from.x}
                                y1={from.y}
                                x2={to.x}
                                y2={to.y}
                            />
                        )
                    })
                )}

                <g className="morse-tree-start">
                    <circle cx={WIDTH / 2} cy={TOP} r={14} />
                    <text x={WIDTH / 2} y={TOP}>▶</text>
                </g>

                {NODES.map(node => (
                    <g
                        key={node.letter}
                        data-letter={node.letter}
                        data-depth={node.depth}
                        className={onPath(node.code) ? 'morse-tree-node on' : 'morse-tree-node'}
                    >
                        <circle cx={node.x} cy={node.y} r={node.depth === MAX_DEPTH ? 12 : 14} />
                        <text x={node.x} y={node.y}>{node.letter}</text>
                    </g>
                ))}
            </svg>
            </div>

            <p className="morse-tree-caption" aria-live="polite">
                {target
                    ? <><strong>{target.letter}</strong> is <strong>{target.code}</strong>: {[...target.code].map(symbol => symbol === '.' ? 'left' : 'right').join(', ')}</>
                    : 'Type a letter to trace its path'}
            </p>
        </div>
    );
}

export default MorseTree;
