import * as T from 'three'

// Reuse outdoor depth for small contact shadows. Only the final pass applies AgX.
// Keep the dashboard, indoor scenes and lower quality tiers on their native path.
export function nightPass(renderer){
 const size=new T.Vector2()
 const supported=renderer.extensions.has('EXT_color_buffer_float')&&!matchMedia('(pointer:coarse)').matches
 let target
 const screen=new T.Scene(),camera=new T.OrthographicCamera(-1,1,1,-1,0,1)
 const uniforms={light:{value:null},depthMap:{value:null},pixel:{value:new T.Vector2()},clipRange:{value:new T.Vector2()}}
 const material=new T.ShaderMaterial({
  uniforms,depthTest:false,depthWrite:false,
  vertexShader:`
   varying vec2 coord;
   void main(){coord=uv;gl_Position=vec4(position.xy,0.,1.);}
  `,
  fragmentShader:`
   uniform sampler2D light,depthMap;
   uniform vec2 pixel,clipRange;
   varying vec2 coord;
   float distanceAt(vec2 p){
    float d=texture2D(depthMap,p).r;
    return clipRange.x*clipRange.y/mix(clipRange.y,clipRange.x,d);
   }
   void main(){
    vec3 color=texture2D(light,coord).rgb;
    float z=distanceAt(coord);
    vec3 bloom=vec3(0.);
    float ao=0.;
    for(int i=0;i<8;i++){
     float a=float(i)*2.4;
     vec2 stepUV=pixel*vec2(cos(a),sin(a));
     vec3 sampleColor=texture2D(light,coord+stepUV*(1.+.7*float(i))).rgb;
     bloom+=max(sampleColor-.48,0.);
     float gap=z-distanceAt(coord+stepUV*clamp(75./z,1.,5.));
     ao+=smoothstep(.025,.12,gap)*(1.-smoothstep(.14,.65,gap));
    }
    color*=1.-.035*ao*(1.-smoothstep(15.,50.,z));
    gl_FragColor=vec4(color+.038*bloom,1.);
    #include <tonemapping_fragment>
    #include <colorspace_fragment>
   }
  `
 })
 screen.add(new T.Mesh(new T.PlaneGeometry(2,2),material))
 return (scene,cam,enabled)=>{
  if(!enabled||!supported){
   if(target){target.dispose();target=null;uniforms.light.value=uniforms.depthMap.value=null}
   renderer.render(scene,cam)
   return
  }
  renderer.getDrawingBufferSize(size)
  if(!target){
   target=new T.WebGLRenderTarget(size.x,size.y,{type:T.HalfFloatType,depthTexture:new T.DepthTexture(size.x,size.y)})
   uniforms.light.value=target.texture
   uniforms.depthMap.value=target.depthTexture
  }
  target.setSize(size.x,size.y)
  uniforms.pixel.value.set(1/size.x,1/size.y)
  uniforms.clipRange.value.set(cam.near,cam.far)
  renderer.setRenderTarget(target)
  renderer.render(scene,cam)
  renderer.setRenderTarget(null)
  renderer.render(screen,camera)
 }
}
