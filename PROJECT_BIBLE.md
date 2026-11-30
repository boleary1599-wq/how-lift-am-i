# HOW LIFT AM I? — Project Bible checkpoint
30 November 2026

## Approved editorial rules
SAMPLE! = reuse of recorded audio; INTERPOLATION! = deliberate acknowledged recreation; neither receives a lift score. LIFT! = specific musical resemblance worth investigating, not proof of copying. Retrospective credits do not disqualify a lift. Investigate vocal melody first, instrumental melody second, chord progression third, then rhythm, structure, arrangement, production. Identify exact passages, notes/intervals, contour, rhythm, voicings, bass movement and differences as appropriate. Distinctiveness matters. Multiple lift types may have separate scores.
G coincidence?; 1 whiff; 2 little lift; 3 big lift; 4 heavy lift; 5 absolute steal (editorial magnitude, not legal finding). Confidence separate. CAUGHT! only for documented dispute outcomes, ADMITTED! for documented acknowledgment, SUSPECTED! for unconfirmed borrowing. Cite evidence; do not infer intent.
## Display
Investigated song big; strongest verdict biggest; source big; precise explanation prominent; secondary lifts smaller; lineage compact. Dotted links unverified; thickness magnitude. Propeller-inspired collage direction preferred but final aesthetic not approved. Avoid fake aging.
## Listening
Target one-click A/B passage playback, optional independent pitch and tempo matching, no paid subscriptions or manual uploads. Not implemented.
## Calibration
Prioritize M.O.R., Whatever, Shakermaker, Connection, My Sweet Lord, Ghostbusters. Samples such as Ice Ice Baby and Bitter Sweet Symphony are separate classification examples. All unverified case ratings provisional; no invented measurements or citations.
## Current checkpoint
Static archive only; automatic research and matched audio unavailable. Master index lookup returned no Lift entry; this repository checkpoint is a new record, not a recovered original Bible.

## Universal song investigation — mandatory
Any song and artist must be accepted, not merely archive matches. Resolve recording identity, research candidate sources, apply melody-first taxonomy, cite evidence, show primary/secondary lifts and lineage, or report insufficient evidence. Archive is a cache/calibration set, not the engine. Never fabricate matches. Next calibration: M.O.R., Whatever, Shakermaker. Automatic research requires a real backend or user-mediated research workflow; no paid subscriptions.

## Universal input pilot
Unknown songs now generate an external ChatGPT research prompt with the approved taxonomy. This is a user-mediated handoff, not an integrated engine; query URL behavior and browser flow require testing. Existing archive preserved. Next: validate handoff and research three calibration cases.

## Structured results pilot
Research handoff requests JSON: title, artist, verdict, primary, secondary, lineage; lift entries include title, artist, type, rating, explanation, confidence, source. Paste into website importer; rendered as text with HTTP(S) evidence links. Repository readback verified; browser end-to-end test pending. Manual transfer only, no automatic backend, no independent evidence verification. Next: test real research result and improve hierarchy.

## Failed handoff replaced
User rejected beige design and manual JSON workflow. Removed both external handoff and importer. In-page Wikipedia search experiment retrieves candidate source snippets only, not verified lifts. No acoustic engine. Simplified interim styling, not approved final design. Repository readback verified; browser/API test pending.

## Search interface
Separate song title (required) and artist (optional) fields. Combine nonempty values for public research search.

## Fool’s Day calibration
2010 review https://misspeakmusic.wordpress.com/2010/04/21/blur-fools-day/ suggests Cutting Crew harmonic resemblance. Owner suggests Squeeze rhythmic comparison. Neither verified acoustically; no score or lineage established. In-page searchable case added; generic public search remains leads only. Script syntax checked, browser untested.

## 30 November 2026 — Blind research checkpoint (research-only, not engine validation)

