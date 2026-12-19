# Accord | Collaborative fraud investigation

**PICT TechFiesta 2027 · FinTech FT-07 · Privacy-Preserving Collaborative Fraud Intelligence Network**  
Project plan · 19 December 2026 · Accord is a working name.

**Build the frontend first. Stop after Step 8.** The first deliverable is a browser-only, interactive investigation with clearly labelled simulated outcomes. Steps 9–13 specify how to prove the claims later. No server, database, model training, credentials, customer uploads or live payments in the first build.

## 1. What the team must prove

A fraud analyst has time to review ten alerts. If three institutions learn together, which frauds enter those ten slots, which cases get displaced, and what information leaves each institution?

Build the demo around that question. Keep the same transactions, review capacity and scoring window on screen while switching between local and collaborative models. Let the analyst inspect the difference, then open the exact record of what was shared. A worse result must be just as visible as an improvement.

The [official FT-07 brief](https://techfiesta.pict.edu/problem-statements#domain-fintech) opens under **FinTech → FT-07 → View brief**. The final prototype needs a working path from test input through computation to an investigation interface, with assumptions and limitations documented. A simulated UI is an intermediate milestone.

| Official capability, paraphrased | Frontend demonstration | Evidence required for the final prototype |
|---|---|---|
| Multiple institutions | Switch between three fictional banks and a consortium view | Disjoint data partitions and isolated client processes |
| Local detection | Inspect a bank’s baseline queue | Independently trained local models and held-out predictions |
| Protected exchange | Open a round’s outbound field list | Inspect the actual transport schema and test rejection of forbidden fields |
| Federated training | Step through enrollment, training, aggregation and distribution | Reproducible rounds with client participation and model versions |
| Patterns across banks | Inspect a trend supported by multiple banks | Aggregate support, time baseline and suppression tests |
| Measured privacy risk | Inspect exposure, cohort size and aborted rounds | Measured egress and disclosure limits with a stated threat model |
| Shared fraud model | Compare rankings under the same review budget | Global checkpoint scored locally on each bank’s held-out rows |
| Investigation interface | Review, annotate and resolve a case | Bank-scoped case history and access tests |

## 2. Design the investigation before coding

**Primary user** — a bank analyst who can see only their bank’s cases. **Secondary user** — a consortium operator who can inspect rounds and sufficiently large aggregate trends. In the frontend, the role switch previews screens. It provides no real access control.

### The first 60 seconds

1. Open directly on **Investigation queue** at Alder Bank. Show “Which cases changed?” above a compact comparison, with **Local**, **Collaborative** and **Changes** controls. Default to Changes.
2. Set the review budget to 10. Highlight a case that crossed the cutoff. Open it to see both ranks, the strongest local model contributions and the shared trend that may warrant review. Keep model evidence and contextual trends separate.
3. Select **Inspect round**. Follow the model update from three banks to the coordinator and back. Open **What left this bank?** to inspect the outbound fields.
4. Disconnect one simulated bank and retry. The configured three-bank minimum fails. Show why publishing stopped and keep the previous model active.
5. Return to the same case. Mark it **Needs review**, add a reason and view the audit entry. Reset restores the opening scenario.

### Visual direction

Use a quiet financial research workspace. A narrow ink navigation rail anchors a warm paper canvas. The central visual is a **paired rank chart** with a horizontal review cutoff. Each line connects one case’s local rank to its collaborative rank. Highlight the selected case, dim unchanged lines and directly label both endpoints. This chart should explain the product even in a static slide.

| Element | Implementation specification |
|---|---|
| Layout | At 1440 px use a 208 px rail, 32 px gutters and a 12-column workspace. Give the chart seven columns and the changed-case list five. Put the full queue below. Keep the budget control and selected bank visible. |
| Color | Canvas #F6F7F4, surfaces #FFFFFF, ink #14273A, muted text #526272, teal #00685D for collaborative, slate #465878 for local, rust #A33C22 for urgent. Pair color with text, symbols and line styles. |
| Type and spacing | Locally hosted Inter or system sans, tabular numerals, 30/36 px page title, 18/26 px section headings, 14/21 px table text. Use an 8 px spacing scale, thin rules and 10 px radii. |
| Motion | Animate rank changes for 220 ms only after interaction. Preserve selection and scroll position. Show one pulse per replay event on the federation diagram. No perpetual decorative motion. |
| Smaller screens | Collapse rail below 1100 px. Below 760 px stack chart and list, replace busy connecting lines with paired rank labels, and open details as a full page. Test 390, 768, 1366 and 1440 px. |
| Accessibility | Provide an equivalent sortable table, keyboard selection, visible focus, Escape to close, focus return, 44 px touch targets and a reduced-motion mode. Check normal text at 4.5:1 or better. |

**Mouse effect only** — [Evidex Cyber](https://evidexcyber.com/) is the sole pointer reference. Its live motion could not be verified. Keep the following as a replaceable approximation pending visual comparison. On the federation diagram only, try a soft teal halo following the pointer with slight easing. Use a single non-interactive overlay, CSS variables and one animation frame per update. Keep the native cursor, fade on exit and disable for touch, reduced motion and hidden tabs. Do not track or store pointer coordinates. Before sign-off compare shape, trail, lag and hover behavior against the reference. Do not borrow its layout, branding, copy or assets.

### Screen contracts

| Route | Key content and actions | Important edge case |
|---|---|---|
| /investigate | Bank, time window, budget, paired ranks, gained/lost slots, filterable queue and review status | Zero changes shows “Both models selected the same cases.” |
| /cases/:id | Rank history, score, model version, reason contributions, pattern context and disposition timeline | Unknown or out-of-scope case returns to the bank queue without details |
| /network | Three named client nodes, coordinator, round stepper, replay, disconnect, retry and update inspector | Aborted round never replaces the global model |
| /patterns | Current vs baseline rate, eligible cohort, participating bank count and trend history | Suppressed values display “Insufficient support”, never zero |
| /privacy | Allowed and rejected fields, measured or simulated counters, quorum policy, limitations and audit history | Missing instrumentation shows “Unknown” |
| /evidence | Dataset card, partition recipe, model comparison, run identifier, caveats and citations | Separate source facts, illustrative scenarios and measured results |

## 3. Real dataset and reproducible evidence

Use the [ULB Machine Learning Group credit card fraud dataset](https://www.kaggle.com/datasets/mlg-ulb/creditcardfraud), also catalogued as [OpenML 1597](https://www.openml.org/d/1597). It contains 284,807 European card transactions over two days in September 2013, with 492 fraud labels and 284,315 other transactions. Fraud prevalence is about 0.173%. A classifier predicting every case as legitimate would be about 99.83% accurate while catching no fraud.

**Use these real counts immediately** in the frontend dataset card. Keep the source URL and calculation visible. The source has elapsed seconds, amount, anonymized components V1–V28 and a binary Class label. It does not establish actual bank membership, shared customers, UPI activity or an Indian fraud ring. Never invent merchant names, locations, rupee amounts or semantic explanations for anonymous components. Keep the original amount units and use elapsed hours.

1. For the later experiment, obtain the source under its published terms. Record version, retrieval date, license, file digest, row count and label counts. Keep raw files outside public assets and version control. Check redistribution rights before publishing any derived samples.
2. Validate schema, finite values, labels and duplicate rows. Record duplicate counts. Keep exact duplicate feature rows together and exclude later cross-split repeats from evaluation. Report resulting sample sizes separately from source totals.
3. Sort by Time. Use the first 60% for training, next 20% for validation and final 20% for testing, moving boundaries so tied timestamps stay together. Freeze the split before fitting. Never use Class as an input.
4. Assign each duplicate group to one fictional client using a seeded draw, independent of labels. Start with Alder, Birch and Cedar at 50/30/20%. For a second experiment vary assignment probabilities by amount band to simulate different bank portfolios. Save the seed and manifest. Verify no overlap and report positives per split per client.
5. Keep a common feature definition across clients. Start with V1–V28 and log1p(Amount). Use Time for ordering. Fit any shared scaling on training-only aggregate statistics with the same protection policy. Retain natural test prevalence.
6. Export only permitted aggregate results for the consortium. Render individual cases from the corresponding bank’s local view. Treat sample rows for a public demo as fictional unless release is explicitly permitted.

## 4. Frontend build order

Suggested stack for the empty workspace — React, TypeScript, Vite, React Router, CSS modules with design tokens, accessible dialog primitives, SVG for both diagrams, Vitest and Playwright. Use one reducer and pure selectors for the replay. No remote dependency is needed at demo time.

### Step 1 — Establish the shell

- [ ] Create the Vite React TypeScript app. Add routes, navigation, font fallback and error boundaries. Use folders `src/features`, `src/data`, `src/components`, `src/styles` and `tests`.
- [ ] Add a persistent **Simulation** badge and a source legend. Label the dataset card **Published statistics**. Reserve **Measured run** for validated output with a run ID.
- [ ] Verify direct navigation, refresh, keyboard focus and the mobile menu before adding charts.

### Step 2 — Build a deterministic data layer

- [ ] Define the following types. Let components read through a local repository interface so future data sources can replace fixtures.

| Object | Required fields |
|---|---|
| Run | id, provenance, datasetVersion, splitId, seed, activeModelId, roundId |
| BankCase | bankId, caseId, elapsedSeconds, localScore, globalScore, contributions, status |
| EvaluationLabel | bankId, caseId, class, availableAt. Keep separate from scoring and the analyst queue |
| Round | id, phase, participants, minimumClients, modelBefore, modelAfter, outcome, reason |
| Pattern | window, band, baselineRate, currentRate, supportingBanks, supportState |
| AuditEvent | id, sequence, scope, action, result, reasonCode, runId |

- [ ] Create 30 fictional cases per bank with stable IDs and scores. Include a gain, a displacement, a tie, an unchanged queue and a failed round. Sort descending by score then ascending by ID. Derive all counts from records.
- [ ] Write a five-case unit test. Local order A B C D E, collaborative order C A B D E, budget 2, known fraud labels on A and C. Expect C gained, B displaced, one versus two true positives and precision rising from 50% to 100%. This is a test vector only.

### Step 3 — Implement the comparison

- [ ] Filter by bank and window first. Compute both top-K sets on the same eligible rows. Offer K of 5, 10 and 20, capped by available cases. Apply search and status filters to the displayed list after ranking.
- [ ] Show both ranks, movement and the cutoff. Connect hover, keyboard focus and selection across chart and list. Open a selected case with Enter. Use **Entered review** and **Left review** instead of implying guilt.
- [ ] Keep retrospective labels hidden until **Reveal evaluation**. Distinguish a change in rank from a confirmed additional fraud caught.

### Step 4 — Make investigation actionable

- [ ] Add the case panel and back navigation. Show signed contributions in model units. Call an uncalibrated output a score. Keep fictional explanations labelled.
- [ ] Support New → Needs review → Escalated or Dismissed. Require a reason for the last two. Append one audit event per action, prevent duplicate submission and keep state in memory. No payment is blocked.

### Step 5 — Build the federation replay

- [ ] Use fixed SVG positions with three bank nodes and one coordinator. Draw lines for model traffic only. Show a text equivalent of every step.
- [ ] Implement Ready → Train locally → Protect updates → Aggregate → Publish → Evaluate. Support next, pause, replay and reset. Bind model comparison to the last published version.
- [ ] Simulate one dropout. Show “2 of 3 banks available. Previous model retained.” Restore the bank and retry with a new round ID. Add the optional pointer layer last.

### Step 6 — Surface patterns and privacy

- [ ] Provide a pattern with sufficient support, one suppressed cohort and one missing baseline. Link an eligible case to its matching pattern and round.
- [ ] Show a side-by-side field inventory for “Stays at bank” and “Sent to coordinator”. Add a simulated forbidden-field rejection with field name only. Never log a rejected value.
- [ ] In operator mode remove case routes, notes, per-bank predictions and individual contributions. Clear selected case on bank or role switch.

### Step 7 — Add evidence and presentation mode

- [ ] Implement the real dataset card, experiment recipe, comparison table and clickable references. Each metric needs a denominator, window and provenance. Unmeasured values stay blank with an explanation.
- [ ] Bundle assets locally. Add reset and a fixed opening scenario. Include loading, empty, unavailable, insufficient data and retry states. Preserve the last valid result on errors.

### Step 8 — Test and stop

- [ ] Run type checks, unit tests, browser tests and production build. Test ties, no positives, K larger than queue, lost quorum, suppression, bank switching and reset.
- [ ] Complete the opening story with keyboard only and on a phone. Verify no clipped labels or hover-only actions. Test the built app with external internet disconnected.
- [ ] Inspect browser requests and build output for raw CSVs, labels in scoring inputs, external trackers and real customer information. Confirm all model outcomes remain labelled simulated.
- [ ] Capture queue, case, round and privacy screenshots for the pitch. Record remaining issues. **End the frontend milestone here.**

## 5. Later implementation only — working prototype

### Step 9 — Establish the local baseline

Run three isolated CPU clients and one coordinator on a laptop. Give each client only its partition. Start with logistic regression in PyTorch for inexpensive training and exact signed contributions in log-odds units. Train one local-only baseline per bank. Use the same initialization, features, fixed class weighting, optimizer and local training budget for the federated comparison. Select hyperparameters on validation data. Save configurations and seeds.

### Step 10 — Train and distribute a global model

Start with five rounds and one local epoch per round. Each bank loads the same checkpoint, trains on its own rows and prepares a bounded update. Use [FedAvg](https://proceedings.mlr.press/v54/mcmahan17a.html) with training-count weighting. Protect weighted updates and counts using [Flower SecAgg+](https://flower.ai/docs/examples/flower-secure-aggregation.html). Verify the library’s participant and reconstruction settings for the chosen cohort before enabling a run. Require all three clients for this demo. On failure discard the round and retain the last valid checkpoint.

Test aggregation on small known model vectors against the expected weighted mean within quantization tolerance. Send the resulting version back to each bank for local scoring. Keep the coordinator separate from bank-local case APIs. Authenticate clients and protect transport in a networked deployment. Never fall back silently to plaintext updates.

### Step 11 — Detect an emerging pattern

Use a fixed amount band and a frozen model version to compare a two-hour window with the preceding six hours. Set the high-score threshold on validation data. For each band, clients compute volume, number above threshold and a binary vote for a local rise. Securely aggregate these counters. Never send case IDs or row-level scores.

Initial demo rule — require all three clients, at least 30 observations per contributing bank in each window, at least two banks with a rising rate and a pooled rate at least twice baseline. If baseline is zero, report “No comparable baseline”. Suppress small groups and avoid arbitrary overlapping queries. Tune on validation only. Report a rise in model flags as a **candidate pattern**. Check later labels separately. The narrow historical dataset cannot establish persistent drift or reveal a coordinated criminal group.

### Step 12 — Measure what could be exposed

Assume a curious coordinator following the protocol. A single-machine demo does not protect against a compromised host or colluding participants. Federated learning alone offers no formal privacy guarantee. An aggregate or published model may still reveal information.

| Measure | How to collect and display it |
|---|---|
| Raw records transmitted | Inspect all outbound schemas before serialization, including telemetry and logs. Report observed row count and instrumented message coverage. Unknown coverage precludes a zero-exposure claim. |
| Individual update visibility | Confirm the coordinator receives protected contributions and recovers only the aggregate. Record the protocol configuration and test outcome. |
| Small-group risk | Report minimum released cohort size, suppressed groups / attempted groups and failed quorum attempts. Check that repeated filters cannot recover suppressed cells by subtraction. |
| Utility cost | Show bytes per round, round time, failures and detection changes at fixed review capacity. Keep privacy and performance measures separate. |

Use strict payload allowlists and reject unexpected fields before transmission. Test with a harmless dummy field. Verify audit logs contain no values from rejected messages. Keep notes local. If differential privacy is added later, define the protected unit, clipping, noise, sampling and cumulative accounting first. Follow [NIST SP 800-226](https://www.nist.gov/publications/guidelines-evaluating-differential-privacy-guarantees). Display no epsilon or privacy percentage without a justified calculation.

### Step 13 — Prove or disprove the benefit

1. Freeze local and global checkpoints before opening the test split. Evaluate both on exactly the same eligible rows per bank. Report each bank and the combined totals, including any bank whose performance declined.
2. Use average precision for ranking quality and recall at a fixed review budget for operational value. For the full experiment preselect the top 1% per bank, rounded up. Keep the small demo’s K control separate. Show precision at K, false positives, frauds newly caught and frauds lost. Recall is undefined when no positives exist.
3. Calculate net additional frauds as confirmed frauds entering the queue minus confirmed frauds displaced. Report recall differences in percentage points. Use aggregate confusion counts for pooled precision and recall. Report mean per-bank average precision separately. Do not send predictions to the coordinator to compute a pooled curve.
4. Repeat with at least three predetermined seeds and both partition strategies. Show variation and positive counts. If collaboration underperforms, show the result and investigate data imbalance, threshold choice and differing portfolios. Avoid selecting only a favorable run.
5. Connect the UI to versioned results. Mark a run as measured only when its manifest, model versions, test counts, privacy checks and provenance are present. Demonstrate a fresh round, a local re-score, a protected aggregate trend and a failed round. Keep replay mode available and clearly identified.

## 6. Pitch and handoff

The [official guidelines and PPT template](https://techfiesta.pict.edu/guidelines) list **20 December 2026** as the tentative nomination and idea/PPT deadline. Check the portal for revisions. The team leader should verify details before submitting. Credit core open-source components in both submission and slides.

| Online presentation | Show |
|---|---|
| 0–1 min | One analyst, ten review slots and a missed case |
| 1–3 min | Same cases, different rankings, one gain and one displacement |
| 3–5 min | Three institutions, local training, protected aggregation and global scoring |
| 5–7 min | Inspect outbound fields, then demonstrate the quorum failure |
| 7–9 min | Real dataset facts, comparison protocol, measured results if available and limitations |
| 9–10 min | Feasibility, deployment boundaries and next experiment with longer multi-bank data |

Reserve the separate five minutes for questions. Prepare answers on simulated bank identities, why accuracy misleads, what the coordinator learns, what happens on dropout and whether collaboration helps each bank. The distinctive contribution is the ability to audit both **who gained a review slot** and **what information was exchanged** in the same investigation.

**Scope cuts if time is short** — keep the rank comparison, case review, training replay, privacy inspector and evidence card. Fold patterns into the case panel. Defer 3D scenes, chat assistants, extra themes, live payment integration and elaborate onboarding.
