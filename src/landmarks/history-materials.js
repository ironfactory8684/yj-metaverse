import * as T from '../../node_modules/three/build/three.module.js'

const scans=new Map()
export function scan(name){
 if(!scans.has(name)){
  const tex=new T.TextureLoader().load('assets/textures/history/'+name+'.webp')
  if(!name.endsWith('_normal'))tex.colorSpace=T.SRGBColorSpace
  tex.wrapS=tex.wrapT=T.RepeatWrapping
  tex.anisotropy=8
  scans.set(name,tex)
 }
 return scans.get(name)
}

export function lawnMaterial(){
 const mat=new T.MeshStandardMaterial({map:scan('leafy_grass'),vertexColors:true,roughness:.96})
 mat.onBeforeCompile=shader=>{
  shader.fragmentShader=shader.fragmentShader.replace('#include <map_fragment>',`
   vec3 grass=texture2D(map,vMapUv).rgb;
   vec3 broadGrass=texture2D(map,mat2(.4,.26,-.26,.4)*vMapUv).rgb;
   float density=dot(grass*.78+broadGrass*.22,vec3(.32,.62,.06));
   diffuseColor.rgb*=clamp(density*4.6,.23,2.3)*vec3(.78,1.09,.56);
  `)
 }
 return mat
}

export function asphaltMaterial(){
 return new T.MeshStandardMaterial({map:scan('asphalt_02'),normalMap:scan('asphalt_02_normal'),
  normalScale:new T.Vector2(.56,.56),color:0xe3d9ce,roughness:.9,side:T.DoubleSide})
}

export function museumStone(dark){
 const mat=new T.MeshStandardMaterial({map:scan('granite_tile'),normalMap:scan('granite_tile_normal'),
  normalScale:new T.Vector2(.28,.28),roughness:dark?.58:.8,side:T.DoubleSide})
 mat.onBeforeCompile=shader=>{
  shader.fragmentShader=shader.fragmentShader.replace('#include <map_fragment>',`
   vec2 uv=vMapUv;
   vec2 cell=floor(uv*vec2(2.,4.));
   vec2 f=fract(uv*vec2(2.,4.));
   vec2 seam=min(f,1.-f)*vec2(1.2,.6);
   vec2 aa=max(fwidth(uv)*2.4,vec2(.0005));
   vec2 edge=smoothstep(vec2(.008)-aa*.5,vec2(.008)+aa*.5,seam);
   float grain=dot(texture2D(map,uv).rgb,vec3(.3,.6,.1));
   float tile=fract(sin(dot(cell,vec2(34.76,87.2)))*1328.34);
   float runoff=texture2D(map,uv*vec2(1.8,.105)).r;
   vec3 base=${dark?'vec3(.068,.066,.064)':'vec3(.375,.395,.416)'};
   diffuseColor.rgb*=base*(.48+grain*4.1+.095*tile+runoff*1.3);
   diffuseColor.rgb*=mix(.47,1.,min(edge.x,edge.y));
  `)
 }
 mat.customProgramCacheKey=()=>dark?'basalt':'granite'
 return mat
}