Independent research case selected without project-owner suggested source: **Elastica — Connection**. Public searches independently surfaced **Wire — Three Girl Rhumba** as the principal candidate. The identified feature is the short instrumental riff at the opening of Connection, played on synth and subsequently guitar, corresponding to Wire's guitar riff (not a demonstrated vocal-melody lift). Independent criticism identifies the same passage: https://pitchfork.com/reviews/albums/elastica-elastica/ and https://stereogum.com/1787600/elastica-turns-20/reviews/the-anniversary ; the contemporary dispute and out-of-court settlement are described at https://time.com/archive/6742085/music-the-empress-strikes-back/ . An account of Frischmann's retrospective acknowledgment appears at https://albumism.com/features/elastica-eponymous-debut-album-anniversary . Source assertions differ in precision; exact pitches, interval sequence, passage boundaries, transposition, tempo and aligned audio have NOT been verified. No numeric lift rating assigned. CAUGHT! is supported as a documented publishing dispute/settlement, not a court verdict. ADMITTED! needs primary quote verification before display.

**Test result:** manual public-source discovery found a significant known match; the live website did not discover it. This is a positive research-protocol check, *not* a successful automated engine test or a strictly blind acoustic test. Songs with no documented public discussion will be harder; do not generalize this result.

**Code review:** Existing index.html has three successive, conflicting CSS layers including the rejected beige design; a fixed Under the Westway panel with a provisional score and broad weak resemblance claims; fixed Fool's Day output; and generic Wikipedia text search for unknown tracks. No MusicBrainz integration, acoustic comparison, one-click audio alignment, or independently derived verdict. Static source inspected; live browser not yet validated.

**Next small engineering gate:** introduce MusicBrainz title/artist identity-resolution to existing search path, distinct from evidence discovery, and explicitly label the result as metadata only. Maintain no paid APIs and no manual transfers. Verify browser CORS and actual results. Then investigate another owner-blind song where sources are less obvious. MusicBrainz documentation: https://musicbrainz.org/doc/MusicBrainz_API and rate guidance https://musicbrainz.org/doc/MusicBrainz_API/Rate_Limiting (average 1 request/second). Do not present recording metadata as evidence of a lift.

## MusicBrainz identity pilot — 30 November 2026
Existing index.html now queries MusicBrainz recording search with required title and optional artist, shows up to eight recording candidates with artist and first release date, and permits selecting a candidate for a renewed search. Metadata is explicitly not lift evidence. Requests have timeout and a minimum 1.1-second spacing; failures fall back to entered text and existing Wikipedia research. Fool's Day case preserved. Initial escaping defect corrected in follow-up commit 72a79fac32b79786dad3a0b104abe020463db566. Exact repository readback verified; JavaScript runtime and live browser/CORS not yet verified. Candidate selection currently resubmits a title/artist search, not an MBID-specific investigation. Next: live browser test including ambiguous title, no match, network failure and Fool's Day. No acoustic engine or paid API added.

## 30 November 2026 — Gloria test failure and repair

User browser screenshot showed the artist field populated with Patti Smith although the intended blind test was title-only Gloria; likely browser autofill, not a project-provided default. Search output was generic Wikipedia matches and MusicBrainz status only said lookup unavailable. User correctly rejected the result.

**Repair committed:** index.html now disables form/input autocomplete, removes the unrelated static Under the Westway case panel and conflicting beige CSS layers, and uses the navy/cream/orange visual palette. Removed generic Wikipedia snippet search entirely. MusicBrainz errors now surface as explicit metadata-service failures; no fallback is represented as research evidence. Successful identity search displays recording candidates and release dates; exact MBID link is provided. Research links are explicit, topic-specific routes for published comparisons, vocal melody, riffs, harmony, and sample/interpolation claims. UI states that these are research routes, not detected lifts, and assigns no automatic score. No paid services.

Commit: 12775b93aa2c04b9657742cbde372e54dcd2616b. Full index.html repository readback exact-match verified. Live browser testing still required: check title-only Gloria with autofill disabled, MusicBrainz response/CORS, artist-filtered and ambiguous results, no-match, API failure, candidate selection, and mobile layout. This remains an identity + research-navigation prototype, not a musical detective or acoustic analysis engine.

