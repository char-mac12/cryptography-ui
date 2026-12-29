import { normaliseText } from "../utils/textNormaliser";

export function findRepeatedNGrams(text: string, n: number): Record<string, number[]> {
    const positions: Record<string, number[]> = {};

    for (let i = 0; i <= text.length - n; i++) {
        const gram = text.slice(i, i + n);

        if (!positions[gram]) {
            positions[gram] = [];
        }

        positions[gram].push(i);
    }

    return Object.fromEntries(
        Object.entries(positions).filter(([, pos]) => pos.length > 1)
    );
}

export function getDistances(positions: number[]): number[] {
    const distances: number[] = [];

    for (let i = 0; i < positions.length - 1; i++) {
        for (let j = i + 1; j < positions.length; j++) {
            distances.push(positions[j] - positions[i]);
        }
    }

    return distances;
}

export function getFactors(number: number, maxFactor: number = 20): number[] {
    const factors: number[] = [];

    for (let i = 2; i <= Math.min(number, maxFactor); i++) {
        if (number % i === 0) {
            factors.push(i);
        }
    }

    return factors;
}

export function kasiskiExamination(
    text: string, 
    n: number = 3, 
    maxFactor: number = 20
): Record<number, number> {
    const repeated = findRepeatedNGrams(text, n);
    const factorCounts: Record<number, number> = {};

    for (const gram in repeated) {
        const distances = getDistances(repeated[gram]);

        for (const distance of distances) {
            const factors = getFactors(distance, maxFactor);

            for (const factor of factors) {
                factorCounts[factor] = (factorCounts[factor] || 0) + 1;
            }
        }
    }

    return factorCounts;
}
export interface KasiskiSequence {
    sequence: string;
    positions: number[];
    distances: number[];
    factors: number[];
}

export interface KasiskiReport {
    letterCount: number;
    sequences: KasiskiSequence[];
    factorCounts: Record<number, number>;
    /** Candidate key lengths, most supported first. */
    likelyKeyLengths: number[];
}

/**
 * Full Kasiski examination for display: every repeated sequence with its
 * positions, distances and their factors, plus candidate key lengths ranked
 * by how many distances they divide.
 */
export function kasiskiReport(
    text: string,
    n: number = 3,
    maxFactor: number = 20
): KasiskiReport {
    const cleanText = normaliseText(text);
    const repeated = findRepeatedNGrams(cleanText, n);

    const sequences: KasiskiSequence[] = Object.entries(repeated)
        .map(([sequence, positions]) => {
            const distances = getDistances(positions);
            const factors = [...new Set(
                distances.flatMap(distance => getFactors(distance, maxFactor))
            )].sort((a, b) => a - b);

            return { sequence, positions, distances, factors };
        })
        .sort((a, b) =>
            b.positions.length - a.positions.length ||
            a.positions[0] - b.positions[0]
        );

    const factorCounts = kasiskiExamination(cleanText, n, maxFactor);

    // Ties go to the larger factor: every distance divisible by 6 is also
    // divisible by 2 and 3, so the larger one is the more specific guess.
    const likelyKeyLengths = Object.entries(factorCounts)
        .map(([factor, count]) => ({ factor: Number(factor), count }))
        .sort((a, b) => b.count - a.count || b.factor - a.factor)
        .slice(0, 3)
        .map(({ factor }) => factor);

    return {
        letterCount: cleanText.length,
        sequences,
        factorCounts,
        likelyKeyLengths,
    };
}
