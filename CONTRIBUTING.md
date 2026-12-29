# Contributing

## How the code is organised

| Folder | What's in it |
|---|---|
| `src/cryptography/` | Pure logic with no React: `ciphers/`, `encodings/`, `analysis/`, `detectors/`, `solvers/` (code breakers such as the substitution solver, from #34), and shared `utils/`. Everything here is unit tested. |
| `src/data/` | Content: `catalog.ts` (tool cards), `analysis.ts` (analysis cards), `timeline.ts`, `definitions.ts`, `englishNgrams.ts` |
| `src/components/pages/WorkshopPage/` | The workshop. Each tool lives in `WorkshopTool/Tools/CipherTools/` or `WorkshopTool/Tools/EncodingTools/`; shared pieces are in `WorkshopTool/CipherShared/` and `WorkshopTool/Tools/Shared/` |
| `src/components/pages/AnalysisPage/` | Analysis pages, in `AnalysisTool/Tools/` |
| `src/components/pages/Shared/` | Used across pages: text boxes, error boundary, `handoff.ts` (passing text between pages), `lazyPage.ts` |
| `src/test/` | Vitest tests, mirroring `src/` |
| `e2e/` | Playwright browser tests |

Styling uses plain CSS files next to each component. Colours and fonts come from the variables in `src/index.css`; a test fails if a stylesheet uses a variable that isn't defined there.

## Adding a workshop tool

1. **Logic.** Add the cipher or encoding to `src/cryptography/ciphers/` or `src/cryptography/encodings/` as plain functions (for example `encryptX(text, key)` and `decryptX(text, key)`), with tests in `src/test/cryptography/`. Test known examples and a round trip.
2. **Catalog card.** Add an entry to `src/data/catalog.ts` with a unique `id` (lowercase, hyphenated, e.g. `"four-square"`). The card shows as "Coming soon" until step 4.
3. **Component.** Create `XTool/XTool.tsx` under `Tools/CipherTools/` or `Tools/EncodingTools/`.
   - **Encrypt/decrypt with a key:** use `useCipherText(encrypt, decrypt)` from `CipherShared/useCipherText.ts` with `CipherModeSelector` and `CipherTextArea`. It stores only the typed text and computes the other box, so swapping and mode changes work automatically.
   - **Simpler tools:** follow an existing one such as `Base64Tool`, using the layout classes in `Tools/Shared/toolLayout.css`.
   - Use `useId()` for form element ids. Pages stay mounted when you switch tabs, so fixed ids would clash.
4. **Register it.** Add the id to `AVAILABLE_TOOL_IDS` in `WorkshopTool/availableTools.ts` and the component to `WorkshopTool/toolRegistry.ts`. The catalog, header count and tool selector update automatically, and TypeScript fails until both are added.
5. **Detector links (optional).** Call `useHandoff("<id>", handoff => ...)` from `Shared/handoff.ts` so detector results can open the tool with the ciphertext filled in. If the detector recognises the cipher, add a detector in `src/cryptography/detectors/` that sets `toolId` (and `keyParams` if it finds the key).
6. **Tests.** Tools using `CipherTextArea` are picked up by the generic workshop tests automatically. Add a component test for anything tool-specific, such as visualisations or unusual input.
7. **Timeline (optional).** If the cipher has a timeline event in `src/data/timeline.ts`, set its `toolId` so the event links to the tool.

## Adding an analysis

1. **Logic** in `src/cryptography/analysis/`, with tests.
2. **Card** in `src/data/analysis.ts`.
3. **Component** in `AnalysisPage/AnalysisTool/Tools/X/X.tsx`. Keep the text in `useState("")`, and call `useHandoff("<id>", handoff => setText(handoff.text))` so detector links can fill it in.
4. **Register** it in `AnalysisPage/AnalysisTool/analysisRegistry.ts`.
5. **Detector (optional):** add the id to `analysisIds` on any detector result it helps with.

## Before opening a pull request

```sh
npm run lint && npm run build && npm run test:run && npm run test:e2e
```

CI runs the same checks. For anything visual, check it at a phone width as well as desktop; the browser tests fail if a page scrolls sideways.

When releasing, bump the version with `npm version <x.y.z> --no-git-tag-version` and add an entry to `CHANGELOG.md`. The footer shows the version automatically.