## Follow-up after second failed browser test — 30 November 2026

Second screenshot still showed the prior beige/Wikipedia interface and artist field populated as “Them”. This is inconsistent with current raw main branch source, which had the revised dark palette and no Wikipedia endpoint. GitHub Pages deployment workflow run for prior Bible commit e66e9ad9fdaaaffd638962b704b2d440249d1fca reported success, but the user's browser screenshot did not reflect the new source. Treat as stale/cached or deployment-path discrepancy until browser verifies cache-busted URL. Do not claim live deployment visually verified.

MusicBrainz integration removed from browser code. Its API requires an app-specific meaningful User-Agent and strict one request/second; browsers do not permit JavaScript to set the User-Agent header. This was a poor fit for a static GitHub Pages-only app. Replaced with Apple's public iTunes Search API (free, no key; official search endpoint and song entity) for recording identity only. Apple docs: https://performance-partners.apple.com/search-api . It returns track/artist/album/release metadata and store links; this is NOT evidence of borrowing. Existing research links remain explicitly labelled as research routes, not discoveries.

Latest code commit: 13c26ccb891887e473fa597a823cb3968ed9aed1. Exact index.html readback verified; one style block remains. Need inspect GitHub Pages workflow for this commit and test live with cache-busting. Search endpoint may be unavailable in embedded browser due CORS; if so test JSONP callback supported by Apple's API before deciding no-go. Artist field populated in screenshot may be browser autofill or user input; no claim made either way. The form has autocomplete=off; user must verify blank input visually.

Next: verify actual deployment URL with cache-busting query, Apple API CORS/JSONP, title-only Gloria candidate list and exact selection. Improve ranking: exact track-title match first; if artist supplied, exact artist match first; do not assume a first result is correct. No acoustic analysis or lift verdict exists.

## Gloria lookup implementation refinement — 30 November 2026

Apple Search API now uses documented JSONP callback mode (Apple explicitly recommends dynamic script tags for cross-site requests), avoiding dependence on browser fetch/CORS behavior. Query is constrained to media=music, entity=song, country=JP, lang=ja_jp, limit=50. Results are ranked with exact normalized track-title match first and exact artist match when supplied. User must deliberately choose a recording; the first result is no longer silently selected. Optional artist field is readonly until user focuses it, has a non-autofill name, and is cleared at startup to prevent the browser's unwanted “Them” autofill seen in screenshots. JSONP has 15-second timeout and script cleanup. This is identity metadata only, not lift evidence.

Commits: fba74c9e78cca2c8deaa3887d2941cc2a32a63fc (JSONP, ranking, deliberate selection); d5de1a434de2a031d0b16761b8f48030a60e8812 (autofill prevention). Exact file readbacks verified. Apple docs confirm JSONP callback support and cross-site script-tag method: https://performance-partners.apple.com/search-api . Live API response and browser test still not verified from this environment. Deployment run should be checked before asking for next user test.

## Critical startup defect found and fixed — 30 November 2026

A static JavaScript syntax check of the JSONP implementation found an invalid literal backslash-n inserted between the script variable declaration and artist-field initialization. This would prevent the entire application script from executing. Corrected to a real line break in commit 551569ef33cda70c825bf971cccdb26ba6fe7d07. Re-fetched index.html and verified exact content; extracted inline JavaScript passes JavaScript parser syntax check. This is code-level verification only, not proof of Apple JSONP callback behavior or live browser operation. Do not ask user to test until latest Pages deployment succeeds.

## Further correction — 30 November 2026

Pages workflow for commit 1038c2ffaa5e143d4d975bbb38b3cd4d58422599 completed successfully (build, report-build-status, deploy all success). The inline script in the deployed source was syntax-checked and passes. Apple endpoint behavior still cannot be exercised in this tool environment; no claim that search works live.

