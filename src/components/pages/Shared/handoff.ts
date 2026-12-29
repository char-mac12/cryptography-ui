import { useState } from "react";
import { useLocation } from "react-router-dom";

/**
 * Text (and optionally a key) passed to a workshop tool or analysis page
 * through a link, e.g. from a detector result. Sent as router state so it
 * never appears in the URL.
 */
export interface Handoff {
    id: string;
    /** The tool or analysis id that should take the text. */
    target: string;
    text: string;
    params?: Record<string, string | number>;
}

let counter = 0;

export function handoffState(target: string, text: string, params?: Handoff["params"]) {
    counter += 1;
    return { handoff: { id: `${Date.now()}-${counter}`, target, text, params } satisfies Handoff };
}

/**
 * Calls `apply` once for each new handoff addressed to `target`. It runs
 * during render, so `apply` should only set the calling component's state.
 */
export function useHandoff(target: string, apply: (handoff: Handoff) => void) {
    const location = useLocation();
    const handoff = (location.state as { handoff?: Handoff } | null)?.handoff;
    const [appliedId, setAppliedId] = useState<string | null>(null);

    if (handoff && handoff.target === target && handoff.id !== appliedId) {
        setAppliedId(handoff.id);
        apply(handoff);
    }
}
