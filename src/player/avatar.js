import {winterWear} from './winter.js'
import * as T from 'three'
import {GLTFLoader} from '../../node_modules/three/examples/jsm/loaders/GLTFLoader.js'
import {clone} from '../../node_modules/three/examples/jsm/utils/SkeletonUtils.js'
import {avatar as fallback} from '../../pedestrian/fallback.js'
const source=await new GLTFLoader().loadAsync('./pedestrian/actor.glb').catch(e=>{console.warn('Avatar fallback',e);return null})
const V=T.Vector3,Q=T.Quaternion
// Vertex ranges are specific to the baked Michelle mesh. Keep its UV seams and weights.
source?.scene.traverse(o=>{
 if(!o.isSkinnedMesh)return
 const g=o.geometry,a=g.attributes.position,part=new Float32Array(a.count)
 g.setIndex(Array.from(g.index.array).filter(i=>!(i>=9238&&i<9949||i>=12617&&i<15826)))
 for(let i=0;i<a.count;i++){
  let x=a.getX(i),y=a.getY(i),z=a.getZ(i),w=Math.abs(x)
  if(i>=7078&&i<9238){
   part[i]=1
   const back=T.MathUtils.smoothstep(w,.078,.14)
   x=T.MathUtils.lerp(x,Math.sign(x)*(.02+.22*w),back)
   z=T.MathUtils.lerp(z,-.105+.45*z,back)
   y-=back*.09
  }
  if(i>=11957&&i<12617){
   part[i]=1
   y=1.486+(y-1.494)*.42
   x*=.87
  }
  if(i>=15826)part[i]=2
  if(i<7078||i>=15826){
   const eye=i>=15826?1:(1-T.MathUtils.smoothstep(.022,.05,Math.abs(y-1.453)))*T.MathUtils.smoothstep(.004,.02,w)*T.MathUtils.smoothstep(.018,.05,z)
   x-=Math.sign(x)*eye*(.008+(w-.041)*.34)
   y-=eye*(y-1.453)*.52
  }
  if(i>=7078&&i<9238)y-=.019*Math.pow(Math.min(1,Math.abs(x)/.089),2)*T.MathUtils.smoothstep(y,1.524,1.56)
  const taper=T.MathUtils.smoothstep(y,.16,.28)*(1-T.MathUtils.smoothstep(y,.45,.78))
  x-=(x-Math.sign(x)*.092)*taper*.25
  z*=1-.22*taper
  const head=T.MathUtils.smoothstep(y,1.315,1.365)
  const fill=.16*T.MathUtils.smoothstep(y,.8,.96)*(1-T.MathUtils.smoothstep(y,1.23,1.37))*(1-T.MathUtils.smoothstep(w,.14,.23))
  a.setXYZ(i,x*(1+fill-.14*head),y-.024*head*(y-1.33)/.26,z*(1+fill-.06*head))
 }
 g.setAttribute('part',new T.BufferAttribute(part,1))
 g.computeVertexNormals()
 const mat=o.material
 mat.metalness=0;mat.roughnessMap=null;mat.metalnessMap=null
 mat.normalScale.set(.65,.65)
 mat.onBeforeCompile=shader=>{
  shader.vertexShader='attribute float part; varying float region; varying vec3 rest;\n'+shader.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nregion=part;rest=position;')
  shader.fragmentShader=`
  varying float region;
  varying vec3 rest;
  float grain(vec2 p){
    vec3 q=fract(vec3(p.xyx)*.1031);
    q+=dot(q,q.yzx+33.33);
    return fract((q.x+q.y)*q.z);
  }
  `+shader.fragmentShader.replace('#include <map_fragment>',`
  #include <map_fragment>
  vec3 c=diffuseColor.rgb;
  float hair=step(.5,region)*(1.-step(1.5,region));
  float eyes=step(1.5,region);
  float denim=smoothstep(.05,.32,c.g-c.b*1.4)*smoothstep(.1,.42,c.r);
  float top=(1.-smoothstep(.135,.158,abs(rest.x)))*smoothstep(.912,.951,rest.y)*(1.-smoothstep(1.246,1.305,rest.y))*smoothstep(.07,.21,c.b);
  float skinMask=(1.-top)*(1.-hair-eyes)*(1.-denim)*smoothstep(.006,.04,c.r-c.g);
  vec2 st=vMapUv*3400.;
  float fade=1.-smoothstep(.9,4.,length(fwidth(st)));
  float pore=grain(floor(st))-.5;
  float thread=sin(st.x*2.1)*cos(st.y*2.1)+.5*sin((st.x+st.y)*1.3);
  float strand=sin(st.x*1.32+3.*sin(st.y*.032)+rest.y*9.);
  float fabric=1.-hair-eyes-skinMask;
  float relief=(pore*.28*skinMask+thread*.32*fabric+strand*.45*hair)*fade;
  float seam=sin(94.*rest.y+sin(rest.x*23.+rest.z*19.)*2.8);
  float folds=.085*seam-.19*pow(max(0.,seam),7.);
  float rib=sin(rest.x*1050.+rest.z*680.)*(1.-smoothstep(.002,.005,fwidth(rest.x)));
  c=mix(c,vec3(.048,.092,.156)*c.r*(1.+folds),denim);
  c=mix(c,vec3(.75,.69,.59)*c.r*(1.+folds*.65+.077*rib),top);
  float brow=(1.-hair-eyes)*smoothstep(1.448,1.457,rest.y)*(1.-smoothstep(1.483,1.502,rest.y))*smoothstep(.045,.065,rest.z);
  c=mix(c,texture2D(map,vMapUv-vec2(.024,0.)).rgb,.96*brow);
  c=mix(c,pow(c,vec3(.82,.85,.87))*vec3(1.13,1.03,.98),skinMask);
  float locks=sin(atan(rest.x,rest.z)*95.+rest.y*26.);
  c=mix(c,vec3(.029,.018,.013)*(.72+2.5*c.r+.16*locks),hair);
  float cheek=exp(-length((vec2(abs(rest.x),rest.y)-vec2(.044,1.4))*95.));
  c+=skinMask*cheek*vec3(.042,.008,.004);
  c+=eyes*.12*vec3(1.,.96,.92)*smoothstep(.12,.45,c.r);
  c+=skinMask*vec3(.016,.003,.002)*exp(-pow(abs(rest.y-1.416)*60.,2.));
  diffuseColor.rgb=c*(1.+relief);
  `).replace('#include <roughnessmap_fragment>',`
  float roughnessFactor=clamp(.83-.32*skinMask-.46*hair-.63*eyes+relief*.29,.16,.95);
  `).replace('#include <normal_fragment_maps>',`
  #include <normal_fragment_maps>
  normal=normalize(normal+vec3(dFdx(relief),dFdy(relief),0.)*.14);
  `).replace('#include <emissivemap_fragment>',`
  totalEmissiveRadiance+=diffuseColor.rgb*(.09+skinMask*.16+eyes*.22);
  `)
 }
})
export function avatar(scene,winter=null){
 if(!source)return fallback(scene)
 const root=new T.Group(),skin=clone(source.scene),mixer=new T.AnimationMixer(skin)
 skin.scale.set(1.08,1.035,1.06);root.add(skin);scene.add(root)
 const shadow=new T.Mesh(new T.PlaneGeometry(1.02,.72),new T.ShaderMaterial({
  transparent:true,depthWrite:false,
  vertexShader:'varying vec2 v;void main(){v=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
  fragmentShader:'varying vec2 v;void main(){gl_FragColor=vec4(0.,0.,0.,.44*pow(max(0.,1.-length(v-.5)*2.),2.));}'
 }))
 shadow.rotation.x=-Math.PI/2;shadow.position.y=.064;root.add(shadow)
 const bones={},actions={}
 skin.traverse(o=>{
  if(o.isSkinnedMesh){o.frustumCulled=false;o.castShadow=true;o.receiveShadow=true}
  if(o.isBone)bones[o.name.replace(/^mixamorig:?/,'')]=o
 })
 const dress=winter===null?null:winterWear(root,bones,winter)
 for(const clip of source.animations)actions[clip.name]=mixer.clipAction(clip).play()
 const v=new V(),q=new Q()
 const position=b=>b.getWorldPosition(new V())
 function aim(a,b,dir,amount){
  const now=position(b).sub(position(a)).normalize()
  const delta=new Q().setFromUnitVectors(now,dir.normalize())
  const local=a.parent.getWorldQuaternion(new Q()).invert().multiply(delta).multiply(a.getWorldQuaternion(q))
  a.quaternion.slerp(local,amount)
 }
 function reach(side,hand,weight){
  const arm=bones[side+'Arm'],elbow=bones[side+'ForeArm'],wrist=bones[side+'Hand']
  const start=position(arm),axis=hand.clone().sub(start)
  const a=start.distanceTo(position(elbow)),b=position(elbow).distanceTo(position(wrist))
  const d=T.MathUtils.clamp(axis.length(),.1,a+b-.001)
  axis.normalize()
  const along=(a*a-b*b+d*d)/(2*d)
  const bend=new V(0,-1,0).addScaledVector(axis,axis.y).normalize()
  const target=axis.multiplyScalar(along).addScaledVector(bend,Math.sqrt(Math.max(0,a*a-along*along)))
  aim(arm,elbow,target,weight)
  aim(elbow,wrist,hand.clone().sub(position(elbow)),weight)
 }
 function plantFoot(side,ankle,weight){
  const thigh=bones[side+'UpLeg'],knee=bones[side+'Leg'],foot=bones[side+'Foot']
  const hip=position(thigh),axis=ankle.clone().sub(hip)
  const a=hip.distanceTo(position(knee)),b=position(knee).distanceTo(position(foot))
  const d=T.MathUtils.clamp(axis.length(),.1,a+b-.001)
  axis.normalize()
  const forward=new V(0,0,1).applyQuaternion(root.quaternion)
  const pole=forward.clone().addScaledVector(axis,-axis.dot(forward)).normalize()
  const along=(a*a-b*b+d*d)/(2*d)
  aim(thigh,knee,axis.multiplyScalar(along).addScaledVector(pole,Math.sqrt(Math.max(0,a*a-along*along))),weight)
  aim(knee,foot,ankle.clone().sub(position(knee)),weight)
  aim(foot,bones[side+'ToeBase'],forward.setY(-.32),weight)
 }
 // The baked rig has no jaw bone. Clone facial geometry only for expressions.
 let face,lipVertices,eyelids
 function updateLips(amount){
  if(!face){
   skin.traverse(m=>{if(m.isSkinnedMesh)face=m})
   face.geometry=face.geometry.clone()
   const a=face.geometry.attributes.position
   lipVertices=[]
   for(let i=0;i<7078;i++){
    const x=a.getX(i),y=a.getY(i),z=a.getZ(i)
    const rest=(y-.024*1.33/.26)/(1-.024/.26)
    const mask=(1-T.MathUtils.smoothstep(Math.abs(x),.006,.036))*T.MathUtils.smoothstep(z,.042,.073)
    if(!mask||rest<1.345||rest>1.41)continue
    const seam=1.39849+.003*(x/.023)**2
    const lower=rest<seam
    const w=mask*(lower?T.MathUtils.smoothstep(rest,1.345,1.38):1-T.MathUtils.smoothstep(rest,seam,1.41))
    lipVertices.push([i,y,z,w*(lower?-.012:.003),w*(lower?-.003:.001)])
   }
  }
  const a=face.geometry.attributes.position
  for(const [i,y,z,dy,dz] of lipVertices){a.setY(i,y+amount*dy);a.setZ(i,z+amount*dz)}
  a.needsUpdate=true
 }
 function closeEyes(amount){
  if(!eyelids){
   if(!face)updateLips(0)
   eyelids=[]
   const a=face.geometry.attributes.position
   for(let i=0;i<a.count;i++){
    const y=a.getY(i),z=a.getZ(i),x=Math.abs(a.getX(i))
    const eye=i>=15826
    const weight=eye?1:i<7078&&z>.033&&x>.004&&x<.058?1-T.MathUtils.smoothstep(Math.abs(y-1.4416),.006,.018):0
    if(weight)eyelids.push([i,y,z,(1.4416-y)*weight*.96,eye?-.012:0])
   }
  }
  const a=face.geometry.attributes.position
  for(const [i,y,z,dy,dz] of eyelids){a.setY(i,y+amount*dy);a.setZ(i,z+amount*dz)}
  a.needsUpdate=true
 }
 let move=0,run=0,cycle=0,pedal=0
 const update=(p,yaw,speed,mode,dt,visible,pose={})=>{
  root.visible=visible
  if(!visible)return
  const ride=mode==='ride',seat=ride?1:pose.seat||0
  const ground=pose.gesture==='sit'
  shadow.visible=!pose.inBed&&!ride&&seat<.15
  root.position.copy(p);root.rotation.y=Math.PI/2-yaw
  if(ride)root.translateZ(pose.seatIndex>=2?-.66:.66).translateX(pose.seatIndex%2?-.38:.38)
  move=T.MathUtils.damp(move,ride?0:Math.min(1,speed/.7),15,dt)
  run=T.MathUtils.damp(run,T.MathUtils.smoothstep(speed,2.15,4.2),9,dt)
  const gait=root.userData.gait
  cycle=(cycle+dt*Math.max(.72,speed/((gait?.stride??1.58)+run*1.36))*(pose.reverse?-1:1)+1)%1
  const walking=move*(gait?.reach??1)
  actions.idle.weight=1-walking
  for(const [name,w] of [['walk',1-run],['run',run]]){
   actions[name].weight=walking*w
   actions[name].paused=true
   actions[name].time=cycle*actions[name].getClip().duration
  }
  mixer.update(dt)
  if(gait){
   bones.Spine.rotateX(gait.lean)
   bones.Head.rotateX(-gait.lean*.55)
   for(const side of ['Left','Right']){
    const phase=side==='Left'?1:-1
    bones[side+'Arm'].rotateX(phase*move*(gait.swing-1)*.53*Math.sin(cycle*Math.PI*2))
   }
  }
  // Reset after the previous frame's procedural layer, then solve in world space.
  skin.position.y=0
  root.updateMatrixWorld(true)
  for(const side of ['Left','Right']){
   const direction=new V(side==='Left'?.035:-.035,-1,0).applyQuaternion(root.quaternion)
   aim(bones[side+'UpLeg'],bones[side+'Leg'],direction,.82*(1-move)*(1-seat))
  }
  const foot=Math.min(position(bones.LeftFoot).y,position(bones.RightFoot).y)
  const correction=T.MathUtils.clamp(p.y+.087-foot,-.06,.09)
  skin.position.y=correction*(1-run*.85)*(1-seat)+(p.y+(ride?1.17:ground?.14:.525)-position(bones.Hips).y)*seat
  if(pose.bite)skin.position.y+=.225
  if(pose.keyboard!==undefined)skin.position.y+=root.getWorldPosition(new V()).y-p.y
  if(seat||pose.bend||pose.grip||pose.inBed){
   if(pose.twist){
    bones.Spine1.rotateY(.32*pose.twist)
    bones.Head.rotateX(.24*Math.abs(pose.twist))
   }
   const world=(x,y,z)=>new V(x,y,z).applyQuaternion(root.quaternion)
   pedal+=dt*speed*1.35
   const lean=(pose.bend||0)+seat*(ride?.18:.07)
   bones.Spine.quaternion.premultiply(new Q().setFromAxisAngle(new V(1,0,0),lean))
   for(const s of ['Left','Right']){
    const i=s==='Left'?1:-1,k=ride?i*Math.sin(pedal):0
    const thigh=bones[s+'UpLeg'],knee=bones[s+'Leg'],foot=bones[s+'Foot']
    const fold=pose[s]??seat
    aim(thigh,knee,ground?world(.46*i,.55,1):world(.07*i,-.14+.35*k,1),fold)
    aim(knee,foot,ground?world(-.19*i,-.6,1):world(0,-1,.58+(ride?.36*i*Math.cos(pedal):0)),fold)
    aim(foot,bones[s+'ToeBase'],world(0,-.23,1),fold)
    if(pose.keyboard!==undefined){
     const t=pose.keyboard
     const key=i>0?.04+.208*Math.sin(t*1.6):-.21+.13*Math.cos(t*2)
     reach(s,root.localToWorld(new V(key,.803+.028*Math.sin(t*13+i),.51)),1)
    }else if(pose.zipline){
     reach(s,root.localToWorld(new V(i*.22,1.29,.21)),1)
    }else if(pose.inBed){
     aim(bones[s+'Arm'],bones[s+'ForeArm'],world(i*.17,-1,.05),1)
     aim(bones[s+'ForeArm'],bones[s+'Hand'],world(-i*.2,-1,.13),1)
    }else if(pose.resting){
     aim(bones[s+'Arm'],bones[s+'ForeArm'],world(i*.16,-1,.21),1)
     aim(bones[s+'ForeArm'],bones[s+'Hand'],world(-i*.35,-.58,1),1)
    }else if(seat)reach(s,root.localToWorld(new V(i*.2,ride?1.53:pose.hands??.97,ride?.6:.45)),seat)
   }
   if(pose.plant)plantFoot(pose.arm,pose.ankle,pose.plant)
   if(pose.grip)reach(pose.arm,pose.handle,pose.grip)
  }
  if(pose.kick&&!seat){
   const axis=(x,y,z)=>new V(x,y,z).applyQuaternion(root.quaternion)
   aim(bones.RightUpLeg,bones.RightLeg,axis(-.08,-.43,1),pose.kick)
   aim(bones.RightLeg,bones.RightFoot,axis(0,-.62,.83),pose.kick)
   aim(bones.LeftArm,bones.LeftForeArm,axis(.9,-.5,-.24),pose.kick*.8)
  }
  const lift=pose.air||0
  skin.position.y+=lift
  if(lift||pose.gesture==='wave'||pose.gesture==='dance'){
   const wave=pose.gesture==='wave',dance=pose.gesture==='dance'
   const beat=Math.sin((pose.phase||0)*10),w=Math.min(1,lift*3)
   if(dance){bones.Spine.rotateZ(.24*beat);skin.position.y+=.08*Math.abs(beat)}
   root.updateMatrixWorld(true)
   const axis=(x,y,z)=>new V(x,y,z).applyQuaternion(root.quaternion)
   for(const s of ['Left','Right']){
    const i=s==='Left'?1:-1
    if(lift){
     aim(bones[s+'UpLeg'],bones[s+'Leg'],axis(.15*i,-.74,.4+.42*i),w)
     aim(bones[s+'Leg'],bones[s+'Foot'],axis(0,-.75,-.64),w)
     aim(bones[s+'Arm'],bones[s+'ForeArm'],axis(i,-.2,-i*.4),w)
    }else if(dance||i<0){
     aim(bones[s+'Arm'],bones[s+'ForeArm'],axis(i,wave?.46:beat*i,.27),1)
     aim(bones[s+'ForeArm'],bones[s+'Hand'],pose.beckon?axis(.22,.73+beat*.28,.55-.55*beat):axis(beat*.58,1,.26),1)
    }
   }
  }
  if(pose.bite){
   const dir=(x,y,z)=>new V(x,y,z).applyQuaternion(root.quaternion)
   reach('Left',root.localToWorld(new V(.25,.64,.236)),1)
   reach('Right',root.localToWorld(pose.bite.clone()),1)
   const hand=bones.RightHand
   aim(hand,bones.RightHandIndex1,dir(.84,.14,.5),1)
   // Roll the palm about the wrist-to-knuckle axis, with the little finger below the index.
   const axis=dir(.84,.14,.5).normalize()
   const spread=position(bones.RightHandPinky1).sub(position(bones.RightHandIndex1)).projectOnPlane(axis).normalize()
   const down=dir(0,-1,.3).projectOnPlane(axis).normalize()
   const roll=Math.atan2(axis.dot(spread.clone().cross(down)),spread.dot(down))
   hand.rotateOnAxis(axis.applyQuaternion(hand.getWorldQuaternion(new Q()).invert()),roll)
   // Thumb and middle finger support the lower stick. The index closes the upper one.
   for(const [i,name] of ['Index','Middle','Ring','Pinky','Thumb'].entries()){
    const key='RightHand'+name
    const thumb=i===4,curl=i<2?.28+i*.24:i===2?.86:1
    const axes=thumb?[[.38,-.15,.6],[.54,-.45,.4],[.63,-.25,-.06]]:
     [[.8,-curl*.61,.38],[.15,-.86,-.55],[-.71,-.22,-.65]]
    for(let j=0;j<3;j++){
     const v=axes[j]
     if(!i)v[1]+=.38*(1-pose.pinch)
     aim(bones[key+(j+1)],bones[key+(j+2)],dir(...v),1)
    }
   }
   bones.Head.rotateX(.07+pose.nod*.17)
   bones.Head.rotateY(-.055*pose.nod)
   updateLips(pose.open)
  }
  if(pose.inBed)closeEyes(pose.sleep)
  dress?.(!!pose.bite)
  root.userData.action=pose.action|| (ride?'pedal':move<.1?'idle':run>.5?'run':'walk')
 }
 update.root=root
 update.bones=bones
 update.lips=()=>{
  root.updateMatrixWorld(true)
  const point=i=>face.localToWorld(face.applyBoneTransform(i,new V().fromBufferAttribute(face.geometry.attributes.position,i)))
  return point(5744).lerp(point(3792),.5)
 }
 update.dispose=()=>{face?.geometry.dispose();shadow.geometry.dispose();shadow.material.dispose();mixer.stopAllAction();mixer.uncacheRoot(skin);root.removeFromParent()}
 return update
}
