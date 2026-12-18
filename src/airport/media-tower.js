import * as T from 'three'

// Millennium Hall. One metre of UV distance per metre of the 27 m perimeter.
export function mediaTower(scene){
 const time={value:0},still=matchMedia('(prefers-reduced-motion: reduce)').matches
 const shader=new T.ShaderMaterial({
  uniforms:{time},
  vertexShader:`varying vec2 st;void main(){st=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
  fragmentShader:`
   varying vec2 st;uniform float time;
   float hash(vec2 p){return fract(sin(dot(p,vec2(13.37,73.41)))*43758.54);}
   void main(){
    float t=time*.29,a=st.x*6.2831853,y=st.y;
    float mixLight=.5+.5*sin(t*.64);
    vec3 sea=vec3(.015,.065,.19),night=vec3(.128,.023,.19);
    vec3 c=mix(sea,night,mixLight)*(.36+.71*y);
    vec2 q=vec2(st.x,st.y)*210.;
    float h=hash(floor(q));
    c+=smoothstep(.946,1.,h)*exp(-14.*dot(fract(q)-.5,fract(q)-.5))*(.67+.32*sin(t*6.+h*122.));
    for(int i=0;i<4;i++){
     float j=float(i),u=a+t*.48+j*.57;
     float v=y-.48-.29*sin(u)-.12*sin(2.*u-t+j*.4)-.065*sin(a*3.+t);
     float f=sin(83.*v+4.*sin(a*4.+j+t)+12.*y);
     float r=abs(v+.012*f);
     vec3 tint=mix(vec3(.04,.54,1.),vec3(1.,.32,.125),.5+.5*sin(j*1.87+t*.8));
     tint=mix(tint,vec3(.01,.93,.86),.45+.44*sin(a+y*4.+t));
     c+=tint*(exp(-r*20.)*(.28+.19*f)+.0019/(.003+r));
    }
    float a1=a-1.19-.42*sin(t*.74);
    vec2 p=vec2(sin(a1*.5)/3.14159,y-.68-.06*cos(t));
    float d=length(p);
    c+=vec3(.99,.63,.28)*(.43*exp(-25.*abs(d-.117))+.003/(.003+abs(d-.117)));
    if(d<.116){
     float stripe=sin(p.y*370.+sin(p.x*58.+t)*3.);
     c=mix(vec3(1.,.32,.14),vec3(1.,.96,.7),.56+3.1*p.y+.07*stripe);
    }
    gl_FragColor=vec4(c,1.);
   }`
 })
 const tower=new T.Group()
 tower.position.set(0,0,-20.45);scene.add(tower)
 let offset=0
 for(const [width,x,z,yaw] of [[10,0,1.75,0],[3.5,5,0,Math.PI/2],[10,0,-1.75,Math.PI],[3.5,-5,0,-Math.PI/2]]){
  const geo=new T.PlaneGeometry(width,27),uv=geo.attributes.uv
  for(let i=0;i<uv.count;i++)uv.setX(i,(offset+width*uv.getX(i))/27)
  const face=new T.Mesh(geo,shader)
  face.position.set(x,13.5,z);face.rotation.y=yaw;tower.add(face)
  offset+=width
 }
 const cap=new T.Mesh(new T.BoxGeometry(10,.04,3.5),new T.MeshStandardMaterial({color:0x1a2130}))
 cap.position.y=27;tower.add(cap)
 return t=>{time.value=still?0:t}
}

export function atrium(outline,box,block,project=x=>x){
 const opening=new T.Path()
 opening.moveTo(project(-37),3);opening.lineTo(project(-37),26);opening.lineTo(project(-15),26);opening.lineTo(project(-15),3)
 outline.holes.push(opening)
 block(-26,-14.5,22,23)
 for(const side of [-1,1]){
  for(const y of [-.28,.24,.69,1.13]){
   const h=y<0?.55:y>1?.09:.035,c=y<0?0xeee7d9:0x767e8a
   box(-26,y,-14.5+side*11.5,22,h,.13,c)
   box(-26+side*11,y,-14.5,.13,h,23,c)
  }
  for(let j=0;j<=12;j++){
   box(-37+22*j/12,.55,-14.5+side*11.5,.065,1.1,.065,0x545e6c)
   box(-26+side*11,.55,-26+23*j/12,.065,1.1,.065,0x545e6c)
  }
 }
}
