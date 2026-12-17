"""Run with Python 3.10, osmium and shapely on Geofabrik South Korea PBF."""
import osmium as osm, sys, json, re
from shapely.geometry import LineString, Polygon, box, Point
from shapely.ops import polygonize,unary_union
def xy(lon,lat):return ((lon-126.5)*88430,(37.49-lat)*110990)
bounds=box(-10800,8400,-3500,15800)
def collect():
    writer= open('/tmp/southways.jsonl','w')
    fp=osm.FileProcessor(sys.argv[1]).with_locations().with_filter(osm.filter.EntityFilter(osm.osm.WAY)).with_filter(osm.filter.KeyFilter('building','highway','natural','leisure','landuse','aeroway','man_made'))
    for w in fp:
        if len(w.nodes)<2: continue
        p=w.nodes[0].location
        if not p.valid() or not (126.24<p.lon<126.79 and 37.30<p.lat<37.67):continue
        coords=[xy(n.lon,n.lat) for n in w.nodes if n.location.valid()]
        if len(coords)>1 and bounds.intersects(LineString(coords)):
            print(json.dumps([dict(w.tags),coords],ensure_ascii=False),file=writer)
if len(sys.argv)>1:collect()
data={k:[] for k in ['land','roads','buildings','green','water','runways']}
coast=[]
def pack(points):return [[round(x,1),round(y,1)] for x,y in points]
def num(s,default):
    m=re.match(r'[0-9.]+',s or '')
    return float(m[0]) if m and m[0]!='.' else default
def shapes(o):
    if o.geom_type=='Polygon':yield o
    elif hasattr(o,'geoms'):
        for child in o.geoms:yield from shapes(child)
for line in open('/tmp/southways.jsonl'):
    t,p=json.loads(line)
    typ=t.get('highway','').replace('_link','')
    name=t.get('name','')
    if t.get('natural')=='coastline':coast.append(LineString(p).intersection(bounds))
    if typ in 'motorway trunk primary secondary tertiary residential unclassified service living_street'.split() and t.get('area')!='yes':
        one=t.get('oneway') in ('yes','1','-1') or typ=='motorway'
        lanes=num(t.get('lanes'),1 if typ in ['service','living_street'] or 'link' in t['highway'] else 3 if typ in ['motorway','trunk','primary'] else 2)
        width=max(5,min(32,num(t.get('width'),lanes*3.45+1)))
        path=LineString(p[::-1] if t.get('oneway')=='-1' else p).intersection(bounds)
        for g in getattr(path,'geoms',[path]):
            if g.geom_type=='LineString' and g.length>0.5:
                data['roads'].append([name,typ,round(width,1),int(one),int('bridge' in t),pack(g.coords)])
    if t.get('aeroway')=='runway':data['runways'].append(pack(p))
    if len(p)<4 or p[0]!=p[-1]:continue
    kind='buildings' if 'building' in t else 'water' if t.get('natural')=='water' else 'green' if t.get('natural') in ('wood','grassland','scrub') or t.get('landuse') in ('forest','grass') or t.get('leisure') in ('park','golf_course') else None
    if not kind:continue
    for poly in shapes(Polygon(p).buffer(0).intersection(bounds)):
        if poly.area<10:continue
        pts=pack(poly.simplify(.35 if kind=='buildings' else 3).exterior.coords[:-1])
        if kind=='buildings':
            levels=num(t.get('building:levels'),14 if t['building']=='apartments' else 4 if t['building'] in ('commercial','office','hotel') else 2)
            data[kind].append([round(min(250,max(3,num(t.get('height'),levels*3.2))),1),pts])
        else:data[kind].append(pts)
for poly in polygonize(unary_union([bounds.boundary,*coast])):
    if poly.area>100000:print(round(poly.area/1e6,2),poly.bounds,poly.representative_point())
    if poly.area<300 or poly.contains(Point(*xy(126.385,37.399))):continue
    data['land'].append(pack(poly.simplify(2).exterior.coords[:-1]))
# Keep an open driving corridor where estimated road widths overlap mapped walls.
from shapely import STRtree
corridors=[LineString(path).buffer(width/2+1,quad_segs=2) for name,typ,width,one,bridge,path in data['roads'] if typ!='service' and not bridge]
idx=STRtree(corridors)
trimmed=[]
for h,p in data['buildings']:
    poly=Polygon(p).buffer(0)
    hits=idx.query(poly,predicate='intersects')
    if len(hits):
        poly=poly.difference(unary_union([corridors[i] for i in hits]))
    for piece in shapes(poly):
        if piece.area>10:trimmed.append([h,pack(piece.exterior.coords[:-1])])
data['buildings']=trimmed
print({k:len(v) for k,v in data.items()})
data['trails']=[]
# Pedestrian features remain separate from the driving graph.
data['beaches']=[]
for line in open('/tmp/southways.jsonl'):
    t,p=json.loads(line)
    if t.get('natural')=='beach' and min(z for x,z in p)>8400:data['beaches'].append(pack(p))
    if t.get('highway') in ('footway','steps','path','track') and not t.get('bridge') and min(z for x,z in p)>8400:
        data['trails'].append(pack(LineString(p).simplify(.6).coords))
    if t.get('bridge:name')=='소무의인도교':data['footbridge']=pack(p)
json.dump(data,open('assets/data/south.json','w'),ensure_ascii=False,separators=(',',':'))
