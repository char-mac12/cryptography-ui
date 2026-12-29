/** The modern cryptography demos, in reading order. */
export const MODERN_DEMOS = [
    { id: "one-time-pad", title: "XOR & One-Time Pad" },
    { id: "diffie-hellman", title: "Diffie–Hellman" },
    { id: "rsa", title: "Toy RSA" },
    { id: "hashing", title: "Hash Functions" },
] as const;

export type ModernDemoId = (typeof MODERN_DEMOS)[number]["id"];
