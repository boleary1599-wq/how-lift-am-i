import json,pathlib,subprocess,concurrent.futures,hashlib,urllib.parse
root=pathlib.Path('upstream')
tree=json.load(open('upstream-tree.json'))
files=[x for x in tree if x['type']=='file' and (x['path'].endswith('.py') or x['path']=='requirements.txt' or (x['path'].startswith('amt/src/') and x['path'].endswith(('.json','.yaml','.txt','.csv')))) and '/extras/' not in x['path'] and '/tests/' not in x['path']]
rev='bd69fbac7da881df0dfb67d8f4068a3d473df347'
def get(x):
 p=root/x['path'];p.parent.mkdir(parents=True,exist_ok=True)
 url=f'https://huggingface.co/spaces/mimbres/YourMT3-cpu/resolve/{rev}/'+urllib.parse.quote(x['path'])
 subprocess.run(['curl','-fsSL','--retry','1','--max-time','35',url,'-o',str(p)],check=True)
 b=p.read_bytes();h=hashlib.sha1(b'blob '+str(len(b)).encode()+b'\0'+b).hexdigest()
 if h!=x['oid'] or len(b)!=x['size']:raise RuntimeError(f'hash mismatch {p}')
 return str(p)
with concurrent.futures.ThreadPoolExecutor(max_workers=10) as e:
 for i,p in enumerate(e.map(get,files),1): print(i,'/',len(files),p,flush=True)
