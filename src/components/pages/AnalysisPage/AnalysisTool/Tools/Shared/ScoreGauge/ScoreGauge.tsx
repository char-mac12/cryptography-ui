import './ScoreGauge.css';

interface ScoreGaugeProps {
    /** Score from 0 to 100. */
    value: number;
    bands: { upTo: number; label: string }[];
    /** Names the gauge for screen readers. */
    label?: string;
}

/** A 0–100 horizontal gauge with labelled bands, e.g. "Random" to "English". */
function ScoreGauge({ value, bands, label = 'Score' }: ScoreGaugeProps) {
    const clamped = Math.max(0, Math.min(100, value));
    const active = bands.find(band => clamped <= band.upTo) ?? bands[bands.length - 1];

    return (
        <div className="score-gauge">
            <div
                className="score-gauge-track"
                role="meter"
                aria-label={label}
                aria-valuemin={0}
                aria-valuemax={100}
                aria-valuenow={Math.round(clamped)}
                aria-valuetext={`${clamped.toFixed(0)} out of 100, ${active.label}`}
            >
                <div className="score-gauge-fill" style={{ width: `${clamped}%` }} />
                {bands.slice(0, -1).map(band => (
                    <div
                        key={band.upTo}
                        className="score-gauge-divider"
                        style={{ left: `${band.upTo}%` }}
                    />
                ))}
            </div>

            <div className="score-gauge-bands">
                {bands.map((band, index) => {
                    const start = index === 0 ? 0 : bands[index - 1].upTo;

                    return (
                        <span
                            key={band.upTo}
                            className={band === active ? "active" : undefined}
                            style={{ width: `${band.upTo - start}%` }}
                        >
                            {band.label}
                        </span>
                    );
                })}
            </div>
        </div>
    );
}

export default ScoreGauge;
