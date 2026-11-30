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

## Screenshot correction: actual Boom Clap source + visual redesign — 30 November 2026

The user's screenshot showed the previous “NOT YET RATED” state and an oversized, empty-looking page. This is unacceptable: the interface had a generic placeholder, no named source, and poor visual hierarchy. Updated index.html in commit 4b6c6e386c477ff14fee1594caf0f0b2755c32d2. Redesigned page as a compact dark GBV-inspired dossier: smaller bordered masthead, tighter spacing, responsive search form, compact boxed verdict, six-level scale with active score treatment, and distinct source card. Added a researched Boom Clap (Charli XCX) result: INTERPOLATION! — “Saturday Night” by Natalia Kills; the bass line is identified as interpolated. This is deliberately shown as a separate classification, not falsely scored on the lift scale. Supporting research: Rate.fm song page lists “Saturday Night” by Natalia Kills as an interpolation; Rank Sinatra's song page repeats this claim, citing Genius. These are secondary reference sources, so the wording says “identified as” rather than implying legal adjudication. No generic empty verdict. Inline JavaScript syntax passes. Repository readback is current; verify deployment before asking user to test. For arbitrary songs, the general fallback still lacks actual source discovery; do not claim the detective engine is complete.

## Actual sound-alike guess — Boom Clap — 30 November 2026

User clarified that the product must guess a song that sounds like the input, not merely surface an official interpolation/songwriting credit. A contemporary Nylon review (18 April 2014) explicitly described Charli XCX's “Boom Clap” as sounding like a “Lucky Star”-era Madonna covering Nicki Minaj's “Super Bass”: https://www.nylon.com/articles/charli-xcx-boom-clap . This is the right kind of evidence for a candidate sound-alike. Updated the Boom Clap case in index.html, commit 9a66680fbeb6b268b4eb40cc196199debaac4f15: verdict 1 — A WHIFF; main suspect Nicki Minaj — “Super Bass”; secondary reference Madonna — “Lucky Star”; explains that this is a bright/bouncy pop-hook and vocal/refrain resemblance, not a matched copied melody; confidence low-to-moderate; links to the source review and listening. “Saturday Night” interpolation remains a separate credit/category fact, not the primary lift answer. JavaScript syntax and exact repository readback verified. This is a manually grounded calibration case, not yet general automatic sound-alike discovery.

## Fixed three-plus-three result format — 30 November 2026

User specified every result must show exactly three ranked possible lifts from the same song, plus exactly three musical-lineage connections. Make the verdict and leading suspect visually unavoidable (“slam it in your face”): large verdict, ranked source cards, then compact lineage cards. Never show only one candidate. For Boom Clap, implemented in index.html commit 7160b84d4b2431a65346ca4255acbffa9a8a8f71:

**Three possible lifts:** (1) Nicki Minaj — “Super Bass” (Nylon 2014 directly compares Boom Clap to a Lucky Star-era Madonna covering Super Bass); (2) Madonna — “Lucky Star” (same published comparison, specifically bright early-80s synth-pop/vocal character); (3) Cyndi Lauper — “Girls Just Want to Have Fun” (explicitly low-confidence song-level guess based on a 2014 listener describing Boom Clap as golden-era Cyndi Lauper). Do not present #3 as sourced proof.

**Three musical-lineage connections:** (1) Charli XCX — “Stay Away” (SPIN says Boom Clap does not stray far from her first single); (2) Icona Pop feat. Charli XCX — “I Love It” (The Singles Jukebox compares the spirit of Charli’s hook delivery); (3) Charli XCX — “SuperLove” (internal artist-era/sonic context, not a source claim).

For all future songs, output 3 named best-guess lift candidates and 3 named lineage entries, with specific reason and confidence per entry. Do not use generic placeholder labels as if they were discoveries; this is the product requirement, and the general research engine still needs building. Keep candidate lifts distinct from SAMPLE!/INTERPOLATION! classifications. Exact readback and JS syntax verified. Sources: Nylon 2014, SPIN 2014, The Singles Jukebox 2014, contemporaneous listener comparison in ILX thread.

## Visual direction: make the LIFT the hero — 30 November 2026

User confirmed the verdict should dominate visually — “the lift as it were”. Updated index.html in commit bf23ae7daa516da510ae09b61647948697476ba6. The score/verdict is now oversized display typography with a red offset shadow; six levels form one continuous horizontal scale, with the selected level lifted physically above the line in yellow and a red shadow. Removed the nested duplicate style tag discovered during inspection. Lift/lineage source sections remain editorial and less card-like: large song titles, simple dividers, minimal framing. Inline JS syntax and exact readback verified. Deployment still needs checking.

