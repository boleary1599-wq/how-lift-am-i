# Lifted frozen 20-example benchmark v1

This benchmark separates controlled melody-extraction checks from real-recording checks.

- S01–S05: straightforward, generated piano melodies.
- R01–R05: rapid and rhythmically complicated generated melodies.
- T01–T05: one melody rendered with piano, electric guitar, flute, trumpet and violin.
- C01–C05: five distinct real MedleyDB sample mixes with published MELODY1 references.

The source archive is checksum-pinned to MD5 `dbb5b4ff5122233915d04cab4486ead1` (Zenodo record 1438309). The workflow deterministically selects the first five alphabetically eligible annotated tracks and records their IDs in the report. Audio is processed in the ephemeral runner and is not committed or redistributed.

Run: GitHub Actions → **Lifted frozen 20-example benchmark v1**.

This first version is a freeze candidate. The first untouched baseline and independent Editor audit must pass before status changes to FROZEN/ACCEPTED. It is not a commercial discovery benchmark and does not establish a calibrated lift-detection score. MedleyDB is CC BY-NC-SA 4.0: non-commercial research only; cite Bittner et al. (ISMIR 2014); do not redistribute dataset audio.
