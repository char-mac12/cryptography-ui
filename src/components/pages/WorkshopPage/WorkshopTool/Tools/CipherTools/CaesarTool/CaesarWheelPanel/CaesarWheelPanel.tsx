import { useRef } from 'react'
import './CaesarWheelPanel.css'

type Props = {
    shift: number;
    setShift: (shift: number) => void;
    mode: 'encrypt' | 'decrypt';
    /** The text being typed (plaintext when encrypting, ciphertext when decrypting). */
    text: string;
};

const ALPHABET = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ'
const STEP = 360 / 26
const SIZE = 320
const CENTRE = SIZE / 2
const OUTER_TEXT = 138
const INNER_TEXT = 100
const INNER_DISC = 116

const letterAt = (index: number) => ALPHABET[((index % 26) + 26) % 26]

function position(index: number, radius: number) {
    const angle = (index * STEP - 90) * (Math.PI / 180)
    return { x: CENTRE + radius * Math.cos(angle), y: CENTRE + radius * Math.sin(angle) }
}

/**
 * Two alphabet rings: the outer is the plaintext, the inner is the
 * ciphertext, turned by the shift so each plain letter sits over the
 * letter it becomes. Drag the inner ring or use the buttons to change it.
 */
function CaesarWheelPanel({ shift, setShift, mode, text }: Props) {
    const svgRef = useRef<SVGSVGElement>(null)
    const drag = useRef<{ startAngle: number; startShift: number } | null>(null)

    const lastLetter = [...text.toUpperCase()].reverse().find(char => ALPHABET.includes(char))
    const plain = lastLetter === undefined ? undefined
        : mode === 'encrypt' ? lastLetter : letterAt(ALPHABET.indexOf(lastLetter) - shift)
    const cipher = plain === undefined ? undefined : letterAt(ALPHABET.indexOf(plain) + shift)

    // The inner ring turns anticlockwise so that cipher letter (i + shift) sits under plain letter i.
    const rotation = -shift * STEP

    const angleOf = (event: React.PointerEvent) => {
        const box = svgRef.current!.getBoundingClientRect()
        return Math.atan2(event.clientY - (box.top + box.height / 2), event.clientX - (box.left + box.width / 2)) * 180 / Math.PI
    }

    const onPointerDown = (event: React.PointerEvent<SVGGElement>) => {
        drag.current = { startAngle: angleOf(event), startShift: shift }
        event.currentTarget.setPointerCapture(event.pointerId)
    }

    const onPointerMove = (event: React.PointerEvent<SVGGElement>) => {
        if (!drag.current) return
        let delta = angleOf(event) - drag.current.startAngle
        if (delta > 180) delta -= 360
        if (delta < -180) delta += 360
        // Turning the inner ring anticlockwise increases the shift.
        const next = (((drag.current.startShift - Math.round(delta / STEP)) % 26) + 26) % 26
        if (next !== shift) setShift(next)
    }

    const endDrag = () => { drag.current = null }

    const description =
        `Caesar cipher wheel with shift ${shift}: A becomes ${letterAt(shift)}, B becomes ${letterAt(1 + shift)}, ` +
        `Z becomes ${letterAt(25 + shift)}.` + (plain ? ` Highlighted: ${plain} becomes ${cipher}.` : '')

    return (
        <div className="caesar-wheel-panel">
            <svg
                ref={svgRef}
                className="caesar-wheel"
                viewBox={`0 0 ${SIZE} ${SIZE}`}
                role="img"
                aria-label={description}
            >
                <circle className="wheel-outer" cx={CENTRE} cy={CENTRE} r={CENTRE - 4} />
                {[...ALPHABET].map((letter, i) => {
                    const { x, y } = position(i, OUTER_TEXT)
                    return (
                        <text
                            key={letter}
                            data-testid={`outer-${letter}`}
                            className={letter === plain ? 'wheel-letter outer highlight' : 'wheel-letter outer'}
                            x={x}
                            y={y}
                            transform={`rotate(${i * STEP} ${x} ${y})`}
                        >
                            {letter}
                        </text>
                    )
                })}

                <g
                    data-testid="inner-ring"
                    className="wheel-inner"
                    style={{ transform: `rotate(${+rotation.toFixed(3)}deg)`, transformOrigin: `${CENTRE}px ${CENTRE}px` }}
                    onPointerDown={onPointerDown}
                    onPointerMove={onPointerMove}
                    onPointerUp={endDrag}
                    onPointerCancel={endDrag}
                >
                    <circle className="wheel-inner-disc" cx={CENTRE} cy={CENTRE} r={INNER_DISC} />
                    {[...ALPHABET].map((letter, i) => {
                        const { x, y } = position(i, INNER_TEXT)
                        return (
                            <text
                                key={letter}
                                data-testid={`inner-${letter}`}
                                className={letter === cipher ? 'wheel-letter inner highlight' : 'wheel-letter inner'}
                                x={x}
                                y={y}
                                transform={`rotate(${i * STEP} ${x} ${y})`}
                            >
                                {letter}
                            </text>
                        )
                    })}
                    <circle className="wheel-hub" cx={CENTRE} cy={CENTRE} r={58} />
                </g>

                {/* Pointer at the top marking the A position. */}
                <path className="wheel-marker" d={`M ${CENTRE - 6} 2 L ${CENTRE + 6} 2 L ${CENTRE} 12 Z`} />
                <text className="wheel-shift" x={CENTRE} y={CENTRE - 6}>{shift}</text>
                <text className="wheel-shift-label" x={CENTRE} y={CENTRE + 16}>SHIFT</text>
            </svg>

            <div className="caesar-wheel-controls">
                <button type="button" onClick={() => setShift((shift + 25) % 26)} aria-label="Shift −1">◀</button>
                <p aria-live="polite">
                    {plain ? <><strong>{mode === 'encrypt' ? `${plain} → ${cipher}` : `${cipher} → ${plain}`}</strong></> : 'Type to see letters light up'}
                </p>
                <button type="button" onClick={() => setShift((shift + 1) % 26)} aria-label="Shift +1">▶</button>
            </div>
            <p className="caesar-wheel-hint">Outer ring: plaintext. Inner ring: ciphertext. Drag the inner ring to turn it.</p>
        </div>
    )
}

export default CaesarWheelPanel
