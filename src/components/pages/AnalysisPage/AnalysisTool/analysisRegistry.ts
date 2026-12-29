import type { ComponentType } from 'react';
import TextStatistics from './Tools/TextStatistics/TextStatistics';
import FrequencyAnalysis from './Tools/FrequencyAnalysis/FrequencyAnalysis';
import NGramAnalysis from './Tools/NGramAnalysis/NGramAnalysis';
import ChiSquaredAnalysis from './Tools/ChiSquaredAnalysis/ChiSquaredAnalysis';
import IndexOfCoincidence from './Tools/IndexOfCoincidence/IndexOfCoincidence';
import Entropy from './Tools/Entropy/Entropy';
import EnglishScore from './Tools/EnglishScore/EnglishScore';
import QuadgramScore from './Tools/QuadgramScore/QuadgramScore';
import FriedmanTest from './Tools/FriedmanTest/FriedmanTest';
import KasiskiExamination from './Tools/KasiskiExamination/KasiskiExamination';
import AnalysisOverview from './Tools/Overview/AnalysisOverview';

// Single source of truth for which analyses have a working page.
export const analysisComponents: Record<string, ComponentType> = {
    "overview": AnalysisOverview,
    "text-statistics": TextStatistics,
    "frequency-analysis": FrequencyAnalysis,
    "n-gram-analysis": NGramAnalysis,
    "chi-squared": ChiSquaredAnalysis,
    "index-of-coincidence": IndexOfCoincidence,
    "entropy": Entropy,
    "english-score": EnglishScore,
    "quadgram-score": QuadgramScore,
    "friedman-test": FriedmanTest,
    "kasiski-examination": KasiskiExamination,
};

export function isAnalysisAvailable(id: string): boolean {
    return id in analysisComponents;
}
