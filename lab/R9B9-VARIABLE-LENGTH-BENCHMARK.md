# R9B9 — variable length, insertion/deletion and 100-candidate benchmark

17 December 2026 JST. Verified research checkpoint; not a product claim or proof of borrowing.

## Reproducibility
- Workflow: [.github/workflows/spock-r9b9.yml](../.github/workflows/spock-r9b9.yml), commit fb178b0bbeffe2dca0f8d1738ffd207841cea3f6.
- [Successful run 49949372894](https://github.com/boleary1599-wq/how-lift-am-i/actions/runs/49949372894), job 153957092217, actual logs inspected. Both Meertens source hashes verified. IDyOM pinned 3da4b9998f6b40110d9c8195b68741b55aa5a185, mido 1.3.3. CC BY-NC-SA 3.0 noncommercial research; no raw melody data published.
- 26 families split by fixed SHA-256 ordering into 13 calibration and 13 diagnostic families; 192 and 168 eligible records at each tested length. Deterministic hash-selected 6/10/18-note crops, 10 origins from different families per length/split, 3 queries per origin: transposition, internal note insertion, internal note deletion. Timing of original surviving notes preserved by splitting/merging positive onset gaps.
- For each query: 100 candidates with origin or a three-note shared-prefix decoy from a different-family donor, plus the same 99 deterministically chosen cross-family candidates. No origin-family records among distractors. 180 queries × 2 panels × 100 candidates × 4 methods = 144,000 panel-score comparisons (shared Spock pair scores reused). 1,440 MIDI files, 16,320 notes, exact MIDI roundtrip and native pitch/onset/BIOI audit at 480/24 PPQ.
- Spock global interval edit normalized by max interval count, anchored pitch edit normalized by max note count (remove first pitch from each sequence), semi-global interval edit consumes the whole query with free candidate prefix/suffix normalized by query interval count. IDyOM CPITCH target / CPINT source scored separately in each panel. No native joint rhythm comparator. No algorithm tuned on diagnostic results.
- For each method/length, cutoff frozen at second-lowest calibration absent minimum, strict less-than, at most 1/30 empirical false acceptances (nominal 5% budget). Exact-origin success = unique top rank and origin distance below cutoff. False acceptance = any candidate in absent panel below cutoff. Worst-case ties (IDyOM epsilon 1e-6, Spock 1e-12), report counts plus top1/top5/MRR independently of cutoff.

## Diagnostic aggregate (90 source-present and 90 absent trials per method)

| Method | Correct accepted | False accepts | Unique top1 |
|---|---:|---:|---:|
| idyom_cpint | 62/90 | 4/90 | 79/90 |
| spock_anchored_pitch_edit | 70/90 | 3/90 | 88/90 |
| spock_interval_edit | 70/90 | 1/90 | 85/90 |
| spock_local_interval | 53/90 | 1/90 | 79/90 |

## Diagnostic results by length

| Method | Notes | Correct accepted | False accepts | Top1 | Top5 | MRR | Strict cutoff |
|---|---:|---:|---:|---:|---:|---:|---:|
| idyom_cpint | 6 | 8/30 | 0/30 | 21/30 | 26/30 | 0.775426 | 1.8244048 |
| idyom_cpint | 10 | 24/30 | 4/30 | 28/30 | 30/30 | 0.956667 | 2.5699298 |
| idyom_cpint | 18 | 30/30 | 0/30 | 30/30 | 30/30 | 1 | 2.547019 |
| spock_anchored_pitch_edit | 6 | 10/30 | 0/30 | 28/30 | 30/30 | 0.966667 | 0.14285714285714285 |
| spock_anchored_pitch_edit | 10 | 30/30 | 3/30 | 30/30 | 30/30 | 1 | 0.3 |
| spock_anchored_pitch_edit | 18 | 30/30 | 0/30 | 30/30 | 30/30 | 1 | 0.3888888888888889 |
| spock_interval_edit | 6 | 10/30 | 0/30 | 25/30 | 28/30 | 0.878704 | 0.16666666666666666 |
| spock_interval_edit | 10 | 30/30 | 0/30 | 30/30 | 30/30 | 1 | 0.3333333333333333 |
| spock_interval_edit | 18 | 30/30 | 1/30 | 30/30 | 30/30 | 1 | 0.4117647058823529 |
| spock_local_interval | 6 | 0/30 | 0/30 | 21/30 | 25/30 | 0.761355 | 0 |
| spock_local_interval | 10 | 23/30 | 0/30 | 28/30 | 30/30 | 0.966667 | 0.25 |
| spock_local_interval | 18 | 30/30 | 1/30 | 30/30 | 30/30 | 1 | 0.375 |

## Interpretation and editorial challenge
- 10-note Spock interval edit 30/30 correct and 0/30 false; IDyOM 24/30 and 4/30. At 18 notes IDyOM and anchored Spock pitch edit 30/30 and 0/30, original Spock interval edit 30/30 and 1/30. At six notes neither Spock global method accepted any insertion/deletion despite many top1 results; strict cutoff rejects them. Local interval cutoff zero, accepts none. Short-fragment abstention is a major unresolved limitation, not a triumph. Anchored method assumes first note remains and has higher 10-note false acceptance (3/30); no universal method winner or post-hoc threshold selection.
- Cross-family examples are proxy negatives, not confirmed unrelated. Shared-prefix decoys are constructed, not musical borrowing labels. Query variants correlated, corpus repeatedly examined, 30 absent cases per method/length and 10 origins; no fully independent external validation. Length-specific samples not guaranteed same origins/crops, so cannot attribute all differences solely to fragment length. Only interior single-note insertion/deletion, candidate base lengths fixed within each panel; not arbitrary short fragment search in full songs or free-start pitch alignment. No rhythm-alteration comparison in this run and no audio analysis, speed comparison, or legal claims. Runtime PASS; scientifically exploratory only.
- Next priority: improve short-fragment discrimination under held-out controls without relaxing false-acceptance constraints; test fragments embedded at arbitrary offsets inside longer candidate melodies, multiple edits, independent annotated external examples; compare joint native pitch/rhythm model. No production deployment or universal superiority claim.

## Complete measured metrics (all 96 rows)

| Method | Length | Split | Variant | N | TP | FP | TN | Top1 | Top5 | MRR | Cutoff | Decoy accepts |
|---|---:|---|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| idyom_cpint | 6 | calibration | ALL | 30 | 9 | 1 | 29 | 15 | 24 | 0.621862 | 1.8244048 | 0 |
| idyom_cpint | 6 | calibration | transpose | 10 | 8 | 1 | 9 | 9 | 10 | 0.95 | 1.8244048 | 0 |
| idyom_cpint | 6 | calibration | insert | 10 | 0 | 0 | 10 | 2 | 9 | 0.456111 | 1.8244048 | 0 |
| idyom_cpint | 6 | calibration | delete | 10 | 1 | 0 | 10 | 4 | 5 | 0.459474 | 1.8244048 | 0 |
| idyom_cpint | 6 | diagnostic | ALL | 30 | 8 | 0 | 30 | 21 | 26 | 0.775426 | 1.8244048 | 0 |
| idyom_cpint | 6 | diagnostic | transpose | 10 | 6 | 0 | 10 | 10 | 10 | 1 | 1.8244048 | 0 |
| idyom_cpint | 6 | diagnostic | insert | 10 | 0 | 0 | 10 | 5 | 9 | 0.669444 | 1.8244048 | 0 |
| idyom_cpint | 6 | diagnostic | delete | 10 | 2 | 0 | 10 | 6 | 7 | 0.656835 | 1.8244048 | 0 |
| idyom_cpint | 10 | calibration | ALL | 30 | 20 | 1 | 29 | 28 | 30 | 0.966667 | 2.5699298 | 0 |
| idyom_cpint | 10 | calibration | transpose | 10 | 10 | 0 | 10 | 10 | 10 | 1 | 2.5699298 | 0 |
| idyom_cpint | 10 | calibration | insert | 10 | 6 | 0 | 10 | 10 | 10 | 1 | 2.5699298 | 0 |
| idyom_cpint | 10 | calibration | delete | 10 | 4 | 1 | 9 | 8 | 10 | 0.9 | 2.5699298 | 0 |
| idyom_cpint | 10 | diagnostic | ALL | 30 | 24 | 4 | 26 | 28 | 30 | 0.956667 | 2.5699298 | 0 |
| idyom_cpint | 10 | diagnostic | transpose | 10 | 10 | 2 | 8 | 10 | 10 | 1 | 2.5699298 | 0 |
| idyom_cpint | 10 | diagnostic | insert | 10 | 7 | 0 | 10 | 9 | 10 | 0.95 | 2.5699298 | 0 |
| idyom_cpint | 10 | diagnostic | delete | 10 | 7 | 2 | 8 | 9 | 10 | 0.92 | 2.5699298 | 0 |
| idyom_cpint | 18 | calibration | ALL | 30 | 30 | 1 | 29 | 30 | 30 | 1 | 2.547019 | 0 |
| idyom_cpint | 18 | calibration | transpose | 10 | 10 | 1 | 9 | 10 | 10 | 1 | 2.547019 | 0 |
| idyom_cpint | 18 | calibration | insert | 10 | 10 | 0 | 10 | 10 | 10 | 1 | 2.547019 | 0 |
| idyom_cpint | 18 | calibration | delete | 10 | 10 | 0 | 10 | 10 | 10 | 1 | 2.547019 | 0 |
| idyom_cpint | 18 | diagnostic | ALL | 30 | 30 | 0 | 30 | 30 | 30 | 1 | 2.547019 | 0 |
| idyom_cpint | 18 | diagnostic | transpose | 10 | 10 | 0 | 10 | 10 | 10 | 1 | 2.547019 | 0 |
| idyom_cpint | 18 | diagnostic | insert | 10 | 10 | 0 | 10 | 10 | 10 | 1 | 2.547019 | 0 |
| idyom_cpint | 18 | diagnostic | delete | 10 | 10 | 0 | 10 | 10 | 10 | 1 | 2.547019 | 0 |
| spock_anchored_pitch_edit | 6 | calibration | ALL | 30 | 9 | 1 | 29 | 23 | 30 | 0.867778 | 0.14285714285714285 | 0 |
| spock_anchored_pitch_edit | 6 | calibration | transpose | 10 | 9 | 1 | 9 | 9 | 10 | 0.95 | 0.14285714285714285 | 0 |
| spock_anchored_pitch_edit | 6 | calibration | insert | 10 | 0 | 0 | 10 | 8 | 10 | 0.9 | 0.14285714285714285 | 0 |
| spock_anchored_pitch_edit | 6 | calibration | delete | 10 | 0 | 0 | 10 | 6 | 10 | 0.753333 | 0.14285714285714285 | 0 |
| spock_anchored_pitch_edit | 6 | diagnostic | ALL | 30 | 10 | 0 | 30 | 28 | 30 | 0.966667 | 0.14285714285714285 | 0 |
| spock_anchored_pitch_edit | 6 | diagnostic | transpose | 10 | 10 | 0 | 10 | 10 | 10 | 1 | 0.14285714285714285 | 0 |
| spock_anchored_pitch_edit | 6 | diagnostic | insert | 10 | 0 | 0 | 10 | 10 | 10 | 1 | 0.14285714285714285 | 0 |
| spock_anchored_pitch_edit | 6 | diagnostic | delete | 10 | 0 | 0 | 10 | 8 | 10 | 0.9 | 0.14285714285714285 | 0 |
| spock_anchored_pitch_edit | 10 | calibration | ALL | 30 | 30 | 1 | 29 | 30 | 30 | 1 | 0.3 | 0 |
| spock_anchored_pitch_edit | 10 | calibration | transpose | 10 | 10 | 0 | 10 | 10 | 10 | 1 | 0.3 | 0 |
| spock_anchored_pitch_edit | 10 | calibration | insert | 10 | 10 | 1 | 9 | 10 | 10 | 1 | 0.3 | 0 |
| spock_anchored_pitch_edit | 10 | calibration | delete | 10 | 10 | 0 | 10 | 10 | 10 | 1 | 0.3 | 0 |
| spock_anchored_pitch_edit | 10 | diagnostic | ALL | 30 | 30 | 3 | 27 | 30 | 30 | 1 | 0.3 | 0 |
| spock_anchored_pitch_edit | 10 | diagnostic | transpose | 10 | 10 | 1 | 9 | 10 | 10 | 1 | 0.3 | 0 |
| spock_anchored_pitch_edit | 10 | diagnostic | insert | 10 | 10 | 1 | 9 | 10 | 10 | 1 | 0.3 | 0 |
| spock_anchored_pitch_edit | 10 | diagnostic | delete | 10 | 10 | 1 | 9 | 10 | 10 | 1 | 0.3 | 0 |
| spock_anchored_pitch_edit | 18 | calibration | ALL | 30 | 30 | 0 | 30 | 30 | 30 | 1 | 0.3888888888888889 | 0 |
| spock_anchored_pitch_edit | 18 | calibration | transpose | 10 | 10 | 0 | 10 | 10 | 10 | 1 | 0.3888888888888889 | 0 |
| spock_anchored_pitch_edit | 18 | calibration | insert | 10 | 10 | 0 | 10 | 10 | 10 | 1 | 0.3888888888888889 | 0 |
| spock_anchored_pitch_edit | 18 | calibration | delete | 10 | 10 | 0 | 10 | 10 | 10 | 1 | 0.3888888888888889 | 0 |
| spock_anchored_pitch_edit | 18 | diagnostic | ALL | 30 | 30 | 0 | 30 | 30 | 30 | 1 | 0.3888888888888889 | 0 |
| spock_anchored_pitch_edit | 18 | diagnostic | transpose | 10 | 10 | 0 | 10 | 10 | 10 | 1 | 0.3888888888888889 | 0 |
| spock_anchored_pitch_edit | 18 | diagnostic | insert | 10 | 10 | 0 | 10 | 10 | 10 | 1 | 0.3888888888888889 | 0 |
| spock_anchored_pitch_edit | 18 | diagnostic | delete | 10 | 10 | 0 | 10 | 10 | 10 | 1 | 0.3888888888888889 | 0 |
| spock_interval_edit | 6 | calibration | ALL | 30 | 9 | 1 | 29 | 14 | 25 | 0.654061 | 0.16666666666666666 | 0 |
| spock_interval_edit | 6 | calibration | transpose | 10 | 9 | 1 | 9 | 9 | 10 | 0.95 | 0.16666666666666666 | 0 |
| spock_interval_edit | 6 | calibration | insert | 10 | 0 | 0 | 10 | 3 | 10 | 0.608333 | 0.16666666666666666 | 0 |
| spock_interval_edit | 6 | calibration | delete | 10 | 0 | 0 | 10 | 2 | 5 | 0.403849 | 0.16666666666666666 | 0 |
| spock_interval_edit | 6 | diagnostic | ALL | 30 | 10 | 0 | 30 | 25 | 28 | 0.878704 | 0.16666666666666666 | 0 |
| spock_interval_edit | 6 | diagnostic | transpose | 10 | 10 | 0 | 10 | 10 | 10 | 1 | 0.16666666666666666 | 0 |
| spock_interval_edit | 6 | diagnostic | insert | 10 | 0 | 0 | 10 | 9 | 10 | 0.95 | 0.16666666666666666 | 0 |
| spock_interval_edit | 6 | diagnostic | delete | 10 | 0 | 0 | 10 | 6 | 8 | 0.686111 | 0.16666666666666666 | 0 |
| spock_interval_edit | 10 | calibration | ALL | 30 | 30 | 0 | 30 | 30 | 30 | 1 | 0.3333333333333333 | 0 |
| spock_interval_edit | 10 | calibration | transpose | 10 | 10 | 0 | 10 | 10 | 10 | 1 | 0.3333333333333333 | 0 |
| spock_interval_edit | 10 | calibration | insert | 10 | 10 | 0 | 10 | 10 | 10 | 1 | 0.3333333333333333 | 0 |
| spock_interval_edit | 10 | calibration | delete | 10 | 10 | 0 | 10 | 10 | 10 | 1 | 0.3333333333333333 | 0 |
| spock_interval_edit | 10 | diagnostic | ALL | 30 | 30 | 0 | 30 | 30 | 30 | 1 | 0.3333333333333333 | 0 |
| spock_interval_edit | 10 | diagnostic | transpose | 10 | 10 | 0 | 10 | 10 | 10 | 1 | 0.3333333333333333 | 0 |
| spock_interval_edit | 10 | diagnostic | insert | 10 | 10 | 0 | 10 | 10 | 10 | 1 | 0.3333333333333333 | 0 |
| spock_interval_edit | 10 | diagnostic | delete | 10 | 10 | 0 | 10 | 10 | 10 | 1 | 0.3333333333333333 | 0 |
| spock_interval_edit | 18 | calibration | ALL | 30 | 30 | 0 | 30 | 30 | 30 | 1 | 0.4117647058823529 | 0 |
| spock_interval_edit | 18 | calibration | transpose | 10 | 10 | 0 | 10 | 10 | 10 | 1 | 0.4117647058823529 | 0 |
| spock_interval_edit | 18 | calibration | insert | 10 | 10 | 0 | 10 | 10 | 10 | 1 | 0.4117647058823529 | 0 |
| spock_interval_edit | 18 | calibration | delete | 10 | 10 | 0 | 10 | 10 | 10 | 1 | 0.4117647058823529 | 0 |
| spock_interval_edit | 18 | diagnostic | ALL | 30 | 30 | 1 | 29 | 30 | 30 | 1 | 0.4117647058823529 | 0 |
| spock_interval_edit | 18 | diagnostic | transpose | 10 | 10 | 1 | 9 | 10 | 10 | 1 | 0.4117647058823529 | 0 |
| spock_interval_edit | 18 | diagnostic | insert | 10 | 10 | 0 | 10 | 10 | 10 | 1 | 0.4117647058823529 | 0 |
| spock_interval_edit | 18 | diagnostic | delete | 10 | 10 | 0 | 10 | 10 | 10 | 1 | 0.4117647058823529 | 0 |
| spock_local_interval | 6 | calibration | ALL | 30 | 0 | 0 | 30 | 11 | 23 | 0.53083 | 0 | 0 |
| spock_local_interval | 6 | calibration | transpose | 10 | 0 | 0 | 10 | 9 | 10 | 0.95 | 0 | 0 |
| spock_local_interval | 6 | calibration | insert | 10 | 0 | 0 | 10 | 1 | 10 | 0.428333 | 0 | 0 |
| spock_local_interval | 6 | calibration | delete | 10 | 0 | 0 | 10 | 1 | 3 | 0.214156 | 0 | 0 |
| spock_local_interval | 6 | diagnostic | ALL | 30 | 0 | 0 | 30 | 21 | 25 | 0.761355 | 0 | 0 |
| spock_local_interval | 6 | diagnostic | transpose | 10 | 0 | 0 | 10 | 10 | 10 | 1 | 0 | 0 |
| spock_local_interval | 6 | diagnostic | insert | 10 | 0 | 0 | 10 | 8 | 10 | 0.858333 | 0 | 0 |
| spock_local_interval | 6 | diagnostic | delete | 10 | 0 | 0 | 10 | 3 | 5 | 0.425732 | 0 | 0 |
| spock_local_interval | 10 | calibration | ALL | 30 | 22 | 0 | 30 | 29 | 30 | 0.983333 | 0.25 | 0 |
| spock_local_interval | 10 | calibration | transpose | 10 | 10 | 0 | 10 | 10 | 10 | 1 | 0.25 | 0 |
| spock_local_interval | 10 | calibration | insert | 10 | 10 | 0 | 10 | 10 | 10 | 1 | 0.25 | 0 |
| spock_local_interval | 10 | calibration | delete | 10 | 2 | 0 | 10 | 9 | 10 | 0.95 | 0.25 | 0 |
| spock_local_interval | 10 | diagnostic | ALL | 30 | 23 | 0 | 30 | 28 | 30 | 0.966667 | 0.25 | 0 |
| spock_local_interval | 10 | diagnostic | transpose | 10 | 10 | 0 | 10 | 10 | 10 | 1 | 0.25 | 0 |
| spock_local_interval | 10 | diagnostic | insert | 10 | 10 | 0 | 10 | 10 | 10 | 1 | 0.25 | 0 |
| spock_local_interval | 10 | diagnostic | delete | 10 | 3 | 0 | 10 | 8 | 10 | 0.9 | 0.25 | 0 |
| spock_local_interval | 18 | calibration | ALL | 30 | 30 | 1 | 29 | 30 | 30 | 1 | 0.375 | 0 |
| spock_local_interval | 18 | calibration | transpose | 10 | 10 | 1 | 9 | 10 | 10 | 1 | 0.375 | 0 |
| spock_local_interval | 18 | calibration | insert | 10 | 10 | 0 | 10 | 10 | 10 | 1 | 0.375 | 0 |
| spock_local_interval | 18 | calibration | delete | 10 | 10 | 0 | 10 | 10 | 10 | 1 | 0.375 | 0 |
| spock_local_interval | 18 | diagnostic | ALL | 30 | 30 | 1 | 29 | 30 | 30 | 1 | 0.375 | 0 |
| spock_local_interval | 18 | diagnostic | transpose | 10 | 10 | 1 | 9 | 10 | 10 | 1 | 0.375 | 0 |
| spock_local_interval | 18 | diagnostic | insert | 10 | 10 | 0 | 10 | 10 | 10 | 1 | 0.375 | 0 |
| spock_local_interval | 18 | diagnostic | delete | 10 | 10 | 0 | 10 | 10 | 10 | 1 | 0.375 | 0 |
