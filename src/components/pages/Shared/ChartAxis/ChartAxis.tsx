import { formatTick } from './niceMax';
import './ChartAxis.css';

type Props = {
    /** The value at the top of the chart. */
    max: number;
    /** Added after each label, e.g. "%". */
    unit?: string;
};

/**
 * A value axis for a bar chart: 0, half and the top, with faint gridlines
 * across the plot. Place it as the first child of a `.chart-with-axis` row
 * whose plot is the same height.
 */
function ChartAxis({ max, unit = '' }: Props) {
    return (
        <div className="chart-axis" aria-hidden="true">
            {[max, max / 2, 0].map(value => (
                <span key={value} style={{ bottom: `${(value / max) * 100}%` }}>
                    {formatTick(value)}{unit}
                </span>
            ))}
        </div>
    );
}

export default ChartAxis;
