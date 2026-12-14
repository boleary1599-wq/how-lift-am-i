# Familiar melodies • Step 2

Can the existing matcher search recognisable, monophonic passages in a separate collection without changing its alignment rules?

[The Everyday Song Book, Chicago, The Cable Company, 12th edition, 1927](https://trillian.mit.edu/~jc/music/book/EverydaySongBook/) supplies historical title and number references. X is the entry number and S points to the corresponding index item. The book establishes a US publication reference. See [Duke’s US public domain guide](https://cspd.law.duke.edu/publicdomainday/2026/) for the publication cutoff. This review covers US public-domain compositions only. It provides no worldwide legal assurance.

The modern ABC files have no redistribution grant verified here. No third-party notation files, lyrics, harmonies, recordings or modern arrangements were imported. Lifted independently encoded familiar variants from memory in ABC, in simplified keys and rhythms. These are opening or chorus excerpts, not diplomatic transcriptions of the 1927 edition. Credits identify tunes and may differ from lyric credits. Entry 57 uses the familiar Silent Night melody. Recognition by listeners remains untested.

Run `node lab/build-familiar.mjs` to extract events from familiar.abc or append `--check` to verify committed JSON. One time unit is an eighth note. The importer accepts only the documented single-line subset in C, with explicit integer lengths, optional lower octave commas, rests and bar separators. M:none permits pickups and partial phrases. No matching labels or scores are encoded.
