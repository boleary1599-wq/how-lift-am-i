# LIFTED — Research preview: melodic fragment retrieval

**Status: exploratory non-commercial research prototype, 17 December 2026 (JST).** Prepared for methodological feedback, not as a validated plagiarism detector, commercial catalogue search engine, or attribution system.

## Research question

Can a system retrieve musically meaningful **local melodic passages** shared between different works, while rejecting short conventional patterns and other accidental similarities? The target is cross-composition discovery in popular music. Whole-tune family retrieval, known-origin transformed excerpts, extraction from audio, and documentary corroboration are distinct tasks; success on any one is insufficient to establish the others.

## Architecture and available demonstration

- **Merlin** — melodic event extraction from licensed audio. The current experimental browser extractor is not a validated predominant-melody transcriber. Source separation and established estimators have been evaluated separately.
- **Spock** — symbolic pitch, interval, contour, relative timing, local alignment and distinctiveness experiments. The measurements below are laboratory implementations, not an inference of a creative relationship.
- **Holmes** — documentary discovery (recording identity, published comparisons, admissions, credits, disputes). Documentary evidence may corroborate a musically supported relationship; it is not an acoustic measurement.

[Controlled browser melody laboratory](https://boleary1599-wq.github.io/how-lift-am-i/lifted-lab.html): 20 guitar pieces and 20 familiar simplified song excerpts, ranked computed comparisons and synthesized A/B playback. The CEO exercised the five functional checks and an automated Chrome deployment test also passed ([run](https://github.com/boleary1599-wq/how-lift-am-i/actions/runs/49289649391)). This demonstration uses [the earlier JS matcher](melodic-analysis.mjs), **not** the Python R8/R9A benchmark. Playback and displayed distances are not a validated audio or musical-accuracy test.

## Datasets, provenance and permissions

- **Meertens MTC-ANN-2.0.1 sequences 1.1**, [Zenodo 3551003](https://doi.org/10.5281/zenodo.3551003). Original licence and archive verified against published MD5 in [run 49805565534](https://github.com/boleary1599-wq/how-lift-am-i/actions/runs/49805565534); SHA-256 archive `6316ab402994ba597d5dfff265cd32ba5d7f576cc21892facda0ccffcd0c063f`, licence `472f937a32cdd607f52f3e5a6d694e7590a0ce0566d6fa0a0501d3c749ef3cab`. 360 unique melodies, 26 nonempty tune families, 8–27 melodies per family. CC BY-NC-SA 3.0 Unported; attribution required and applicable share-alike; no raw source records or audio redistributed here. Family labels are a proxy for relatedness, not labels for borrowing or for independently aligned fragments.
- **Jazzomat WJAZD** and **BiMMuDa**: 456 solos + 363 eligible full-song transcriptions = 819 source-prefixed symbolic records in an ephemeral index ([run 49568850441](https://github.com/boleary1599-wq/how-lift-am-i/actions/runs/49568850441)). BiMMuDa: Hamilton, Clemente, Hall and Pearce, 2024, [DOI 10.5334/tismir.168](https://doi.org/10.5334/tismir.168), research use only. This is not clearance to redistribute or monetize compositions. WJAZD attribution and licence must accompany any permitted redistribution. No tracks or raw melody files are published by these workflows.
- **MedleyDB**, Bittner et al., ISMIR 2014 ([paper](https://archives.ismir.net/ismir2014/2014_ISMIR_Proceedings.pdf#page=187)). Current sample access is research-only; broader access was requested, not granted. No sample audio redistributed.

## Reproducible symbolic experiments

All distances below are lower-is-closer where applicable. They are not probabilities, G–5 ratings, or copying verdicts. Source files and run logs are the reproducibility records.

### R6A — known-origin excerpt retrieval

20 deterministically selected source passages (first ten eligible from each catalogue), first 12 notes; 100 transformed queries (five per passage: transposition, tempo scaling, alternating onset perturbation, one substitution, one deletion). Exact 11-interval index versus bounded interval edit search allowing 10–12 intervals. Worst-case tied rank. The source is in the catalogue and is scored like every other entry. [Actual run 49787621469](https://github.com/boleary1599-wq/how-lift-am-i/actions/runs/49787621469).

| Method | Top 1 | Top 5 | MRR |
|---|---:|---:|---:|
| Exact | 60/100 | 60/100 | .600 |
| Approximate | 91/100 | 100/100 | .9483 |

Caveat: the fixed-length exact baseline cannot recover shortened queries under its definition; pitch-only search ignores timing perturbations. These are known-origin synthetic transformations, not independent musical borrowings.

### R6B — leave-one-out family retrieval

All 360 queries against 359 other melodies, 64,620 unordered pair comparisons; same ID excluded; labels enter evaluation only. Exact 11-interval window-set Jaccard distance versus full-sequence unit-cost semitone-interval Levenshtein distance, divided by the longer sequence length. Worst-case tied negatives precede first relevant result. [Workflow](../.github/workflows/meertens-import.yml), [run 49808472989](https://github.com/boleary1599-wq/how-lift-am-i/actions/runs/49808472989).

| Method | Micro top 1 | Micro top 5 | Micro MRR | Family-macro top 1 |
|---|---:|---:|---:|---:|
| Exact window Jaccard | 258/360 (71.67%) | 260/360 (72.22%) | .7198 | 71.81% |
| Full interval edit | 336/360 (93.33%) | 348/360 (96.67%) | .9477 | 92.71% |

The comparison changes both representation and distance. Duplicates and dependence among tune variants remain potential confounds. This is whole-melody retrieval, not local passage recognition.

### R7/R7B — rejection is the critical unresolved problem

13 calibration families and 13 comparison families, deterministic SHA-256 family-label ordering. Select a normalized full-edit cutoff strictly below the first disallowed negative score at exploratory ≤1% calibration pair false-positive rate. [Run 49813108174](https://github.com/boleary1599-wq/how-lift-am-i/actions/runs/49813108174). Cutoff .5595238095.

| Group | TP | FP | FN | TN | TPR | Cross-family pair acceptance |
|---|---:|---:|---:|---:|---:|---:|
| Calibration | 824 | 168 | 556 | 16,788 | 59.71% | 0.991% |
| Diagnostic | 521 | 103 | 621 | 12,783 | 45.62% | 0.799% |

Yet 69/168 (41.07%) diagnostic queries accepted at least one cross-family candidate. In [R7B run 49837507020](https://github.com/boleary1599-wq/how-lift-am-i/actions/runs/49837507020), all 103 such pairs were reconstructed: 67 shared at least one exact six-note interval pattern, 103 shared contour windows, 102 shared normalized rhythmic windows, 12 shared monotonic stepwise scale windows, none shared an all-zero five-interval window. These counts describe overlap, not a cause or proof of irrelevance. Cross-family labels are imperfect negative proxies. The group had already been examined and must not be treated as a fresh independent test set.

### R8 — local fragment rejection diagnostic

[Source workflow at the experiment commit](https://github.com/boleary1599-wq/how-lift-am-i/blob/ccfac43087bf7011b86bd2d7e14e6855637ba49b/.github/workflows/spock-r8-fragment.yml), [successful run 49914852410](https://github.com/boleary1599-wq/how-lift-am-i/actions/runs/49914852410), Python 3.14.4. Verified dataset and licence SHA-256 on the runner. A deterministically hashed crop per eligible source at 5, 10, 18, 25 notes; two variants: global ±5 semitone transposition and a further one-pitch alteration in the interior. Semitone intervals match against every candidate in the same family split using unit-cost semi-global edit distance, free target prefix and suffix. A bit-vector implementation matches an independently implemented full DP on 7,874 exhaustive small sequence pairs. Calibration uses 192 candidate melodies; diagnostic uses 168. Select the largest integer edit cutoff at ≤5% **query-level** cross-family acceptance (pooled variants); reject-all is allowed. This is a new exploratory operating point, not a loosened R7 production threshold. Worst-case ties are counted against known-origin retrieval.

Diagnostic result (336 query variants per length, 168 distinct source melodies):

| Notes | Cutoff (interval edits) | Known origin accepted | Any cross-family candidate accepted | Unique source top 1 | Source top 5 |
|---:|---:|---:|---:|---:|---:|
| 5 | reject all | 0/336 | 0/336 | 21/336 | 65/336 |
| 10 | 0 | 168/336 | 1/336 | 179/336 | 304/336 |
| 18 | 4 | 336/336 | 7/336 | 276/336 | 336/336 |
| 25 | 8 | 336/336 | 18/336 | 308/336 | 336/336 |

Calibration query counts 384, 384, 384, 376; accepted cross-family queries 0, 4, 9, 16. At five notes, exact cross-family interval matches exist for **118/168 (70.2%)** transposition-only diagnostic queries. At ten notes, exact matching accepts all transposition-only but none of the one-pitch-change origins. At 25 notes, 18/336 = 5.36% cross-family acceptance exceeds the exploratory calibration budget on diagnostic data. Source acceptance is not unique top-rank identification. Known origins are deliberately present and bounded transformations give easy positives; there is no independent annotation of shared local fragments. R8 does not compare rhythm or estimate catalogue-scale false positives, and these four lengths are not universal significance thresholds.

### R9A — same-window feature ablation (short fragments)

[Source at experiment commit](https://github.com/boleary1599-wq/how-lift-am-i/blob/0837213736e181da015756d2bfe58358d9f16f3d/.github/workflows/spock-r9a-ablation.yml), [successful run 49915380941](https://github.com/boleary1599-wq/how-lift-am-i/actions/runs/49915380941), Python 3.12.16, NumPy 2.3.5. Both audited SHA-256 values match. All 360 onsettick sequences were finite/aligned and strictly increasing. The same deterministic five- and ten-note source crops as R8 were transformed into four variants: transposition with tempo scaling, one pitch change, alternating timing perturbation, and both pitch and timing change. Each length has 768 calibration and 672 diagnostic query variants. This extends the R8 test, so the R9A methods should be compared **within R9A**, not as a direct before/after percentage against R8.

Seven methods score the same query/candidate IDs. Fixed-length target windows use exact interval match, normalized interval mismatch (Hamming), direction-only contour mismatch, or rhythm L1 distance between normalized adjacent onset gaps divided by two. Local edit allows variable-length substrings. The combined score is 0.75 × pitch mismatch + 0.25 × rhythm distance in the **same window**. The rarity variant uses 0.9 × combined + 0.1 × mean calibration document frequency fraction of query three-interval windows; the query-specific penalty changes threshold decisions, not candidate ranking within a query. These weights are exploratory choices, not perceptually validated. Scores are rounded to six decimals before conservative ranks. Each method gets its own calibration-only cutoff under the same ≤5% pooled query-level cross-family budget (allow reject-all).

Diagnostic counts (672 query variants per length):

| Notes | Method | Source accepted | Any cross-family acceptance | Unique source top 1 |
|---:|---|---:|---:|---:|
| 5 | Exact intervals | 0 | 0 | 42 |
| 5 | Interval Hamming | 0 | 0 | 42 |
| 5 | Local edit | 0 | 0 | 42 |
| 5 | Contour | 0 | 0 | 0 |
| 5 | Rhythm | 0 | 0 | 4 |
| 5 | Pitch + rhythm | 0 | 0 | 147 |
| 5 | Pitch + rhythm + rarity | 142 | 57 | 147 |
| 10 | Exact intervals | 336 | 2 | 206 |
| 10 | Interval Hamming | 336 | 2 | 376 |
| 10 | Local edit | 336 | 2 | 358 |
| 10 | Contour | 0 | 0 | 188 |
| 10 | Rhythm | 0 | 0 | 74 |
| 10 | Pitch + rhythm | 336 | 19 | 471 |
| 10 | Pitch + rhythm + rarity | 460 | 18 | 471 |

Ten-note pitch/rhythm improved unique-source ranking relative to interval Hamming, 376/672 (55.95%) → 471/672 (70.09%). The rarity penalty preserved those ranks and changed accepted-origin coverage: compared with local edit, 336/672 (50.00%) → 460/672 (68.45%), with increased cross-family acceptance 2/672 (0.30%) → 18/672 (2.68%). The combined-varying test is especially informative: for ten notes, pitch/rhythm/rarity accepts 168/168 transposition, 124/168 one-pitch-change, 168/168 timing-warp, **0/168 joint pitch-and-timing-change** origins; cross-family acceptance is 10, 0, 8, 0 respectively. At five notes, pitch/rhythm/rarity cross-family acceptance is 57/672 (8.48%), exceeding the 5% exploratory calibration budget; 26/168 transposition-only diagnostic queries accept an alternative family. Thus five-note acceptance is not established. The pooled ten-note rate masks a transposition-only 10/168 (5.95%) cross-family rate; do not interpret the pooled budget as a per-variant guarantee.

Limitations: known-origin synthetic transformations favor methods preserving the source's unchanged rhythm; exact binary matching has coarse tied ranks; corpus-frequency weighting is only a simple heuristic; independent alignment labels, event timing/duration beyond onset spacing, insertion/deletion controls with rhythm, genre-diverse fresh datasets, and comparable IDyOM integration remain outstanding. R9A is a paired ablation, not evidence of a generally optimal hypothesis. No production threshold was changed. [Machine-readable R8/R9A aggregate results](research-preview-results-2026-12-17.json).

## Audio extraction: evidence and blockers

[Single-recording experiment](https://github.com/boleary1599-wq/how-lift-am-i/actions/runs/49493793622): 30 seconds of LizNelson_Rainfall, pYIN and Essentia MELODIA on mix versus Demucs htdemucs separated vocals, measured against MedleyDB MELODY1.

| Extractor | Raw pitch accuracy | Overall accuracy | Voicing false alarm |
|---|---:|---:|---:|
| pYIN, mix | 8.09% | 20.55% | 73.58% |
| MELODIA, mix | 22.89% | 41.74% | 49.37% |
| pYIN, separated | 92.15% | 56.70% | 60.02% |
| MELODIA, separated | 94.63% | 68.67% | 43.56% |

Single excerpt; identical MELODY2 metrics do not count as independent replication. High raw pitch accuracy with large voicing false alarm is **not** reliable transcription. This compares external extractors, not a validated Merlin result. The [frozen 20-example extraction benchmark](FROZEN-BENCHMARK-V1.md) remains blocked: [run 49693488654](https://github.com/boleary1599-wq/how-lift-am-i/actions/runs/49693488654) stopped at two distinct eligible real recordings rather than the required five. No fabricated tracks or relaxed gate. Prior independent Beethoven performance comparison failed its predeclared discrimination margin, and the browser emitted too few pitch events for comparison ([run 49490752377](https://github.com/boleary1599-wq/how-lift-am-i/actions/runs/49490752377)).

## Documentary retrieval: evidence and blockers

Selected documented song comparisons have been retrieved, but the generic live Worker has no verified held-out recall benchmark; historical authorization/403 restrictions also obstructed evaluation. The latest listener workflow had passing hypothesis and Worker unit-control steps but a failing artist-identity integration test ([run 49914852375](https://github.com/boleary1599-wq/how-lift-am-i/actions/runs/49914852375)). No production acceptance, no automatic commercial audio access, no end-to-end verified commercial five-pair benchmark. G–5 remains UNRATED unless the independent evidence gates are met.

## Questions for researchers

1. What benchmark best supplies independent **local cross-composition** fragment alignments, including difficult negative pairs and variations in rhythm or ornamentation?
2. What local-alignment baselines, rhythm/contour representations, and corpus-frequency methods should be compared under the same query and candidate set?
3. How should query-level false alarms scale as candidate count and the number of searched windows grow? Are query-level calibration and abstention defensible under realistic negative construction?
4. Can the extraction stage be evaluated on a permitted, independently annotated set of varied recordings before coupling extraction error to symbolic retrieval?

## Review and release boundaries

The main research contribution at this stage is a reproducible **diagnostic**, including clear negative results. An internal editorial audit reconciled the tables with run-log counts, distinguished the source-present synthetic task from independent family retrieval, and challenged the apparent gain against the increased false alarms and joint-variation failure. This is an AI-led technical review, not independent expert validation. The corpus was reused for development; variant queries are correlated, not independent trials; family membership is a proxy; no multiple-comparison correction at commercial catalogue scale, annotation of actual lifts, human expert evaluation, or calibrated significance is available. Do not cite these results as evidence of infringement, borrowing intent, universal musical similarity accuracy, or product readiness. No independent human review yet. The aim is to obtain methodological feedback, not imply that any named researcher endorses Lifted.
