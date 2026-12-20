"""LAB-only YourMT3+ named Singing Voice track -> frozen SP0CK Event interface."""
from bisect import bisect_right
import mido
from i1_audio_to_spock import Event, validate

def singing_voice_events(path):
    """Keep exact exporter label; never guess by MIDI program or pitch.
    Convert ticks using the full tempo map. Reject ambiguous voice and overlap.
    Chorus and instruments are deliberately excluded, not merged.
    """
    mid=mido.MidiFile(path)
    if mid.type not in (0,1) or mid.ticks_per_beat<=0:
        raise ValueError("unsupported MIDI time format")
    voice=[tr for tr in mid.tracks if tr.name=="Singing Voice"]
    if len(voice)!=1:
        raise ValueError("expected exactly one Singing Voice track")
    tempo={0:500000}; explicit={}
    for tr in mid.tracks:
        tick=0
        for msg in tr:
            tick+=msg.time
            if msg.type=="set_tempo":
                if msg.tempo<=0 or (tick in explicit and explicit[tick]!=msg.tempo):
                    raise ValueError("ambiguous tempo map")
                explicit[tick]=msg.tempo
    tempo.update(explicit)
    ticks=sorted(tempo); seconds=[0.0]
    for a,b in zip(ticks,ticks[1:]):
        seconds.append(seconds[-1]+mido.tick2second(b-a,mid.ticks_per_beat,tempo[a]))
    def at(t):
        i=bisect_right(ticks,t)-1
        return seconds[i]+mido.tick2second(t-ticks[i],mid.ticks_per_beat,tempo[ticks[i]])
    tick=0; active={}; notes=[]; channels=set()
    for msg in voice[0]:
        tick+=msg.time
        if msg.type not in ("note_on","note_off"):continue
        key=(msg.channel,msg.note); channels.add(msg.channel)
        if msg.channel==9:raise ValueError("percussion in Singing Voice track")
        if msg.type=="note_on" and msg.velocity>0:
            if key in active:raise ValueError("ambiguous overlapping repeated note")
            active[key]=tick
        else:
            if key not in active:raise ValueError("unmatched note off")
            start=active.pop(key)
            if start>=tick:raise ValueError("nonpositive voice duration")
            notes.append(Event(msg.note,at(start),at(tick)-at(start)))
    if active:raise ValueError("unclosed voice notes")
    if len(channels)>1:raise ValueError("ambiguous multi-channel Singing Voice track")
    if not notes:raise ValueError("no singing voice notes")
    return validate(sorted(notes,key=lambda e:(e.onset,e.pitch)))
