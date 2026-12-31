import {sunOffset} from './daylight.js'
import {rainfall} from './rain.js'
import {cityLights,roadWetness} from './city-lights.js'

const skies={
 clear:{cloud:0,fog:0},
 cloudy:{cloud:.74,fog:.0019},
 rain:{cloud:.94,fog:.0035},
 fog:{cloud:.84,fog:.009}
}

export function environment({scene,ambient,sky,sea,sun}){
 const rain=rainfall(scene),lights=cityLights(scene)
 const haze=scene.fog.color,gray=haze.clone()
 let night=0,dusk=false,storm=false,cloud=0,fog=0
 // The tour writes fresh sunset lighting each tick. Filter it once, after
 // the solar motion, so overcast attenuation never compounds across frames.
 function filter(){
  sun.intensity*=1-.81*cloud
  haze.lerp(gray,cloud)
 }
 return {
  get isNight(){return !!night},
  get cloud(){return cloud},
  select(time,weather){
   night=time==='night'?1:0
   dusk=time==='sunset'
   storm=weather==='rain'
   roadWetness.value=storm?1:0
   cloud=skies[weather].cloud
   fog=skies[weather].fog
   scene.environmentIntensity=(night?.035:dusk?.12:.24)*(1-cloud*.53)
   for(const mesh of [sky,sea]){
    mesh.material.uniforms.night.value=night
    mesh.material.uniforms.overcast.value=cloud
   }
   ambient.color.set(night?0x94baff:dusk?0xf7c4ae:0xe0efff)
   ambient.groundColor.set(night?0x737294:0xbcb5a9)
   ambient.intensity=(night?.64:dusk?1.1:1.66)*(1-.17*cloud)
   gray.set(night?0x25344b:storm?0x879aa8:0xb9c5cb)
   if(night){
    sunOffset.set(-120,105,-143)
    sky.material.uniforms.sunDir.value.copy(sunOffset).normalize()
    sun.color.set(0xa4c6ff)
    sun.intensity=.47
    haze.set(0x16253e)
   }
   if(!dusk)filter()
  },
  light(){if(dusk)filter()},
  museumLight(distance){
   // Preserve the weather and solar cycle when entering and leaving the grove.
   const t=Math.max(0,Math.min(1,(135-distance)/60))
   ambient.intensity=(night?.64:dusk?1.1:1.66)*(1-.17*cloud)*(1-t*.31*(1-cloud)*(night?0:1))
   const radius=distance<90?62:100
   const camera=sun.shadow.camera
   if(camera.right!==radius){
    Object.assign(camera,{left:-radius,right:radius,top:radius,bottom:-radius})
    camera.updateProjectionMatrix()
   }
  },
  density(base){return Math.hypot(base,fog)},
  render(camera,clock){
   lights(camera.position,dusk?.4:night)
   rain(camera,clock,storm?1:0,night)
  }
 }
}
