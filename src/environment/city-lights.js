import * as T from '../../node_modules/three/build/three.module.js'

export const roadWetness={value:0}
export const cityNight={value:0}

// One additive batch per road tile. Both the halo and the pool of light
// follow the existing fixture, with no per-lamp shadow maps or light loops.
const lamps=new T.ShaderMaterial({
 transparent:true,depthWrite:false,side:T.DoubleSide,blending:T.AdditiveBlending,
 uniforms:{wet:roadWetness,night:cityNight,haze:{value:.00165}},
 vertexShader:`
  attribute float halo;
  varying vec2 delta,viewAxis;
  varying float brightness,kind;
  uniform float night,haze;
  void main(){
   vec4 p=modelViewMatrix*vec4(position,1.);
   float range=length(p.xyz);
   float extinction=range*haze;
   brightness=night*exp(-extinction*extinction);
   viewAxis=normalize(cameraPosition.xz-position.xz+uv*7.+vec2(.0001));
   kind=halo;
   delta=uv;
   if(halo>.5){
    p.xy+=uv*max(1.45,.005*range);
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
  void main(){
   float r=dot(delta,delta);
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
 for(const [x,y,z] of fixtures)for(const kind of [0,1]){
  const i=halo.length
  for(const [a,b] of [[-1,-1],[1,-1],[1,1],[-1,1]]){
   const u=x+7*a,v=z+7*b
   if(kind)pos.push(x,y,z)
   else pos.push(u,height(u,v)+.085,v)
   uv.push(a,b)
   halo.push(kind)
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
