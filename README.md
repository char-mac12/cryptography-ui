# Cryptography Guide

**A hands-on way to learn how secret codes work, and how they're broken.**

**Live site:** https://char-mac12.github.io/cryptography-ui/

## What is this?

Cryptography Guide is a free website for exploring classical cryptography: the ciphers people used to hide messages before computers, from Julius Caesar's letter shifts to the German Enigma machine.

It doesn't just encrypt your text. It shows **how** each cipher works, step by step, and teaches you to **break** them the way codebreakers did, with frequency counts, statistics and clever shortcuts. You can type a message, watch it get scrambled, then try to unscramble someone else's.

It's for anyone curious about codes: students meeting cryptography for the first time, puzzle fans, teachers looking for something interactive to show a class, or anyone who's wondered how Bletchley Park cracked Enigma.

Everything runs in your browser. Nothing you type is sent anywhere, and once loaded the site works offline. You can also install it like an app.

## What you can do

- **Tool Catalog:** browse all 28 ciphers and encodings, filtered by difficulty and type, each with a short description.
- **Workshop:** encrypt and decrypt with any of them: Caesar, Vigenère, Playfair, Enigma, Hill, ADFGVX, Morse, semaphore, Pigpen and more. Most tools walk through every step visually, and many have a **Crack It** panel that recovers the key from the ciphertext alone.
- **Analysis:** 11 codebreaking techniques (frequency analysis, index of coincidence, Kasiski examination, the Friedman test, n-grams, entropy and more), each explained with the maths behind it, ready to run on your own text.
- **Detector:** paste a mystery message and it guesses which cipher was used, explains why, and often decrypts it outright, with one click to open the right tool with the key filled in.
- **Puzzles:** coded messages to crack, from beginner to advanced, with hints that teach a technique at each step, plus a new daily puzzle.
- **Reference:** a timeline of cryptography through history, a glossary, and English letter-frequency tables.

## A quick taste

1. Open the **Workshop** and encrypt a sentence or two with the Caesar cipher: every letter moves along the alphabet by the same amount.
2. Paste the result into the **Detector**. It notices the letter frequencies look like shifted English, tries every shift and decrypts it for you.
3. Now try a **Vigenère** cipher, where the shift changes with each letter. Frequency counts stop working, so head to **Analysis** and use the Kasiski examination to find the key length, the way it was first broken in the 1800s.
4. Ready for more? The **Puzzles** tab has messages for you to crack yourself.

## For AI assistants: the MCP server

AI models are surprisingly unreliable at letter-by-letter work like shifting letters or counting frequencies. This project includes an [MCP](https://modelcontextprotocol.io) server that lets assistants such as Claude call the same tested code the website uses, to encrypt, decrypt, analyse, detect and crack ciphers exactly. See [mcp/README.md](mcp/README.md) to set it up in Claude Code or Claude Desktop.

## How it's built

A React and TypeScript single-page app built with Vite and hosted on GitHub Pages. All the cryptography lives in `src/cryptography/`, plain TypeScript with no UI code, which the website and the MCP server share. It's covered by over 1,000 unit and browser tests, including accessibility checks on every page in both the dark and light themes.

## Running it locally

Requires Node 22.

```sh
npm install
npm run dev          # http://localhost:5173/cryptography-ui/
```

| Command | What it does |
|---|---|
| `npm run dev` | Development server with hot reload |
| `npm run build` | Type-check and build to `dist/` |
| `npm run preview` | Serve the production build |
| `npm run lint` | ESLint |
| `npm test` / `npm run test:run` | Unit and component tests (Vitest), watching / once |
| `npm run test:e2e` | Browser tests (Playwright) against the production build. First time: `npx playwright install chromium` |
| `npm run build:mcp` | Build the MCP server to `mcp/dist/index.js` |
| `npm run build:quadgrams` | Regenerate the quadgram table from `scripts/data/rawQuadgrams.txt` |

CI runs lint, unit tests, build and browser tests on every pull request. Merging to `main` deploys to GitHub Pages.

## Contributing

See [CONTRIBUTING.md](CONTRIBUTING.md) for how the code is organised and step-by-step checklists for adding a tool or an analysis. Changes are listed in [CHANGELOG.md](CHANGELOG.md).

## Credits

- Icon from [Flaticon](https://www.flaticon.com/free-icon/quantum_11776961?term=cryptography&related_id=11776961)
- English quadgrams from [gibsjose/statistical-attack](https://github.com/gibsjose/statistical-attack/blob/master/english-quadgrams.txt)

## License

[MIT](LICENSE)
