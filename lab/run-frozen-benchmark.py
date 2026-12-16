#!/usr/bin/env python3
"""Reproducible 20-example Lifted melody-extraction benchmark.
Generates 15 controlled MIDI/WAV cases and selects five deterministic MedleyDB
real recordings from the checksum-pinned sample archive. No audio is redistributed.
"""
import csv, hashlib, json, math, os, subprocess, sys, wave
from pathlib import Path
import numpy as np
import librosa
import mir_eval
import mido
import essentia.standard as es

ROOT=Path(sys.argv[1]); OUT=Path(sys.argv[2]); OUT.mkdir(parents=True,exist_ok=True)
SR=22050; HOP=256; TEMPO=500000; TICKS=480
def midi_case(case_id, pitches, beats, program=0, bpm=120, rapid=False):
    mid=mido.MidiFile(ticks_per_beat=TICKS)
    lead=mido.MidiTrack(); mid.tracks.append(lead)
    lead.append(mido.Message('program_change',program=program,channel=0,time=0))
    back=mido.MidiTrack(); mid.tracks.append(back)
    back.append(mido.Message('program_change',program=32,channel=1,time=0))
    tempo=round(60000000/bpm)
    lead.append(mido.MetaMessage('set_tempo',tempo=tempo,time=0))
    events=[]
    for p,start,dur in zip(pitches,np.cumsum([0]+beats[:-1]),beats):
        st=round(start*TICKS); en=round((start+dur*.88)*TICKS)
        events.extend([(st,1,int(p)),(max(st+1,en),0,int(p))])
    last=0
    for tick,on,p in sorted(events,key=lambda x:(x[0],x[1])):
        lead.append(mido.Message('note_on' if on else 'note_off',note=p,velocity=90 if on else 0,channel=0,time=max(0,tick-last))); last=tick
    # Quiet bass pulse gives the extractor a realistic polyphonic mix.
    end=round((sum(beats)+1)*TICKS); ev=[]
    for i,st in enumerate(np.arange(0,sum(beats),2)):
        p=48+[0,5,7,5][i%4]; a=round(st*TICKS); b=min(end,a+round(1.6*TICKS))
        ev.extend([(a,1,p),(b,0,p)])
    last=0
    for tick,on,p in sorted(ev,key=lambda x:(x[0],x[1])):
        back.append(mido.Message('note_on' if on else 'note_off',note=p,velocity=48 if on else 0,channel=1,time=max(0,tick-last))); last=tick
    path=OUT/f'{case_id}.mid'; mid.save(path)
    wav=OUT/f'{case_id}.wav'
    subprocess.run(['fluidsynth','-ni','-F',str(wav),'-r','44100','/usr/share/sounds/sf2/FluidR3_GM.sf2',str(path)],check=True,stdout=subprocess.DEVNULL,stderr=subprocess.DEVNULL)
    # Known monophonic melody reference at 100 Hz; note starts/durations derive from MIDI.
    duration=sum(beats)*60/bpm
    times=np.arange(0,duration,.01); ref=np.zeros(len(times),dtype=float)
    cursor=0.0
    for p,beat in zip(pitches,beats):
        mask=(times>=cursor)&(times<cursor+beat*.88*60/bpm)
        ref[mask]=librosa.midi_to_hz(p); cursor+=beat*60/bpm
    ann=OUT/f'{case_id}.csv'
    np.savetxt(ann,np.c_[times,ref],delimiter=',',fmt='%.5f')
    return {'id':case_id,'audio':str(wav),'reference':str(ann),'type':'controlled-synthetic','program':program,'bpm':bpm,'notes':len(pitches)}
def evaluate(audio, refpath, label):
    y,sr=librosa.load(audio,sr=SR,mono=True)
    r=np.loadtxt(refpath,delimiter=',',ndmin=2)
    r=r[(r[:,0]>=0)&(r[:,0]<len(y)/sr)]
    f0,_,_=librosa.pyin(y,fmin=55,fmax=2093,sr=sr,frame_length=2048,hop_length=HOP)
    t=librosa.times_like(f0,sr=sr,hop_length=HOP)
    py=mir_eval.melody.evaluate(r[:,0],r[:,1],t,np.nan_to_num(f0,nan=0.0))
    pitch,conf=es.PredominantPitchMelodia(frameSize=2048,hopSize=128,sampleRate=44100)(librosa.resample(y,orig_sr=sr,target_sr=44100).astype(np.float32))
    mt=np.arange(len(pitch))*128/44100
    me=mir_eval.melody.evaluate(r[:,0],r[:,1],mt,pitch)
    merlin_raw=subprocess.run(['node','lab/benchmark-merlin.mjs',audio,refpath],check=True,capture_output=True,text=True)
    merlin=json.loads(merlin_raw.stdout.strip().splitlines()[-1])
    return {'case':label,'Merlin_current_engine':merlin,'pYIN':{k:round(float(v),5) for k,v in py.items()},'MELODIA':{k:round(float(v),5) for k,v in me.items()},'audio_seconds':round(len(y)/sr,3)}
