// Flag semaphore. Each letter is two arm positions, given as the observer
// sees the signaller, using the eight compass directions.

export type SemaphoreDirection = "S" | "SW" | "W" | "NW" | "N" | "NE" | "E" | "SE";

export const DIRECTION_ARROWS: Record<SemaphoreDirection, string> = {
    S: "↓", SW: "↙", W: "←", NW: "↖", N: "↑", NE: "↗", E: "→", SE: "↘",
};

/** Angle of each direction in degrees, clockwise from straight down. */
export const DIRECTION_ANGLES: Record<SemaphoreDirection, number> = {
    S: 0, SW: 45, W: 90, NW: 135, N: 180, NE: 225, E: 270, SE: 315,
};

export const SEMAPHORE: Record<string, [SemaphoreDirection, SemaphoreDirection]> = {
    A: ["SW", "S"], B: ["W", "S"], C: ["NW", "S"], D: ["N", "S"],
    E: ["S", "NE"], F: ["S", "E"], G: ["S", "SE"],
    H: ["W", "SW"], I: ["NW", "SW"], K: ["SW", "N"], L: ["SW", "NE"],
    M: ["SW", "E"], N: ["SW", "SE"],
    O: ["NW", "W"], P: ["W", "N"], Q: ["W", "NE"], R: ["W", "E"], S: ["W", "SE"],
    T: ["NW", "N"], U: ["NW", "NE"], Y: ["NW", "E"],
    J: ["N", "E"], V: ["N", "SE"],
    W: ["NE", "E"], X: ["NE", "SE"],
    Z: ["E", "SE"],
};

/** Both flags down: the rest position, used between words. */
export const SEMAPHORE_SPACE: [SemaphoreDirection, SemaphoreDirection] = ["S", "S"];

function pairKey(a: SemaphoreDirection, b: SemaphoreDirection): string {
    return [a, b].sort().join("+");
}

const LETTER_FOR_PAIR: Record<string, string> = Object.fromEntries(
    Object.entries(SEMAPHORE).map(([char, [a, b]]) => [pairKey(a, b), char])
);

const DIRECTION_FOR_ARROW = Object.fromEntries(
    Object.entries(DIRECTION_ARROWS).map(([direction, arrow]) => [arrow, direction as SemaphoreDirection])
);

/** Text -> arrow pairs, e.g. "AB" -> "↙↓ ←↓". Words are separated by " / ". */
export function characterToSemaphore(text: string): string {
    return text
        .toUpperCase()
        .trim()
        .split(/\s+/)
        .filter(Boolean)
        .map(word => word
            .split("")
            .filter(char => SEMAPHORE[char])
            .map(char => SEMAPHORE[char].map(d => DIRECTION_ARROWS[d]).join(""))
            .join(" "))
        .filter(Boolean)
        .join(" / ");
}

/** Arrow pairs -> text. Either arm order is accepted; unknown pairs become "?". */
export function semaphoreToCharacter(text: string): string {
    return text
        .trim()
        .split(/\s+/)
        .filter(Boolean)
        .map(group => {
            if (group === "/") return " ";

            const arrows = Array.from(group).map(arrow => DIRECTION_FOR_ARROW[arrow]);
            if (arrows.length !== 2 || arrows.some(direction => !direction)) return "?";

            const [a, b] = arrows as [SemaphoreDirection, SemaphoreDirection];
            if (a === "S" && b === "S") return " ";
            return LETTER_FOR_PAIR[pairKey(a, b)] ?? "?";
        })
        .join("");
}
