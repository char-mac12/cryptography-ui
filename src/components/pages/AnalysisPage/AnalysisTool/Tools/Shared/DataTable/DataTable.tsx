import type { ReactNode } from 'react';
import './DataTable.css';

interface DataTableProps {
    headers: ReactNode[];
    rows: ReactNode[][];
    /** Stable key per row; defaults to the row index. */
    rowKeys?: string[];
    /** Shown instead of the table when there are no rows. */
    emptyMessage?: string;
    /** Names the scrolling box for screen readers. */
    label?: string;
}

function DataTable({ headers, rows, rowKeys, emptyMessage, label = 'Results table' }: DataTableProps) {
    if (rows.length === 0 && emptyMessage) {
        return <p className="data-table-empty">{emptyMessage}</p>;
    }

    // Focusable, so keyboard users can scroll it when it overflows.
    return (
        <div className="data-table-wrapper" tabIndex={0} role="region" aria-label={label}>
            <table className="data-table">
                <thead>
                    <tr>
                        {headers.map((header, index) => (
                            <th key={index}>{header}</th>
                        ))}
                    </tr>
                </thead>
                <tbody>
                    {rows.map((row, rowIndex) => (
                        <tr key={rowKeys?.[rowIndex] ?? rowIndex}>
                            {row.map((cell, cellIndex) => (
                                <td key={cellIndex}>{cell}</td>
                            ))}
                        </tr>
                    ))}
                </tbody>
            </table>
        </div>
    );
}

export default DataTable;