## Lift scale typography and definitions refinement — 30 November 2026

User requested the main lift verdict be slightly smaller, while the six level definitions become bigger, longer and more scientifically precise. Updated index.html commit 9874037d15143e568e2076bacca5eae7a28d359f. Verdict scale reduced from 72–164px to 64–132px responsive range. Six level labels now include explanatory operational definitions based on specificity, passage-level correspondence, duration, and alignment across musical dimensions (melody, harmony, rhythm, structure, arrangement). Definition typography increased to readable Georgia 13px/1.35 with larger cell spacing and minimum height; responsive three-column layout below 760px. JS syntax and exact repository readback verified. Await Pages deployment and visual browser check.

## Compact scale + escalating verdict typography — 30 November 2026

User requested the six-level scale/table be smaller, the source/song title smaller, and the main verdict typography increase with each lift level (a Whiff smaller, higher levels progressively bigger). Updated index.html in commit ad3ea382265c226711f4512ecb7c834ce262e0c1: compacted scale cell height, padding, descriptions, borders and spacing; reduced source-title typography; added distinct responsive verdict font sizes for G and levels 1–5, increasing from G/1 through 5. Current Boom Clap case uses level 1 class. JS syntax and exact repository readback verified. Note: higher-level typography classes are prepared; actual score assignment for other cases still needs research engine support.

## Result spacing and explicit lift-guess labels — 30 November 2026

User requested tighter spacing between song title and following content, and rejected vague “possible lift” labels. Updated index.html commits a96e87a6bc9265c9ea7e7cb9de30ae8b9e0a6efe and e76b41dc6914d43d8a5074dbbb52f422b5290667. Reduced vertical gap around result title, status, verdict heading and verdict score. Replaced section heading “THREE POSSIBLE LIFTS — RANKED” with “THREE LIFT GUESSES — RANKED BY RESEMBLANCE”. Every lift candidate now carries an explicit guessed score label, e.g. “LEVEL 1 — A WHIFF · GUESS”; lower-confidence third candidates say so. Generic fallback candidates also use explicit level/guess labels and explanatory copy, rather than vague “possible lift”. JavaScript syntax and exact repository readback verified. Pages deployment pending.

## No filler candidates — title-only calibration recognition — 30 November 2026

User rejected empty/generic filler text in candidate slots. The fallback previously displayed labels such as “Closest musical relative”, “Best-guess source”, “Second strongest sound-alike” and generic lineage placeholders; these are not discoveries and must never be presented as such. Updated index.html commit fcd829b2f1eae3ac9c08486972d674223d8a74fe: Boom Clap calibration now activates when title is Boom Clap even if artist field is left blank (the artist is optional). For other songs, removed fabricated placeholder candidate cards and replaced them with concise targeted research entry points, explicitly stating that no source songs will be invented. This is an interim integrity fix: the product rule remains three named lift guesses and three named lineage connections for every song, but until genuine research retrieval can provide them, show no filler and do not claim the rule is fulfilled. JS syntax and exact readback verified.

## Remove filler and fix candidate formatting — Undone / Sweater Song calibration — 30 November 2026

User flagged that the fallback page contained filler copy and poor formatting. The visible test was “Sweater Song — Weezer”, which previously showed a generic “MUSICAL COMPARISON — RESEARCH REQUIRED” block, apologetic copy, and three empty research links. Replaced that with a real researched calibration case in index.html, commit 17a51f1a5f3b770e7a580a949800f38b310b7525.

**Three lift guesses:** (1) Metallica — “Welcome Home (Sanitarium)”, Level 4 Heavy Lift, ADMITTED; Rivers Cuomo explicitly described the riff as “pretty much identical” and said Weezer’s version is in a major key (Revolver 2022; Gigwise 2009 reports his earlier “almost complete rip-off” comment). (2) Pixies — “I Bleed”, Level 2 Little Lift; Diffuser identifies similar loping beat, off-kilter melody and chord progression. (3) The Troggs — “Wild Thing”, Level 1 A Whiff; Diffuser notes the chord-progression comparison, but it is broad and not unique.

**Three musical-lineage connections:** Velvet Underground — “Heroin” (Cuomo said he set out to write a Velvet Underground-type song; stylistic lineage only, not a specific copied track); Sonic Youth — “Teen Age Riot”; Pixies — “Debaser” (Cuomo named Sonic Youth and Pixies among the music he was absorbing while writing the riff; these are contextual listening lineage, not claimed direct lifts).

