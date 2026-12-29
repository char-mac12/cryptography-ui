import { useEffect, useState } from "react";
import { useLocation } from "react-router-dom";
import { shareLink } from "../share";
import "./ShareButton.css";

/** Copies a link that opens the current page with its text and settings. */
function ShareButton() {
    const location = useLocation();
    const [copied, setCopied] = useState(false);

    useEffect(() => {
        if (!copied) return;
        const timer = setTimeout(() => setCopied(false), 2000);
        return () => clearTimeout(timer);
    }, [copied]);

    const share = async () => {
        const link = shareLink(location.pathname);
        try {
            await navigator.clipboard.writeText(link);
            setCopied(true);
        } catch {
            window.prompt("Copy this link:", link);
        }
    };

    return (
        <>
        <button
            type="button"
            className="share-button"
            onClick={share}
            title="Copy a link that opens this tool with your text and settings"
        >
            {copied ? "Link copied ✓" : "Share"}
        </button>
        <span className="visually-hidden" role="status">{copied ? "Link copied to the clipboard" : ""}</span>
        </>
    );
}

export default ShareButton;
