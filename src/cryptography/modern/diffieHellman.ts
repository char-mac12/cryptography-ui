// Diffie–Hellman key exchange with small numbers, using BigInt.

/** base^exponent mod modulus, by repeated squaring. */
export function modPow(base: bigint, exponent: bigint, modulus: bigint): bigint {
    if (modulus === 1n) return 0n;
    let result = 1n;
    let b = ((base % modulus) + modulus) % modulus;
    let e = exponent;
    while (e > 0n) {
        if (e & 1n) result = (result * b) % modulus;
        b = (b * b) % modulus;
        e >>= 1n;
    }
    return result;
}

/**
 * Alice and Bob agree on a public prime p and base g, each pick a secret,
 * publish g^secret mod p, and each raise the other's public number to their
 * own secret. Both arrive at g^(ab) mod p without ever sending it.
 */
export function diffieHellman(p: bigint, g: bigint, aliceSecret: bigint, bobSecret: bigint) {
    const alicePublic = modPow(g, aliceSecret, p);
    const bobPublic = modPow(g, bobSecret, p);
    return {
        alicePublic,
        bobPublic,
        aliceShared: modPow(bobPublic, aliceSecret, p),
        bobShared: modPow(alicePublic, bobSecret, p),
    };
}
