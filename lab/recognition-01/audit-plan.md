# R01 audit protocol — 15 December 2026

## Scope
Pre-match verification of the ten prepared 12-attack MIDI queries against their source notation/recordings and frozen catalogue. This is a pilot, not a blind discovery result: the original transcriber knew the titles. The private answer key must never be an input to the matcher.

## Required gates
1. Verify package SHA-256 against the private register; inspect each MIDI file format, note count, timing units, and query ID. Verify six MIDI-derived queries against their source files by matching first 12 melody attacks.
2. Independently review the four score-derived transcriptions against the exact cited score page, voice, pickup/rest handling, pitch and onset sequence. Reviewer must not see expected catalogue target or prior matcher ranking until review is recorded. If source page cannot be retrieved or read, mark NOT VERIFIED; do not infer.
3. Verify catalogue blob SHA and exclude query files from catalogue. Confirm all ten expected target IDs exist and are unique; inspect catalogue provenance and overlapping/near-duplicate variants.
4. Freeze matcher commit, catalogue hash, query package hash, comparison method, and reporting measures before any scoring. Report rank, distance, top-5, positive-vs-negative margin, and misses. Include unrelated negatives; positives alone cannot measure false-positive rate.
5. Only after gates 1–4 may a separate evaluation run occur. Because transcriber knew titles, results are not blind; call this a labelled pilot. A genuinely blind evaluation requires new independent transcriptions with answer key sealed from transcriber and matcher operator.

## Stop conditions
Any source/query hash mismatch, unverified score transcription, duplicate/ambiguous target, catalogue leakage, or absent negative controls blocks acceptance. No threshold changes to rescue results.

## Current status
Protocol registered before any matcher scoring. Source and query verification pending; no scoring performed.
