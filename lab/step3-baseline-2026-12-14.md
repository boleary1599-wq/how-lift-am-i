# Lifted Step 3 — initial cross-melody diagnostic (14 December 2026)

## Basis

Read Master Bible Index, PROJECT_BIBLE.md, TECHMAN_CHECKPOINT.md and current lab/melodic-analysis.mjs / lab/familiar.json. All calculations below use the existing engine logic without altering any weight, alignment cost, duration constraint, or acceptance threshold. No commercial audio, recording identification, automated listening judgement, or independent musicological ground-truth set is involved.

## Executed tests

- Twenty familiar titles; each 5–12-event contiguous source excerpt was compared to every **other** title with bestLocalMatch: **1,440 queries**. Each search found a finite nearest neighbour. Results are nearest-neighbour proximity only, not determinations of borrowing or documented tune-family membership.
- **11/1,440** queries returned an exact zero-distance cross-title neighbour: nine at 5 notes and two at 6 notes; none for lengths 7–12.
- **282/1,440** queries returned a nearest distance at or below 0.100. These are not a false-positive rate; no independent negative ground-truth labels were assigned, and the value 0.100 is descriptive, **not** a calibrated acceptance threshold.
- Breakdown (length: queries / exact zero / nearest <=0.100): 5: 250 / 9 / 119; 6: 230 / 2 / 78; 7: 210 / 0 / 44; 8: 190 / 0 / 29; 9: 170 / 0 / 8; 10: 150 / 0 / 2; 11: 130 / 0 / 1; 12: 110 / 0 / 1.
- Six-event excerpt **Jolly Old Saint Nicholas** (source notes 1–6: MIDI pitches 64 64 64 64 62 62, starts 0 2 4 6 8 10, durations 2 each) versus **Mary Had a Little Lamb** (target notes 18–23: same pitches and durations, starts 40 42 44 46 48 50) gives distance **0.000**. Both note-and-onset patterns match after subtracting the target onset offset. This proves an identical short **encoded** musical phrase, not a borrowing relationship.
- The Jolly→Mary nearest distance by query length 5–12 is 0.000, 0.000, 0.021667, 0.076020, 0.130536, 0.142381, 0.146000, 0.149091. The best target passage can change with query length.
- Twinkle Twinkle source first 12 notes: closest other title was Mary Had a Little Lamb, distance 0.1957. Jingle Bells chorus source first eight notes: closest was Jolly Old Saint Nicholas, distance 0.0980. These are ranking results only.
- Comparing the first eight events of Twinkle Twinkle with themselves gave 0; adding five semitones to every pitch gave 0; multiplying all starts and durations by 1.25 gave 0 under compareMelodies. These are mathematical invariance/same-data controls, **not** independently sourced positives.

## Independent Editor challenge

1. The source collection contains fresh simplified variants, not verified facsimiles or recordings; event identity is not confirmation that historical scores align exactly.
2. Short repeated-note phrases generate exact coincidences. An unlabelled top-ranked result is never evidence of a lift.
3. The test does not establish recall, precision, false-positive rate, or real-world meaningful similarity. Ranking every query guarantees a nearest neighbour; neither zero-distance nor <=0.100 is a validated acceptance decision.
4. Transposition and uniform tempo invariance are properties of the interval/relative-rhythm representation; they do not test robust extraction from polyphonic recorded audio.
5. Next: obtain independent documented shared-tune families (e.g. the French melody also used for Twinkle Twinkle / Alphabet Song / Baa Baa Black Sheep) in separately sourced symbolic variants, keep answer labels outside engine inputs, run positive and unrelated-negative evaluations with predeclared measures, then blind A/B audio listening. Historical source/provenance and rights must be separately reviewed before import.

**Status:** Step 3 exploratory diagnostic executed; Step 3 acceptance NOT PASSED. No thresholds changed, production page changed, spending, dataset licence claim, or commercial discovery claim. These numbers derive from an in-process evaluation of the exact current exported matcher logic and familiar.json fetched from GitHub on 14 December 2026; no independent GitHub Actions replay of this specific diagnostic was performed.