Follow-up UI correction committed as 1e30bb5950d1c1954998eb7b356d72ba6b65a8ce: use the US Apple catalogue rather than Japan-only results to improve breadth for arbitrary international songs; keep Japanese language metadata setting; remove generic Google search routes that falsely implied research findings. After deliberate selection, the page now displays selected recording metadata and explicitly states that no musical lift has been detected or verified and the research engine is not connected. This avoids presenting search links as findings. Inline JavaScript syntax and exact repository readback verified. Await latest Pages build/deploy before browser test. Next live acceptance test must verify artist stays blank, Gloria candidate results include intended version(s), selecting a candidate shows identity-only state, and API failure is intelligible.

## UX adjustment — best-guess recording selection — 30 November 2026

User requested no scrolling/selection friction for the first recording: make the most obvious guess. Updated index.html so the highest-ranked catalogue candidate is selected automatically and its identity panel is rendered immediately. Alternatives remain available in the dropdown; the action button now says “Use suggested recording” and applies a changed selection. Ranking remains exact normalized track title first, then artist match if provided. This is a best guess, not certainty; no lift claim is made. Commit 50329391d0688813cc73e14184e235a1e04d5866. Exact readback and inline JS syntax verified. Pages deployment still needs checking; Apple API/live behavior remains unverified.

## Screenshot-driven correction — strict title match and responsive candidate panel

User screenshot showed unrelated Apple result “Boom Clap — Charli XCX” for Gloria and a horizontally overflowing candidate selector/button. Fixed in commit a86312b37c6149e6227590db426c5db03ecff6f7: increase catalogue result limit to 200; normalize title and filter to exact track-title matches, using title-prefix variants only if no exact matches exist; discard unrelated tracks entirely. If none, state no exact-title match and do not substitute an unrelated result. Artist only re-ranks plausible title matches. Candidate panel/select now width-constrained, min-width 0, wraps long text and button. Inline JS syntax and exact GitHub readback verified. Live Pages deployment and actual Apple JSONP results remain unverified. This directly addresses Boom Clap false positive and overflow screenshot.

## Permanent best-guess rule — 30 November 2026

User clarified: ALWAYS GUESS. Never require exact title match and never stop at a no-match message. Updated index.html in commit 3dcd042ff95c4f6cece1ecf100952a3d42ba9f7e. All returned Apple song candidates are now ranked by exact title, prefix/substring match, token overlap, and optional artist match; strongest candidate is automatically selected and rendered. If catalogue returns zero rows, show an explicit fallback guess using entered title and artist-unconfirmed rather than abstaining. Wording calls it a best guess, not a confirmed identity. Inline JS syntax and exact readback verified. Need live deployment/browser check. User preference is persistent: make the most obvious guess first, communicate uncertainty briefly, keep alternatives available but do not make user select/scroll to get started.

## Always-guess implementation refinement — Unicode match fix

Apple search JSONP is the documented cross-site approach; Apple's docs allow up to 200 results and song entity, with store country affecting availability. Latest refinement commit 82669ea683f85b524572382f5c278e771906664d corrects Unicode normalization regex (the earlier double-escaped Unicode property escapes would not correctly normalize accented/non-Latin titles), clarifies the first result as “Best recording guess” and labels the dropdown as optional alternative recordings. Inline JS parser check and exact repository readback pass. Pages deployment pending. Current scope remains best-guess catalogue identity, not musical lift discovery.

## Auto-investigation flow correction — 30 November 2026

User rejected the “Use suggested recording” confirmation button and asked the app to just do the work. Updated index.html in commit ce029f7efcda45f2ebb843e02ab0c7abbdab6c09: removes the confirmation step and dropdown-first interaction; automatically renders the top-ranked recording's investigation section immediately after catalogue results. Alternative recordings are tucked into a collapsed “Other possible recordings” disclosure. Added missing researchLink helper to prevent the runtime ReferenceError shown in the user's screenshot. Investigation currently launches targeted external search links for published comparisons, vocal melody, riffs, harmony, and samples/interpolation, plus an Apple Music listening link. These are research entry points, not automatic AI analysis; acoustic verification remains unavailable. Inline JS parser and exact file readback passed. Live browser behavior not yet tested.

