import './StatGrid.css';

export interface StatGridItem {
    label: string;
    value: string | number;
    detail?: string;
}

function StatGrid({ items }: { items: StatGridItem[] }) {
    return (
        <dl className="stat-grid">
            {items.map(item => (
                <div className="stat-grid-item" key={item.label}>
                    <dt>{item.label}</dt>
                    <dd>
                        {item.value}
                        {item.detail && <span>{item.detail}</span>}
                    </dd>
                </div>
            ))}
        </dl>
    );
}

export default StatGrid;
