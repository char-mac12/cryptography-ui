const alphabet = "ABCDEFGHIKLMNOPQRSTUVWXYZ"

export interface PlayfairStep {
    pair: string;
    rule: "same-row" | "same-column" | "rectangle";
    firstPosition: {
        row: number;
        col: number;
    };
    secondPosition: {
        row: number;
        col: number;
    };
    result: string;
}

export function prepareKeyword(keyword: string) {
    const cleanedKeyword = keyword
        .toUpperCase()
        .replace(/[^A-Z]/g, "")
        .replace(/J/g, "I");

    const uniqueKeyword = Array.from(new Set(cleanedKeyword)).join("");

    const preparedKeyword = Array.from(
        new Set(uniqueKeyword + alphabet)
    ).join("");

    return {
        cleanedKeyword,
        uniqueKeyword,
        preparedKeyword
    }
}

export function generateKeywordSquare(keyword: string): string[][] {
    const { preparedKeyword } = prepareKeyword(keyword);
    
    const square: string[][] = [];

    for (let i = 0; i < 25; i += 5) {
        square.push(preparedKeyword.slice(i, i + 5).split(""));
    }

    return square;
}

function findPosition(
    square: string[][],
    letter: string
) {
    for (let row = 0; row < 5; row++) {
        for (let col = 0; col < 5; col++) {
            if (square[row][col] === letter) {
                return { row, col };
            }
        }
    }

    throw new Error(`Letter ${letter} not found!`);
}

export function preparePlaintextSteps(text: string) {
    const cleanedPlaintext = text
        .toUpperCase()
        .replace(/[^A-Z]/g, "")
        .replace(/J/g, "I");

    const initialPairs: string[] = [];

    for (let i = 0; i < cleanedPlaintext.length; i += 2) {
        initialPairs.push(cleanedPlaintext.slice(i, i + 2));
    }

    const separatedPairs: string[] = [];
    /** Indexes of pairs in separatedPairs whose second letter is an inserted X. */
    const insertedXPairs: number[] = [];

    let i = 0;

    while (i < cleanedPlaintext.length) {
        const first = cleanedPlaintext[i];
        const second = cleanedPlaintext[i + 1];

        if (first === second) {
            insertedXPairs.push(separatedPairs.length);
            separatedPairs.push(first + "X");
            i++;
        } else {
            separatedPairs.push(first + (second ?? ""));
            i += 2;
        }
    }

    const paddedPairs = [...separatedPairs];

    const lastIndex = paddedPairs.length - 1;
    const paddedFinalPair = lastIndex >= 0 && paddedPairs[lastIndex].length === 1;

    if (paddedFinalPair) {
        paddedPairs[lastIndex] += "X";
    }

    return {
        cleanedPlaintext,
        initialPairs,
        separatedPairs,
        paddedPairs,
        insertedXPairs,
        paddedFinalPair,
    };
}

export function preparePlaintext(text: string) {
    const cleaned = text
        .toUpperCase()
        .replace(/[^A-Z]/g, "")
        .replace(/J/g, "I");

    const pairs: string[] = [];

    let i = 0;

    while (i < cleaned.length) {
        const first = cleaned[i];
        const second = cleaned[i + 1];

        if (first === second) {
            pairs.push(first + "X");
            i++;
        } else {
            pairs.push(first+ (second ?? "X"));
            i += 2
        }
    }

    return pairs;
}

export function prepareCiphertext(text: string) {
    const cleaned = text
        .toUpperCase()
        .replace(/[^A-Z]/g, "")
        .replace(/J/g, "I");

    const pairs: string[] = [];

    for (let i = 0; i < cleaned.length; i += 2) {
        pairs.push(cleaned.slice(i, i + 2));
    }

    // Real Playfair ciphertext always has an even number of letters, but a
    // typo or partial paste shouldn't break decryption: pad the lone last
    // letter as encryption would.
    const last = pairs.length - 1;
    if (last >= 0 && pairs[last].length === 1) {
        pairs[last] += pairs[last] === "X" ? "Z" : "X";
    }

    return pairs;
}

function encryptPair(
    pair: string,
    square: string[][]
): PlayfairStep {
    const firstPos = findPosition(square, pair[0]);
    const secondPos = findPosition(square, pair[1]);

    if (firstPos.row === secondPos.row) {
        const result = encryptSameRowPair(
            firstPos,
            secondPos,
            square
        );

        return {
            pair,
            rule: "same-row",
            firstPosition: firstPos,
            secondPosition: secondPos,
            result
        }
    } else if (firstPos.col === secondPos.col) {
        const result = encryptSameColPair(
            firstPos,
            secondPos,
            square
        )

        return {
            pair,
            rule: "same-column",
            firstPosition: firstPos,
            secondPosition: secondPos,
            result
        }
    } else {
        const result = encryptRectangleRulePair(
            firstPos,
            secondPos,
            square
        )

        return {
            pair,
            rule: "rectangle",
            firstPosition: firstPos,
            secondPosition: secondPos,
            result
        }
    }
}

