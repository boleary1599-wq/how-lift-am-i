# Lifted — Research and partnerships

## 2026-12-14 JST — Fazekas latest advice
Source: https://mail.google.com/mail/u/0/#all/1a27090585aaa538

Hi Brendan,

Glad Emmanouil could help. Regarding the datasets, Covers80, Covers1000 and SHS100k are all audio collections for cover song identification, i.e. they label whole recordings as versions of the same composition, so they won't tell you much about short melodic
fragments shared between different songs (and you'd need melody extraction first). They may still be useful for testing a similarity method, but for your purpose I'd tentatively look at symbolic data such as the melody tracks in MetaMIDI or Lakh MIDI, the
Meertens tune families (folk, but annotated for melodic relatedness), and documented borrowing cases (e.g. the Music Copyright Infringement Resource) as something close to ground truth.

Best wishes,

George


## CEO follow-up sent
Source: https://mail.google.com/mail/u/0/#all/1a270a74b49f25c2

Hi George,

Thanks again. That’s a really useful distinction.

The Meertens tune families sound particularly interesting for testing melodic relationships independently of documented borrowing. I’ll investigate those alongside MetaMIDI and Lakh MIDI.

Once the system has been developed and validated, however, access to a catalogue on the scale of Spotify or its equivalents becomes pretty much a necessity for meaningful public-facing melodic discovery.

Do you know whether anyone has attempted to build a melodic index of commercially released music on that scale?

I really appreciate your continued help.

Best wishes,

Brendan

On Sun, 13 Dec 2026 18:00:31 +0000, George Fazekas <george.fazekas@qmul.ac.uk> wrote:

## Operational interpretation
Prioritize rights-checked symbolic melody tracks and annotated tune families for fragment validation; use documented borrowing as imperfect positive references, not definitive musical ground truth. Cover datasets are secondary controls, not cross-composition fragment labels. No dataset access, public rights, integration or funding confirmed. Earlier correspondence and rejected routes remain in PROJECT_BIBLE.md.

## 2026-12-14 — ACRCloud follow-up sent
Gmail SENT https://mail.google.com/mail/u/0/#all/1a2740d4098eb451. CEO approved reply to Peng Dong requesting three months complimentary Derivative Works Detection credits, estimated 100–500 requests/month, noncommercial research and attribution subject to guidelines. Prototype link deliberately omitted pending controlled testing. No funding or permission granted yet.


## 2026-12-14 — COO outreach sent and confirmed
CEO approved both drafts. Gmail returned SENT for Professor Simon Dixon (Tim Crawford referral; large-scale melodic indexes and datasets): https://mail.google.com/mail/u/0/#all/1a274c5951dbe114 and Alexander Lerch (thanks for MIDI2vec, jSymbolic and dataset directory; question about precomputed popular-music melodic indexes): https://mail.google.com/mail/u/0/#all/1a274c59fa6dd707 . Both drafts sent unchanged. Peng Dong follow-up held pending technical milestone; earlier request already sent. No financial commitments or commercial discovery claims. Await replies; no duplicate outreach.

## 2026-12-15 — Hamilton permission and contributor acknowledgements
Madeline Ann Hamilton explicitly permits use of her BiMMuDa dataset provided Lifted is not monetized (Gmail message 1a279d88cc27edd6). Source https://github.com/madelinehamilton/BiMMuDa ; paper https://doi.org/10.5334/tismir.168 (Hamilton, Ana Clemente, Edward Hall, Marcus Pearce, 2024): 371 full melody transcriptions and 1,133 section MIDIs, 1950–2022. Priority: private noncommercial symbolic catalogue pilot, verify repository version, terms, metadata, unique identities and MIDI parsing before indexing. Permission is not a blanket grant of underlying composition rights or commercial/public redistribution rights. No scraping. Other leads: POP909 (909 arrangements, MELODY track, repository MIT software license; verify data rights), CoCoPops (Humdrum melody/harmony, Billboard subset 214 complete melodic transcriptions; verify terms), Lakh (large mixed-quality full arrangements, melody selection needed), Beach Clark research https://emusicology.org/article/id/4639/ (dataset not public per Hamilton). No dataset ingested yet.

### Standing acknowledgement register (initial, not exhaustive)
Record every substantive helper, contribution, source, permission scope, thank-you status, required citations and agreed public credit. Thank people personally; check Sent before follow-ups. Public acknowledgements must not imply endorsement or partnership; confirm preferred attribution and logo placement. Cite dataset/tool authors separately. Review register before release and every publication. No private correspondence published.
- Madeline Ann Hamilton: dataset permission and leads; thank-you pending; cite Hamilton, Clemente, Hall, Pearce.
- Philippe Pasquier: Metacreation access/collaboration introduction; Keon Lee: MetaMIDI/GigaMIDI access guidance; Shakir: developer of proposed browser/search tool (referred, direct contribution not yet confirmed).
- Simon Dixon: Dig That Lick, coverage and symbolic data advice; Tim Crawford: referral to Dixon (referenced in sent correspondence; original referral to verify).
- George Fazekas: tune families, symbolic datasets, cover-control distinction and funding advice.
- Emmanouil Benetos: infringement literature, cover datasets, referrals to Aditya Bhattacharjee and Yuke Liu (referrals only, not confirmed contributors).
- Meinard Müller: literature and dataset pointers.
- Alexander Lerch: dataset directory, MIDI2vec and jSymbolic.
- Peng Dong / ACRCloud: complimentary evaluation offer and API guidance; logo acknowledgement subject to agreement, no rights grant for third-party audio.
- Dataset/tool credits to track: WJAZD/Jazzomat, Solokit, FluidSynth, MedleyDB, librosa, Essentia, Demucs, mir_eval; verify exact authors and licenses before publication.
Initial register based on reviewed correspondence, not exhaustive; reconcile remaining outreach and Sent before public credit. No new emails sent in this review.


## 27 December 2026 JST — research priorities following correspondence review
Public technical references to assess: Serra-style local alignment implementation and Covers80 example (https://github.com/ctralie/versionalignmentrebirth); Discogs-VI (https://github.com/MTG/discogs-vi-dataset); melodic similarity methods (https://github.com/sebsilas/melsim). Treat cover identification as a positive control for version matching, not evidence of fragment retrieval across different compositions. Compare gap-tolerant interval alignment against the current fixed-window baseline on frozen original/cleared controls with inserted, omitted and split notes, transpositions, tempo changes and unrelated negatives. Inspect code licences and inputs before reuse; no unapproved audio acquisition, platform scraping, public redistribution or commercial clearance. Merl1n: prioritize validated dedicated labelled vocal transcription vs full-mix dominant pitch; Sp0ck: evaluate alignment and calibration; H0lmes/Datab%se: keep documentary evidence separate from measurement. Catalogue-scale access remains unresolved; do not repeat paid scanning setup. No production change, test run, rating, expenditure, or new permission claimed. Private correspondence, recipient details and meeting scheduling remain in the owner's mailbox, not this public repository. Next: confirm rights and availability, then test the specific gap-tolerance hypothesis once, separately from live four-boffin demo acceptance. Editor challenge: neither the existence of an algorithm nor a cover dataset establishes cross-composition accuracy, and an offer of access does not establish underlying rights.
