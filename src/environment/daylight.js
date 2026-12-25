import * as T from '../../node_modules/three/build/three.module.js'

// The shadow camera and the visible sun share one world-space offset.
export const sunOffset=new T.Vector3(-120,155,-143)

export function daylightSky(horizon){
 // Tileable noise keeps clouds stable across camera turns and distant
 // details mipmapped near the horizon. Keep the game RNG independent.
 const noise=new Uint8Array(256*256)
 let seed=419
 for(let i=0;i<noise.length;i++){
  seed=seed*16807%2147483647
  noise[i]=seed>>>23
 }
 const field=new T.DataTexture(noise,256,256,T.RedFormat)
 field.wrapS=field.wrapT=T.RepeatWrapping
 field.magFilter=T.LinearFilter
 field.minFilter=T.LinearMipmapLinearFilter
 field.generateMipmaps=true
 field.needsUpdate=true
 const material=new T.ShaderMaterial({
  side:T.BackSide,depthWrite:false,
  uniforms:{field:{value:field},horizon:{value:horizon},sunDir:{value:sunOffset.clone().normalize()}},
  vertexShader:`
   varying vec3 ray;
   void main(){
    ray=position;
    gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
   }`,
  fragmentShader:`
   varying vec3 ray;
   uniform sampler2D field;
   uniform vec3 horizon,sunDir;
   void main(){
    vec3 d=normalize(ray);
    float h=max(d.y,0.);
    float s=distance(d,sunDir);
    float haze=1.-exp(-4.*h);
    vec3 sky=mix(horizon,vec3(.046,.235,.546),haze);
    sky+=vec3(1.,.86,.65)*haze*(.22*exp(-3.*s)+.55*exp(-18.*s));

    vec2 uv=d.xz*vec2(2.4,3.6)/(.12+h);
    float density=0.,weight=.5;
    for(int i=0;i<5;i++){
     density+=weight*texture2D(field,uv/256.).r;
     uv=mat2(1.6,1.2,-1.2,1.6)*uv+vec2(31.,71.);
     weight*=.5;
    }
    float cover=smoothstep(.495,.665,density)*smoothstep(.025,.205,h);
    vec3 cloud=mix(vec3(1.,.985,.945),vec3(.57,.65,.74),smoothstep(.59,.82,density));
    cloud+=vec3(.32,.27,.21)*exp(-4.*s);
    sky=mix(sky,cloud,cover);
    float aa=max(fwidth(s),.0004);
    sky+=vec3(1.,.95,.84)*(1.-smoothstep(.005-aa,.005+aa,s))*(1.-cover);
    gl_FragColor=vec4(sky,1.);
    #include <colorspace_fragment>
   }`
 })
 return new T.Mesh(new T.SphereGeometry(1700,48,32),material)
}
