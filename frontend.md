# Accord frontend implementation plan

**PICT TechFiesta · FT-07** · Read [project.md](project.md) for the problem, research and evaluation protocol. This milestone ends with a local, browser-only application. No training service, live bank connection, payment actions or credential collection.

## First walkthrough

Open Alder Bank at ten review slots. Trace A14 across the cutoff and inspect A10, the case it displaced. Increase the budget to twenty and verify that the gain disappears. Reveal the retrospective labels, switch to the regression fixture and explain the loss. Inspect a simulated training round, disconnect a bank and retry. Return to the queue with the previous checkpoint intact.

## Build order and acceptance checks

| Step | Deliverable | Check before moving on |
|---|---|---|
| 1 | Vite, React and strict TypeScript shell, responsive sidebar, bank and role controls, hash routes and recovery screen | Refresh each route. Consortium mode has no case access. |
| 2 | Typed fixtures, reducer and pure selectors for rank, review budget, label availability, model versions and outcomes | Test all three banks, gain, tie, loss and equal scores. Keep labels away from ranking. |
| 3 | Investigation workspace with paired SVG ranks, cutoff, impact summary and a searchable queue | Changing K recalculates both lists. Search and review status only filter display. Selection is shared by chart and list. |
| 4 | Case inspection, model contributions, displaced case, simulated timeline, review actions, notes and history | Require a reason on final decisions. Escape and back return to the queue. Notes stay in memory and are scoped to a bank. |
| 5 | Federation view with protected-update diagram, manual steps, replay, pause, dropout and retry | A failed round retains the previous model. The pointer treatment stays optional and respects reduced motion. |
| 6 | Trends, disclosure rules, privacy inspector and audit trail | Suppressed, absent and zero values are distinct. A rejected field never logs its value. |
| 7 | Evidence screen and resettable walkthrough | Distinguish published dataset statistics, synthetic outcomes and unavailable measurements. Bundle all runtime assets locally. |
| 8 | Automated logic checks, browser walkthrough, accessibility and responsive checks, production build and usage guide | Verify a fresh desktop and phone session, no backend requests, no clipped controls and no invented model claims. Stop here. |

## Screen and code boundaries

- **Investigation** uses a stable bank, scenario and K. The local model and the last published candidate rank the same 30 fictional cases independently. A side panel exposes a single case at a time.
- **Network** owns round controls. **Patterns** explains flag-rate changes. **Privacy** shows the sharing boundary and event history. **Evidence** explains the ULB benchmark and why a simulated gain is illustrative.
- Keep ranking and state transitions in a dependency-free TypeScript module. Keep case records, simulated labels and operator summaries separate. Only approved aggregate summaries enter operator screens. Role switching demonstrates navigation, with no security guarantee in a browser bundle.
- Use React Router hash navigation, accessible native dialogs, Lucide icons, custom SVG charts and CSS tokens. Use Node’s test runner and a Playwright browser check. Include reproducible npm scripts and a lockfile.
- Desktop uses an ink rail, light workspace, teal collaborative lines, muted local lines and a rust displacement marker. Preserve readable text and directional labels without relying on color. Use a compact table equivalent on narrow displays. Keyboard focus, reduced motion and a reset path are part of the build.
- Evidex is a pointer reference only. Keep a replaceable halo on the network diagram pending a verified visual comparison. Do not reproduce the reference site’s branding or layout.

## Delivery

Push this plan before creating application source. Then commit the working frontend and test instructions to the same repository. Keep generated dependencies, build output and private data out of Git. The acceptance evidence will describe actual checks and remaining limitations. Any future backend work starts separately after the frontend milestone.
