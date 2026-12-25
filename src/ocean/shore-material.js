import {coastMap} from '../environment/coast-detail.js'
import * as T from '../../node_modules/three/build/three.module.js'
import {tideUniform} from './tide.js'

export const shoreTime={value:0}

// Linear filtering creates a continuous field. Sharing the same field across
// beaches also keeps the detail stable as scenery loads and unloads.
const values=new Uint8Array(256*256)
let seed=731
for(let i=0;i<values.length;i++){
 seed=seed*16807%2147483647
 values[i]=seed>>>23
}
const noise=new T.DataTexture(values,256,256,T.RedFormat)
noise.wrapS=noise.wrapT=T.RepeatWrapping
noise.magFilter=T.LinearFilter
noise.minFilter=T.LinearMipmapLinearFilter
noise.generateMipmaps=true
noise.needsUpdate=true

export function shoreMaterial({flat=true,map=null,jin=false}={}){
 const material=new T.MeshLambertMaterial({map,vertexColors:true,side:T.DoubleSide})
 material.defines={JIN_BEACH:jin?1:0,MUD_FLAT:flat?1:0}
 material.onBeforeCompile=shader=>{
  Object.assign(shader.uniforms,{shoreLevel:tideUniform,shoreTime,shoreNoise:{value:noise},sandScan:{value:coastMap("coast_sand_02")}})
  shader.vertexShader='varying vec3 shorePoint;\n'+shader.vertexShader.replace('#include <begin_vertex>',`
   #include <begin_vertex>
   shorePoint=(modelMatrix*vec4(position,1.)).xyz;
  `)
  shader.fragmentShader=`
   varying vec3 shorePoint;
   uniform float shoreLevel,shoreTime;
   uniform sampler2D shoreNoise,sandScan;
   float field(vec2 p){return texture2D(shoreNoise,p/256.).r-.5;}
  `+shader.fragmentShader.replace('#include <color_fragment>',`
   #include <color_fragment>
   // Elevation and tide are in local metres. Retain moisture below the
   // high-water mark even at ebb, with a darker film at the moving edge.
   float above=shorePoint.y-shoreLevel;
   vec2 p=mat2(.45,-.893,.893,.45)*shorePoint.xz;
   float broad=field(p*.09),fine=field(p*.76),grain=field(p*7.);
   float edge=above+.029*fine+.013*grain;
   float damp=1.-smoothstep(-.69,-.17,shorePoint.y+.11*broad);
   float film=1.-smoothstep(.01,.32,edge);
   float wet=max(film,damp*.67);
   float bend=p.y+2.8*broad+.36*fine;
   float phase=18.*bend+sin(p.x*2.3);
   float ridges=sin(phase)*(1.-smoothstep(.45,3.1,fwidth(phase)));
   float pools=0.;
   #if MUD_FLAT
    // Meandering runnels across the slope. Secondary cuts pinch out
    // inland and merge with the main channel towards the ebb line.
    float mud=1.-smoothstep(-.47,-.13,shorePoint.y+.18*broad+.055*fine);
    vec2 q=vec2(p.y,-p.x);
    float silt=field(q*.23+.8*broad);
    float marsh=field(q*.042);
    float cut=q.y+12.*marsh+4.6*sin(q.x*.095+q.y*.042)+7.*broad+2.1*silt+.54*fine;
    float mainBed=abs(fract(cut/29.)-.5)*29.;
    float feeder=abs(fract((cut+6.*sin(q.x*.16+q.y*.18)+.44*fine)/11.)-.5)*11.;
    float depth=clamp(-shorePoint.y*.68+.34*film,0.,1.);
    float bed=min(mainBed/(.42+1.45*depth),feeder/(.13+.54*depth));
    float relief=bed+.24*grain-1.24*silt-.74*fine+1.9*broad-.52*marsh;
    float aa=clamp(fwidth(relief)*.48,.035,.65);
    float rim=1.-smoothstep(.08,.58+aa,abs(relief-1.08));
    pools=mud*max(1.-smoothstep(.76-aa,.86+aa,relief),
      smoothstep(.24,.36,silt+.55*marsh+.19*fine+.09*film)*sqrt(depth));
    float folds=sin(phase+14.*silt+6.*fine+2.8*grain);
    folds*=1.-smoothstep(.35,2.9,fwidth(phase));
    vec3 clay=mix(vec3(.068,.065,.057),vec3(.19,.158,.122),
                  smoothstep(-.5,.52,broad+.55*silt+.36*fine));
    clay*=1.+.34*fine+.28*grain+.12*folds-.48*rim;
    // Sparse burrow openings with a raised lip, fading at subpixel sizes.
    vec2 cell=q*3.2;
    vec2 id=floor(cell);
    vec2 center=.5+.63*vec2(field(id+.5),field(id+73.5));
    float hole=length(fract(cell)-center);
    float detail=(1.-smoothstep(.035,.16,fwidth(cell.x)+fwidth(cell.y)))
                 *smoothstep(.13,.39,field(id+28.5)+.4*silt);
    clay*=1.+detail*(.46*(1.-smoothstep(.08,.145,hole))-1.32*(1.-smoothstep(.045,.084,hole)));
    diffuseColor.rgb=mix(diffuseColor.rgb,clay,mud);
   #else
    // The legacy pale low-water stripe must not persist at other tides.
    diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.41,.29,.19),1.-smoothstep(-1.42,-1.26,shorePoint.y));
    diffuseColor.rgb*=1.+.14*broad+.12*fine+.07*ridges;
   #endif
   diffuseColor.rgb*=1.-.37*wet+.12*grain;
   vec3 grit=texture2D(sandScan,shorePoint.xz*.18).rgb;
   vec3 drift=texture2D(sandScan,p*.063).rgb;
   diffuseColor.rgb*=clamp(.2+grit*.94+drift*.5,.44,1.52);
   #if JIN_BEACH
    float wrack=1.-smoothstep(.025,.19,abs(edge-.15+.13*fine));
    float speck=field(p*31.);
    float fleck=field(p*83.);
    float flecks=smoothstep(.22,.42,speck+.24*fine);
    diffuseColor.rgb*=vec3(1.09,1.06,1.04)*(1.+.33*speck+.22*fleck);
    diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.107,.079,.049),wrack*(.18+.6*flecks));
    diffuseColor.rgb+=vec3(.44,.4,.36)*smoothstep(.33,.48,fleck)*flecks;
    diffuseColor.rgb*=1.-.24*film;
   #endif
   float shimmer=field(p*vec2(.6,4.)+vec2(0.,shoreTime*.74));
   float grazing=1.-abs(normalize(cameraPosition-shorePoint).y);
   vec3 sky=mix(vec3(.087,.16,.19),vec3(.42,.57,.64),grazing*grazing);
   #if MUD_FLAT
    float gloss=mud*smoothstep(-.24,.59,.42*grain+fine+.38*broad+.09*folds);
    diffuseColor.rgb+=sky*gloss*(.06+.18*wet)*grazing;
    vec3 reflection=mix(vec3(.086,.093,.084),sky,.2+.58*pow(grazing,4.));
    diffuseColor.rgb=mix(diffuseColor.rgb,reflection*(1.+.45*shimmer+.22*fine),.93*pools);
   #else
    diffuseColor.rgb=mix(diffuseColor.rgb,sky*(1.+.18*shimmer),.15*film);
   #endif
   #if JIN_BEACH
    diffuseColor.rgb=mix(diffuseColor.rgb,sky*(.86+.26*shimmer),film*.49*grazing*grazing);
   #endif
   // The water mesh occludes submerged sand. A narrow broken fringe
   // reaches up the slope, leaving the dry sand above it unchanged.
   float pulse=.5+.5*sin(shoreTime*1.81+p.x*.39+2.1*broad);
   float reach=mix(.013,.054,pulse);
   #if !MUD_FLAT
    reach*=2.4;
   #endif
   float wash=1.-smoothstep(reach*.32,reach+fwidth(edge),edge);
   float foam=wash*smoothstep(-.37,.08,grain+.41*fine+.24*shimmer);
   diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.78,.85,.83),.81*foam);
  `)
 }
 return material
}
