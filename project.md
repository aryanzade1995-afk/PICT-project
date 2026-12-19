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

### Proposed solution and design rationale

**Accord lets a bank test a shared fraud model alongside its own before changing a single review decision.** The bank runs both models on the same local transactions. The analyst sees who entered the queue, who lost a place and how the decision turned out once labels arrived. A separate consortium view reports whether similar activity is rising across institutions. Every result links to the model version and the sharing policy in effect at that time.

The hard part of FT-07 is that a bank may have too few examples of a rare behavior to learn it well, while the other banks cannot hand over their examples. Three different questions require three different kinds of evidence.

| Question | Computation | What the analyst may conclude |
|---|---|---|
| Could other banks’ experience change today’s priorities? | Train a shared model on protected updates, score the bank’s own cases twice and compare ranks | A particular case crossed the local review cutoff |
| Is the behavior becoming more common elsewhere? | Compare fixed-window rates across eligible banks using protected counts | Several banks saw a similar change in model flags |
| Was the changed decision useful? | Wait for labels, then count both gained and displaced frauds at identical capacity | How many additional confirmed cases the same team could have reviewed |

**Why these mechanisms belong together.** A shared model can learn from earlier examples across banks. It cannot tell the operator that a change is happening this hour. Windowed counts can reveal a rise, but cannot select a specific local case. Delayed outcomes test whether either signal deserved attention. Keep the pattern badge informational in the first experiment. Adding it to the score would count related evidence twice and obscure the effect of federation.

### A complete investigation in one example

Use this **fictional, deliberately fraud-rich regression fixture** for the opening demo. It contains 30 Alder transactions, a review limit of 10 and three fraud labels. It illustrates the arithmetic. The historical benchmark has a very different prevalence.

1. **Freeze the queue.** Order A01 through A30 by local rank. The collaborative order moves A14 to fourth and shifts A04 through A13 down one place. All other positions stay fixed. A14 enters the top ten and A10 leaves.
2. **Inspect A14.** Display “14 → 4 · entered review” next to “A10 moved to 11”. Expand a score breakdown for each model on the same transformed inputs. The bank sees its own case only. No claim is made that another bank saw this person.
3. **Inspect context.** Link to the last completed eligible window for A14’s amount band. Show the frozen model version, volume floor and network trend. If the window closed after A14 was scored, label the trend retrospective and exclude it from that decision.
4. **Reveal outcomes.** For the teaching fixture, A03, A14 and A22 are frauds. A03 was caught by both, A14 by the collaborative model alone and A22 by neither. The displaced A10 was legitimate.

| Same 30 rows, same 10 slots | Local | Collaborative | Change |
|---|---:|---:|---:|
| Fraud cases reviewed | 1 | 2 | +1 |
| Legitimate cases reviewed | 9 | 8 | −1 |
| Fraud cases missed | 2 | 1 | −1 |
| Precision at 10 | 10% | 20% | +10 percentage points |
| Recall at 10 | 33.3% | 66.7% | +33.3 percentage points, rounded from exact fractions |

**Let a judge challenge the conclusion.** Change K to 20 and both queues catch A03 and A14. The benefit disappears. Load a second predefined scenario with frauds A03, A10 and A22. At K = 10 the collaborative model now loses one fraud. Show that regression in the same layout. Keep the scenario selector separate from measured runs and never let a user rewrite real evaluation labels.

### What travels through the system

```mermaid
flowchart TD
    A["Bank A · local training"] -->|Masked update| S["Secure aggregation"]
    B["Bank B · local training"] -->|Masked update| S
    C["Bank C · local training"] -->|Masked update| S
    S --> Q{"Round accepted?"}
    Q -->|Yes| G["Versioned global model"]
    Q -->|No| P["Keep prior model"]
    G --> L["Score inside each bank"]
    P --> L
    L --> I["Compare local queues"]
    L --> T["Aggregate eligible trend counts"]
    T --> O["Consortium trend view"]
    I --> E["Evaluate after labels arrive"]
```

