import json, time, urllib.request, urllib.parse, urllib.error
from functools import lru_cache
@lru_cache(maxsize=256)
def get(path, **params):
    url='https://musicbrainz.org/ws/2/'+path+'?'+urllib.parse.urlencode(dict(params,fmt='json'))
    for delay in (3,10,25):
        time.sleep(delay)
        try:
            with urllib.request.urlopen(urllib.request.Request(url,headers={'User-Agent':'LiftedResearch/0.1 (https://github.com/boleary1599-wq/how-lift-am-i)'}),timeout=15) as r:
                return json.load(r)
        except (urllib.error.URLError,TimeoutError) as e:
            print('Retry:',e,flush=True)
    raise RuntimeError('Metadata unavailable: '+path)
def discover(name, limit=5, selection=None):
    candidates=get('artist/',query='artist:"'+name.replace('"','')+'"',limit=25)['artists']
    exact=[a for a in candidates if a['name'].casefold()==name.casefold()]
    exact.sort(key=lambda a:(-a.get('score',0),a['id']))
    choices=[{'id':a['id'],'label':a['name']+(f' ({i+1})' if i else ''),'country':a.get('country'),'description':a.get('disambiguation'),'type':a.get('type')} for i,a in enumerate(exact)]
    if selection is not None:
        seed=next((a for a in exact if a['id']==selection),None)
        if seed is None: return {'status':'invalid selection','candidates':choices}
    elif len(exact)!=1:
        return {'status':'ambiguous' if exact else 'not found','candidates':choices}
    else: seed=exact[0]
    a=get('artist/'+seed['id'],inc='artist-rels')
    members={r['artist']['id']:r['artist']['name'] for r in a.get('relations',[]) if r['type']=='member of band' and r.get('artist') and r.get('direction')=='backward'}
    edges={}
    failures=[]
    for mid,person in sorted(members.items())[:limit]:
        try:
            m=get('artist/'+mid,inc='artist-rels')
        except RuntimeError:
            failures.append(mid)
            continue
        for r in m.get('relations',[]):
            b=r.get('artist',{})
            if r['type']!='member of band' or b.get('type')!='Group' or b['id']==seed['id']: continue
            key=(mid,b['id'])
            edge=edges.setdefault(key,{'via':person,'band':b['name'],'band_id':b['id'],'source':'https://musicbrainz.org/artist/'+mid,'periods':[]})
            period=[r.get('begin'),r.get('end')]
            if period not in edge['periods']: edge['periods'].append(period)
    counts={}
    for e in edges.values(): counts[e['band_id']]=counts.get(e['band_id'],0)+1
    return {'status':'partial' if failures or len(members)>limit else 'ok','seed':seed['id'],'members_total':len(members),'members_attempted':min(limit,len(members)),'failures':failures,'edges':sorted(edges.values(),key=lambda e:(-counts[e['band_id']],e['band'],e['via']))}
if __name__=='__main__':
    import sys
    result=discover(sys.argv[1],selection=sys.argv[2] if len(sys.argv)>2 else None)
    print(json.dumps(result,ensure_ascii=False,indent=2))
    assert result.get('edges') and not result.get('failures'), 'Live relationship test failed'
