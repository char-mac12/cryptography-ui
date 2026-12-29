# Cryptography Guide

An interactive guide to classical cryptography: encrypt and decrypt with 20 historical ciphers and encodings, see each step visualised, analyse ciphertext statistically, and let the detector work out how a message was encrypted.

**Live site:** https://char-mac12.github.io/cryptography-ui/

- **Workshop:** tools for Caesar, Vigenère, Playfair, Enigma, Rail Fence, Morse, Base64, Pigpen and more, most with step-by-step walkthroughs.
- **Analysis:** frequency analysis, index of coincidence, chi-squared, Kasiski examination, the Friedman test, n-grams, entropy and English scoring, with the maths behind each.
- **Detector:** paste a ciphertext for ranked guesses, automatic decryption of common ciphers, and links that open the right tool with the text and key filled in.
- **Reference:** a timeline of cryptography, a glossary, and English frequency tables.

Everything runs in the browser; there is no server.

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
| `npm run build:quadgrams` | Regenerate the quadgram table from `scripts/data/rawQuadgrams.txt` |

CI runs lint, unit tests, build and browser tests on every pull request. Merging to `main` deploys to GitHub Pages.

## MCP server for AI assistants

The same cipher, analysis and cracking code is available to AI assistants such as Claude through an [MCP](https://modelcontextprotocol.io) server. The assistant does the reasoning while the server does the exact letter-level work. See [mcp/README.md](mcp/README.md) to build it and add it to Claude Code or Claude Desktop.

## Contributing

See [CONTRIBUTING.md](CONTRIBUTING.md) for how the code is organised and step-by-step checklists for adding a tool or an analysis. Changes are listed in [CHANGELOG.md](CHANGELOG.md).

## Credits

- Icon from [Flaticon](https://www.flaticon.com/free-icon/quantum_11776961?term=cryptography&related_id=11776961)
- English quadgrams from [gibsjose/statistical-attack](https://github.com/gibsjose/statistical-attack/blob/master/english-quadgrams.txt)

## License

[MIT](LICENSE)