| Boundary | Data allowed across it | Data retained locally |
|---|---|---|
| Coordinator to clients | Round ID, frozen feature specification, checkpoint, policy version and deadline | Local queue, prior decisions and bank-specific evaluation |
| Clients to training coordinator | Required protocol messages and masked weighted model contributions | Raw events, labels, individual gradients, unmasked local weights and example-level losses |
| Clients to trend service | Fixed window and band identifiers, protected eligibility votes, then protected counters for eligible cells | Exact amounts, event times, per-case flags and local vote details |
| Bank application to analyst | Only that bank’s authorized cases, model explanations and decisions | Other banks’ records remain inaccessible |
| Consortium to participating banks | Approved trend summaries and model version | No shared case search or cross-bank customer identifier |

The coordinator can observe participation, timing, payload size and released aggregates. Show this under **What remains visible**. For a measured prototype, place a bank’s data and API in its own process with scoped credentials. A single browser loading all three case files and hiding rows with CSS cannot demonstrate isolation.

### Alternatives considered

| Option | Benefit | Decision for this prototype |
|---|---|---|
| Central transaction warehouse | Easy model fitting and debugging | Exclude it because the brief requires sensitive transactions to stay local |
| Share only counts or rules | Cheap way to flag a common spike | Use it for context. The brief also requires federated training and a shared model |
| Share customer or merchant identifiers to build a graph | Could link connected entities with suitable data and permissions | Exclude it. The chosen source has no reliable linkage fields |
| Train a complex neural network first | Could capture nonlinear interactions | Start with logistic regression so contributions and aggregation can be checked end to end. Revisit complexity after measuring missed cases |
| Automatically replace every bank’s detector | Simplifies rollout | Run in parallel first. Each bank can retain its incumbent if the candidate hurts its validation results |

### Research that shaped the design

