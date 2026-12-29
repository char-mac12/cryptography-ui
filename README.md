<h1 align="center">Cryptography Guide</h1>

<p align="center"><strong>A hands-on way to learn how secret codes work, and how they're broken.</strong></p>

<p align="center">
  <a href="https://char-mac12.github.io/cryptography-ui/"><img alt="Live site" src="https://img.shields.io/badge/live%20site-open-c9a55a"></a>
  <a href="https://github.com/char-mac12/cryptography-ui/actions/workflows/ci.yml"><img alt="CI" src="https://github.com/char-mac12/cryptography-ui/actions/workflows/ci.yml/badge.svg"></a>
  <a href="LICENSE"><img alt="MIT licence" src="https://img.shields.io/badge/licence-MIT-blue"></a>
  <a href="mcp/README.md"><img alt="MCP server" src="https://img.shields.io/badge/MCP-server-8a6dd8"></a>
</p>

<p align="center"><a href="https://char-mac12.github.io/cryptography-ui/"><strong>Open the live site →</strong></a></p>

![The Tool Catalog: 39 ciphers and encodings, each with its era, origin and difficulty](docs/images/catalog.png)

## What is this?

Cryptography Guide is a free website for exploring classical cryptography: the ciphers people used to hide messages before computers, from Julius Caesar's letter shifts to the German Enigma machine.

It doesn't just encrypt your text. It shows **how** each cipher works, step by step, and teaches you to **break** them the way codebreakers did, with frequency counts, statistics and clever shortcuts. You can type a message, watch it get scrambled, then try to unscramble someone else's.

It's for anyone curious about codes: students meeting cryptography for the first time, puzzle fans, teachers looking for something interactive to show a class, or anyone who's wondered how Bletchley Park cracked Enigma.

Everything runs in your browser. Nothing you type is sent anywhere, and once loaded the site works offline. You can also install it like an app.

## What you can do

### 🔧 Workshop: encrypt, decrypt, and crack

All 39 ciphers and encodings, including Caesar, Vigenère, Playfair, Enigma, Hill, ADFGVX, Morse, Braille, Baudot, semaphore, Pigpen, a turning grille and Jefferson's wheel cypher. Most tools walk through every step visually. Many have a **Crack It** panel that recovers the key from the ciphertext alone and shows how, like finding a Vigenère key length from the index of coincidence and then solving each column.

<table>
  <tr>
    <td width="50%"><img src="docs/images/vigenere-crack.png" alt="Cracking a Vigenère cipher: key-length bars, the recovered key LANTERN, and the decrypted message"></td>
    <td width="50%"><img src="docs/images/enigma.png" alt="The Enigma machine: rotor windows and the path of one key press through the plugboard, rotors and reflector to the lampboard"></td>
  </tr>
  <tr>
    <td align="center"><em>Crack a Vigenère cipher in three steps</em></td>
    <td align="center"><em>Follow a key press through the Enigma machine</em></td>
  </tr>
</table>

### 🔍 Detector: what cipher is this?

Paste a mystery message and the Detector tests it against most of the ciphers and encodings in the guide (machine ciphers like Enigma and book-based ones like the running key leave no statistical fingerprint). It ranks the likely ones, explains its evidence, and often decrypts the message outright, with one click to open the right tool with the key filled in.

![The Detector identifying a Vigenère cipher with key LANTERN at 90% confidence, with its reasons and the decrypted text](docs/images/detector.png)

### 📊 Analysis: the codebreaker's toolkit

11 techniques, including frequency analysis, chi-squared, index of coincidence, Kasiski examination, the Friedman test, n-grams, entropy and English scoring. Each is explained with the maths behind it, ready to run on your own text.

![Observed letter frequencies of a ciphertext against expected English: the shifted pattern gives away a Caesar cipher](docs/images/frequency-chart.png)

### 🧩 Puzzles: put it into practice

Coded messages to crack, from beginner to advanced, plus a new daily puzzle. The hints teach a technique at each step, rather than just giving the answer away.

<p align="center"><img src="docs/images/puzzles.png" alt="The Puzzles page: today's puzzle and the beginner puzzles" width="80%"></p>

### 🎓 Learn: guided paths and reference

Step-by-step learning paths walk you through breaking real ciphers with the site's own tools: your first Caesar codebreak, spotting and breaking transposition ciphers, solving a scrambled alphabet like a crossword, taking apart the Vigenère cipher, and how Enigma fell. Each step explains one idea, opens the right tool with the message loaded, and checks your answer.

**Historical messages** let you crack real texts from history the same way, each with its story and what happened next: Suetonius's account of Caesar's cipher, the letter that doomed Mary, Queen of Scots, and the second and third messages on the Kryptos sculpture at the CIA.

Alongside them: a timeline of cryptography through history, a glossary, and English letter-frequency tables.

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
