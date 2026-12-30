import { catalog } from "../../../data/catalog";

export type CatalogTool = (typeof catalog)[number];

export interface CatalogFilterState {
    q: string;
    difficulty: string[];
    status: string[];
    category: string;
    visualisation: boolean;
}

export const DIFFICULTIES = ["Beginner", "Intermediate", "Advanced"];
export const STATUSES = [...new Set(catalog.map(tool => tool.status))];
export const CATEGORIES = [...new Set(catalog.map(tool => tool.category))].sort();

export function readFilters(params: URLSearchParams): CatalogFilterState {
    return {
        q: params.get("q") ?? "",
        difficulty: params.getAll("difficulty"),
        status: params.getAll("status"),
        category: params.get("category") ?? "",
        visualisation: params.get("visualisation") === "1",
    };
}

export function writeFilters(filters: CatalogFilterState): URLSearchParams {
    const params = new URLSearchParams();
    if (filters.q) params.set("q", filters.q);
    filters.difficulty.forEach(value => params.append("difficulty", value));
    filters.status.forEach(value => params.append("status", value));
    if (filters.category) params.set("category", filters.category);
    if (filters.visualisation) params.set("visualisation", "1");
    return params;
}

export function hasActiveFilters(filters: CatalogFilterState) {
    return writeFilters(filters).toString() !== "";
}

/** Chips in the same group are either/or; different groups must all match. */
/** Lower case without accents, so "vigenere" finds "Vigenère". */
export function foldForSearch(text: string): string {
    return text.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();
}

export function filterCatalog(tools: CatalogTool[], filters: CatalogFilterState): CatalogTool[] {
    const query = foldForSearch(filters.q.trim());

    return tools.filter(tool =>
        // The origin line ("1918 • Germany") and description count too.
        (!query || [tool.title, tool.category, tool.origin, tool.description, ...tool.tags].some(text => foldForSearch(text).includes(query))) &&
        (filters.difficulty.length === 0 || filters.difficulty.includes(tool.difficulty)) &&
        (filters.status.length === 0 || filters.status.includes(tool.status)) &&
        (!filters.category || tool.category === filters.category) &&
        (!filters.visualisation || tool.hasVisualisation)
    );
}
