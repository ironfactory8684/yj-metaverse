import * as T from 'three'

// Linear HDR panorama for glossy surfaces. PMREM runs once at startup.
export function reflections(scene,renderer){
 const w=256,h=128,pixels=new Uint16Array(w*h*4)
 for(let y=0;y<h;y++)for(let x=0;x<w;x++){
  const elevation=Math.sin(Math.PI*(y/h-.5))
  const horizon=Math.exp(-Math.abs(elevation)*7)
  const block=.04+.09*Math.sin(Math.floor(x/4)*42)**2
  const sky=elevation>block
  const light=sky?1.45+2.4*horizon:elevation>0?.22+.4*(x%3):.35
  const rgb=sky?[.48+.35*horizon,.71+.19*horizon,1]:[.87,.85,.84]
  for(let i=0;i<4;i++)pixels[4*(y*w+x)+i]=T.DataUtils.toHalfFloat(i===3?1:rgb[i]*light)
 }
 const map=new T.DataTexture(pixels,w,h,T.RGBAFormat,T.HalfFloatType)
 map.mapping=T.EquirectangularReflectionMapping
 map.needsUpdate=true
 const pmrem=new T.PMREMGenerator(renderer)
 scene.environment=pmrem.fromEquirectangular(map).texture
 scene.environmentIntensity=.24
 pmrem.dispose()
 map.dispose()
}
