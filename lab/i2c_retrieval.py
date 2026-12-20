"""Pinned YourMT3+ real-vocal comparison; same I2b test panel and cutoff.
Only metrics emitted; audio/MIDI stays private and temporary.
Usage: I2B_DIR=... Y9_DIR=... python i2c_retrieval.py (runtime cwd immaterial)
"""
import os,sys,pathlib,tempfile,time,json,hashlib
root=pathlib.Path(__file__).resolve().parent
sys.path.insert(0,os.environ['Y9_DIR'])
sys.path.insert(0,os.environ['I2B_DIR'])
from i2c_voice_midi import singing_voice_events
import i2b_real_vocal as base
import mido
def retrieval(audio):
    annotations={k:base.refs(k) for k in ('A1','A2')}
    neg=base.symbolic_negatives();rows=[]
    diagnostics={}
    for method,obs in audio.items():
        diagnostics[method]={ann:base.audit_match(ref,obs) for ann,ref in annotations.items()}
        for ann,ref in annotations.items():
            for direction,queries,origin in [('reference_to_audio',ref,obs),('audio_to_reference',obs,ref)]:
                for pos,q in base.windows(queries):
                    present=base.match(q,dict(neg,origin=origin));absent=base.match(q,neg)
                    a=next(r for r in present['ranked'] if r['id']=='origin')
                    assert a['cost']==base.audit_cost(q,origin)
                    assert absent['ranked']==[r for r in present['ranked'] if r['id']!='origin']
                    assert all(r['below_lab_cutoff']==(r['cost'] is not None and r['cost']<27) for r in present['ranked'])
                    rows.append(dict(audio=method,annotation=ann,direction=direction,window=pos,origin_cost=a['cost'],
                        origin_rank=1+sum(r['cost'] is not None and (a['cost'] is None or r['cost']<a['cost']) for r in absent['ranked']),
                        unique_accepted_origin=present['unique_accepted_lead']=='origin',
                        any_absent_below_cutoff=any(r['below_lab_cutoff'] for r in absent['ranked']),
                        nearest_proxy=absent['ranked'][0],
                        query_onset_range=[q[0].onset,q[-1].onset+q[-1].duration]))
    return rows,diagnostics
def main():
    os.environ.update(WANDB_MODE='disabled',HF_HUB_OFFLINE='1',TRANSFORMERS_OFFLINE='1',HF_HUB_DISABLE_TELEMETRY='1')
    upstream=root/'upstream'
    os.chdir(upstream);sys.path[:0]=[str(upstream/'amt/src'),str(upstream)]
    import torch
    from model_helper import load_model_checkpoint, transcribe
    torch.set_num_threads(4);torch.set_num_interop_threads(1);torch.manual_seed(0)
    ck='mc13_256_g4_all_v7_mt3f_sqr_rms_moe_wf4_n8k2_silu_rope_rp_b36_nops'
    args=[ck+'@last.ckpt','-p','2024','-tk','mc13_full_plus_256','-dec','multi-t5','-nl','26','-enc','perceiver-tf','-sqr','1','-ff','moe','-wf','4','-nmoe','8','-kmoe','2','-act','silu','-epe','rope','-rp','1','-ac','spec','-hop','300','-atc','1','-pr','32']
    model_path=upstream/'amt/logs/2024'/ck/'checkpoints/last.ckpt'
    with open(model_path,'rb') as f: assert hashlib.file_digest(f,'sha256').hexdigest()=='ae38e415c79efd5592dcb9b658cdb99ddb11d4c4e1eaa364cab04a052473fc25'
    assert all(base.digest(base.DATA/n)==h for n,h in base.HASHES.items())
    t=time.monotonic(); model=load_model_checkpoint(args=args);load_s=time.monotonic()-t
    audio={}; failures={}; timings={}; labels={};note_counts={}
    with tempfile.TemporaryDirectory(prefix='lifted-i2c-') as td:
        path=pathlib.Path(td)/'mix.wav'; mix_meta=base.mix_file(path)
        for method,source in [('clean',base.DATA/'vocadito_1.wav'),('mix',path)]:
            t=time.monotonic()
            with torch.inference_mode(): midi=pathlib.Path(transcribe(model,{'filepath':str(source),'track_name':'i2c_'+method}))
            timings[method]=time.monotonic()-t
            print(f'actual inference {method}: {timings[method]:.2f}s',file=sys.stderr,flush=True)
            try:
                mf=mido.MidiFile(midi);labels[method]=[tr.name for tr in mf.tracks]
                note_counts[method]=sum(msg.type=='note_on' and msg.velocity>0 for tr in mf.tracks if tr.name=='Singing Voice' for msg in tr)
                ev=singing_voice_events(midi)
                if len(ev)<30:raise ValueError('fewer than 30 valid voice events; fixed three-window protocol unavailable')
                audio[method]=ev
            except ValueError as e:failures[method]=str(e)
            finally:midi.unlink()
        rows,diag=retrieval(audio)
        result=dict(schema='I2c-real-vocal-known-origin',checkpoint_sha256='ae38e415c79efd5592dcb9b658cdb99ddb11d4c4e1eaa364cab04a052473fc25',
                    source='vocadito_1 CC BY 4.0',mix=mix_meta,model_load_seconds=load_s,inference_seconds=timings,track_names=labels,note_counts=note_counts,
                    adapter_failures=failures,note_event_diagnostic=diag,rows=rows)
    assert not path.exists() and all(base.digest(base.DATA/n)==h for n,h in base.HASHES.items())
    print('I2C_RESULT '+json.dumps(result),flush=True)
if __name__=='__main__':main()
