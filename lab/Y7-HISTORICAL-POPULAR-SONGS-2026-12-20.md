# Y7: historical popular song symbolic retrieval — 20 December 2026

**Research pilot executed; Y6 retained as LAB candidate, not production/G–5 approval.**

## Source and rights gate
POP909 (https://github.com/music-x-lab/POP909-Dataset; https://arxiv.org/abs/2008.07142) provides professionally arranged popular songs, melody/bridge/piano and beat annotations. Root MIT notice does not establish underlying modern song rights. No POP909 content downloaded; HOLD pending purpose-specific permissions. JSMel metadata states CC BY-NC for its public-domain subset; download attempts returned HTTP 403, no musical data ingested; not a PRO candidate. Instead use David Berger and Chuck Israels, The Public Domain Song Anthology, UVA Dataverse v1.1 (https://doi.org/10.18130/V3/C4RD06), CC0 edition. Twelve selected historical popular-song MusicXML files retrieved using Dataverse API, all matched deposited MD5; see manifest. Edition-level CC0 and historic PD source are sufficient for this limited research test, not a blanket territory-by-territory commercial clearance. No lyrics, audio, raw scores or note sequences committed.

## Method
Frozen Y5 original cap1 cost <3.0; Y6 binary comparator cap1 <2.0; Y6 weighted cap3 <1.35, 20 integer units per cost, exact coverage six of ten, gap1 and split0.5. Exact unchanged repository code verified via git blobs y4=14642577543583fa521ef3310701affe39b16c58, y5=d2bfe12146e9d985569bdee4fafb2a94941f85ad, y6=8cf3eab91a7775aa4f183cafd732c7ac199f31f8. Parse single voice ordered pitched notes and merge ties (checks: single part, no chords/grace, voice1, positive durations, MIDI bounds, continuity of ties, MD5). Rests, repeats and score-clock offsets not expanded; durations parsed but ignored by frozen pitch-only models. Select opening and central ten-note excerpts for each of 12 songs. Each candidate is full score melody, globally +3 transposed; six conditions apply corresponding edits at excerpt in every candidate: exact, two semitone pitch changes, two same-note splits, two omissions, mixed deletion/split/insertion, pitch changes with uniform duration scale 1.5. Clean excerpt queries; source present in 12 candidates or absent in 11 cross-title candidates. True accept requires strict unique top1 and score below frozen cutoff; false accept means closest cross-title candidate below cutoff. 144 paired query rows per method; two distinct scoring configurations, 3456 pair alignments; binary scores reused. 9.23 seconds CPython 3.12.16 on local test host. No threshold tuning on this panel.

## Results
| Method | Unique top1/144 | Correct accepted/144 | Absent false accepted/144 |
|---|---:|---:|---:|
| Y5 original | 140 | 140 | 6 |
| Binary recalibrated | 140 | 80 | 0 |
| Y6 cap3 | 141 | 114 | 0 |

| Condition (24 each) | Y5 original correct | Binary recal correct | Y6 cap3 correct |
|---|---:|---:|---:|
| Exact |24|24|24|
| Pitch2 |23|8|24|
| Split2 |24|24|24|
| Missing2 |23|8|9|
| Mixed |23|8|9|
| Pitch + tempo |23|8|24|

Y6 opening correct 64/72; middle 50/72. All six Y5 original false accepts came from one middle excerpt (Carry Me Back to Old Virginia); these six correlated variants are not six independent errors. Y6 distinguishes that motif under current threshold but omission/mixed acceptance remains weak. Pitch+tempo result is pitch-only invariance, not rhythm recognition evidence.

## Technical Editor challenge
This is actual historical song notation, not contemporary pop, recordings, human hummed queries or independent arrangements. The edits are synthetic, songs hand-selected, 24 base fragments and repeated correlated conditions; source-present candidates are generated from same editions. Eleven cross-title distractors are proxy negatives, not independently assessed non-lifts; whole-song window search can find coincidental motif overlap and ranking is not borrowing or infringement evidence. Zero observed false accepts is not a calibrated population rate. No independent human musicological review, no contemporary POP909 use, no G–5 or deployment changes. The Y6 improvement versus stricter binary is defensible on this pilot, but Y5 original accepts more true examples and has a different false-accept tradeoff. Do not tune on these data. Keep Y5 comparators and frozen Y6. Y8: rarity/PMI background from a disjoint, rights-gated corpus, compare on separate diagnostic set; Y9 held-out larger diverse source and absence panels.

## Reproduction
- [Benchmark script](y7_test.py), [manifest](y7-anthology-manifest.json), [JSONL actual run](y7-results.jsonl).
- Copy manifest to manifest.json in a temporary working directory, download each listed id from https://dataverse.lib.virginia.edu/api/access/datafile/{id} to {id}.xml, copy unchanged y4/y5/y6 alignment modules and y7_test.py there and run python y7_test.py. No raw score files are stored here.
