"""LAB-only source-file integrity and note track audit. No pitches, lyrics or audio emitted."""
import sys,json,pathlib,hashlib,mido
from collections import Counter
root=pathlib.Path(sys.argv[1]);manifest=json.loads((root/'manifest.json').read_text())
rows=[]
for x in manifest:
    p=root/pathlib.Path(x['path']).name;b=p.read_bytes()
    assert len(b)==x['size'] and hashlib.sha1(b'blob '+str(len(b)).encode()+b'\0'+b).hexdigest()==x['sha']
    mid=mido.MidiFile(p);tracks=[tr for tr in mid.tracks if any(m.type=='note_on' and m.velocity>0 for m in tr)]
    active={};pairs=[];unmatched=0;repeated_overlap=0;channels=set();total_time=0;peak_poly=0
    for msg in mid:
        total_time+=msg.time
        if msg.type not in ('note_on','note_off'):continue
        key=(msg.channel,msg.note); channels.add(msg.channel)
        if msg.type=='note_on' and msg.velocity:
            if key in active:repeated_overlap+=1
            active.setdefault(key,[]).append(total_time)
            peak_poly=max(peak_poly,sum(len(v) for v in active.values()))
        elif key not in active:unmatched+=1
        else:
            start=active[key].pop(0);pairs.append((start,total_time))
            if not active[key]:del active[key]
    starts=sum(m.type=='note_on' and m.velocity>0 for tr in mid.tracks for m in tr)
    assert starts==len(pairs)+sum(len(v) for v in active.values())
    ordered=sorted(pairs)
    overlaps=sum(b[0]+1e-9<a[1] for a,b in zip(ordered,ordered[1:]))
    rows.append(dict(id=p.stem.removesuffix('_full'),sha=x['sha'],tracks=len(mid.tracks),note_tracks=len(tracks),channels=len(channels),notes=starts,
        nonpositive=sum(e<=s for s,e in pairs),unmatched_off=unmatched,unclosed=sum(len(v) for v in active.values()),repeated_pitch_overlap=repeated_overlap,
        overlapping_adjacent_intervals=overlaps,peak_polyphony=peak_poly,seconds=round(total_time,3)))
print(json.dumps({'schema':'H1-12-stratified-midi-integrity','source_commit':'d9b2222f723432ab1b6474cf059d9c9c1e1f73fe','rows':rows},indent=2))
