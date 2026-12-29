import type { ReactNode } from 'react';
import './DataTable.css';

interface DataTableProps {
    headers: ReactNode[];
    rows: ReactNode[][];
    /** Stable key per row; defaults to the row index. */
    rowKeys?: string[];
    /** Shown instead of the table when there are no rows. */
    emptyMessage?: string;
}

function DataTable({ headers, rows, rowKeys, emptyMessage }: DataTableProps) {
    if (rows.length === 0 && emptyMessage) {
        return <p className="data-table-empty">{emptyMessage}</p>;
    }

    return (
        <div className="data-table-wrapper">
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
