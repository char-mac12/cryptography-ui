# Changelog

All notable changes to the Cryptography Guide. The version is shown in the site footer.

## Unreleased

- **Historical messages:** a new section on the Learn page. Crack four real messages with the site's tools, each with its story first and what happened next once solved: Caesar's own cipher (Suetonius), the Babington Plot postscript (1586), and Kryptos K2 and K3 (1990). Each says honestly where its ciphertext differs from the original document.
- **Detector:** now recognises Beaufort, autokey, 2×2 Hill and scytale (and decrypts them), ADFGVX/ADFGX and the straddling checkerboard, and points at Four-square or Bifid when a long text has no J. A solved substitution now opens in the keyword substitution tool with its keyword, readable rail fence, scytale or columnar answers beat over-fitted substitution solves, and a double transposition is called a transposition instead of a wrong rail fence.
- **Turning grille and Jefferson wheel:** a Fleissner grille (4×4, 6×6 or 8×8, holes picked by a keyword) you can turn step by step and watch fill in, and a 25-disc wheel cypher drawn as discs with the message and ciphertext rows highlighted, with a disc-order key and a shuffle button.
- **Three new ciphers:** the running key cipher (Vigenère keyed by a book passage, with four public-domain passages and a starting letter), double transposition (both grids shown) and the straddling checkerboard (with an optional number added without carrying, as in the Soviet VIC cipher). All three are in the MCP server too.
- **Six new encodings:** A1Z26, Braille (with dot-cell diagrams), Base32, URL encoding, Baudot/ITA2 (drawn as punched paper tape, with letters/figures shifts) and phone keypad multi-tap. The Detector recognises all six, and the MCP server can encode and decode them.
- **Learn:** learning paths, guided lessons that walk through breaking a cipher with the site's tools, checking an answer at each step. Five paths: *Your first codebreak* (Caesar), *Shuffled, not substituted* (transposition), *Letters in disguise* (simple substitution, solved like a crossword), *Beyond one alphabet* (Vigenère) and *How Enigma fell* (stepping rotors, the never-itself flaw, and placing a crib with an interactive slider). The Reference tab is now Learn, with the reference pages below the paths; old `#/reference` links still work.

## 1.0.0 (2026-12-29)

First release: every tool in the catalog is usable.

- **Workshop:** 20 interactive tools, from Caesar, Vigenère, Playfair and Enigma to Morse, Base64, Semaphore and Pigpen, most with step-by-step visualisations.
- **Analysis:** 10 analysis pages (frequency analysis, index of coincidence, chi-squared, Kasiski examination, Friedman test, n-grams, entropy, English and quadgram scores, text statistics), with the maths behind each.
- **Detector:** paste a ciphertext to get ranked guesses, automatic decryption of common ciphers, and links that open the right tool or analysis with the text and key filled in.
- **Reference:** historical timeline, glossary, and English letter and n-gram frequency tables.
- Your work in each tool is kept when you switch tabs; copy buttons on every text box.
