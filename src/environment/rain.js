import * as T from '../../node_modules/three/build/three.module.js'

// All graded tiles share the main road material. Preserve its existing lane,
// wear and shoulder shaders while adding a shallow reflective film.
function wetRoads(scene,rainAmount,rainNight,elapsed){
 const materials=new Set()
 scene.traverse(o=>{
  if(o.geometry?.attributes.roadSection&&o.material?.isMeshStandardMaterial)materials.add(o.material)
 })
 for(const road of materials){
  const compile=road.onBeforeCompile
  road.onBeforeCompile=function(shader,renderer){
   compile.call(this,shader,renderer)
   Object.assign(shader.uniforms,{rainAmount,rainNight,rainTime:elapsed})
   shader.fragmentShader='uniform float rainAmount,rainNight,rainTime;\n'+shader.fragmentShader
    .replace('#include <metalnessmap_fragment>',`
     #include <metalnessmap_fragment>
     float waterFilm=rainAmount*smoothstep(.01,.13,texture2D(map,vMapUv*.18).r+.032);
     // Water stands in the low patches of the surface.
     float puddle=rainAmount*smoothstep(.078,.112,texture2D(map,vMapUv*.041+vec2(.31,.17)).r);
     diffuseColor.rgb*=1.-.48*waterFilm-.2*puddle;
     roughnessFactor=mix(mix(roughnessFactor,.26,waterFilm),.07,puddle);
    `)
    .replace('#include <normal_fragment_maps>',`
     #include <normal_fragment_maps>
     if(puddle>.01){
      // Drops open one ring per cell, each at its own moment.
      vec2 drops=vMapUv*9.,cell=floor(drops);
      float when=fract(sin(dot(cell,vec2(127.1,311.7)))*43758.5);
      vec2 from=fract(drops)-.5;
      float age=fract(rainTime*1.3+when),d=length(from);
      float ring=sin((d-age*.5)*60.)*exp(-90.*(d-age*.5)*(d-age*.5))*(1.-age);
      vec3 ripple=vec3(from/max(d,.01)*ring*.16,0.);
      normal=normalize(mix(normal,nonPerturbedNormal+ripple,puddle));
     }
    `)
    .replace('#include <opaque_fragment>',`
     float grazingRain=1.-abs(dot(normal,normalize(vViewPosition)));
     vec3 rainSky=mix(vec3(.25,.31,.38),vec3(.026,.044,.082),rainNight);
     outgoingLight+=rainSky*(waterFilm*.48+puddle*.42)*pow(grazingRain,3.);
     #include <opaque_fragment>
    `)
  }
  road.needsUpdate=true
 }
}

export function rainfall(scene){
 const rainAmount={value:0},rainNight={value:0},elapsed={value:0}
 wetRoads(scene,rainAmount,rainNight,elapsed)
 // Fixed seeds keep rain independent of the world generator. Each pair is
 // advected together, so wrapping cannot draw a line across the screen.
 const count=6200,positions=new Float32Array(count*6)
 let seed=34679
 const rand=()=> (seed=seed*16807%2147483647)/2147483647
 for(let i=0;i<count;i++){
  const x=rand()*26,y=rand()*26,z=rand()*26
  positions.set([x,y,z,x,y,z],i*6)
 }
 const geometry=new T.BufferGeometry()
 geometry.setAttribute('position',new T.BufferAttribute(positions,3))
 const material=new T.ShaderMaterial({
  transparent:true,depthWrite:false,
  uniforms:{rainNight,elapsed},
  vertexShader:`
   uniform float elapsed;
   varying float alpha;
   void main(){
    float tail=float(gl_VertexID%2);
    float speed=fract(position.x*.27+position.y*.56);
    vec3 wind=vec3(1.3+speed*.44,-7.5-speed*3.,-.54);
    vec3 p=mod(position+wind*elapsed-cameraPosition+13.,26.)-13.;
    float r=length(p);
    alpha=(.28+.19*speed)*(1.-.74*tail)*smoothstep(.8,2.8,r)*(1.-smoothstep(8.,13.,r));
    p-=wind*tail*(.018+.012*speed);
    gl_Position=projectionMatrix*vec4(mat3(viewMatrix)*p,1.);
   }`,
  fragmentShader:`
   uniform float rainNight;
   varying float alpha;
   void main(){
    gl_FragColor=vec4(mix(vec3(.76,.88,1.),vec3(.18,.27,.46),rainNight),alpha);
    #include <colorspace_fragment>
   }`
 })
 const streaks=new T.LineSegments(geometry,material)
 streaks.name='Rain'
 streaks.frustumCulled=false
 streaks.visible=false
 streaks.renderOrder=10
 scene.add(streaks)
 return (camera,time,amount,night)=>{
  rainAmount.value=amount
  rainNight.value=night
  streaks.visible=amount>0
  if(!streaks.visible)return
  elapsed.value=time
  streaks.position.copy(camera.position)
  geometry.setDrawRange(0,2*Math.round(count*amount))
 }
}
