import { useEffect, useMemo, useRef, useState } from "react";
import { detectCipher } from "../../../cryptography/detectors/detector";
import type { DetectionResult } from "../../../cryptography/detectors/types";
import type { DetectionRequest } from "../../../cryptography/detectors/detector.worker";

const HAS_WORKER = typeof Worker !== "undefined";
const DEBOUNCE_MS = 150;

interface Detection {
    /** The text these results are for, which can lag behind what's typed. */
    text: string;
    result: DetectionResult;
}

/**
 * Detection results for the text, worked out in a Web Worker so typing never
 * waits on it. Where workers aren't available (e.g. tests), it runs directly.
 */
export function useDetection(text: string): Detection & { pending: boolean } {
    const [latest, setLatest] = useState<Detection>(() => ({ text: "", result: detectCipher("") }));
    const workerRef = useRef<Worker | null>(null);
    const requestId = useRef(0);

    useEffect(() => {
        if (!HAS_WORKER) return;
        const worker = new Worker(new URL("../../../cryptography/detectors/detector.worker.ts", import.meta.url), { type: "module" });
        worker.addEventListener("message", (event: MessageEvent<DetectionRequest & { result: DetectionResult }>) => {
            // Ignore answers to text that has since changed.
            if (event.data.id === requestId.current) {
                setLatest({ text: event.data.text, result: event.data.result });
            }
        });
        workerRef.current = worker;
        return () => worker.terminate();
    }, []);

    useEffect(() => {
        if (!HAS_WORKER) return;
        const id = ++requestId.current;
        const timer = setTimeout(() => workerRef.current?.postMessage({ id, text } satisfies DetectionRequest), DEBOUNCE_MS);
        return () => clearTimeout(timer);
    }, [text]);

    const direct = useMemo(() => (HAS_WORKER ? null : { text, result: detectCipher(text) }), [text]);

    if (direct) return { ...direct, pending: false };
    return { ...latest, pending: latest.text !== text };
}