Improved layout: candidates are compact editorial entries with smaller song headings, artist attribution, specific explanation, score/confidence label and a listening link; no huge generic “Closest musical relative” headings, no empty search-link list, no apologetic filler. Added alias recognition for title “Sweater Song” / “Undone” with artist optional. JS syntax and exact repository readback verified. This is a manually researched calibration case; do not claim general automatic arbitrary-song research is complete.

## Hide classification explainer from public page — 30 November 2026

User asked to hide the large “SAMPLE! / INTERPOLATION! / LIFT!” explanatory block. Removed the full Classification guide section and its now-unused CSS from index.html (commits 3353d6ff02d74d7be1fe93ac8bc7b9bd14ab7ecf and 03c1ba2d23014270a4e46ab0e025bd70d38e1583). Kept the compact footer with the six score labels and pilot limitation. Exact repository readback verified; guide heading and styling no longer present. Public deployment must still be checked.


## Recording-recognition repair — 1 December 2026

A live browser screenshot of the title-only query “Sweater Song” showed the wrong result path: Apple catalogue lookup reported “Best guess selected”, but the page displayed the generic Level 1 fallback instead of the researched Weezer calibration (Level 4, Metallica — “Welcome Home (Sanitarium)”, plus the two secondary lift guesses and three lineage entries). Inspection identified the selection-ranking weakness: with artist blank, the ranking used title similarity alone, while the calibration renderer requires the selected artist to be Weezer.

Updated index.html in commit 5cff2f66f8b59391ec0df1f4935c841d867402b2. Added canonical-artist preferences for known calibration titles when artist is omitted: “Sweater Song” / “Undone” → Weezer; “Boom Clap” → Charli XCX. When the user supplies an artist, that explicit artist remains the preferred ranking signal. Exact repository readback confirms the new ranking lines and blob SHA 0249af7a174878f5cd384273843f1d52c45749d5. This is a targeted calibration-ranking fix, not a general recording-recognition solution. GitHub Pages workflow for this commit was queued at last check; deployment and live retest are pending. JavaScript syntax/runtime and actual Apple result ordering still require verification. Do not mark Step 2 passed until the live title-only and artist-supplied tests show the correct original recording and researched case.


## 1 December — live artist-supplied acceptance and dual evidence requirement
User screenshot confirms Sweater Song with Weezer entered displays Level 4, three lift guesses and three lineage connections. Title-only retest remains outstanding. Screenshot revealed scale incorrectly highlights 1; corrected in commit 76a7f8e81c33ddb79f7bd77e17b9d490bfc5dc92, exact source readback verified; live retest pending. User requires both scientific musical comparison and anecdotal/documentary evidence, separately labelled, with musical evidence leading: exact passages, pitches/intervals, contour, harmony, rhythm, tempo, differences, and reproducible comparison where available. Do not invent measurements. Next small task: establish a passage-level musical evidence record for Sweater Song versus Sanitarium, distinguishing verified measurements from hypotheses. Design refinement remains outstanding; do not mistake manual calibration for universal discovery.


## Ranked visual hierarchy — 1 December
User clarified primary lift must be larger than lifts 2 and 3, which share equal typography; musical lineage must have a distinct design. Musical science leads, documentary/anecdotal evidence follows. Commit 8167958e708a63c7230371af5b1b79dc4234642d adds ranked lift styling and a separate three-column lineage card layout (stacked on narrow screens), removes duplicate closing style tag. Exact source readback verified. Live visual test and scientific evidence implementation remain outstanding.


## Expanded editorial depth — 1 December
User requests substantially more information in all six entries, including lineage. Proposed working targets: primary lift 200–250 words; secondary lifts 120–150 words each; lineage 100–125 words each. These are targets, not permission to pad or fabricate. Each lift must lead with specific musical analysis, then differences, documentary evidence, magnitude rationale and separate confidence. Each lineage entry must explain musical characteristics, historical context, documented influence versus inferred affinity, and why the named recording matters. Preserve primary/secondary visual hierarchy and distinct lineage design. Expand the Sweater Song calibration first; verify musical claims before publication. General research engine remains unfinished.


## Blind test failure — On Your Own (Blur)
User live screenshot confirms arbitrary-song search returns an empty fallback and unsupported Level 1 verdict. Universal investigation acceptance FAILED. Prioritize independent candidate discovery over further visual polish or adding isolated calibration cases. Catalogue identity is not musical evidence. No arbitrary-song verdict may be represented as measured without comparison. Next engineering task: evaluate free integrated candidate retrieval and evidence extraction, then test against this same unseen song.


