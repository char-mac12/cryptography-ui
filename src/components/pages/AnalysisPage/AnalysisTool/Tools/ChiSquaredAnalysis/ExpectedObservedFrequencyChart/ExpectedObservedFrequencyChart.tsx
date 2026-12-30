import ChartAxis from '../../../../../Shared/ChartAxis/ChartAxis';
import { niceMax } from '../../../../../Shared/ChartAxis/niceMax';
import './ExpectedObservedFrequencyChart.css';

type ExpectedObservedFrequencyChartProps = {
    observed: Record<string, number>;
    expected: Record<string, number>;
    /** Added after axis values, e.g. "%". */
    unit?: string;
};

function ExpectedObservedFrequencyChart({
    observed,
    expected,
    unit = ''
}: ExpectedObservedFrequencyChartProps) {

    const letters = Array.from(
        { length: 26 },
        (_, i) => String.fromCharCode(65 + i)
    );

    const maxValue = niceMax(Math.max(
        ...letters.map((letter) =>
            Math.max(
                observed[letter] || 0,
                expected[letter] || 0
            )
        ),
        1
    ));

    return (
        <div className="expected-observed-frequency-chart">

            {/* The same numbers for screen readers. */}
            <table className="visually-hidden">
                <caption>Observed and expected letter counts</caption>
                <thead>
                    <tr><th scope="col">Letter</th><th scope="col">Observed</th><th scope="col">Expected</th></tr>
                </thead>
                <tbody>
                    {letters.map(letter => (
                        <tr key={letter}>
                            <th scope="row">{letter}</th>
                            <td>{observed[letter] ?? observed[letter.toLowerCase()] ?? 0}</td>
                            <td>{(expected[letter] ?? expected[letter.toLowerCase()] ?? 0).toFixed(2)}</td>
                        </tr>
                    ))}
                </tbody>
            </table>

            <div className="chart-with-axis expected-observed-row">
            <ChartAxis max={maxValue} unit={unit} />
            <div className="expected-observed-histogram" aria-hidden="true">
                {letters.map((letter) => {
                    const observedValue =
                        observed[letter] ??
                        observed[letter.toLowerCase()] ??
                        0;

                    const expectedValue =
                        expected[letter] ??
                        expected[letter.toLowerCase()] ??
                        0;

                    const observedHeight =
                        (observedValue / maxValue) * 100;

                    const expectedHeight =
                        (expectedValue / maxValue) * 100;

                    return (
                        <div
                            className="expected-observed-column"
                            key={letter}
                            title={`${letter} — Observed: ${observedValue}, Expected: ${expectedValue.toFixed(2)}`}
                        >
                            <div className="expected-observed-bars">

                                <div
                                    className="expected-observed-bar observed"
                                    style={{
                                        height: `${observedHeight}%`
                                    }}
                                />

                                <div
                                    className="expected-observed-bar expected"
                                    style={{
                                        height: `${expectedHeight}%`
                                    }}
                                />

                            </div>

                            <span>{letter}</span>
                        </div>
                    );
                })}
            </div>
            </div>

            <div className="expected-observed-legend">
                <span>
                    <span className="legend-marker observed-marker" />
                    Observed
                </span>

                <span>
                    <span className="legend-marker expected-marker" />
                    Expected
                </span>
            </div>

        </div>
    );
}

export default ExpectedObservedFrequencyChart;