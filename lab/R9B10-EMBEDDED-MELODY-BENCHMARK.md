# R9B10 — Embedded 10–18 note phrase retrieval

17 December 2026 JST. Exploratory engineering benchmark, not independent borrowing evidence.

## Reproduction and verified checks
- Initial commit 923758e263c47c903180b0374c9f1297058c0007, run 49954862603 job 153975427594 stopped at RapidFuzz 3.10.1 build metadata on Python 3.14. No comparisons executed. Corrected commit f9f261749a71b7dab2a8260d2076819a9fd5f846 replaces dependency with bit-vector Levenshtein, exact equality to independent dynamic programming checked on 200 deterministic cases successfully. [Successful run 49954983700](https://github.com/boleary1599-wq/how-lift-am-i/actions/runs/49954983700) job 153975834960; actual logs inspected. [Workflow](../.github/workflows/spock-r9b10.yml).
- Pinned Meertens source archive and licence SHA-256 both verified; CC BY-NC-SA 3.0 research usage, no raw notes published. IDyOM pinned 3da4b9998f6b40110d9c8195b68741b55aa5a185. 192 calibration and 168 diagnostic full sequences, 22–85 and 27–98 notes respectively. Fixed SHA-256 family split (13/13), ten origins in distinct families each split. Deterministic interior offsets 1–67 (zero-based), 10, 14, 18 notes. Four variants: transposition, single interior semitone change, alternating timing warp, combination. Common 24 PPQ grid. 840 MIDI files and 32,472 events audited exactly for pitch and onset/BIOI (not note durations).
- 240 queries, paired 100-candidate panels: 99 same cross-family candidates, source present or alternate full donor melody with matching query rhythm and for two variants matching first four pitches. 192,000 panel-score comparisons across four methods (Spock reuses common candidate scores); 853,500 distinct window evaluations (each scored by three Spock methods). No family label used in scores. Full melody symbolic sequences, not audio recordings.
- Spock searches all fixed query-length windows by normalized interval edit, anchored pitch edit, and 75/25 anchored pitch edit/normalized rhythm L1. First pitch anchors each window, no query-specific offset passed; all best offsets preserved. IDyOM native CPITCH target / CPINT source on complete melodies evaluated separately per panel: whole-sequence baseline, not a local-window IDyOM variant and no location output. No native joint pitch/rhythm comparison.
- Calibration cutoff strict below third-lowest absent minimum per length/method (at most 2/40 pilot false acceptances). Diagnostic untouched by threshold selection. Ties conservative; success = unique top1 origin below cutoff; false acceptance = any absent candidate below cutoff. Location correct if **all** tied optimal locations in accepted origin within one note of actual offset. Exact if all equal actual offset.

## Diagnostic aggregate
| Method | TP/120 | FP/120 | Top1/120 | Located within one note (of TP) |
|---|---:|---:|---:|---:|
| idyom_cpint | 40 | 8 | 76 | N/A |
| spock_window_interval_edit | 98 | 12 | 118 | 94/98 |
| spock_window_pitch_edit | 120 | 6 | 120 | 116/120 |
| spock_window_pitch_rhythm | 120 | 23 | 120 | 120/120 |

## Diagnostic breakdown
| Method | Base length | TP/40 | FP/40 | Top1/40 | Within 1 | Cutoff |
|---|---:|---:|---:|---:|---:|---:|
| idyom_cpint | 10 | 2 | 6 | 16 | N/A | 3.0085983 |
| idyom_cpint | 14 | 12 | 0 | 28 | N/A | 2.8870964 |
| idyom_cpint | 18 | 26 | 2 | 32 | N/A | 2.8927476 |
| spock_window_interval_edit | 10 | 20 | 2 | 40 | 20 | 0.2222222222222222 |
| spock_window_interval_edit | 14 | 38 | 4 | 38 | 34 | 0.3076923076923077 |
| spock_window_interval_edit | 18 | 40 | 6 | 40 | 40 | 0.4117647058823529 |
| spock_window_pitch_edit | 10 | 40 | 2 | 40 | 40 | 0.2 |
| spock_window_pitch_edit | 14 | 40 | 0 | 40 | 36 | 0.2857142857142857 |
| spock_window_pitch_edit | 18 | 40 | 4 | 40 | 40 | 0.3333333333333333 |
| spock_window_pitch_rhythm | 10 | 40 | 5 | 40 | 40 | 0.20147058823529412 |
| spock_window_pitch_rhythm | 14 | 40 | 2 | 40 | 40 | 0.2781719245075079 |
| spock_window_pitch_rhythm | 18 | 40 | 16 | 40 | 40 | 0.34444444444444444 |

Anchored pitch edit achieves 120/120 source retrieval, 6/120 absent accepts (exactly 5% pooled), exact/worst-case-within-one-note 116/120; 10 notes 40/40, 2/40 false, 14 notes 40/40, 0/40 false with 36/40 location, 18 notes 40/40, 4/40 false (10%, fails length-specific 5%). Pitch/rhythm improves location to 120/120 but 23/120 false accepts (19.17%) and is not suitable at this cutoff. All synthetic decoys rejected, false accepts from other cross-family candidates. Native whole-sequence CPINT 40/120 correct accepted; 8/120 false; differing search design precludes broad superiority claim. No threshold retrofitting. Goal met pooled for anchored edit with subgroup failure; runtime PASS, scientific/production acceptance not established.

## Editor challenge
Repeatedly studied corpus and correlated synthetic variants, 10 origins per split, cross-family proxy negatives not verified non-borrowing, sample and length-specific shifts, fixed window length, single interior substitution, no arbitrary insertions/deletions in full-melody test. Complete symbolic tune sequences not complete popular-song audio, no independent human judgments. Distinctive repeated phrases can give multiple legitimate locations; conservative location metric treats remote ties as failures. 10–18 notes chosen as priority, not hard similarity evidence standard. 5% exploratory goal is not a population guarantee. Next investigate false matches, correct length-specific rejection without sacrificing recall, compare local IDyOM window baseline and independently annotated examples. No production deployment.

## Full measured metrics (120 rows)
| Method | Notes | Split | Variant | N | TP | FP | TN | Top1 | Top5 | MRR | Cutoff | Decoy accepted | Near | Exact |
|---|---:|---|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| idyom_cpint | 10 | calibration | ALL | 40 | 4 | 2 | 38 | 18 | 26 | 0.543935 | 3.0085983 | 0 | N/A | N/A |
| idyom_cpint | 10 | calibration | transpose | 10 | 2 | 1 | 9 | 7 | 8 | 0.761111 | 3.0085983 | 0 | N/A | N/A |
| idyom_cpint | 10 | calibration | pitch | 10 | 0 | 0 | 10 | 2 | 5 | 0.326759 | 3.0085983 | 0 | N/A | N/A |
| idyom_cpint | 10 | calibration | rhythm | 10 | 2 | 1 | 9 | 7 | 8 | 0.761111 | 3.0085983 | 0 | N/A | N/A |
| idyom_cpint | 10 | calibration | combined | 10 | 0 | 0 | 10 | 2 | 5 | 0.326759 | 3.0085983 | 0 | N/A | N/A |
| idyom_cpint | 10 | diagnostic | ALL | 40 | 2 | 6 | 34 | 16 | 28 | 0.50969 | 3.0085983 | 0 | N/A | N/A |
| idyom_cpint | 10 | diagnostic | transpose | 10 | 1 | 3 | 7 | 4 | 8 | 0.521917 | 3.0085983 | 0 | N/A | N/A |
| idyom_cpint | 10 | diagnostic | pitch | 10 | 0 | 0 | 10 | 4 | 6 | 0.497464 | 3.0085983 | 0 | N/A | N/A |
| idyom_cpint | 10 | diagnostic | rhythm | 10 | 1 | 3 | 7 | 4 | 8 | 0.521917 | 3.0085983 | 0 | N/A | N/A |
| idyom_cpint | 10 | diagnostic | combined | 10 | 0 | 0 | 10 | 4 | 6 | 0.497464 | 3.0085983 | 0 | N/A | N/A |
| idyom_cpint | 14 | calibration | ALL | 40 | 12 | 2 | 38 | 30 | 40 | 0.86 | 2.8870964 | 0 | N/A | N/A |
| idyom_cpint | 14 | calibration | transpose | 10 | 6 | 1 | 9 | 10 | 10 | 1 | 2.8870964 | 0 | N/A | N/A |
| idyom_cpint | 14 | calibration | pitch | 10 | 0 | 0 | 10 | 5 | 10 | 0.72 | 2.8870964 | 0 | N/A | N/A |
| idyom_cpint | 14 | calibration | rhythm | 10 | 6 | 1 | 9 | 10 | 10 | 1 | 2.8870964 | 0 | N/A | N/A |
| idyom_cpint | 14 | calibration | combined | 10 | 0 | 0 | 10 | 5 | 10 | 0.72 | 2.8870964 | 0 | N/A | N/A |
| idyom_cpint | 14 | diagnostic | ALL | 40 | 12 | 0 | 40 | 28 | 36 | 0.789167 | 2.8870964 | 0 | N/A | N/A |
| idyom_cpint | 14 | diagnostic | transpose | 10 | 4 | 0 | 10 | 9 | 10 | 0.95 | 2.8870964 | 0 | N/A | N/A |
| idyom_cpint | 14 | diagnostic | pitch | 10 | 2 | 0 | 10 | 5 | 8 | 0.628333 | 2.8870964 | 0 | N/A | N/A |
| idyom_cpint | 14 | diagnostic | rhythm | 10 | 4 | 0 | 10 | 9 | 10 | 0.95 | 2.8870964 | 0 | N/A | N/A |
| idyom_cpint | 14 | diagnostic | combined | 10 | 2 | 0 | 10 | 5 | 8 | 0.628333 | 2.8870964 | 0 | N/A | N/A |
| idyom_cpint | 18 | calibration | ALL | 40 | 26 | 2 | 38 | 40 | 40 | 1 | 2.8927476 | 0 | N/A | N/A |
| idyom_cpint | 18 | calibration | transpose | 10 | 9 | 1 | 9 | 10 | 10 | 1 | 2.8927476 | 0 | N/A | N/A |
| idyom_cpint | 18 | calibration | pitch | 10 | 4 | 0 | 10 | 10 | 10 | 1 | 2.8927476 | 0 | N/A | N/A |
| idyom_cpint | 18 | calibration | rhythm | 10 | 9 | 1 | 9 | 10 | 10 | 1 | 2.8927476 | 0 | N/A | N/A |
| idyom_cpint | 18 | calibration | combined | 10 | 4 | 0 | 10 | 10 | 10 | 1 | 2.8927476 | 0 | N/A | N/A |
| idyom_cpint | 18 | diagnostic | ALL | 40 | 26 | 2 | 38 | 32 | 36 | 0.863393 | 2.8927476 | 0 | N/A | N/A |
| idyom_cpint | 18 | diagnostic | transpose | 10 | 8 | 1 | 9 | 8 | 9 | 0.8625 | 2.8927476 | 0 | N/A | N/A |
| idyom_cpint | 18 | diagnostic | pitch | 10 | 5 | 0 | 10 | 8 | 9 | 0.864286 | 2.8927476 | 0 | N/A | N/A |
| idyom_cpint | 18 | diagnostic | rhythm | 10 | 8 | 1 | 9 | 8 | 9 | 0.8625 | 2.8927476 | 0 | N/A | N/A |
| idyom_cpint | 18 | diagnostic | combined | 10 | 5 | 0 | 10 | 8 | 9 | 0.864286 | 2.8927476 | 0 | N/A | N/A |
| spock_window_interval_edit | 10 | calibration | ALL | 40 | 20 | 2 | 38 | 38 | 40 | 0.96 | 0.2222222222222222 | 0 | 20 | 20 |
| spock_window_interval_edit | 10 | calibration | transpose | 10 | 10 | 0 | 10 | 10 | 10 | 1 | 0.2222222222222222 | 0 | 10 | 10 |
| spock_window_interval_edit | 10 | calibration | pitch | 10 | 0 | 1 | 9 | 9 | 10 | 0.92 | 0.2222222222222222 | 0 | 0 | 0 |
| spock_window_interval_edit | 10 | calibration | rhythm | 10 | 10 | 0 | 10 | 10 | 10 | 1 | 0.2222222222222222 | 0 | 10 | 10 |
| spock_window_interval_edit | 10 | calibration | combined | 10 | 0 | 1 | 9 | 9 | 10 | 0.92 | 0.2222222222222222 | 0 | 0 | 0 |
| spock_window_interval_edit | 10 | diagnostic | ALL | 40 | 20 | 2 | 38 | 40 | 40 | 1 | 0.2222222222222222 | 0 | 20 | 20 |
| spock_window_interval_edit | 10 | diagnostic | transpose | 10 | 10 | 1 | 9 | 10 | 10 | 1 | 0.2222222222222222 | 0 | 10 | 10 |
| spock_window_interval_edit | 10 | diagnostic | pitch | 10 | 0 | 0 | 10 | 10 | 10 | 1 | 0.2222222222222222 | 0 | 0 | 0 |
| spock_window_interval_edit | 10 | diagnostic | rhythm | 10 | 10 | 1 | 9 | 10 | 10 | 1 | 0.2222222222222222 | 0 | 10 | 10 |
| spock_window_interval_edit | 10 | diagnostic | combined | 10 | 0 | 0 | 10 | 10 | 10 | 1 | 0.2222222222222222 | 0 | 0 | 0 |
| spock_window_interval_edit | 14 | calibration | ALL | 40 | 40 | 2 | 38 | 40 | 40 | 1 | 0.3076923076923077 | 0 | 36 | 36 |
| spock_window_interval_edit | 14 | calibration | transpose | 10 | 10 | 1 | 9 | 10 | 10 | 1 | 0.3076923076923077 | 0 | 9 | 9 |
| spock_window_interval_edit | 14 | calibration | pitch | 10 | 10 | 0 | 10 | 10 | 10 | 1 | 0.3076923076923077 | 0 | 9 | 9 |
| spock_window_interval_edit | 14 | calibration | rhythm | 10 | 10 | 1 | 9 | 10 | 10 | 1 | 0.3076923076923077 | 0 | 9 | 9 |
| spock_window_interval_edit | 14 | calibration | combined | 10 | 10 | 0 | 10 | 10 | 10 | 1 | 0.3076923076923077 | 0 | 9 | 9 |
| spock_window_interval_edit | 14 | diagnostic | ALL | 40 | 38 | 4 | 36 | 38 | 40 | 0.966667 | 0.3076923076923077 | 0 | 34 | 34 |
| spock_window_interval_edit | 14 | diagnostic | transpose | 10 | 10 | 1 | 9 | 10 | 10 | 1 | 0.3076923076923077 | 0 | 9 | 9 |
| spock_window_interval_edit | 14 | diagnostic | pitch | 10 | 9 | 1 | 9 | 9 | 10 | 0.933333 | 0.3076923076923077 | 0 | 8 | 8 |
| spock_window_interval_edit | 14 | diagnostic | rhythm | 10 | 10 | 1 | 9 | 10 | 10 | 1 | 0.3076923076923077 | 0 | 9 | 9 |
| spock_window_interval_edit | 14 | diagnostic | combined | 10 | 9 | 1 | 9 | 9 | 10 | 0.933333 | 0.3076923076923077 | 0 | 8 | 8 |
| spock_window_interval_edit | 18 | calibration | ALL | 40 | 40 | 0 | 40 | 40 | 40 | 1 | 0.4117647058823529 | 0 | 40 | 40 |
| spock_window_interval_edit | 18 | calibration | transpose | 10 | 10 | 0 | 10 | 10 | 10 | 1 | 0.4117647058823529 | 0 | 10 | 10 |
| spock_window_interval_edit | 18 | calibration | pitch | 10 | 10 | 0 | 10 | 10 | 10 | 1 | 0.4117647058823529 | 0 | 10 | 10 |
| spock_window_interval_edit | 18 | calibration | rhythm | 10 | 10 | 0 | 10 | 10 | 10 | 1 | 0.4117647058823529 | 0 | 10 | 10 |
| spock_window_interval_edit | 18 | calibration | combined | 10 | 10 | 0 | 10 | 10 | 10 | 1 | 0.4117647058823529 | 0 | 10 | 10 |
| spock_window_interval_edit | 18 | diagnostic | ALL | 40 | 40 | 6 | 34 | 40 | 40 | 1 | 0.4117647058823529 | 0 | 40 | 40 |
| spock_window_interval_edit | 18 | diagnostic | transpose | 10 | 10 | 3 | 7 | 10 | 10 | 1 | 0.4117647058823529 | 0 | 10 | 10 |
| spock_window_interval_edit | 18 | diagnostic | pitch | 10 | 10 | 0 | 10 | 10 | 10 | 1 | 0.4117647058823529 | 0 | 10 | 10 |
| spock_window_interval_edit | 18 | diagnostic | rhythm | 10 | 10 | 3 | 7 | 10 | 10 | 1 | 0.4117647058823529 | 0 | 10 | 10 |
| spock_window_interval_edit | 18 | diagnostic | combined | 10 | 10 | 0 | 10 | 10 | 10 | 1 | 0.4117647058823529 | 0 | 10 | 10 |
| spock_window_pitch_edit | 10 | calibration | ALL | 40 | 40 | 2 | 38 | 40 | 40 | 1 | 0.2 | 0 | 40 | 40 |
| spock_window_pitch_edit | 10 | calibration | transpose | 10 | 10 | 1 | 9 | 10 | 10 | 1 | 0.2 | 0 | 10 | 10 |
| spock_window_pitch_edit | 10 | calibration | pitch | 10 | 10 | 0 | 10 | 10 | 10 | 1 | 0.2 | 0 | 10 | 10 |
| spock_window_pitch_edit | 10 | calibration | rhythm | 10 | 10 | 1 | 9 | 10 | 10 | 1 | 0.2 | 0 | 10 | 10 |
| spock_window_pitch_edit | 10 | calibration | combined | 10 | 10 | 0 | 10 | 10 | 10 | 1 | 0.2 | 0 | 10 | 10 |
| spock_window_pitch_edit | 10 | diagnostic | ALL | 40 | 40 | 2 | 38 | 40 | 40 | 1 | 0.2 | 0 | 40 | 40 |
| spock_window_pitch_edit | 10 | diagnostic | transpose | 10 | 10 | 1 | 9 | 10 | 10 | 1 | 0.2 | 0 | 10 | 10 |
| spock_window_pitch_edit | 10 | diagnostic | pitch | 10 | 10 | 0 | 10 | 10 | 10 | 1 | 0.2 | 0 | 10 | 10 |
| spock_window_pitch_edit | 10 | diagnostic | rhythm | 10 | 10 | 1 | 9 | 10 | 10 | 1 | 0.2 | 0 | 10 | 10 |
| spock_window_pitch_edit | 10 | diagnostic | combined | 10 | 10 | 0 | 10 | 10 | 10 | 1 | 0.2 | 0 | 10 | 10 |
| spock_window_pitch_edit | 14 | calibration | ALL | 40 | 40 | 0 | 40 | 40 | 40 | 1 | 0.2857142857142857 | 0 | 36 | 36 |
| spock_window_pitch_edit | 14 | calibration | transpose | 10 | 10 | 0 | 10 | 10 | 10 | 1 | 0.2857142857142857 | 0 | 9 | 9 |
| spock_window_pitch_edit | 14 | calibration | pitch | 10 | 10 | 0 | 10 | 10 | 10 | 1 | 0.2857142857142857 | 0 | 9 | 9 |
| spock_window_pitch_edit | 14 | calibration | rhythm | 10 | 10 | 0 | 10 | 10 | 10 | 1 | 0.2857142857142857 | 0 | 9 | 9 |
| spock_window_pitch_edit | 14 | calibration | combined | 10 | 10 | 0 | 10 | 10 | 10 | 1 | 0.2857142857142857 | 0 | 9 | 9 |
| spock_window_pitch_edit | 14 | diagnostic | ALL | 40 | 40 | 0 | 40 | 40 | 40 | 1 | 0.2857142857142857 | 0 | 36 | 36 |
| spock_window_pitch_edit | 14 | diagnostic | transpose | 10 | 10 | 0 | 10 | 10 | 10 | 1 | 0.2857142857142857 | 0 | 9 | 9 |
| spock_window_pitch_edit | 14 | diagnostic | pitch | 10 | 10 | 0 | 10 | 10 | 10 | 1 | 0.2857142857142857 | 0 | 9 | 9 |
| spock_window_pitch_edit | 14 | diagnostic | rhythm | 10 | 10 | 0 | 10 | 10 | 10 | 1 | 0.2857142857142857 | 0 | 9 | 9 |
| spock_window_pitch_edit | 14 | diagnostic | combined | 10 | 10 | 0 | 10 | 10 | 10 | 1 | 0.2857142857142857 | 0 | 9 | 9 |
| spock_window_pitch_edit | 18 | calibration | ALL | 40 | 40 | 0 | 40 | 40 | 40 | 1 | 0.3333333333333333 | 0 | 40 | 40 |
| spock_window_pitch_edit | 18 | calibration | transpose | 10 | 10 | 0 | 10 | 10 | 10 | 1 | 0.3333333333333333 | 0 | 10 | 10 |
| spock_window_pitch_edit | 18 | calibration | pitch | 10 | 10 | 0 | 10 | 10 | 10 | 1 | 0.3333333333333333 | 0 | 10 | 10 |
| spock_window_pitch_edit | 18 | calibration | rhythm | 10 | 10 | 0 | 10 | 10 | 10 | 1 | 0.3333333333333333 | 0 | 10 | 10 |
| spock_window_pitch_edit | 18 | calibration | combined | 10 | 10 | 0 | 10 | 10 | 10 | 1 | 0.3333333333333333 | 0 | 10 | 10 |
| spock_window_pitch_edit | 18 | diagnostic | ALL | 40 | 40 | 4 | 36 | 40 | 40 | 1 | 0.3333333333333333 | 0 | 40 | 40 |
| spock_window_pitch_edit | 18 | diagnostic | transpose | 10 | 10 | 2 | 8 | 10 | 10 | 1 | 0.3333333333333333 | 0 | 10 | 10 |
| spock_window_pitch_edit | 18 | diagnostic | pitch | 10 | 10 | 0 | 10 | 10 | 10 | 1 | 0.3333333333333333 | 0 | 10 | 10 |
| spock_window_pitch_edit | 18 | diagnostic | rhythm | 10 | 10 | 2 | 8 | 10 | 10 | 1 | 0.3333333333333333 | 0 | 10 | 10 |
| spock_window_pitch_edit | 18 | diagnostic | combined | 10 | 10 | 0 | 10 | 10 | 10 | 1 | 0.3333333333333333 | 0 | 10 | 10 |
| spock_window_pitch_rhythm | 10 | calibration | ALL | 40 | 40 | 2 | 38 | 40 | 40 | 1 | 0.20147058823529412 | 0 | 40 | 40 |
| spock_window_pitch_rhythm | 10 | calibration | transpose | 10 | 10 | 1 | 9 | 10 | 10 | 1 | 0.20147058823529412 | 0 | 10 | 10 |
| spock_window_pitch_rhythm | 10 | calibration | pitch | 10 | 10 | 0 | 10 | 10 | 10 | 1 | 0.20147058823529412 | 0 | 10 | 10 |
| spock_window_pitch_rhythm | 10 | calibration | rhythm | 10 | 10 | 1 | 9 | 10 | 10 | 1 | 0.20147058823529412 | 0 | 10 | 10 |
| spock_window_pitch_rhythm | 10 | calibration | combined | 10 | 10 | 0 | 10 | 10 | 10 | 1 | 0.20147058823529412 | 0 | 10 | 10 |
| spock_window_pitch_rhythm | 10 | diagnostic | ALL | 40 | 40 | 5 | 35 | 40 | 40 | 1 | 0.20147058823529412 | 0 | 40 | 40 |
| spock_window_pitch_rhythm | 10 | diagnostic | transpose | 10 | 10 | 2 | 8 | 10 | 10 | 1 | 0.20147058823529412 | 0 | 10 | 10 |
| spock_window_pitch_rhythm | 10 | diagnostic | pitch | 10 | 10 | 2 | 8 | 10 | 10 | 1 | 0.20147058823529412 | 0 | 10 | 10 |
| spock_window_pitch_rhythm | 10 | diagnostic | rhythm | 10 | 10 | 1 | 9 | 10 | 10 | 1 | 0.20147058823529412 | 0 | 10 | 10 |
| spock_window_pitch_rhythm | 10 | diagnostic | combined | 10 | 10 | 0 | 10 | 10 | 10 | 1 | 0.20147058823529412 | 0 | 10 | 10 |
| spock_window_pitch_rhythm | 14 | calibration | ALL | 40 | 40 | 2 | 38 | 40 | 40 | 1 | 0.2781719245075079 | 0 | 36 | 36 |
| spock_window_pitch_rhythm | 14 | calibration | transpose | 10 | 10 | 1 | 9 | 10 | 10 | 1 | 0.2781719245075079 | 0 | 9 | 9 |
| spock_window_pitch_rhythm | 14 | calibration | pitch | 10 | 10 | 1 | 9 | 10 | 10 | 1 | 0.2781719245075079 | 0 | 9 | 9 |
| spock_window_pitch_rhythm | 14 | calibration | rhythm | 10 | 10 | 0 | 10 | 10 | 10 | 1 | 0.2781719245075079 | 0 | 9 | 9 |
| spock_window_pitch_rhythm | 14 | calibration | combined | 10 | 10 | 0 | 10 | 10 | 10 | 1 | 0.2781719245075079 | 0 | 9 | 9 |
| spock_window_pitch_rhythm | 14 | diagnostic | ALL | 40 | 40 | 2 | 38 | 40 | 40 | 1 | 0.2781719245075079 | 0 | 40 | 40 |
| spock_window_pitch_rhythm | 14 | diagnostic | transpose | 10 | 10 | 1 | 9 | 10 | 10 | 1 | 0.2781719245075079 | 0 | 10 | 10 |
| spock_window_pitch_rhythm | 14 | diagnostic | pitch | 10 | 10 | 0 | 10 | 10 | 10 | 1 | 0.2781719245075079 | 0 | 10 | 10 |
| spock_window_pitch_rhythm | 14 | diagnostic | rhythm | 10 | 10 | 1 | 9 | 10 | 10 | 1 | 0.2781719245075079 | 0 | 10 | 10 |
| spock_window_pitch_rhythm | 14 | diagnostic | combined | 10 | 10 | 0 | 10 | 10 | 10 | 1 | 0.2781719245075079 | 0 | 10 | 10 |
| spock_window_pitch_rhythm | 18 | calibration | ALL | 40 | 40 | 2 | 38 | 40 | 40 | 1 | 0.34444444444444444 | 0 | 40 | 40 |
| spock_window_pitch_rhythm | 18 | calibration | transpose | 10 | 10 | 1 | 9 | 10 | 10 | 1 | 0.34444444444444444 | 0 | 10 | 10 |
| spock_window_pitch_rhythm | 18 | calibration | pitch | 10 | 10 | 0 | 10 | 10 | 10 | 1 | 0.34444444444444444 | 0 | 10 | 10 |
| spock_window_pitch_rhythm | 18 | calibration | rhythm | 10 | 10 | 1 | 9 | 10 | 10 | 1 | 0.34444444444444444 | 0 | 10 | 10 |
| spock_window_pitch_rhythm | 18 | calibration | combined | 10 | 10 | 0 | 10 | 10 | 10 | 1 | 0.34444444444444444 | 0 | 10 | 10 |
| spock_window_pitch_rhythm | 18 | diagnostic | ALL | 40 | 40 | 16 | 24 | 40 | 40 | 1 | 0.34444444444444444 | 0 | 40 | 40 |
| spock_window_pitch_rhythm | 18 | diagnostic | transpose | 10 | 10 | 5 | 5 | 10 | 10 | 1 | 0.34444444444444444 | 0 | 10 | 10 |
| spock_window_pitch_rhythm | 18 | diagnostic | pitch | 10 | 10 | 4 | 6 | 10 | 10 | 1 | 0.34444444444444444 | 0 | 10 | 10 |
| spock_window_pitch_rhythm | 18 | diagnostic | rhythm | 10 | 10 | 4 | 6 | 10 | 10 | 1 | 0.34444444444444444 | 0 | 10 | 10 |
| spock_window_pitch_rhythm | 18 | diagnostic | combined | 10 | 10 | 3 | 7 | 10 | 10 | 1 | 0.34444444444444444 | 0 | 10 | 10 |
