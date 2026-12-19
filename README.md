# Accord

A frontend simulation for **PICT TechFiesta FT-07**. Explore a multi-bank mule chain in an interactive Three.js scene, compare two fraud review queues at the same capacity, inspect displaced cases and replay a three-bank federation round.

[Frontend plan](frontend.md) · [Research and prototype design](project.md) · [Official problem list](https://techfiesta.pict.edu/problem-statements#domain-fintech)

## Run locally

Use Node.js 22.18+ or 24 LTS with npm. From the repository root run

```sh
npm ci
npm run dev
```

Open the local address Vite prints. No backend, bank account, API key or dataset download is needed. The UI uses hash routes and local assets. Reloading clears the in-memory session.

## Try the investigation

1. Start on **Overview**. Play or step through the fictional mule chain. Select any entity to inspect its visible transaction legs. Change **Bank visibility** to see the information available to one institution.
2. Switch to **Model exchange**. Select the coordinator or a client, play a round, and inspect the round controls. The 3D scene reacts gently to pointer movement; it also supports keyboard controls, reduced motion and a fallback if WebGL is unavailable.
3. Open **Investigations** to continue the workflow below.

### Case review walkthrough

1. At **Alder Bank**, keep the review budget at 10. Open **A14** and follow its link to **A10**, the displaced case.
2. Mark A10 for review. Enter a fictional reason to escalate or dismiss it. Use Escape to return.
3. **Reveal outcomes**. The local queue contains one fraud and the collaborative queue contains two. Increase the budget to 20 and both contain two.
4. Restore 10 slots. Select **Regression** in the Cutoff changes card, then reveal outcomes. The collaborative queue now captures one fewer fraud.
5. In **Federation**, select Next and disconnect a bank. The previous candidate survives. Reconnect, retry and play through the round.
6. Review **Patterns** and **Privacy**. Switch to **Consortium** in the institution selector. This view hides bank cases and notes. Switch back or reset via the sidebar.

## Checks

```sh
npm test
npm run build
npm run test:browser
npm run preview
```

The browser test runs against the production build using Playwright Core and installed Chrome. For Edge set the environment variable `BROWSER_CHANNEL` to `msedge`. Screenshots go to the ignored `.qa/` directory.

## Scope and data

- All 90 cases, labels, coefficients, trends and replay events are synthetic. Source statistics in Evidence come from [ULB’s dataset](https://www.kaggle.com/datasets/mlg-ulb/creditcardfraud). No raw rows are included.
- The candidate versions replay fixed scores. This build does not train a model, exchange protected updates, enforce authentication or measure privacy. All data is local to the tab. Use fictional notes only.
- The pointer-reactive camera and light are original interaction effects. The Evidex reference could not be visually verified; this is an independent implementation.
- The proposed model and privacy experiments are in steps 9–13 of the project plan.

## Source map

| File | Responsibility |
|---|---|
| `src/main.tsx`, `src/ui.tsx` | Shell, navigation, scope, dialogs and recovery |
| `src/model.ts` | Fixtures, rankings, outcomes, trend policy and state transitions |
| `src/Investigation.tsx` | Paired ranks, queue, review actions and case detail |
| `src/Network.tsx` | Federation, patterns, privacy and evidence |
| `src/Overview.tsx` | Interactive network explorer, playback and local visibility |
| `src/SceneCanvas.tsx`, `src/sceneModel.ts` | Three.js geometry, packet animation, graph topology, visibility and WebGL fallback |
| `src/mission.css` | Dark overview theme, responsive 3D explorer and scene controls |
| `src/style.css` | Layout, touch controls and reduced motion |
| `tests/` | Node logic tests and browser walkthrough |

Built with React, React Router, TypeScript, Three.js, Lucide React, Vite and Playwright Core. See the lockfile for npm dependencies. Three.js is vendored as the official [r160 module build](https://github.com/mrdoob/three.js/blob/r160/build/three.module.min.js), with its [MIT license](src/vendor/THREE-LICENSE.txt) and a small local TypeScript declaration file for the APIs used. No runtime CDN requests are needed.
