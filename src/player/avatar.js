import {outfit,wardrobe,ready,wider} from './people.js'
import * as T from 'three'
import {GLTFLoader} from '../../node_modules/three/examples/jsm/loaders/GLTFLoader.js'
import {clone} from '../../node_modules/three/examples/jsm/utils/SkeletonUtils.js'
import {avatar as fallback} from '../../pedestrian/fallback.js'
const source=await new GLTFLoader().loadAsync('./pedestrian/actor.glb').catch(e=>{console.warn('Avatar fallback',e);return null})
const V=T.Vector3,Q=T.Quaternion
let hands,names
source?.scene.traverse(o=>{
 if(!o.isSkinnedMesh)return
 // The actor lends its skeleton, motion and hands. Everything else comes from people.glb.
 const {bones,boneInverses}=o.skeleton,g=o.geometry,a=g.attributes
 names=bones.map(b=>b.name)
 o.updateWorldMatrix(true,true)
 for(const [side,s] of [['Left',1],['Right',-1]]){
  const arm=bones.find(b=>b.name==='mixamorig'+side+'Arm')
  arm.position.add(new V(s*wider,0,0).applyQuaternion(arm.parent.getWorldQuaternion(new Q()).invert()).multiplyScalar(100))
  arm.traverse(b=>boneInverses[bones.indexOf(b)].multiply(new T.Matrix4().makeTranslation(-s*wider,0,0)))
 }
 hands={position:[],normal:[],skinIndex:[],skinWeight:[],index:[]}
 const at=new Map(),hand=i=>i<7078&&Math.abs(a.position.getX(i))>.538,list=g.index.array
 for(let i=0;i<list.length;i+=3){
  const t=[list[i],list[i+1],list[i+2]]
  if(!t.every(hand))continue
  for(const k of t){
   if(!at.has(k)){
    at.set(k,at.size)
    const x=a.position.getX(k),e=Math.sign(x);hands.position.push(e*(.56+(Math.abs(x)-.56)*.92+wider),1.271+(a.position.getY(k)-1.271)*.92,a.position.getZ(k)*.92)
    for(let j=0;j<4;j++){if(j<3)hands.normal.push(a.normal.getComponent(k,j));hands.skinIndex.push(a.skinIndex.getComponent(k,j));hands.skinWeight.push(a.skinWeight.getComponent(k,j))}
   }
   hands.index.push(at.get(k))
  }
 }
})
let born=0
/** look: nothing for the player, a winter outfit number, or a description as in people.js. */
export function avatar(scene,look=null){
 if(!source||!ready)return fallback(scene)
 const o=wardrobe(look),worn=outfit(o,hands,names)
 const root=new T.Group(),skin=clone(source.scene),mixer=new T.AnimationMixer(skin)
 skin.scale.setScalar(1.035);root.add(skin);scene.add(root);root.scale.set(o.width,o.height,o.width)
 const shadow=new T.Mesh(new T.PlaneGeometry(1.02,.72),new T.ShaderMaterial({
  transparent:true,depthWrite:false,
  vertexShader:'varying vec2 v;void main(){v=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
  fragmentShader:'varying vec2 v;void main(){gl_FragColor=vec4(0.,0.,0.,.44*pow(max(0.,1.-length(v-.5)*2.),2.));}'
 }))
 shadow.rotation.x=-Math.PI/2;shadow.position.y=.064;root.add(shadow)
 const bones={},actions={};let body
 skin.traverse(o=>{
  if(o.isSkinnedMesh){body=o;o.geometry=worn.geometry;o.material=worn.material;o.updateMorphTargets();o.frustumCulled=false;o.castShadow=true;o.receiveShadow=true}
  if(o.isBone)bones[o.name.replace(/^mixamorig:?/,'')]=o
 })
 const shoulder=o.child?-1.4:o.male?1.5:-.7
 for(const s of ['Left','Right'])bones[s+'Arm'].position.y+=shoulder
 if(o.child)bones.Head.scale.setScalar(1.42)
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
 const mouth=new V(0,1.3915,.084).applyMatrix4(body.skeleton.boneInverses[names.indexOf('mixamorigHead')])
 let wink=1.7*born++%4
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
  aim(bones[side+'Arm'],bones[side+'ForeArm'],new V(side==='Left'?.24:-.24,-1,.02).applyQuaternion(root.quaternion),.7*(1-move)*(1-seat))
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
  }
  wink=(wink+dt)%4.3
  body.morphTargetInfluences[0]=pose.inBed?pose.sleep:Math.max(0,1-Math.abs(wink-.1)/.09)
  body.morphTargetInfluences[1]=pose.bite?pose.open:0
  root.userData.action=pose.action|| (ride?'pedal':move<.1?'idle':run>.5?'run':'walk')
 }
 update.root=root
 update.bones=bones
 update.lips=()=>{
  root.updateMatrixWorld(true)
  return mouth.clone().applyMatrix4(bones.Head.matrixWorld)
 }
 update.dispose=()=>{body.skeleton.dispose();shadow.geometry.dispose();shadow.material.dispose();mixer.stopAllAction();mixer.uncacheRoot(skin);root.removeFromParent()}
 return update
}
