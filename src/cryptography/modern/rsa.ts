import { modPow } from "./diffieHellman";

// Textbook RSA with small primes: for learning only (no padding, tiny keys).

export function isPrime(n: bigint): boolean {
    if (n < 2n) return false;
    for (let divisor = 2n; divisor * divisor <= n; divisor++) {
        if (n % divisor === 0n) return false;
    }
    return true;
}

function gcd(a: bigint, b: bigint): bigint {
    while (b) [a, b] = [b, a % b];
    return a;
}

/** The inverse of a mod m, by the extended Euclidean algorithm. */
function modInverse(a: bigint, m: bigint): bigint {
    let [oldR, r] = [a, m];
    let [oldS, s] = [1n, 0n];
    while (r) {
        const quotient = oldR / r;
        [oldR, r] = [r, oldR - quotient * r];
        [oldS, s] = [s, oldS - quotient * s];
    }
    return ((oldS % m) + m) % m;
}

export type RsaKeys =
    | { problem: null; p: bigint; q: bigint; n: bigint; phi: bigint; e: bigint; d: bigint }
    | { problem: string };

export function rsaKeys(p: bigint, q: bigint, e: bigint): RsaKeys {
    if (!isPrime(p) || !isPrime(q)) return { problem: "p and q must both be prime." };
    if (p === q) return { problem: "p and q must be different primes." };
    const n = p * q;
    const phi = (p - 1n) * (q - 1n);
    if (e <= 1n || e >= phi) return { problem: `e must be between 1 and φ(n) = ${phi}.` };
    if (gcd(e, phi) !== 1n) return { problem: `e = ${e} and φ(n) = ${phi} share a factor, so there's no matching private key. Try another e.` };
    return { problem: null, p, q, n, phi, e, d: modInverse(e, phi) };
}

export function encryptRsa(message: bigint, keys: { n: bigint; e: bigint }): bigint {
    return modPow(message, keys.e, keys.n);
}

export function decryptRsa(ciphertext: bigint, keys: { n: bigint; d: bigint }): bigint {
    return modPow(ciphertext, keys.d, keys.n);
}
