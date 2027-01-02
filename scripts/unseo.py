"""Shops, newer buildings and forest paths of Unseo-dong from OpenStreetMap: python3 scripts/unseo.py
Writes assets/data/unseo.json (ODbL 1.0). Buildings already in island.json are left out."""
import json,math,re,urllib.parse,urllib.request
from pathlib import Path
root=Path(__file__).resolve().parents[1]
def query(body):
    data=urllib.parse.urlencode({'data':'[out:json][timeout:80];('+body+');out geom;'}).encode()
    request=urllib.request.Request('https://overpass-api.de/api/interpreter',data,{'User-Agent':'map-extract'})
    return json.load(urllib.request.urlopen(request,timeout=120))['elements']
def xy(p):return [round((p['lon']-126.5)*88430,1),round((37.49-p['lat'])*110990,1)]
def inside(x,z,ring):
    hit=False
    for (a,b),(c,d) in zip(ring,ring[-1:]+ring[:-1]):
        if (b>z)!=(d>z) and x<(c-a)*(z-b)/(d-b)+a:hit=not hit
    return hit
def outline(e):
    """Outer ring of a way, or of a relation whose outer members are joined end to end."""
    if e['type']=='way':parts=[[xy(p) for p in e['geometry']]]
    else:parts=[[xy(p) for p in m['geometry']] for m in e['members'] if m.get('role')=='outer' and m.get('geometry')]
    ring=parts.pop(0)
    while parts and ring[0]!=ring[-1]:
        i=next((i for i,p in enumerate(parts) if ring[-1] in (p[0],p[-1])),None)
        if i is None:break
        p=parts.pop(i);ring+=(p if p[0]==ring[-1] else p[::-1])[1:]
    return ring[:-1] if ring[0]==ring[-1] and len(ring)>3 else None
# Adult venues, gambling and vape shops stay off the signs.
skip=re.compile('마사지|massage|노래|클럽|크럽|담배|vape|왁싱|홀덤|세븐너레|바커스|레드7080|파라다이스|섹|bunker|party|파티',re.I)
kinds={'restaurant':'food','fast_food':'food','cafe':'cafe','ice_cream':'cafe','pub':'pub','bar':'pub','pharmacy':'care','bank':'bank','clinic':'care','dentist':'care','doctors':'care'}
pubs=re.compile('포차|맥주|한신포차|꼬치|이자카야|주류|몰트바|작야|토리키치|스미$|용용선생|갈매기|생막창|화로|투다리|간빠이|쿠로하루|육회')
def main():
    island=json.loads((root/'assets/data/island.json').read_text())['buildings']
    town=query('nwr["building"](37.4895,126.4920,37.4945,126.5010);node["name"]["amenity"](37.4895,126.4905,37.4955,126.5010);node["name"]["shop"](37.4895,126.4905,37.4955,126.5010);'
               'node["name"]["addr:street"~"햇내로"](37.4875,126.4950,37.4935,126.5010);')
    buildings,shops,seen=[],[],set()
    for e in town:
        t=e.get('tags',{})
        if 'building' in t:
            ring=outline(e)
            if not ring:continue
            cx=sum(p[0] for p in ring)/len(ring);cz=sum(p[1] for p in ring)/len(ring)
            if not(-420<cx<60 and -480<cz<60) or 'levels' not in ' '.join(t):continue
            # Skip footprints the island map already has, including near duplicates.
            if any(inside(cx,cz,p) or sum(inside(x,z,ring) for x,z in p)+sum(inside(x,z,p) for x,z in ring)>2 for _,p in island+buildings):continue
            buildings.append([round(float(t['building:levels'])*3.2+1,1),ring])
            continue
        name=t.get('name','').strip();x,z=xy(e)
        if e['type']!='node' or not name or skip.search(name) or (name,x//9,z//9) in seen or t.get('shop') in ('erotic','massage','e-cigarette'):continue
        west=-830<x<-590 and -560<z<-340
        east=-460<x<10 and -270<z<40
        if not(west or east):continue
        seen.add((name,x//9,z//9))
        kind=kinds.get(t.get('amenity')) or ('food' if 'addr:street' in t and 'shop' not in t and not re.search('부동산|PC|헬스|피트니스|타바티|안경|짐',name) else 'shop')
        if pubs.search(name):kind='pub'
        if name=='GS THE FRESH':kind,x,z='market',-68.3,-143.2 # unit 18-19 opens onto Haennae-ro 28beon-gil, not where the map point lies
        shops.append([name,kind,x,z])
    park=query('way["highway"~"path|footway"](37.4915,126.4775,37.5060,126.4925);way["name"~"유수지|연꽃단지"]["natural"="water"](37.49,126.475,37.507,126.495);')
    forest=next(p for p in json.loads((root/'assets/data/island.json').read_text())['green'] if len(p)==30 and inside(-1700,-1100,p))
    paths,water=[],{}
    for e in park:
        line=[xy(p) for p in e['geometry']]
        if 'highway' not in e['tags']:water[e['tags']['name']]=line[:-1];continue
        length=sum(math.dist(a,b) for a,b in zip(line,line[1:]))
        if length>25 and sum(inside(x,z,forest) for x,z in line)>.6*len(line):paths.append(line)
    out={'buildings':buildings,'shops':sorted(shops,key=lambda s:(s[2],s[3])),'forest':forest,'paths':paths,'lake':water['유수지'],'lotus':water['연꽃단지']}
    (root/'assets/data/unseo.json').write_text(json.dumps(out,ensure_ascii=False,separators=(',',':')))
    print({k:len(v) for k,v in out.items()});return out
if __name__=='__main__':
    out=main()
    for b in out['buildings']:print(b[0],b[1][0],len(b[1]))
    from collections import Counter;print(Counter(s[1] for s in out['shops']));print([s[0] for s in out['shops']])
    print([len(p) for p in out['paths']])
