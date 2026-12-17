import json,os,hashlib
D=os.path.expanduser('~/.codex/skills/build-rigged-game-assets')
m=json.load(open(D+'/assets/character-asset-manifest.template.json'))
m.update(id='pedestrian',status='runtime')
m['provenance']=dict(pipeline='Mixamo via Three.js r170, motion retargeted from Xbot',source='https://github.com/mrdoob/three.js/tree/r170/examples/models/gltf',referenceImage='pedestrian/card.png',sources={n:hashlib.sha256(open('/tmp/'+n+'.glb','rb').read()).hexdigest() for n in ['Michelle','Xbot']})
m['files']=dict(sourceModel='https://raw.githubusercontent.com/mrdoob/three.js/r170/examples/models/gltf/Michelle.glb',mainModel='pedestrian/actor.glb',runtimeModel='pedestrian/actor.glb',catalogPng='pedestrian/card.png')
m['rig'].update(skeletonId='mixamo-michelle',rootBone='Character',actorHeightMeters=1.76,forwardAxis='+Z')
for b in m['rig']['sockets']: b['name']='Character' if b['role']=='root' else 'mixamorig'+b['name']
for s in m['equipment']['slots']:s.update(supported=False,asset=None,socket=None)
m['actions']=[dict(id=n,role=n,file='pedestrian/actor.glb' if i<3 else 'src/player/avatar.js',loop=i<4,rootMotion='in-place',durationSeconds=d,contactEvents=events) for i,(n,d,events) in enumerate([('idle',2.5,[]),('walk',.96667,['left-foot','right-foot']),('run',.7,['left-foot','right-foot']),('pedal',1,[]),('enter',2.3,['handle','seat','close']),('exit',2.3,['handle','ground','close'])])]
m['catalog'].update(cardImage='pedestrian/card.png',inspectorRoute='/?walk',controls=['gameplay'])
m['scope']='Noncombat traversal only, no combat clips, equipment or separate asset catalog.'
json.dump(m,open('pedestrian/manifest.json','w'),indent=2)
