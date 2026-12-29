# Cryptography Guide MCP server

An [MCP](https://modelcontextprotocol.io) server that gives AI assistants exact classical-cryptography tools, built on the tested code behind the [Cryptography Guide](https://char-mac12.github.io/cryptography-ui/).

Language models read text as multi-letter tokens, so letter-by-letter work like shifting, counting frequencies or applying a keyed cipher often comes out subtly wrong when they do it "in their head". With this server the assistant does the reasoning and calls these tools for the exact computation.

## Tools

| Tool | What it does |
|---|---|
| `encrypt` / `decrypt` | 18 ciphers: Caesar, ROT13, Atbash, Affine, Vigenère, Beaufort, Autokey, keyword substitution, rail fence, scytale, columnar, Playfair, Four-square, Bifid, Hill, ADFGVX, Bacon, Enigma I |
| `encode` / `decode` | Morse, Base64, binary, ASCII (decimal or hex), NATO phonetic, Polybius, tap code, semaphore |
| `analyse` | Letter frequencies, index of coincidence (overall and per column for each key length), entropy, English and quadgram scores, common bigrams and trigrams, Kasiski and Friedman key-length estimates |
| `detect` | Which cipher or encoding a text probably uses, ranked, with the evidence and a decryption where possible |
| `crack` | Key recovery: Caesar, Affine, rail fence, scytale (every key); Vigenère and Beaufort (index of coincidence and frequency analysis); substitution (hill climbing); columnar (every column order); Playfair (simulated annealing); Hill 2×2 and 3×3 (row by row), or 2×2 from a known word |

Every result that finds a key includes `keyParams`, which you can pass straight to `decrypt`. Bad input comes back as a readable tool error (for example `Vigenère needs "key".`), not a crash.

## Use it

Build the server from a clone of this repository (Node 20 or newer):

```sh
npm install
npm run build:mcp      # writes mcp/dist/index.js, a single file with no dependencies
```

**Claude Code**

```sh
claude mcp add cryptography-guide -- node /path/to/cryptography-ui/mcp/dist/index.js
```

**Claude Desktop**: add this to `claude_desktop_config.json`, then restart the app.

```json
{
  "mcpServers": {
    "cryptography-guide": {
      "command": "node",
      "args": ["/path/to/cryptography-ui/mcp/dist/index.js"]
    }
  }
}
```

Once the package is on npm, `npx -y cryptography-guide-mcp` will replace `node /path/to/.../index.js` in either config.

## Try asking

- "What cipher is this, and what does it say? `LXFOPVEFRNHR`"
- "Crack this Vigenère ciphertext and tell me the key."
- "Encrypt 'meet at noon' on an Enigma with rotors II IV V, positions BLA and plugboard AV BS CG."
- "Is this text English, a substitution cipher or random? Show the index of coincidence."

## Development

The tools live in `src/mcp/`:
- `operations.ts`: plain functions over `src/cryptography`.
- `server.ts`: registers them with the MCP SDK.
- `mcp/index.ts`: the stdio entry point.

`src/test/mcp/server.test.ts` calls every tool through an in-memory MCP client. It runs with the rest of the unit tests (`npm test`). CI also builds the server and checks that it starts and answers.