export function playfairEncryptionSteps(
    text: string,
    keyword: string
): PlayfairStep[] {

    const square = generateKeywordSquare(keyword);
    const pairs = preparePlaintext(text);

    return pairs.map(pair =>
        encryptPair(pair, square)
    );
}

function encryptSameRowPair(
    firstPos: { row: number, col: number },
    secondPos: { row: number, col: number },
    square: string[][]
) {
    return (
        square[firstPos.row][(firstPos.col + 1) % 5] +
        square[secondPos.row][(secondPos.col + 1) % 5]
    )
}

function encryptSameColPair(
    firstPos: { row: number, col: number },
    secondPos: { row: number, col: number },
    square: string[][]
) {
    return (
        square[(firstPos.row + 1) % 5][firstPos.col] +
        square[(secondPos.row + 1) % 5][secondPos.col]
    )
}

function encryptRectangleRulePair(
    firstPos: { row: number, col: number },
    secondPos: { row: number, col: number },
    square: string[][]
) {
    return (
        square[firstPos.row][secondPos.col] +
        square[secondPos.row][firstPos.col]
    )
}

export function encryptPlayfair(
    text: string,
    keyword: string
) {
    const square = generateKeywordSquare(keyword);
    const pairs = preparePlaintext(text);

    return pairs
        .map(pair => encryptPair(pair, square).result)
        .join("");
}

export function decryptPair(
    pair: string,
    square: string[][]
): PlayfairStep {
    const firstPos = findPosition(square, pair[0]);
    const secondPos = findPosition(square, pair[1]);

    if (firstPos.row === secondPos.row) {
        const result = decryptSameRowPair(
            firstPos,
            secondPos,
            square
        );

        return {
            pair,
            rule: "same-row",
            firstPosition: firstPos,
            secondPosition: secondPos,
            result
        };
    }

    if (firstPos.col === secondPos.col) {
        const result = decryptSameColPair(
            firstPos,
            secondPos,
            square
        );

        return {
            pair,
            rule: "same-column",
            firstPosition: firstPos,
            secondPosition: secondPos,
            result
        };
    }

    const result = decryptRectangleRulePair(
        firstPos,
        secondPos,
        square
    );

    return {
        pair,
        rule: "rectangle",
        firstPosition: firstPos,
        secondPosition: secondPos,
        result
    };
}

function decryptSameRowPair(
    firstPos: { row: number; col: number },
    secondPos: { row: number; col: number },
    square: string[][]
) {
    return (
        square[firstPos.row][(firstPos.col + 4) % 5] +
        square[secondPos.row][(secondPos.col + 4) % 5]
    );
}

function decryptSameColPair(
    firstPos: { row: number; col: number },
    secondPos: { row: number; col: number },
    square: string[][]
) {
    return (
        square[(firstPos.row + 4) % 5][firstPos.col] +
        square[(secondPos.row + 4) % 5][secondPos.col]
    );
}

function decryptRectangleRulePair(
    firstPos: { row: number; col: number },
    secondPos: { row: number; col: number },
    square: string[][]
) {
    return (
        square[firstPos.row][secondPos.col] +
        square[secondPos.row][firstPos.col]
    );
}

export function decryptPlayfair(
    text: string,
    keyword: string
) {
    const square = generateKeywordSquare(keyword);

    const pairs = prepareCiphertext(text);

    return pairs
        .map(pair => decryptPair(pair, square).result)
        .join("");
}

export function playfairDecryptionSteps(
    text: string,
    keyword: string
): PlayfairStep[] {

    const square = generateKeywordSquare(keyword);

    const pairs = prepareCiphertext(text);

    return pairs.map(pair =>
        decryptPair(pair, square)
    );
}

export function getDigraphFrequencies(text: string) {
    const cleaned = text
        .toUpperCase()
        .replace(/[^A-Z]/g, "")
        .replace(/J/g, "I");

    const counts: Record<string, number> = {};

    for (let i = 0; i < cleaned.length - 1; i += 2) {
        const pair = cleaned.slice(i, i + 2);

        if (pair.length === 2) {
            counts[pair] = (counts[pair] ?? 0) + 1;
        }
    }

    return Object.entries(counts)
        .map(([pair, count]) => ({
            pair,
            count
        }))
        .sort((a, b) => b.count - a.count);
}