- [BIS Project Aurora](https://www.bis.org/publications/project-aurora-power-data-technology-and-collaboration-combat-money-laundering-across-institutions-and-borders) studied collaborative analysis on synthetic payments for money laundering. It motivates testing collaboration against isolated analysis. Its results do not predict card-fraud performance here.
- [Carcillo et al., Streaming Active Learning Strategies](https://arxiv.org/abs/1804.07481) describe limited investigator capacity and selective feedback. This motivates the fixed review budget. The ULB data supports transaction-level evaluation only, so do not report unique victims or cards protected.
- [Karimireddy et al., SCAFFOLD](https://proceedings.mlr.press/v119/karimireddy20a.html) explain why heterogeneous clients can cause local updates to drift. This motivates the portfolio-skew experiment and per-bank regression check.
- [Bonawitz et al., Practical Secure Aggregation](https://research.google/pubs/practical-secure-aggregation-for-privacy-preserving-machine-learning/) explain how a server can recover a sum while protecting individual contributions. The protocol does not settle what a released result might reveal. Test the release policy separately.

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
| /patterns | Current vs baseline rate, eligible cohort, support category and trend history | Suppressed values display “Insufficient support”, never zero |
| /privacy | Allowed and rejected fields, measured or simulated counters, quorum policy, limitations and audit history | Missing instrumentation shows “Unknown” |
| /evidence | Dataset card, partition recipe, model comparison, run identifier, caveats and citations | Separate source facts, illustrative scenarios and measured results |

## 3. Real dataset and reproducible evidence

Use the [ULB Machine Learning Group credit card fraud dataset](https://www.kaggle.com/datasets/mlg-ulb/creditcardfraud), also catalogued as [OpenML 1597](https://www.openml.org/d/1597). It contains 284,807 European card transactions over two days in September 2013, with 492 fraud labels and 284,315 other transactions. Fraud prevalence is about 0.173%. A classifier predicting every case as legitimate would be about 99.83% accurate while catching no fraud.

**Use these real counts immediately** in the frontend dataset card. Keep the source URL and calculation visible. The source has elapsed seconds, amount, anonymized components V1–V28 and a binary Class label. It does not establish actual bank membership, shared customers, UPI activity or an Indian fraud ring. Never invent merchant names, locations, rupee amounts or semantic explanations for anonymous components. Keep the original amount units and use elapsed hours.

1. For the later experiment, obtain the source under its published terms. Record version, retrieval date, license, file digest, row count and label counts. Keep raw files outside public assets and version control. Check redistribution rights before publishing any derived samples.
2. Validate schema, finite values, labels and duplicate rows. Record duplicate counts. Keep exact duplicate feature rows together and exclude later cross-split repeats from evaluation. Report resulting sample sizes separately from source totals.
3. Sort by Time. Use the first 60% for training, next 20% for validation and final 20% for testing, moving boundaries so tied timestamps stay together. Freeze the split before fitting. Never use Class as an input.
4. Assign each duplicate group to one fictional client using a seeded draw, independent of labels. Start with Alder, Birch and Cedar at 50/30/20%. For a second experiment vary assignment probabilities by amount band to simulate different bank portfolios. Save the seed and manifest. Verify no overlap and report positives per split per client.
5. Keep a common feature definition across clients. Start with V1–V28 and log1p(Amount). Use Time for ordering. For the primary comparison, use the fixed mapping without any additional pooled scaling so the local baseline stays independent. Any later shared scaling must use protected training-only statistics and be reported separately. Retain natural test prevalence.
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
| Pattern | window, band, baselineRate, currentRate, supportCategory, supportState |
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

- [ ] Use fixed SVG positions with three bank nodes and one coordinator. Draw lines for model traffic only. Show a text equivalent of every step. Distinguish publishing a shared candidate from activating it at a bank.
- [ ] Implement Ready → Train locally → Protect updates → Aggregate → Publish → Evaluate. Support next, pause, replay and reset. Bind model comparison to the last published version.
- [ ] Simulate one dropout. Show “2 of 3 banks available. Previous model retained.” Restore the bank and retry with a new round ID. Add the optional pointer layer last.

### Step 6 — Surface patterns and privacy

- [ ] Provide a pattern with sufficient support, one suppressed cohort and one missing baseline. Link an eligible case to its matching pattern and round.
- [ ] Show a side-by-side field inventory for “Stays at bank” and “Sent to coordinator”. Add a simulated forbidden-field rejection with field name only. Never log a rejected value.
- [ ] In operator mode remove case routes, notes, per-bank predictions and individual contributions. Clear selected case on bank or role switch.

### Step 7 — Add evidence and presentation mode

- [ ] Implement the real dataset card, experiment recipe, comparison table and clickable references. Each metric needs a denominator, window and provenance. Unmeasured values stay blank with an explanation.
- [ ] Bundle assets locally. Add reset and a fixed opening scenario. Include loading, empty, unavailable, insufficient data and retry states. Preserve the last valid result on errors.

- [ ] For the guided scenario, add **Show displaced case** and **Change budget** actions. Put a small timeline under the chart with markers for scoring time, trend publication and label availability. Disable outcome reveal before the simulated label time. The screen must still explain why a slot changed when a trend is suppressed.

### Step 8 — Test and stop

- [ ] Run type checks, unit tests, browser tests and production build. Test ties, no positives, K larger than queue, lost quorum, suppression, bank switching and reset.
- [ ] Complete the opening story with keyboard only and on a phone. Verify no clipped labels or hover-only actions. Test the built app with external internet disconnected.
- [ ] Inspect browser requests and build output for raw CSVs, labels in scoring inputs, external trackers and real customer information. Confirm all model outcomes remain labelled simulated.
- [ ] Capture queue, case, round and privacy screenshots for the pitch. Record remaining issues. **End the frontend milestone here.**

## 5. Later implementation only — working prototype

### Step 9 — Establish the local baseline

Run three isolated CPU clients and one coordinator on a laptop. Give each client only its partition. Start with logistic regression in PyTorch for inexpensive training and exact signed contributions in log-odds units. Train one local-only baseline per bank. Use the same initialization, fixed feature transformation, fixed class weighting, optimizer and local training budget for the federated comparison. Select hyperparameters on validation data. Save configurations and seeds.

For explanations, save the intercept and each signed term wⱼ × xⱼ for the same feature vector x. The intercept plus all terms must equal the raw logit. For a changed score, show the largest terms of (w_global − w_local) × x plus the intercept difference and a residual for hidden terms. Reconcile against the logit difference. A rank can change because other transactions moved, even if this case’s score stayed fixed. Never claim that a coefficient reveals which bank taught the model a behavior.

### Step 10 — Train and distribute a global model

Start with five rounds and one local epoch per round. Each bank loads the same checkpoint, trains on its own rows and prepares a bounded update. Use [FedAvg](https://proceedings.mlr.press/v54/mcmahan17a.html) with training-count weighting. Protect weighted updates and counts using [Flower SecAgg+](https://flower.ai/docs/examples/flower-secure-aggregation.html). Verify the library’s participant and reconstruction settings for the chosen cohort before enabling a run. Require all three clients for this demo. On failure discard the round and retain the last valid checkpoint.

For client i, let nᵢ be its training count and Δᵢ its local change from the common checkpoint. The intended update is the sum of nᵢ × Δᵢ divided by the sum of nᵢ. Apply weighting exactly once. For a one-coordinate dummy example, counts 50, 30 and 20 with changes +0.10, −0.04 and +0.02 yield +0.042. A starting coefficient of 0.200 becomes 0.242. Verify that the implementation aggregates either full model parameters or deltas consistently. Do not add a full checkpoint twice.

Read the [Flower workflow settings](https://flower.ai/docs/framework/ref-api/flwr.server.workflow.SecAggPlusWorkflow.html) for the pinned version. Set an appropriate public weight bound for this dataset. The documented default of 1,000 is below expected client training counts. Record quantization, clipping and tolerated numerical error. Treat secure trend counters as a separate sum operation with integer tests. The model-weighted averaging path is unsuitable for raw vote counts.

Test aggregation on small known model vectors against the expected weighted mean within quantization tolerance. Send the resulting version back to each bank for local scoring. Keep the coordinator separate from bank-local case APIs. Authenticate clients and protect transport in a networked deployment. Never fall back silently to plaintext updates.

### Step 11 — Detect an emerging pattern

Use a fixed amount band and a frozen model version to compare a two-hour window with the preceding six hours. Set the high-score threshold on validation data. For each band, clients compute volume, number above threshold and a binary vote for a local rise. Securely aggregate these counters. Never send case IDs or row-level scores.

Initial demo rule — require all three clients, at least 30 observations per contributing bank in each window, at least two banks with a rising rate and a pooled rate at least twice baseline. If baseline is zero, report “No comparable baseline”. Suppress small groups and avoid arbitrary overlapping queries. Tune on validation only. Report a rise in model flags as a **candidate pattern**. Check later labels separately. The narrow historical dataset cannot establish persistent drift or reveal a coordinated criminal group.

#### Worked trend calculation

Use fixed two-hour buckets aligned to elapsed hour zero. A completed bucket is compared with the preceding three buckets. Freeze bands before evaluation, for example [0, 10), [10, 100) and [100, infinity) in dataset units. Freeze the global checkpoint and a single score cutoff chosen on validation. Re-score both periods with that checkpoint when versions change. Count flags above the fixed cutoff, independently of the queue budget. A fixed top 1% queue would mechanically keep the alert fraction near 1%.

The following numbers are a **synthetic unit test** for the protected computation. Only the pooled result is eligible for the operator screen. The three local rows are for test authors.

| Client | Previous six hours | Last two hours | Local rate rose? |
|---|---:|---:|---|
| Alder | 30 / 3,000 = 1% | 30 / 1,000 = 3% | Yes |
| Birch | 18 / 1,800 = 1% | 15 / 600 = 2.5% | Yes |
| Cedar | 12 / 1,200 = 1% | 5 / 400 = 1.25% | Yes |
| Pooled flags / observations | 60 / 6,000 = 1% | 50 / 2,000 = 2.5% | 2.5× baseline |

Raw flags fell from 60 to 50 while the rate rose. Compare sums of flags divided by sums of observations. Do not average the three percentages. Show “Flag rate rose from 1% to 2.5% across eligible banks. Awaiting outcomes.” Do not say that fraud rose by 150%.

**Release in two passes.** First securely sum an eligibility bit from each bank. Require the full cohort and minimum volume in both periods at every bank. If any bank is ineligible, stop before collecting the counts. Otherwise securely sum current and prior volumes, flags and rise votes. Apply the rule at the coordinator. Publish only a rounded eligible trend and a support category such as “multiple banks”. With three banks, an exact unanimous vote reveals each vote. Even the coordinator learns aggregate votes, so document that residual risk. Keep query windows fixed, cache one result per version and cell, and disallow arbitrary filters. These measures limit disclosure without guaranteeing anonymity.

Test three controls. Double transaction volumes and flags together and expect no rate change. Concentrate a surge in one bank and expect the multi-bank rule to fail. Reduce any participating bank to 29 observations and expect suppression. If the historical test window yields too few eligible periods, report that limitation and keep injected spikes in a separate synthetic replay.

**Assess the trend detector independently.** Once labels arrive, compare the pooled confirmed fraud rates for the same eligible periods. Report alerts issued, alerts followed by a label-confirmed rate increase, eligible increases missed and suppressed windows. Show counts with denominators. Flag overlapping baselines and tiny positive counts as limitations. A two-day dataset is too short to establish recurring seasonality or reliable early warning.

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

#### How to decide whether the network helped

Use seeds 17, 29 and 43. Keep each split, feature transform and evaluation window identical within a paired run. Freeze the primary comparison before reading test labels. The table below is the experiment plan, not a result.

| Experiment | Hold fixed | Change | Question |
|---|---|---|---|
| Local vs protected FedAvg | Rows, K, initial weights, feature mapping and total local epochs | Whether banks collaborate | Does sharing improve confirmed fraud capture at fixed effort? |
| Random vs skewed client assignment | Source, time boundaries and training recipe | Client mix by amount band | Does a smaller or different bank lose out? |
| Weighted sum vs protected sum on dummy vectors | Inputs and weights | Aggregation protocol | Does the protected calculation meet numerical tolerance? |
| Current round vs lost participant | Prior checkpoint and policy | One client drops before completion | Does the system retain the known version and suppress incomplete outputs? |
| With vs without trend context | Scores, ranks and review budget | Visibility of context only | Can analysts explain the alert more quickly without changing the ranking? |

For the skewed experiment, choose Alder/Birch/Cedar with probabilities 70/20/10% for the lowest band, 40/40/20% for the middle band and 20/30/50% for the highest. Keep duplicates together. These are test settings, not observed bank portfolios. For the last experiment, time consenting demo users on matched scenarios and alternate presentation order. Leave it unmeasured if there is no user study.

**Evidence screen.** Show the source revision, split, seed, model IDs, K and label coverage. For each bank display eligible rows, positives, local hits, collaborative hits, gains, losses and average precision. In the bank view, include a paired count of frauds found by both, local only, collaborative only and neither. Their sum must equal the known positive count. The operator receives only permitted pooled figures via protected counters. Use the individual bank views for detailed comparisons. [Precision–recall guidance](https://scikit-learn.org/stable/auto_examples/model_selection/plot_precision_recall.html) explains why these metrics suit severe class imbalance.

**Decision rule.** Treat the global checkpoint as a candidate. On validation, retain a bank’s incumbent if the candidate catches fewer frauds at the same budget, if labels are insufficient or if any privacy check fails. Record that choice before running the test. Report the original local-versus-global comparison for every bank even where the candidate was rejected. Report any fallback policy as a separate third result. A positive total with one harmed bank is a mixed result. A tie is inconclusive about improvement. Never describe variability across three seeds as a confidence interval.

**What would invalidate the demo?** Stop publishing measured claims if the same rows appear on both sides of a split, a future label changes a score, a rejected round changes the active version, any case crosses bank boundaries, or the evidence view cannot reproduce its totals from the run manifest. Prioritize fixing the failed check over adding visuals.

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
