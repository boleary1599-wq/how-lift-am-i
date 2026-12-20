"""Deterministic original MIDI fixtures, with real binary MIDI readback."""
import tempfile, pathlib, math
import mido
from i2c_voice_midi import singing_voice_events
from i1_audio_to_spock import match, Event
P=[60,65,62,69,64,66,61,67,63,70]
def track(name, pitches, channel, *, overlap=False):
    tr=mido.MidiTrack();tr.append(mido.MetaMessage("track_name",name=name))
    tr.append(mido.Message("program_change",program=65,channel=channel))
    for i,p in enumerate(pitches):
        tr.append(mido.Message("note_on",note=p,velocity=90,channel=channel,time=0 if i==0 else 120))
        if overlap and i==0:
            tr.append(mido.Message("note_on",note=p+1,velocity=90,channel=channel,time=120))
            tr.append(mido.Message("note_off",note=p+1,channel=channel,time=120))
        tr.append(mido.Message("note_on",note=p,velocity=0,channel=channel,time=360 if not overlap or i else 120))
    return tr
def create(path,label="Singing Voice",double=False,overlap=False,shift=0):
    m=mido.MidiFile(ticks_per_beat=480)
    tempo=mido.MidiTrack();tempo.append(mido.MetaMessage("set_tempo",tempo=500000))
    tempo.append(mido.MetaMessage("set_tempo",tempo=1000000,time=960))
    m.tracks.extend([tempo,track("Electric Piano",[55]*10,0),track(label,[p+shift for p in P],1,overlap=overlap),track("Chorus",[75]*10,2)])
    if double:m.tracks.append(track("Singing Voice",P,3))
    m.save(path)
def reject(path,**kw):
    create(path,**kw)
    try:singing_voice_events(path)
    except ValueError:return
    raise AssertionError("expected rejection")
with tempfile.TemporaryDirectory() as td:
    path=pathlib.Path(td)/"test.mid"
    create(path);ev=singing_voice_events(path)
    assert [e.pitch for e in ev]==P
    # Two beats at 120 BPM, then tempo halves: known onset and duration.
    assert all(math.isclose(a,b,abs_tol=1e-10) for a,b in zip([e.onset for e in ev],[0,.5,1,2,3,4,5,6,7,8]))
    assert all(math.isclose(a,b,abs_tol=1e-10) for a,b in zip([e.duration for e in ev],[.375,.375,.75,.75,.75,.75,.75,.75,.75,.75]))
    create(path,shift=5);transposed=singing_voice_events(path)
    negative=tuple(Event(60,i,0.5) for i in range(10))
    result=match(ev,{"transposed":transposed,"negative":negative})
    assert result["unique_accepted_lead"]=="transposed" and result["ranked"][0]["cost"]==0
    assert match(ev,{"a":transposed,"b":transposed})["unique_accepted_lead"] is None
    assert match(ev,{"negative":negative})["unique_accepted_lead"] is None
    reject(path,label="Reed")
    reject(path,double=True)
    reject(path,overlap=True)
print("PASS: named track only, separate chorus, program ambiguity, exact tempo/onset/duration, transposed retrieval, unrelated rejection, tie abstention, missing/duplicate lead and overlap rejection")
