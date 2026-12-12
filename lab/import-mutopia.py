#!/usr/bin/env python3
"""Rights-gated Mutopia LilyPond -> MIDI -> LIFT note-event catalogue.
Requires LilyPond and mido; no recorded/commercial audio.
"""
import argparse
import hashlib
import json
import re
import subprocess
import tempfile
import urllib.request
from collections import defaultdict
from pathlib import Path

ALLOWED = {'Public Domain', 'Creative Commons Attribution-ShareAlike 4.0'}
REPO = 'MutopiaProject/MutopiaProject'
URL_PREFIX = 'https://raw.githubusercontent.com/' + REPO + '/'

def git_blob_sha(content):
    return hashlib.sha1(b'blob ' + str(len(content)).encode() + b'\0' + content).hexdigest()

def header_field(text, key):
    match = re.search(r'^\s*' + re.escape(key) + r'\s*=\s*"([^"\r\n]+)"', text, re.M)
    return match.group(1) if match else None

def midi_tracks(path):
    import mido
    file = mido.MidiFile(path)
    extracted = []
    for i, track in enumerate(file.tracks):
        clock = 0
        pending = defaultdict(list)
        notes = []
        name = ''
        for msg in track:
            clock += msg.time
            if msg.type == 'track_name':
                name = msg.name
            elif msg.type == 'note_on' and msg.velocity > 0:
                pending[(msg.channel, msg.note)].append(clock)
            elif msg.type == 'note_off' or (msg.type == 'note_on' and msg.velocity == 0):
                starts = pending.get((msg.channel, msg.note), [])
                if starts:
                    onset = starts.pop(0)
                    if clock > onset:
                        notes.append({'pitch': msg.note, 'start': round(onset/file.ticks_per_beat, 6), 'duration': round((clock-onset)/file.ticks_per_beat, 6)})
        if notes:
            extracted.append({'trackIndex': i, 'trackName': name, 'notes': sorted(notes, key=lambda x:(x['start'], -x['pitch']))})
    return extracted

def choose_lead(tracks):
    # LilyPond's named Voice A is the upper voice in this particular collection.
    candidates = [t for t in tracks if re.search(r'(^|[ /:])A($|[ /:])|upper', t['trackName'], re.I)]
    if len(candidates) != 1:
        raise ValueError('No unique upper-voice track; inspect MIDI track names: ' + str([(t['trackIndex'], t['trackName'], len(t['notes'])) for t in tracks]))
    lead = candidates[0]
    by_onset = {}
    for note in lead['notes']:
        # Explicit and disclosed highest-note reduction for upper-voice chord onsets.
        by_onset.setdefault(note['start'], note)
    chosen = sorted(by_onset.values(), key=lambda n:n['start'])
    if len(chosen) < 8:
        raise ValueError('Fewer than 8 upper-voice note onsets')
    return {**lead, 'notes':chosen, 'discardedChordNotes':len(lead['notes'])-len(chosen)}

def import_one(entry, source_commit, timeout):
    import mido
    path = entry['path']
    if not re.fullmatch(r'ftp/[A-Za-z0-9_-]+/[A-Za-z0-9_-]+/[A-Za-z0-9_-]+\.ly', path):
        raise ValueError('Unsafe source path ' + path)
    url = URL_PREFIX + source_commit + '/' + path
    request = urllib.request.Request(url, headers={'User-Agent': 'HOW-LIFT-AM-I-Mutopia-Importer/1.0 (research)'})
    with urllib.request.urlopen(request, timeout=timeout) as response:
        raw = response.read(1_000_001)
    if len(raw) > 1_000_000:
        raise ValueError('Unusually large source rejected')
    actual_sha = git_blob_sha(raw)
    if actual_sha != entry['sourceBlobSha']:
        raise ValueError('Source SHA mismatch for ' + path)
    content = raw.decode('utf-8')
    declared = header_field(content, 'license') or header_field(content, 'copyright')
    if declared != entry['license'] or declared not in ALLOWED:
        raise ValueError('License mismatch or unapproved license for ' + path + ': ' + str(declared))
    title = header_field(content, 'mutopiatitle') or header_field(content, 'title')
    maintainer = header_field(content, 'maintainer')
    if title != entry['title'] or maintainer != entry['maintainer']:
        raise ValueError('Provenance metadata mismatch for ' + path)
    with tempfile.TemporaryDirectory() as tmp:
        item = Path(tmp) / Path(path).name
        item.write_bytes(raw)
        command = ['lilypond', '-dno-print-pages', '-o', str(Path(tmp)/'score'), str(item)]
        result = subprocess.run(command, capture_output=True, text=True, timeout=timeout)
        if result.returncode:
            raise RuntimeError('LilyPond failed for ' + path + ': ' + result.stderr[-2000:])
        midis = list(Path(tmp).glob('score*.mid*'))
        if len(midis) != 1:
            raise ValueError('Expected exactly one generated MIDI: ' + str(len(midis)))
        tracks = midi_tracks(midis[0])
        lead = choose_lead(tracks)
        notes = lead['notes']
    return {
      'id':entry['id'], 'title':title,
      'composerCredit':'Felix Horetzky / traditional or credited source as indicated in edition',
      'notes':notes,
      'intervals':[notes[i]['pitch']-notes[i-1]['pitch'] for i in range(1,len(notes))],
      'durationUnit':'quarter_note_beats',
      'provenance':{'repository':REPO,'sourceCommit':source_commit,'path':path,
        'sourceUrl':url,'blobSha':actual_sha,'license':declared,
        'licenseEvidence':'LilyPond header license/copyright field; exact Git blob hash verified',
        'maintainer':maintainer,'originalSource':header_field(content,'source'),
        'generatedMidi':True,'selectedVoice':lead['trackName'],
        'discardedChordNotes':lead['discardedChordNotes'],
        'availableTracks':[{'index':t['trackIndex'],'name':t['trackName'],'noteCount':len(t['notes'])} for t in tracks]},
      'limitations':'Score-derived upper-voice proxy; no recorded-vocal extraction or proof of borrowing.'
    }

def main():
    parser=argparse.ArgumentParser()
    parser.add_argument('--manifest',default='lab/mutopia-sources.json')
    parser.add_argument('--output',default='lab/mutopia-catalogue.json')
    parser.add_argument('--timeout',type=int,default=90)
    args=parser.parse_args()
    manifest=json.loads(Path(args.manifest).read_text())
    entries=manifest['pieces'];source_commit=manifest['sourceCommit']
    if len(entries)!=20 or len({e['id'] for e in entries})!=20:
        raise ValueError('Require exactly twenty unique sources')
    output=[]
    for entry in entries:
        item=import_one(entry,source_commit,args.timeout)
        output.append(item)
        print(json.dumps({'imported':item['id'],'notes':len(item['notes']),'track':item['provenance']['selectedVoice']}),flush=True)
    result={'format':'how-lift-am-i-note-catalogue-v1','type':'controlled-calibration-not-commercial-catalogue','count':len(output),'pieces':output}
    out=Path(args.output);out.parent.mkdir(parents=True,exist_ok=True)
    out.write_text(json.dumps(result,ensure_ascii=False,indent=2)+'\n')
    print('COMPLETE: '+str(out)+'; pieces '+str(len(output)))
if __name__=='__main__':
    main()
