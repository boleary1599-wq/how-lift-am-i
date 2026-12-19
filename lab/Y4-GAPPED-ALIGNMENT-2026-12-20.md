# Y4 — pitch-only gapped alignment engineering pilot (20 December 2026 JST)

Master Bible Index, Project Bible, Techman restart checkpoint, Y3b, original freeze-candidate framework and exact research comparator consulted. Implements the gapped alignment direction from research correspondence; not a reproduction of PMI or a calibrated detector. Priority: isolate alignment robustness following real-singing transcription error observations. Catalogue access remains unresolved; research-only.

## Implementation
[y4_alignment.py](y4_alignment.py) uses unit-cost semiglobal Needleman–Wunsch/edit DP: complete query, arbitrary contiguous candidate segment, free candidate flanks, paid internal insertions/deletions/substitutions. Searches constant integer transpositions obtainable from pitch pairs; if no pitch match is possible, a new offset cannot reduce unit edit distance. Returns source segment, offset, operation traceback M/S/I/D, query-normalized cost. Equal-cost paths prefer exact matches, then smaller absolute offset; no special discount for a split or time information. A split is represented as an extra repeated note and one insertion. Costs are fixed unit engineering choices, not fitted; Y5 is penalty calibration. The old comparison already allows Levenshtein edits but constrains candidate windows to the query length and anchors each first pitch. Direct baseline from research/local-idyom-five lab/compare_audio_v1.py blob b6c5607285ca32e98972fb431d278b9ed53df952; scalar equivalent matches all 24 example minimum-edit results from actual old NumPy comparator on identical ten-note query/14-note candidate test inputs (seed 401, every third has exact transposed embedded source). No changes to old matcher.

## Test
Run `cd lab && python y4_test.py`. Python 3.12.16. Seven exact controls and 30 independent brute-force segment/offset recursive edit oracle cases passed, every traceback validated, invalid empty/noninteger/out-of-range input rejected. 12 distinct original 10-note random-walk motives, deterministic seed 20261220; one mutated, transposed candidate per source per condition, three unrelated prefix and suffix notes. 12 queries per panel, 144 pair scores per condition per method; 1,440 total. Each source-present comparison has a corresponding 11-source-absent panel (closest other candidate). Unique top1 excludes ties. No threshold chosen or adjusted.

| Condition | Fixed unique top1 / 12 | Gapped unique top1 / 12 | Fixed mean source edits | Gapped mean source edits | Fixed closest unrelated mean edits | Gapped closest unrelated mean edits |
|---|---:|---:|---:|---:|---:|---:|
| Exact/transposed |12|12|0|0|6.25|5.17|
| Two missing (including opening note) |2|12|7.33|1.92|6.08|5.17|
| Two extra |12|12|3.75|2|6.42|5.08|
| Two split/repeated |12|12|3.92|2|6.17|5.08|
| Mixed delete/extra/split |1|12|6.83|3|5.92|5.25|
| Total |39/60|60/60|||||

Fixed mixed condition has three ties for first; none for gapped across all tests. Gapped unrelated candidates also become closer (mean closest absent 5.15 vs fixed 6.17 edits across balanced panels); cannot interpret improvement alone as false-positive control. Observed gapped unrelated min 4, source max 3, but do not set a cutoff from these reused synthetic motifs. Gapped CPU panel times ~0.50–0.66 s vs anchored scalar ~0.020–0.027 s; not vectorized production baseline comparison or catalogue speed. Note-only metric, no absolute durations, no split discount. 

## Technical Editor challenge
The test has only 12 original motifs reused across conditions, not independent 60 musical examples, and random-walk negatives are easier than stylistically related pop or common motifs. First-note deletion explicitly disadvantages anchored baseline: improvement couples offset search and flexible window lengths, not gaps alone. Need future factorial ablation of transposition anchor and variable-length alignment. Semiglobal alignment can choose a small segment and delete many query notes, as repeated-note control shows; require coverage/length constraints in Y5. Some source scores below known edit count arise from coincidental match with flanks; no guaranteed boundary recovery. Gapped search also reduces unrelated distances, and costs much more CPU time. No independent human musical review; independent brute-force implementation and trace replay verify algorithm only. Y4 engineering gate sufficient for penalty/coverage experiments, not scientific/production acceptance. Next Y5 compare gap cost, length/coverage constraints, split handling and false positives on separate calibration and diagnostic motifs; retain Y6 weight experiment and Y8 PMI. Real singing, rhythm, source-present/absent calibration and rights gates remain open.