## Independent candidate discovery lab — 1 December
Created isolated candidate-lab.html in commit 81f2491a9bc7f14b454ae84f77365f26af70c596; exact repository readback passed. Main index untouched. Prototype resolves an exact MusicBrainz artist, queries public ListenBrainz artist radio, excludes seed artist, deduplicates and selects up to ten recording IDs, then requests batch recording metadata and displays named results. Song input is not yet used in ranking; this is artist-level listening affinity only. Live API/CORS, metadata response schema, deployment, and ten named results for Blur remain unverified. No tokens, paid API, lift ratings or invented candidate names. Next: live test and repair endpoint/schema failures before integration.

Live browser test: candidate lab deployed, but Blur artist lookup returned MusicBrainz HTTP 503. Added up to three attempts with 3/6-second backoff for 429/502/503/504, commit 1cdfa12a2107d37798c1ee645db51070911fc7c4. Repository readback passed. Live retest pending; persistent service failure requires alternative identity provider.

Resilience requirement: independent sources must fail gracefully; always aim for three named lift guesses and three lineage connections, with honest confidence and no invented measurements. Added Wikidata artist identity fallback via exact label search and P434 MusicBrainz artist ID, commit 0758feb5a2b39267bbc971853cbe6b0af6cf9904. Readback verified: true. Live retest pending; downstream ListenBrainz remains a single dependency, next add independent discovery provider.

Step 1 of seven-step resilience test: visible BUILD 004 marker added to candidate lab. Commit a816a0762c2e6b1eccb99bdf56f44a590003a43b. Repository readback verified; browser deployment check pending. Prior screenshot showed 503 after retries, possibly stale deployment. Next isolate Wikidata test.

Step 1 live build marker confirmed by user. Step 2 isolated Wikidata test created at wikidata-test.html BUILD 005, commit b48ad0d2e434929e011cb81463c9ef60249b29a2. Exact readback passed; live identity test pending. No other provider called by this page.

Step 2 PASS — user screenshot BUILD 005 confirms Wikidata live lookup: Blur, English alternative rock band, Q485820, MusicBrainz artist ID ba853904-ae25-4ebb-89d6-c44cfbd71bd2. Other exact-name entities lacked artist IDs. Wikidata is verified for this case. Next Step 3 Apple recording lookup (already used in main app; isolate and verify target).

Step 3: isolated Apple catalogue test BUILD 006 at apple-test.html, reusing existing findRecordings function verbatim. Commit 1512e6750e94ed562d67d3728c4539bed6732aac. Repository readback verified; live target recording test pending. No changes to main site.

Step 3 PASS — user screenshot BUILD 006 confirms Apple selected On Your Own — Blur, Blur (2012 Remaster), catalogue date 1997-02-10, Apple ID 787069927. Alternative versions also returned. Next isolate ListenBrainz using the verified artist ID from Step 2. No acoustic evidence yet.

Step 4a: BUILD 007 isolated ListenBrainz radio test at listenbrainz-test.html, commit dad9e9d92239a9e3f3114799f3185b7cc33f8b84. Prefilled verified Blur ID solely as test fixture; editable. Returns up to ten unique non-seed recording IDs and artist names. No MusicBrainz lookup, title metadata or acoustic comparison in this subtest. Live test pending; Step 4b resolve titles independently after radio passes.

Step 4A PASS — BUILD 007 live screenshot confirms ten unique recording IDs returned from ListenBrainz radio using Wikidata-derived Blur ID. Artists: Daft Punk (3), blink-182 (3), Green Day (3), The Offspring (1). Technical retrieval passed, relevance weak: artist-level listening affinity is not song-level musical resemblance or historical influence. Step 4B resolve titles, then diversify and filter by chronology and evidence. Never assign lift scores from this signal alone.

Step 4B BUILD 008: recording-title-test.html retrieves radio IDs then requests batched ListenBrainz recording metadata with artist/release fields. Preserves IDs if metadata fails; exposes schema sample if titles unresolved. Commit d2496dd0348f5dbf882e0d9e622c9447396516db. Exact readback verified; live title resolution pending. BUILD 007 preserved.

Step 4B PASS — BUILD 008 live screenshot shows 10/10 titles resolved. Queen, Daft Punk, blink-182 and Green Day returned. Relevance acceptance failed: several post-1997 tracks and obscure versions; radio affinity is not evidence of borrowing. Next add independent documentary discovery and chronology filtering using earliest reliable recording/work dates, not remaster dates. Unknown dates must be marked uncertain. Preserve working tests.

