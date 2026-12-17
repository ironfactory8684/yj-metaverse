# Match trimmed OSM footprints to the original named way.
import json,shapely as s
polys=[];names=[]
for line in open('/tmp/yjways.jsonl'):
 t,p=json.loads(line)
 name=t.get('name','')
 if 'building' in t and name and not name.isnumeric() and len(p)>3 and p[0]==p[-1]:
  polys.append(s.Polygon(p).buffer(0));names.append(name)
tree=s.STRtree(polys)
labels={}
for h,p in json.load(open('assets/data/island.json'))['buildings']:
 x,z=p[0]
 if not (abs(x-5300)<600 and abs(z-200)<600 or abs(x+680)<450 and abs(z+360)<450 or abs(x-1700)<700 and z<-3300 or 6750<x<7400 and -500<z<0):continue
 a=s.Polygon(p)
 if a.area<50:continue
 hits=tree.query(a.representative_point(),predicate='within')
 if len(hits):labels[f'{x:g},{z:g}']=names[hits[0]]
json.dump(labels,open('assets/data/names.json','w'),ensure_ascii=False,indent=1)
