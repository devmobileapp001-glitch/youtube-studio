"""Build the original stereo ambience and grade Blender's 192 JPEG frames."""
import numpy as np, wave, subprocess, sys
from scipy.signal import butter,sosfilt
from pathlib import Path
root=Path(__file__).parent
src=Path(sys.argv[1]) if len(sys.argv)>1 else root/'frames'
r=np.random.default_rng(241)
sr=48000; t=np.arange(sr*8)/sr; pi=np.pi
def noise(lo,hi):
 x=sosfilt(butter(3,[lo,hi],btype='bandpass',fs=sr,output='sos'),r.standard_normal(t.shape))
 return x/x.std()
def pan(a,x):return a[:,None]*np.sqrt([1-x,x])
mix=pan(noise(62,310)*(.012+.006*np.sin(2*t)),.5)
for x in (.03,.97):
 mix+=pan(noise(350,5300)*(.006+.003*np.sin(t*.5)**2)+noise(105,890)*.014,x)
for _ in range(810):
 start=r.uniform(0,7.99);f=r.uniform(320,2450);d=r.uniform(.008,.037);i=int(sr*start);u=t[i:i+6000]-start
 b=np.sin(2*pi*f*u*(1+u*2.4))*np.exp(-u/d)*(1-np.exp(-u*550))*r.uniform(.002,.017)
 mix[i:i+len(u)]+=pan(b,r.random())
for a in [.9,1.13,1.46,4.8,5.1,5.23,6.9]:
 u=t-a;f=r.uniform(2160,2970)
 mix+=pan(.01*np.exp(-((u-.05)/.044)**2)*np.sin(2*pi*(f*u+2100*u*u+1.6*np.sin(61*u))),.2 if a<2 else .72)
for a,f,x in [(.28,329.63,.4),(1.95,493.88,.63),(3.24,587.33,.42),(4.4,739.99,.6),(5.88,493.88,.52)]:
 u=np.maximum(0,t-a)
 for pitch,gain in [(1,.049),(2.006,.014),(3.98,.005)]:
  b=np.sin(2*pi*f*pitch*u)*(1-np.exp(-u*26))*np.exp(-u*(.72+pitch*.24))
  mix+=pan(gain*b,x)
mix*=np.clip(np.minimum(t/.24,(8-t)/.86),0,1)[:,None]
with wave.open(str(src/'ambience.wav'),'wb') as w:
 w.setparams((2,2,sr,0,'NONE','NONE'));w.writeframes((mix*32767*.52/abs(mix).max()).astype('<i2').tobytes())
vf="[0:v]format=gbrp,split=2[base][h];[h]lutrgb=r='max(0,val-140)*2':g='max(0,val-135)*1.6':b='max(0,val-130)',gblur=sigma=13[light];[base][light]blend=all_mode=screen:all_opacity=0.38,format=yuv444p,vignette=angle=PI/6,scale=1280:720,format=yuv420p[v]"
pattern='f%04d.jpg' if (src/'f0001.jpg').exists() else '%04d.jpg'
subprocess.run(['ffmpeg','-y','-loglevel','error','-framerate','24','-start_number','1','-i',str(src/pattern),'-i',str(src/'ambience.wav'),'-filter_complex',vf,'-map','[v]','-map','1:a','-c:v','libx264','-crf','15','-preset','fast','-threads','4','-c:a','aac','-b:a','192k','-movflags','+faststart',str(root/'Pine-Crossing.mp4')],check=True)
