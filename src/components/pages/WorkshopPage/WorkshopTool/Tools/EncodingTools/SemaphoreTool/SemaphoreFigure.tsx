import { DIRECTION_ANGLES, type SemaphoreDirection } from '../../../../../../../cryptography/encodings/semaphore';

interface SemaphoreFigureProps {
    arms: [SemaphoreDirection, SemaphoreDirection];
    label: string;
    size?: number;
}

const SHOULDER = { x: 50, y: 42 };
const ARM = 32;

function armEnd(direction: SemaphoreDirection) {
    const angle = (DIRECTION_ANGLES[direction] * Math.PI) / 180;
    // Angles run clockwise from straight down, as the observer sees it.
    return { x: SHOULDER.x - Math.sin(angle) * ARM, y: SHOULDER.y + Math.cos(angle) * ARM };
}

function Flag({ direction }: { direction: SemaphoreDirection }) {
    const end = armEnd(direction);
    const angle = DIRECTION_ANGLES[direction];

    return (
        <g>
            <line x1={SHOULDER.x} y1={SHOULDER.y} x2={end.x} y2={end.y} className="semaphore-arm" />
            <g transform={`translate(${end.x} ${end.y}) rotate(${angle})`}>
                <polygon points="0,0 12,0 12,-12" className="semaphore-flag-red" />
                <polygon points="0,0 0,-12 12,-12" className="semaphore-flag-yellow" />
            </g>
        </g>
    );
}

function SemaphoreFigure({ arms, label, size = 88 }: SemaphoreFigureProps) {
    return (
        <svg viewBox="0 0 100 100" width={size} height={size} role="img" aria-label={label} className="semaphore-figure">
            <circle cx="50" cy="28" r="8" className="semaphore-body" />
            <line x1="50" y1="36" x2="50" y2="70" className="semaphore-body-line" />
            <line x1="50" y1="70" x2="42" y2="94" className="semaphore-body-line" />
            <line x1="50" y1="70" x2="58" y2="94" className="semaphore-body-line" />
            <Flag direction={arms[0]} />
            <Flag direction={arms[1]} />
        </svg>
    );
}

export default SemaphoreFigure;