Step 5A BUILD 009 documentary-test.html: independent Wikipedia full-text search, four song/artist queries, deduplicated source links and plain-text snippets; partial failures isolated with allSettled. Commit fdada637a04c145503559d71f7c6f9bcde17314d. Exact readback verified. Live relevance and retrieval unverified; snippets are research leads, not candidate songs or evidence of lifts. Next inspect source relevance and extract explicit named comparisons only.

Step 5A PASS retrieval — BUILD 009 screenshot confirms 13 unique Wikipedia leads for On Your Own / Blur, including correct song and album articles. Visible snippets do not establish specific musical comparisons; relevance remains unproven. Next 5B fetch relevant article text and extract contextual passages about influences, comparisons and musical characteristics; exclude disambiguation and unrelated song mentions.

Step 5B BUILD 010 context-test.html: fetch up to four search-matched articles via MediaWiki parse API, remove navigation/tables, extract cue-matched sentences and linked mentions. Broader context explicitly labelled; mentions unclassified, no lift claim. Commit be2d69d39c280e6f3a239135697e68c01be00ede. Readback verified; live extraction and relevance pending. Heuristic is not semantic classification; disambiguation filtering incomplete.

Step 5B live retrieval PASS: BUILD 010 screenshot shows 11 contextual passages. Song article yielded zero cue matches; album article identifies Pavement as album-level influence, but commercial comparison with Oasis is a false positive. Musical relevance acceptance not passed. Next classify musical versus commercial comparisons, preserve song/album scope, expand cue vocabulary for precursor and stylistic relationships, and test on multiple songs. Do not convert album influence into song-specific lift evidence.

Step 5C BUILD 011 classification-test.html: heuristic classification of direct comparison leads, lineage leads, musical characteristics; rejects commercial/chart comparisons without specific musical cues. Preserves article scope and unclassified entity mentions. Commit fde4cea7d43798e2996b515c608c3cde8db902ba. Readback verified. Live test pending; heuristics can miss or mislabel passages, no proven lift evidence or song candidate ranking yet.

Step 5C BUILD 011 live screenshot: 11 classified passages; Pavement correctly labelled album-level lineage, Rowntree musical characteristic; generic praise of stylistic change incorrectly labelled lineage. Oasis commercial comparison not visible in supplied screenshot, full exclusion unverified. Song article still zero matches. Partial pass only. Next require named external musical entities and relationship context before promoting lineage leads; resolve candidate tracks with Apple, keeping album-level scope.

Step 5D1 BUILD 012 artist-catalogue-test.html: isolated Apple artistTerm search, exact artist filter, up to 20 displayed recordings. Commit bd063492b2cef93f18cc1e14612ad46d6498ceec. Readback verified. Live test pending; chronology/dedup and automatic documentary connection not yet implemented. No audio processing; Apple promotional preview terms restrict use.

Step 5D1 live PASS: BUILD 012 user tested Built to Spill rather than Pavement; screenshot confirms named tracks, album, dates and Apple IDs, including 1993, 1999, 2006 and 2015 recordings. General artist retrieval demonstrated; next 5D2 chronological filtering and deduplication. Catalogue dates are provisional, not proof of original release or musical resemblance.

Step 5D2a BUILD 013 date-filter-test.html committed f73d05a5aba441e0630cd6426a061021f5afaf07. Editable cutoff; earlier/later/same-day or missing date counts; displays earlier tracks only. Readback checked; live test pending. Deduplication deferred. Catalogue dates provisional.

Step 5D2a live PASS: BUILD 013 Pavement test cutoff 1997-02-10 returned 51 earlier, 28 later, 0 uncertain catalogue entries. Visible earlier dates consistent with cutoff. Cut Your Hair appears twice across editions, confirming need for deduplication. Near-cutoff dates such as Stereo require caution because release before target does not establish availability before composition. Next 5D2b deduplicate artist/title and remaster variants while retaining earliest catalogue date. No musical similarity established.

Step 5D2b BUILD 014 duplicate-filter-test.html committed b7af8caa20913cabdf5cd1daa53bb521649e3d0f; exact readback passed. Groups case-insensitive artist/title and parenthetical remaster variants before date filtering, retaining earliest available dated entry. Displays duplicate count. Live test pending. Same-title distinct recordings may be merged; catalogue dates provisional. Next integrate documentary artist discovery.
