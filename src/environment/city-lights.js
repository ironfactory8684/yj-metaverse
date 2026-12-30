import * as T from '../../node_modules/three/build/three.module.js'

export const roadWetness={value:0}
export const cityNight={value:0}

// One additive batch per road tile. The halo, the pool of light and the wet
// reflection follow the existing fixture, with no shadow maps or light loops.
const lamps=new T.ShaderMaterial({
 transparent:true,depthWrite:false,side:T.DoubleSide,blending:T.AdditiveBlending,
 uniforms:{wet:roadWetness,night:cityNight,haze:{value:.00165}},
 vertexShader:`
  attribute float halo;
  varying vec2 delta,viewAxis;
  varying float brightness,kind;
  uniform float night,haze,wet;
  void main(){
   vec4 p=modelViewMatrix*vec4(position,1.);
   float range=length(p.xyz);
   float extinction=range*haze;
   brightness=night*exp(-extinction*extinction);
   viewAxis=normalize(cameraPosition.xz-position.xz+uv*7.+vec2(.0001));
   kind=halo;
   delta=uv;
   if(halo>1.5){
    // On flat wet ground a lamp mirrors where the view ray meets it halfway:
    // eye height against lamp height. Ripples stretch that point into a streak.
    float high=halo-2.,eye=cameraPosition.y-position.y;
    vec2 away=position.xz-cameraPosition.xz;
    float ground=max(length(away),.01);
    vec2 dir=away/ground;
    float at=ground*eye/max(eye+high,.1);
    float reach=min(at*.5,2.+.13*ground);
    vec2 spot=cameraPosition.xz+dir*(at+uv.y*reach)+vec2(-dir.y,dir.x)*uv.x*(.3+.011*ground);
    viewAxis=vec2(uv.y*reach,0.);
    p=modelViewMatrix*vec4(spot.x,position.y+.09,spot.y,1.);
    brightness*=wet*smoothstep(.4,1.2,eye)*(1.-smoothstep(9.,30.,eye))*(1.-smoothstep(110.,210.,ground));
   }else if(halo>.5){
    p.xy+=uv*max(1.45,.005*range)*(1.+.55*wet);
    p.z+=.12;
   }else{
    brightness*=1.-smoothstep(85.,190.,range);
   }
   gl_Position=projectionMatrix*p;
  }`,
 fragmentShader:`
  varying vec2 delta,viewAxis;
  varying float brightness,kind;
  uniform float wet;
  float cell(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5);}
  float grain(vec2 p){
   vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);
   return mix(mix(cell(i),cell(i+vec2(1.,0.)),f.x),mix(cell(i+vec2(0.,1.)),cell(i+1.),f.x),f.y);
  }
  void main(){
   float r=dot(delta,delta);
   if(kind>1.5){
    // Fine crossways ripples: a bright core that frays towards its edges.
    float ripple=grain(vec2(delta.x*2.6,viewAxis.x*7.))*.6+grain(vec2(delta.x*5.+9.,viewAxis.x*17.))*.4;
    float streak=exp(-(6.+9.*ripple)*delta.x*delta.x)*pow(max(0.,1.-delta.y*delta.y),2.);
    float broken=.35+.95*ripple;
    gl_FragColor=vec4(vec3(1.,.72,.39),brightness*streak*broken*.62);
    #include <colorspace_fragment>
    return;
   }
   float glow=kind>.5 ? 1.5*exp(-65.*r)+.34*exp(-5.*r) : .23*exp(-3.8*r);
   if(kind<.5 && wet>0.){
    float along=dot(delta,viewAxis);
    float across=dot(delta,vec2(-viewAxis.y,viewAxis.x));
    float streak=exp(-110.*across*across-2.*(along-.28)*(along-.28));
    glow+=wet*streak*(1.-smoothstep(.65,1.,r))*.85;
   }
   gl_FragColor=vec4(vec3(1.,.72,.39),brightness*glow);
   #include <colorspace_fragment>
  }`
})
lamps.visible=false
lamps.forceSinglePass=true

export function streetLights(group,fixtures,height=()=>0){
 if(!fixtures.length)return
 const pos=[],uv=[],halo=[],index=[]
 for(const [x,y,z] of fixtures)for(const kind of [0,1,2]){
  const i=halo.length
  for(const [a,b] of [[-1,-1],[1,-1],[1,1],[-1,1]]){
   const u=x+7*a,v=z+7*b
   // The mirror streak stands on the ground and keeps the lamp height in its kind.
   if(kind===2)pos.push(x,height(x,z),z)
   else if(kind)pos.push(x,y,z)
   else pos.push(u,height(u,v)+.085,v)
   uv.push(a,b)
   halo.push(kind===2?2+Math.max(.5,y-height(x,z)):kind)
  }
  index.push(i,i+1,i+2,i,i+2,i+3)
 }
 const geometry=new T.BufferGeometry()
 geometry.setIndex(index)
 geometry.setAttribute('position',new T.Float32BufferAttribute(pos,3))
 geometry.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
 geometry.setAttribute('halo',new T.Float32BufferAttribute(halo,1))
 const mesh=new T.Mesh(geometry,lamps)
 mesh.name='street-lights'
 group.add(mesh)
}

// Tile groups already handle distance culling and disposal.
export function cityLights(scene){
 return (cameraPosition,night)=>{
  cityNight.value=night
  lamps.visible=night>.001
  lamps.uniforms.haze.value=scene.fog?.density??0
 }
}
