"""LAB-only MERLIN spectral note-event adapter and frozen SP0CK pilot.
No network, model weights, user audio storage, or calibrated attribution scores.
"""
import math
from dataclasses import dataclass
from audio_ingest_v1 import decode, dominant_events
from y6_alignment import score

@dataclass(frozen=True)
class Event:
    pitch:int
    onset:float
    duration:float
    def __post_init__(self):
        if type(self.pitch) is not int or not 0<=self.pitch<=127:raise ValueError('MIDI pitch out of range')
        if not math.isfinite(self.onset) or self.onset<0 or not math.isfinite(self.duration) or self.duration<=0:raise ValueError('invalid event time')

def validate(events):
    es=tuple(events)
    if any(not isinstance(e,Event) for e in es):raise ValueError('expected Event records')
    if any(b.onset+1e-9<a.onset+a.duration for a,b in zip(es,es[1:])):raise ValueError('overlapping or unordered events; separate lead and chorus before matching')
    return es

def extract_audio(path):
    """Exact prior estimator; durations are frame-hop estimates, not true note offsets."""
    pcm=decode(path,22050,1)
    hop=1024/22050
    return validate(Event(e['pitch'],e['start_frame']*hop,e['frame_count']*hop) for e in dominant_events(pcm))

def match(query,candidates):
    """One ten-note query against named full candidate sequences. No ranking verdict."""
    q=validate(query)
    if len(q)!=10:raise ValueError('frozen Y6 cutoff applies to ten events only')
    qp=[e.pitch for e in q];qd=[e.duration for e in q]
    rows=[]
    for name,evs in candidates.items():
        cs=validate(evs)
        # A minimum of six exact query pitch matches is enforced by Y6 DP.
        cost=score(qp,[e.pitch for e in cs],qd,[e.duration for e in cs],(20,0,0),3) if len(cs)>=6 else None
        rows.append({'id':name,'event_count':len(cs),'cost':cost,'below_lab_cutoff':cost is not None and cost<27})
    rows.sort(key=lambda r:(r['cost'] is None, r['cost'] if r['cost'] is not None else 0,r['id']))
    best=rows[0] if rows else None
    unique=bool(best and best['cost'] is not None and (len(rows)==1 or rows[1]['cost'] is None or best['cost']<rows[1]['cost']))
    return {'schema':'lifted-lab-note-events-v1','query_events':10,'cutoff_exclusive':27,'unique_accepted_lead':best['id'] if unique and best['below_lab_cutoff'] else None,'ranked':rows,'rating':'UNRATED'}
