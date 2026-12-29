import { useState } from "react";

/**
 * The ids that have been current at some point, in first-visit order, so a
 * page can keep each one's component mounted (and its state) after the user
 * moves on to another.
 */
export function useVisited(current: string | undefined): string[] {
    const [visited, setVisited] = useState<string[]>(current ? [current] : []);

    if (current && !visited.includes(current)) {
        setVisited([...visited, current]);
        return [...visited, current];
    }

    return visited;
}
