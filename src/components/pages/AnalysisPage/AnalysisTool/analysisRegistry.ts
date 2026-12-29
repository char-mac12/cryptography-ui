import type { ComponentType } from 'react';
import ChiSquaredAnalysis from './Tools/ChiSquaredAnalysis/ChiSquaredAnalysis';
import IndexOfCoincidence from './Tools/IndexOfCoincidence/IndexOfCoincidence';
import Entropy from './Tools/Entropy/Entropy';

// Single source of truth for which analyses have a working page.
export const analysisComponents: Record<string, ComponentType> = {
    "chi-squared": ChiSquaredAnalysis,
    "index-of-coincidence": IndexOfCoincidence,
    "entropy": Entropy,
    // "frequency-analysis": FrequencyAnalysis,
    // "kasiski-examination": KasiskiExamination,
};

export function isAnalysisAvailable(id: string): boolean {
    return id in analysisComponents;
}
