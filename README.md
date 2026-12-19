# Accord — FT-07

**Privacy-Preserving Collaborative Fraud Intelligence Network.** A static jury-facing prototype for PICT TechFiesta. No backend, bank connections, credentials, transaction data, real ML training or privacy guarantees.

## Run the website

1. Install Node.js 22.18+ (tested on Node 24) and npm.
2. Run `npm ci`, then `npm run dev`.
3. Open the URL printed by Vite. Start from Home, select a bank perspective, and open Demo to replay a federated round.
4. Use Data & sources to confirm what was verified and what remains withheld. The user can switch light/dark theme; reduced-motion and unsupported WebGL get a static SVG map with the same controls.

## Build and static deployment

```sh
npm run typecheck
npm test
npm run build
npm run test:browser
npm run preview
npm run compress
npm run standalone
```

Deploy the **dist/** directory as static files. For GitHub Pages use an Actions build that runs `npm ci` and `npm run build` and publishes dist; for Netlify or Vercel set build command `npm run build` and output directory `dist`. Relative base paths and hash routing support subdirectory hosting and direct route refreshes. No secrets or environment variables are needed. `npm run standalone` produces a separate offline dist/Accord.html with scripts, font and icon embedded; the normal static-host build retains lazy code splitting. The optional compression command makes gzip and Brotli asset companions; the hosting service must serve the correct Content-Encoding or enable its own compression.

## Replace the illustrative metrics

`src/data/demo-results.json` currently ships with `placeholder: true` and arbitrary interface-only presets. Nothing in the UI measures differential privacy or attack risk. Each result is labelled. Set the flag to false **only after** actually training/evaluating the isolated and federated models on the same held-out proxy data, accounting for privacy loss and running the membership-inference attack. Fill every field and rebuild. Example shape (still placeholders; numbers below are mock input):

```json
{
  "dataset": "Fictional proxy — no dataset rows used",
  "placeholder": true,
  "protocol": "Illustrative UI values only",
  "fixedFpr": 0.01,
  "isolated": { "recall": 0.48, "auc": 0.73 },
  "scenarios": [
    { "epsilon": 0.5, "recall": 0.52, "auc": 0.75, "attackAuc": 0.51 },
    { "epsilon": 1, "recall": 0.57, "auc": 0.77, "attackAuc": 0.53 }
  ],
  "experiment": null
}
```

For actual measurements the schema requires experiment.datasetVersion, split, seed, accountant, delta and attack (nonempty strings except numeric delta). Use strictly increasing epsilon presets. Include a fixed FPR chosen in advance, validation threshold selection, held-out test set identity, measured recall and ROC AUC for both models, actual accountant and delta, member/nonmember set and attack protocol. Include confidence intervals in the protocol and documents. AUC and recall are fractions [0,1]; epsilon is nonnegative. Never present placeholders as measurements. The browser checks structure and validity but cannot certify provenance; the team must review it before setting the flag.

The system-wide fact registry is `src/data/stats.json`. Each entry has id, label, value, unit, as_of, source_name, source_url, cumulative_or_period, status, qualifier and note. A verified status means the named source page contained the figure; it may be a secondary source. Unverified entries show only metadata and uncertainty, not the actual numeric value. Data licence and provenance notes are in `src/data/datasets.json`. A malformed JSON schema stops the entire application with a visible error.

## Structure

| Path | Responsibility |
|---|---|
| `src/main.tsx` | Lazy routes, theme, validation and shell |
| `src/jury/Home.tsx` | India context and problem-to-solution narrative |
| `src/jury/Demo.tsx` | Interactive chain and round, epsilon presets and comparison |
| `src/jury/Data.tsx` | Dataset plan and source register |
| `src/jury/Scene3D.tsx` | Separate Three.js chunk, procedural geometry, pointer response, rendering lifecycle |
| `src/jury/SceneFrame.tsx` | SVG fallback, accessible entity selection, playback controls |
| `src/data/schema.ts` | Fail-closed local runtime validation |
| `research/notes.md` | Reference review and source limitations |
| `design/brief.md` | Design plan and critique |
| `docs/decisions.md` | Stack deviations and governance decisions |

The earlier analyst dashboard remains available in the previous commit history and old source modules. The jury site is now the three-route active website. The exact official [Three.js r160 ESM build](https://github.com/mrdoob/three.js/blob/r160/build/three.module.min.js) is vendored with its [MIT licence](src/vendor/THREE-LICENSE.txt). [Geist](https://github.com/google/fonts/tree/main/ofl/geist) is self-hosted, with its [OFL licence](public/fonts/OFL.txt). npm registry access was unavailable; all frontend code uses locally installed exact-pinned dependencies and local runtime validation. Requested unavailable libraries and quality tooling are documented in the decision log.

## Before presenting

- Recheck official PIB/MHA figures, the RBI annual-report table and NPCI payment-volume sources a day before presenting. Verify DPDP exact commencement date in Gazette; the site withholds the unverified date.
- Reopen dataset licence and access terms, including PaySim upstream attribution and IBM, BAF, IEEE-CIS, ULB restrictions. Do not commit dataset rows.
- Distinguish citizen complaints, bank-reported frauds and police cases; do not combine prevention, saved and recovered figures.
- Replace illustrative JSON only with auditable held-out results. Do not claim that signals or model updates are secure merely because the interface animates them.
- Repeat browser checks and Lighthouse on the presentation laptop. The local axe audit passed on all routes in both themes at desktop and mobile widths; run it via `npm run test:a11y` after installing exact axe-core 4.10.3 or retrieving the verified local test release noted below.

## Validation results, 19 December 2026

- 12 Node logic/schema tests passed. TypeScript strict and production build passed. Playwright exercised 360, 768 and 1440 widths in both themes, with reduced motion and WebGL disabled. No external runtime requests. Offline HTML routes and WebGL verified.
- axe-core 4.10.3 retrieved from [cdnjs GitHub mirror](https://github.com/cdnjs/cdnjs/blob/master/ajax/libs/axe-core/4.10.3/axe.min.js) for local testing only, verified Git blob 8b19b0f14d9eb52537e0838f4329ff38bce5480d. All 12 route/theme/width audit runs returned no violations. The test looks for an installed axe-core or the local ignored .qa/axe.min.js.
- Initial JS 273.98 KB raw / 85.80 KB gzip / 80.49 KB Brotli; separate Three.js scene chunk 516.82 KB raw / 131.31 KB gzip / 117.57 KB Brotli (script compression). Lighthouse and actual GPU FPS remain unmeasured. Registry audit failed with ENOTFOUND.