## Actual output
```jsonl
{"control": "exact_transposed", "fixed": 0, "gapped": 0, "offset": 5, "segment": [0, 10], "operations": "MMMMMMMMMM"}
{"control": "missing_middle", "fixed": null, "gapped": 1, "offset": 0, "segment": [0, 9], "operations": "MMMMDMMMMM"}
{"control": "extra_middle", "fixed": 2, "gapped": 1, "offset": 0, "segment": [0, 11], "operations": "MMMMIMMMMMM"}
{"control": "split_middle", "fixed": 2, "gapped": 1, "offset": 0, "segment": [0, 11], "operations": "MMMMIMMMMMM"}
{"control": "missing_first", "fixed": null, "gapped": 1, "offset": 0, "segment": [0, 9], "operations": "DMMMMMMMMM"}
{"control": "mixed", "fixed": 2, "gapped": 2, "offset": 0, "segment": [0, 10], "operations": "MMIMMMDMMMM"}
{"control": "unrelated_repeated", "fixed": 9, "gapped": 9, "offset": 0, "segment": [0, 1], "operations": "MDDDDDDDDD"}
{"oracle_checks": 30, "status": "pass"}
{"condition": "exact", "method": "fixed", "queries": 12, "comparisons": 144, "unique_top1": 12, "ties_for_top1": 0, "source_edits": [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0], "closest_absent_edits": [6, 7, 7, 5, 6, 6, 7, 6, 7, 7, 5, 6], "mean_source_edits": 0, "mean_closest_absent_edits": 6.25, "seconds": 0.027490459999853556}
{"condition": "exact", "method": "gapped", "queries": 12, "comparisons": 144, "unique_top1": 12, "ties_for_top1": 0, "source_edits": [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0], "closest_absent_edits": [5, 5, 6, 5, 5, 6, 6, 4, 5, 5, 5, 5], "mean_source_edits": 0, "mean_closest_absent_edits": 5.166666666666667, "seconds": 0.6249637379999058}
{"condition": "delete2", "method": "fixed", "queries": 12, "comparisons": 144, "unique_top1": 2, "ties_for_top1": 0, "source_edits": [8, 8, 8, 8, 8, 8, 6, 8, 2, 8, 8, 8], "closest_absent_edits": [6, 6, 7, 4, 5, 7, 7, 5, 7, 7, 6, 6], "mean_source_edits": 7.333333333333333, "mean_closest_absent_edits": 6.083333333333333, "seconds": 0.020036669000091933}
{"condition": "delete2", "method": "gapped", "queries": 12, "comparisons": 144, "unique_top1": 12, "ties_for_top1": 0, "source_edits": [2, 2, 2, 2, 2, 2, 2, 2, 1, 2, 2, 2], "closest_absent_edits": [5, 5, 6, 4, 5, 6, 6, 5, 5, 5, 5, 5], "mean_source_edits": 1.9166666666666667, "mean_closest_absent_edits": 5.166666666666667, "seconds": 0.500277757000049}
{"condition": "insert2", "method": "fixed", "queries": 12, "comparisons": 144, "unique_top1": 12, "ties_for_top1": 0, "source_edits": [4, 4, 4, 4, 3, 3, 4, 4, 4, 4, 4, 3], "closest_absent_edits": [7, 7, 7, 6, 6, 5, 7, 5, 7, 6, 7, 7], "mean_source_edits": 3.75, "mean_closest_absent_edits": 6.416666666666667, "seconds": 0.022425781000038114}
{"condition": "insert2", "method": "gapped", "queries": 12, "comparisons": 144, "unique_top1": 12, "ties_for_top1": 0, "source_edits": [2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2], "closest_absent_edits": [5, 5, 6, 5, 5, 5, 6, 5, 5, 5, 4, 5], "mean_source_edits": 2, "mean_closest_absent_edits": 5.083333333333333, "seconds": 0.6525789920001444}
{"condition": "split2", "method": "fixed", "queries": 12, "comparisons": 144, "unique_top1": 12, "ties_for_top1": 0, "source_edits": [4, 4, 4, 4, 3, 4, 4, 4, 4, 4, 4, 4], "closest_absent_edits": [7, 6, 7, 6, 6, 6, 6, 6, 6, 5, 6, 7], "mean_source_edits": 3.9166666666666665, "mean_closest_absent_edits": 6.166666666666667, "seconds": 0.02262449399995603}
{"condition": "split2", "method": "gapped", "queries": 12, "comparisons": 144, "unique_top1": 12, "ties_for_top1": 0, "source_edits": [2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2], "closest_absent_edits": [5, 4, 6, 5, 5, 5, 6, 5, 5, 5, 5, 5], "mean_source_edits": 2, "mean_closest_absent_edits": 5.083333333333333, "seconds": 0.6569103559997984}
{"condition": "mixed", "method": "fixed", "queries": 12, "comparisons": 144, "unique_top1": 1, "ties_for_top1": 3, "source_edits": [8, 7, 8, 7, 7, 7, 4, 6, 8, 5, 7, 8], "closest_absent_edits": [5, 7, 6, 6, 5, 6, 6, 6, 7, 5, 6, 6], "mean_source_edits": 6.833333333333333, "mean_closest_absent_edits": 5.916666666666667, "seconds": 0.021764214000086213}
{"condition": "mixed", "method": "gapped", "queries": 12, "comparisons": 144, "unique_top1": 12, "ties_for_top1": 0, "source_edits": [3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3], "closest_absent_edits": [5, 5, 6, 5, 5, 6, 6, 5, 5, 4, 5, 6], "mean_source_edits": 3, "mean_closest_absent_edits": 5.25, "seconds": 0.612362186999917}

```
