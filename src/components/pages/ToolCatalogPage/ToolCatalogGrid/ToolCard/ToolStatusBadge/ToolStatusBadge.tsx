import './ToolStatusBadge.css'

function ToolStatusBadge({ status }: { status: string }) {
    return (
        <span
            className="tool-status-badge"
            data-status={status.toLowerCase().replace(/\s+/g, "-")}
        >
            {status}
        </span>
    )
}

export default ToolStatusBadge