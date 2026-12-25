"""Run after capture.cjs. All effects are synthesized locally."""
from pathlib import Path
import math, wave, random, subprocess, array

root = Path('/tmp/yjbus')
rate = 48000
samples = [0.] * (15 * rate)
rng = random.Random(203)

def effect(start, duration, volume, hz, end, noise=0, attack=.005, decay=4):
    low = 0
    for i in range(int(rate * duration)):
        t = i / rate
        u = t / duration
        phase = math.tau * t * (hz + (end-hz)*u/2)
        low += .23 * (rng.uniform(-1, 1) - low)
        sound = math.sin(phase) + .22 * math.sin(phase*2) + noise * low
        envelope = min(1, t/attack, (duration-t)/.025) * math.exp(-decay*u)
        samples[int(start*rate)+i] += volume * sound * envelope

for i in range(12):
    effect(i/6, .06, .24, 1550 if i%2 else 1200, 520, 1)
for second in [2, 3, 4]:
    effect(second, .26, .19, 950, 940 if second<4 else 290)
effect(5, 4, .14, 128, 53, 2, 2.65, .32)
for i in range(3):
    effect(6.75+.62*i, .23, .33, 840, 190)
effect(8.54, .71, .09, 0, 0, 6, .09, 2)
effect(9, .61, .12, 0, 0, 7, .04, 2)
effect(9.54, .15, .3, 165, 58, 1.5)
effect(9.36, .32, .18, 360, 1250)
effect(12, .32, .27, 930, 460)
with wave.open(str(root/'sound.wav'), 'wb') as wav:
    wav.setparams((1, 2, rate, 0, 'NONE', ''))
    wav.writeframes(array.array('h', (int(31000*math.tanh(s*1.55)) for s in samples)).tobytes())
subprocess.run(['ffmpeg','-loglevel','error','-y','-framerate','24','-i',str(root/'%d.jpg'),
                '-i',str(root/'sound.wav'),'-vf','scale=in_range=full:out_range=tv,format=yuv420p',
                '-c:v','libx264','-preset','fast','-crf','16','-c:a','aac','-b:a','160k',
                '-movflags','+faststart',str(Path(__file__).with_name('Yeongjong-Bus.mp4'))],check=True)
