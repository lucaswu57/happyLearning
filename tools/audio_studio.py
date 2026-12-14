"""Offline studio build. Set GARDEN_MELO to the extracted vits-melo-tts-zh_en model.
Requires sherpa-onnx, numpy, scipy, pyworld (songs only), node and ffmpeg.
"""
import json, os, re, subprocess, sys
from pathlib import Path
import numpy as np
from scipy.signal import resample_poly
import sherpa_onnx as sherpa

ROOT = Path(__file__).resolve().parents[1]
MODEL = Path(os.environ['GARDEN_MELO'])
vits = sherpa.OfflineTtsVitsModelConfig(model=str(MODEL/'model.int8.onnx'), lexicon=str(MODEL/'lexicon.txt'), tokens=str(MODEL/'tokens.txt'), dict_dir=str(MODEL/'dict'))
tts = sherpa.OfflineTts(sherpa.OfflineTtsConfig(model=sherpa.OfflineTtsModelConfig(vits=vits,num_threads=3)))
SR = 24000
def say(text, speed):
    a=tts.generate(text,sid=0,speed=speed)
    from math import gcd
    d=gcd(SR,a.sample_rate)
    y=resample_poly(np.array(a.samples),SR//d,a.sample_rate//d)
    hits=np.flatnonzero(abs(y)>max(.00003,min(.006,np.max(abs(y))*.035)))
    if not len(hits): raise RuntimeError('Empty speech: '+text)
    return y[max(0,hits[0]-240):hits[-1]+600]

def encode(file,y):
    file.parent.mkdir(parents=True,exist_ok=True)
    subprocess.run(['ffmpeg','-loglevel','error','-y','-f','f32le','-ar',str(SR),'-ac','1','-i','pipe:0','-af','loudnorm=I=-19:TP=-2:LRA=7','-ar',str(SR),'-b:a','72k',str(file)],input=np.asarray(y,dtype='<f4').tobytes(),check=True)

def narrate():
    books=json.loads(subprocess.check_output(['node','--input-type=module','-e',"import {picturebooks} from './src/picturebooks.js';console.log(JSON.stringify(picturebooks))"],cwd=ROOT).decode())
    for b in books:
        for i,line in enumerate(b['pages']):
            file=ROOT/'public'/'narration'/b['id']/f'{i+1}.mp3'
            if file.exists() and file.stat().st_size>1024: continue
            audio=[]
            for clause in re.findall(r'[^。！？：]+[。！？：]?',line):
                pace=.91 if clause.endswith('？') else .94 if i<3 else .89
                audio.extend([say(clause,pace),np.zeros(int(SR*(.32 if clause.endswith('：') else .43)))])
            encode(file,np.concatenate(audio));print(b['id'],i+1,flush=True)

if __name__=='__main__' and sys.argv[1]=='stories':narrate()

def songs():
    import pyworld as world
    from functools import lru_cache
    @lru_cache(maxsize=240)
    def voice(char):
        y=np.ascontiguousarray(say(char+'。',1.0),dtype='float64');y*=.75/max(np.max(abs(y)),.0001)
        f,t=world.harvest(y,SR);f=world.stonemask(y,f,t,SR)
        sp=world.cheaptrick(y,f,t,SR);ap=world.d4c(y,f,t,SR)
        return f,sp,ap
    beats=dict(zip('12hab',[1,2,.5,2/3,1/3])); scale=[196,261.63,293.66,329.63,349.23,392,440,493.88,523.25]
    for song in json.loads((ROOT/'src/songbook.json').read_text('utf8')):
        sec=60/song['bpm']; parts=[np.zeros(round(SR*sec*2))]; pos=0
        for lyric,_,__,notes,lengths in song['lines']:
            assert len(lyric)==len(notes)==len(lengths),(song['id'],lyric)
            for char,pitch,beat in zip(lyric,notes,lengths):
                d=sec*beats[beat];size=round((pos+d)*SR)-round(pos*SR);pos+=d
                freq=scale[int(pitch)];f,sp,ap=voice(char); frames=max(10,int(d*.95/.005)); idx=np.linspace(0,len(f)-1,frames).astype(int)
                target=np.where(f[idx]>0,freq*(1+.006*np.sin(np.arange(frames)*.15)),0.)
                v=world.synthesize(np.ascontiguousarray(target),sp[idx],ap[idx],SR)
                v=np.pad(v[:size],(0,max(0,size-len(v))));v*=.46/max(.2,np.max(abs(v)))
                t=np.arange(size)/SR
                melody=.09*(np.sin(2*np.pi*freq*t)+.32*np.sin(4*np.pi*freq*t))*np.exp(-t*4)*np.minimum(1,t*160)
                parts.append(v+melody)
        y=np.concatenate(parts+[np.zeros(round(sec*SR))]);t=np.arange(len(y))/SR
        # Two soft pickup notes, followed by a quiet alternating plucked bass.
        for i in range(int(t[-1]/sec)):
            j=round(i*sec*SR);env=t[:min(len(y)-j,round(sec*.85*SR))];hz=(392 if i==0 else 523.25) if i<2 else (130.81 if i%2==0 else 196)
            y[j:j+len(env)]+=.10*np.sin(2*np.pi*hz*env)*np.minimum(1,env*160)*np.exp(-env*8)
        encode(ROOT/'public/music'/f"{song['id']}.mp3",y);print(song['id'],'mixed',flush=True)
if __name__=='__main__' and sys.argv[1]=='songs':songs()
