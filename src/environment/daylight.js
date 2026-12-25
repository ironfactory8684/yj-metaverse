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
  uniforms:{field:{value:field},horizon:{value:horizon},sunDir:{value:sunOffset.clone().normalize()},
   night:{value:0},overcast:{value:0}},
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
   uniform float night,overcast;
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
    float low=1.-smoothstep(.15,.35,sunDir.y);
    vec3 dusk=mix(horizon,vec3(.085,.065,.19),1.-exp(-5.*h));
    dusk+=vec3(1.,.29,.045)*(.65*exp(-3.*s)+1.4*exp(-14.*s));
    sky=mix(sky,dusk,low);
    cloud=mix(cloud,vec3(.37,.14,.22)+vec3(.85,.38,.12)*exp(-2.*s),low);
    sky=mix(sky,cloud,cover*(1.-low*.45));
    // Thin, wind-stretched cloud banks between the sun and the high clouds.
    vec2 band=d.xz*vec2(1.,1.45)/(.23+h);
    float veil=texture2D(field,band*.061).r*.52+
      texture2D(field,band*.136).r*.29+texture2D(field,band*.341).r*.19;
    float wisp=smoothstep(.44,.76,veil)*smoothstep(.002,.09,h)*(1.-smoothstep(.12,.52,h));
    vec3 copper=mix(vec3(.21,.088,.12),vec3(1.,.49,.18),exp(-2.8*s));
    sky=mix(sky,copper,.56*wisp*low);
    sky+=low*vec3(.97,.38,.083)*exp(-21.*s);
    float radius=mix(.005,.016,low);
    float aa=max(fwidth(s),.0004);
    sky+=vec3(1.,.95,.84)*(1.-smoothstep(radius-aa,radius+aa,s))*(1.-cover);
    if(night>0.){
     // Project the hemisphere onto a disk to keep stars fixed across turns.
     vec2 grid=d.xz*116./(1.+h);
     vec2 cell=(floor(grid)+.5)/256.;
     float seed=textureLod(field,cell,0.).r;
     vec2 offset=vec2(textureLod(field,cell+.25,0.).r,textureLod(field,cell+.5,0.).r);
     float arc=length((fract(grid)-.18-.64*offset)*(1.+h)/116.);
     float pixel=max(.00046,length(fwidth(d))*.36);
     float star=smoothstep(.91,1.,seed)*(1.-smoothstep(.0,pixel*1.9,arc));
     vec3 dark=mix(horizon,vec3(.0014,.003,.014),1.-exp(-6.*h));
     dark+=star*vec3(.75,.86,1.)*smoothstep(.06,.28,h)*(1.-cover);
     dark+=vec3(.14,.23,.38)*(.36*exp(-11.*s)+.74*exp(-53.*s));
     float moon=1.-smoothstep(.015-aa,.015+aa,s);
     dark+=vec3(.85,.92,1.)*moon*(.73+.34*texture2D(field,d.xz*1.9).r);
     vec3 bank=vec3(.016,.026,.055)+vec3(.08,.12,.17)*exp(-5.*s);
     sky=mix(sky,mix(dark,bank,.78*cover),night);
    }
    if(overcast>0.){
     float shade=smoothstep(.31,.73,.8*density+.2*veil);
     vec3 deck=mix(vec3(.39,.455,.51),vec3(.118,.145,.18),shade);
     deck*=mix(vec3(1.),vec3(.045,.061,.096),night);
     sky=mix(sky,mix(horizon,deck,1.-exp(-6.*h)),overcast);
    }
    // Atmospheric layers beyond the terrain draw distance at high lookouts.
    if(cameraPosition.y>100. && d.y<.09){
     float elevation=smoothstep(100.,240.,cameraPosition.y);
     for(int i=0;i<3;i++){
      float j=float(i);
      vec2 q=d.xz*(.04+j*.026)+vec2(.26*j,.18);
      float ridge=.004+.052*(texture2D(field,q).r-.5)
        +.023*(texture2D(field,q*3.7).r-.5)+.007*(texture2D(field,q*17.).r-.5)-j*.027;
      float mask=1.-smoothstep(ridge-.005,ridge+.005,d.y);
      vec3 tint=mix(horizon,vec3(.023,.052,.086),.22+.21*j);
      sky=mix(sky,tint,mask*elevation);
     }
    }
    gl_FragColor=vec4(sky,1.);
    #include <colorspace_fragment>
   }`
 })
 return new T.Mesh(new T.SphereGeometry(1700,48,32),material)
}
