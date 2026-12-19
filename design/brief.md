# Accord / FT-07 jury website
## Design direction
An intelligence briefing, not a generic dashboard. Give the jury a concrete payment trail first and a clear route into the privacy experiment. Maintain an original visual identity.

Palette: ink #08131F; panel #101F2C; slate #A4B5C4; paper #F3F7FA; teal #5CE5CF; coral #FF8C7C. Coral is reserved for the simulated money path. The light theme maps these tokens to accessible equivalents. No ornamental gradients, glows or stock imagery.
Type: self-hosted Geist variable font (SIL OFL), strong headings and compact metadata, tabular numerals; system sans fallback. Body columns target 65–75 characters. Clear focus outlines and links.
## Wireframe
- Header: Accord wordmark, Home / Demo / Data & sources, theme toggle. No real bank login.
- Home: left statement, source-backed complaint number and primary action; right wide 3D trail with Bank A perspective selector and play/pause, immediate scene legend. Follow with complaint chart, separated reported bank figures and payments context. Recovery section; evidence of sharing with independent charts; policy and gap; proposed design; demo CTA and brief impact caveat.
- Demo: visibility map, federated round (five fictional clients around an aggregator), phase sequence and controls, epsilon selection with visibly labelled placeholder metrics, results table at fixed FPR. No raw transaction particles in federation. 
- Data & sources: approved fact registry, verification gap list without displaying unverified values, dataset plan with licence checks, source dates and definitions.
## Motion
One ambient trail, motion under explicit playback, gentle pointer response, no section entrance effects. Reduced motion and unsupported WebGL render a static vector map with equivalent controls. Pause when document or canvas out of view. 
## Critique
Previous dashboard-heavy overview made the rationale difficult to discover. The briefing replaces it as the main entrypoint; layout uses editorial spacing, thin rules and one clear canvas rather than an array of identical rounded cards. Make each metric explicitly sourced; do not combine data measures. Keep visual story purposeful, support 360px without horizontal overflow, and retain readable text even with WebGL disabled.
