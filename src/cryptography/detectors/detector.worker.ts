// Runs the detector off the main thread so typing stays responsive while
// slower steps (such as solving a substitution cipher) work.
import { detectCipher } from "./detector";

export interface DetectionRequest {
    id: number;
    text: string;
}

const worker = self as unknown as Worker;

worker.addEventListener("message", (event: MessageEvent<DetectionRequest>) => {
    const { id, text } = event.data;
    worker.postMessage({ id, text, result: detectCipher(text) });
});
