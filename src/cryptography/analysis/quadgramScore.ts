import { getNGrams } from "./nGrams";
import { normaliseText } from "../utils/textNormaliser";
import { quadgramLogProbability } from "./quadgrams";

const FLOOR_LOG_PROB = -6.0;

export function quadgramScore(text: string): number {
    const cleanText = normaliseText(text);
    
    if (cleanText.length < 4) {
        return -Infinity;
    }

    const grams = getNGrams(cleanText, 4);

    let score = 0;

    for (const gram of grams) {
        score += quadgramLogProbability(gram) ?? FLOOR_LOG_PROB;
    }

    return score / grams.length; // divide to prevent length bias
}
export interface QuadgramContribution {
    quadgram: string;
    logProbability: number;
    /** False when the quadgram is not in the English table and the floor was used. */
    known: boolean;
}

/** Each quadgram of the text with the log probability it contributed. */
export function quadgramBreakdown(text: string): QuadgramContribution[] {
    const cleanText = normaliseText(text);

    if (cleanText.length < 4) {
        return [];
    }

    return getNGrams(cleanText, 4).map(quadgram => {
        const logProbability = quadgramLogProbability(quadgram);

        return {
            quadgram,
            logProbability: logProbability ?? FLOOR_LOG_PROB,
            known: logProbability !== undefined,
        };
    });
}
