import './KeyStreamStrip.css';

export type KeyStreamColumn = {
    input: string;
    key: string;
    output: string;
    /** Marks key letters that came from somewhere special, e.g. the autokey primer. */
    accent?: boolean;
};

type Props = {
    columns: KeyStreamColumn[];
    labels: [string, string, string];
};

/** Letters with the key letter under each, and the result: how a polyalphabetic key lines up. */
function KeyStreamStrip({ columns, labels }: Props) {
    if (columns.length === 0) return null;
    return (
        <div className="keystream-wrap" tabIndex={0} role="region" aria-label="Key letters for each message letter (scrolls sideways)">
            <table className="keystream">
                <tbody>
                    {labels.map((label, row) => (
                        <tr key={label}>
                            <th scope="row">{label}</th>
                            {columns.map((column, i) => {
                                const value = [column.input, column.key, column.output][row];
                                return <td key={i} className={row === 1 && column.accent ? 'accent' : undefined}>{value}</td>;
                            })}
                        </tr>
                    ))}
                </tbody>
            </table>
        </div>
    );
}

export default KeyStreamStrip;