# Preflight: preserve original eligibility criteria, report every decision.
audio_root=ROOT/'Audio'; ann_root=ROOT/'Annotations'/'Melody_Annotations'/'MELODY1'
eligible=[]
seen_tracks=set()
for mix in sorted(audio_root.glob('*/*_MIX.wav')):
    tid=mix.parent.name; ann=ann_root/f'{tid}_MELODY1.csv'
    if not ann.exists():
        print(f'REJECT {tid}: missing annotation {ann}', flush=True)
        continue
    try:
        a=np.loadtxt(ann,delimiter=',',ndmin=2)
        voiced=int(np.count_nonzero(a[:,1]>0))
        print(f'INVENTORY {tid}: rows={len(a)} voiced={voiced}', flush=True)
        if len(a)>100 and voiced>100:
            if tid in seen_tracks:
                print(f'DUPLICATE {tid}: {mix}; already represented', flush=True)
                continue
            seen_tracks.add(tid)
            eligible.append((tid,mix,ann))
            print(f'ELIGIBLE {tid}', flush=True)
        else:
            print(f'REJECT {tid}: insufficient rows or voiced frames', flush=True)
    except Exception as exc:
        print(f'REJECT {tid}: {type(exc).__name__}: {exc}', flush=True)
print(f'Eligible recordings: {len(eligible)}', flush=True)
if len(eligible)<5: raise RuntimeError(f'Only {len(eligible)} eligible annotated real recordings; need five')
chosen=eligible[:5]

# Fixed, frozen 12-note phrases; intervals deliberately varied, all within comfortable register.
simple=[
[60,62,64,65,67,65,64,62,60,64,67,72],
[67,69,71,72,74,72,71,69,67,71,74,79],
[60,64,67,72,67,64,62,65,69,74,69,65],
[65,67,69,72,74,72,69,67,65,69,72,77],
[62,64,67,69,71,69,67,64,62,67,71,74]]
results=[]; cases=[]
for i,notes in enumerate(simple,1):
    beats=[1.0]*len(notes); cases.append(midi_case(f'S{i:02}',notes,beats,program=0,bpm=100))
# Rapid and syncopated: sixteenth/eighth-note durations, rests represented by gaps in beat positions.
rapid=[
([60,62,64,65,67,69,67,65,64,62,60,64,67,72,69,67],[.25,.25,.5,.25,.25,.5,.25,.25,.5,.25,.25,.5,.25,.25,.5,.5]),
([67,69,71,72,74,76,74,72,71,69,67,71,74,79,76,74],[.5,.25,.25,.25,.25,.5,.25,.25,.5,.25,.25,.25,.25,.5,.25,.5]),
([60,60,67,64,67,69,65,64,62,62,69,65,69,72,67,65],[.25,.25,.25,.25,.5,.25,.25,.5,.25,.25,.25,.25,.5,.25,.25,.5]),
([72,71,69,67,65,67,69,71,72,74,72,69,67,65,64,60],[.25,.25,.25,.25,.5,.25,.25,.5,.25,.25,.25,.25,.5,.25,.25,.5]),
([55,60,62,64,67,64,62,60,57,62,64,65,69,65,64,62],[.5,.25,.25,.25,.25,.25,.5,.25,.5,.25,.25,.25,.25,.25,.5,.25])]
for i,(notes,beats) in enumerate(rapid,1): cases.append(midi_case(f'R{i:02}',notes,beats,program=0,bpm=150,rapid=True))
# Identical melody and arrangement; only lead timbre changes.
timbres=[('piano',0),('electric-guitar',27),('flute',73),('trumpet',56),('violin',40)]
for i,(name,program) in enumerate(timbres,1):
    cases.append(midi_case(f'T{i:02}-{name}',[60,62,64,67,65,64,62,60,64,67,69,72],[1.0]*12,program=program,bpm=110))
for c in cases:
    results.append(evaluate(c['audio'],c['reference'],c['id']))
for i,(tid,mix,ann) in enumerate(chosen,1):
    wav=OUT/f'C{i:02}.wav'
    subprocess.run(['ffmpeg','-v','error','-y','-i',str(mix),'-t','30','-ac','1','-ar','44100',str(wav)],check=True)
    # Use the existing published MELODY1 annotation, clipped to the 30-second segment.
    ref=OUT/f'C{i:02}.csv'
    rows=[]
    with open(ann,newline='') as fh:
        for row in csv.reader(fh):
            if len(row)<2: continue
            try: rows.append((float(row[0]),float(row[1])))
            except ValueError: continue
    a=np.asarray(rows,dtype=float).reshape((-1,2)); a=a[(a[:,0]>=0)&(a[:,0]<30)]
    np.savetxt(ref,a,delimiter=',',fmt='%.6f')
    results.append(evaluate(str(wav),str(ref),f'C{i:02}:{tid}'))
    cases.append({'id':f'C{i:02}','track':tid,'audio':str(wav),'reference':str(ref),'type':'real-MedleyDB','annotation':'MELODY1'})
archive=Path('/tmp/medley.tar.gz')
report={'benchmark':'Lifted frozen musical-example benchmark','version':'1.0-candidate','status':'BASELINE — NOT ACCEPTANCE','source_archive_md5':hashlib.md5(archive.read_bytes()).hexdigest(),'case_count':len(cases),'category_counts':{'straightforward':5,'rapid_rhythm':5,'instrument_timbre':5,'challenging_real':5},'cases':cases,'results':results}
assert len(cases)==20 and len(results)==20
(OUT/'benchmark-results.json').write_text(json.dumps(report,indent=2))
print(json.dumps({'case_count':20,'selected_real_tracks':[x[0] for x in chosen],'results':results},indent=2))