## Emergency repair after screenshot — restore submit handler and remove confirmation step

The user's screenshot showed an old deployed page with a “Use suggested recording” button and runtime ReferenceError `researchLink is not defined`. Source inspection revealed index.html had also lost its form submit handler in a previous string replacement. This is a critical functional regression. Rebuilt the submit handler in commit c545db08ed7489d801895085dc40b04159d1f0e7. Submitting a title now automatically queries catalogue, selects top-ranked candidate and immediately renders the investigation; no confirmation button. If catalogue returns no rows or errors, it continues with a labelled fallback guess. Other candidates are collapsed under “Other possible recordings”. Restored researchLink helper. Inline JavaScript parser and exact repository readback verified. This is a code-level repair; Pages deployment and actual browser/API operation remain to be verified. Current “investigation” is still targeted external research links, not automatic musical analysis.

## Historical workflow recovery — 30 November 2026

Inspected earlier index.html at commit 67dccc52b35aef265eef6379c10b84522b1d3804. It had a working submit handler, a known researched Fool's Day calibration branch (Cutting Crew harmonic resemblance, Squeeze rhythmic lead, listening links, explicit unverified status), and generic Wikipedia research for other titles. The known calibration branch was genuinely useful; generic Wikipedia snippets were not robust musical analysis. Restored the earlier Fool's Day branch into the current interface in commit 720998757a797c65f598993d49d9f59ab4dc107b, preserving the current title/artist fields and automatic lookup for other songs. JavaScript parser and exact file readback verified. The prior version did not provide automated musical analysis for arbitrary songs; it provided a functioning search flow and a manually researched calibration case. Pages deployment and live browser behavior remain unverified.

## Six-level lift verdict UI restored — 30 November 2026

User clarified the core product output: it is simply supposed to show which of the six lift levels applies. The six levels are G (Probably coincidence), 1 (A whiff), 2 (Little lift), 3 (Big lift), 4 (Heavy lift), 5 (Absolute steal). Updated index.html in commit 9222e464c24444378f6899cd0230c8320df746c0 to display the six-level scale prominently in the result, with a separate verdict line and separate confidence/category caveats. Default is “NOT YET RATED” until musical comparison supports a score; do not fabricate a rating from catalogue metadata or generic search leads. SAMPLE! and INTERPOLATION! remain separate categories; CAUGHT!/ADMITTED! require evidence. JavaScript syntax and exact repository readback verified. This restores the intended verdict presentation but does not implement acoustic analysis or automatic scoring. Deployment/browser verification pending.

## Editorial rule: every song gets at least one lift — 30 November 2026

User clarified the central philosophy: every song has musical relatives; do not return an empty verdict or hide behind “not rated”. Every investigation must name at least one closest plausible source and make a best-effort judgement about what resembles it. The weakest plausible resemblance is level 1 — A whiff. G — Probably coincidence is reserved for a specific comparison judged likely coincidental; it is not the default abstention state. Prefer a genuine low-level resemblance over an inflated score, and state precisely what is shared (vocal melody first, then instrumental melody, chords, rhythm, structure, arrangement, production). Confidence is separate from magnitude. Always make the best-supported guess; label uncertainty, but do not hand the decision back to the user. SAMPLE! and INTERPOLATION! remain separate classifications; CAUGHT!/ADMITTED! require documented evidence. This is an editorial product rule, not permission to invent a named source: the research process must choose the closest plausible musical relative and explain the basis.

UI updated in commit caab3435f249c1aa994894c5fa7f0b497a0a63ce to remove “NOT YET RATED” default and show minimum expectation “1 — A WHIFF”, with explanatory rule. Exact readback and JavaScript syntax verified. This changes the product's intended verdict philosophy but does not itself implement automatic source discovery or prove a real source match. Next engineering priority: research engine must return a named best-match source and specific musical resemblance for every input.
