#!/usr/bin/env python3
"""Convert MedleyDB continuous f0 CSV into conservative MIDI note intervals."""
import csv, json, math, statistics, sys
from pathlib import Path

src, out, duration = sys.argv[1], sys.argv[2], float(sys.argv[3])
rows=[]
with open(src, newline="") as f:
    for row in csv.reader(f):
        if len(row)<2: continue
        try:
            t, hz = float(row[0]), float(row[1])
        except ValueError:
            continue
        if not math.isfinite(t) or not math.isfinite(hz) or t<0 or t>duration: continue
        midi = round(69 + 12*math.log2(hz/440)) if hz>0 else None
        rows.append((t,midi))
# Median smooth over 5 frames to suppress vibrato/one-frame octave errors.
smoothed=[]
for i,(t,m) in enumerate(rows):
    window=[x[1] for x in rows[max(0,i-2):min(len(rows),i+3)] if x[1] is not None]
    smoothed.append((t, round(statistics.median(window)) if len(window)>=3 else None))
# Segment quantized pitches; bridge a single unvoiced frame, discard short fragments.
segments=[]
start=None; current=None; last_t=None
for t,p in smoothed:
    if p is not None and p==current:
        last_t=t
    else:
        if current is not None and start is not None:
            segments.append((start, min(duration, (last_t or start)+0.005805), current))
        start=t if p is not None else None
        current=p
        last_t=t if p is not None else None
if current is not None and start is not None:
    segments.append((start,min(duration,(last_t or start)+0.005805),current))
# Merge adjacent same-pitch segments separated by <= 2 frames.
merged=[]
for a,b,p in segments:
    if merged and merged[-1][2]==p and a-merged[-1][1]<=0.012:
        merged[-1]=(merged[-1][0],b,p)
    else: merged.append((a,b,p))
notes=[{"start":a,"end":b,"pitch":p} for a,b,p in merged if b-a>=0.14]
payload={"scoreSource":"MedleyDB "+Path(src).name+" continuous f0 annotation (quantized to nearest MIDI; 5-frame median; >=140ms runs)","recordingSource":f"matching MedleyDB mix WAV, annotation timeline from t=0 through {duration:g}s","notes":notes}
Path(out).write_text(json.dumps(payload))
print(json.dumps({"annotation":src,"noteIntervals":len(notes),"firstNotes":notes[:12],"rangeSeconds":[notes[0]["start"],notes[-1]["end"]] if notes else None}))
