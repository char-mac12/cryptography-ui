import './BarChart.css';

export interface BarChartItem {
    label: string;
    value: number;
    /** Text shown at the end of the bar; defaults to the value. */
    displayValue?: string;
    highlight?: boolean;
}

interface BarChartProps {
    items: BarChartItem[];
    /** Scale maximum; defaults to the largest value. */
    maxValue?: number;
    /** Optional vertical marker, e.g. the English reference value. */
    reference?: { value: number; label: string };
    /** Accessible description of what the chart shows. */
    ariaLabel: string;
}

function BarChart({ items, maxValue, reference, ariaLabel }: BarChartProps) {
    const max = Math.max(
        maxValue ?? 0,
        ...items.map(item => item.value),
        reference?.value ?? 0,
        Number.EPSILON
    );

    const percent = (value: number) => Math.max(0, Math.min(100, (value / max) * 100));

    return (
        <div className="bar-chart" role="list" aria-label={ariaLabel}>
            {items.map(item => (
                <div
                    className={item.highlight ? "bar-chart-row highlight" : "bar-chart-row"}
                    key={item.label}
                    role="listitem"
                >
                    <span className="bar-chart-label">{item.label}</span>

                    <div className="bar-chart-track">
                        <div
                            className="bar-chart-bar"
                            style={{ width: `${percent(item.value)}%` }}
                        />

                        {reference && (
                            <div
                                className="bar-chart-reference"
                                style={{ left: `${percent(reference.value)}%` }}
                                title={`${reference.label}: ${reference.value}`}
                            />
                        )}
                    </div>

                    <span className="bar-chart-value">
                        {item.displayValue ?? item.value}
                    </span>
                </div>
            ))}

            {reference && (
                <div className="bar-chart-legend">
                    <span className="bar-chart-legend-marker" />
                    {reference.label} ({reference.value})
                </div>
            )}
        </div>
    );
}

export default BarChart;
