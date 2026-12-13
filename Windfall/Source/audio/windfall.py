"""Windfall — Lorelei and Pip. Render with Python, NumPy, SciPy and ffmpeg.
Instruments, dynamics and hall reflections are generated locally. The two
arrangements share the very same takes, including human timing offsets.
"""
from pathlib import Path
from functools import lru_cache
from subprocess import run
import numpy as np
from scipy.signal import butter, sosfilt, oaconvolve

HERE = Path(__file__).resolve().parent
SR = 48000
TICK = .256       # eighth note. Two dotted-quarter pulses per bar.
BAR = TICK * 6
LOOP = 32 * BAR
N = round(SR * LOOP)
rng = np.random.default_rng(93)
pi = np.pi
sin, cos, exp = np.sin, np.cos, np.exp
random = rng.uniform

# Each singer has a two-bar breath. Lorelei asks in fourths, and Pip
# takes her first two notes up to a new high point before coming home.
call = [(0,69,1.93),(2,74,.96),(3,76,1.89),(5,74,.9),(6,71,2.02),(8.12,69,2.18)]
reply = [(0,69,1.93),(2,74,.93),(3,78,1.82),(5,76,.86),(6,74,4)]
verse = [
 call, reply,
 call[:4]+[(6,78,2.4),(8.55,76,.88),(9.65,74,1.1)],
 [(0,73,2),(2,71,.9),(3,69,2.3),(6,74,4.4)],
 [(0,66,2),(2,69,.95),(3,71,2),(5,74,.9),(6,71,2.4),(9,67,1.65)],
 [(0,67,1.9),(2,71,1),(3,76,2.4),(6,73,1.9),(8,71,.9),(9,69,1.82)],
 [(0,69,1.9),(2,74,.96),(3,78,2.82),(6,79,2),(8,78,.95),(9,76,1.85)],
 [(0,74,2),(2,71,.9),(3,69,1.9),(5,66,.88),(6,69,4)],
 [(0,71,2.8),(3,74,2.4),(6,78,2),(8,76,1),(9,74,1.65)],
 [(0,67,1.9),(2,71,.92),(3,76,2),(5,74,.92),(6,73,2.8),(9,69,1.5)],
 [(0,66,2),(2,69,1),(3,74,2.5),(6,73,2),(8,71,1),(9,69,1.5)],
 [(0,67,2.8),(3,71,2),(5,74,.85),(6,76,3.9)],
 call, reply,
 [(0,69,2),(2,74,.97),(3,76,2),(5,74,.9),(6,71,2.1),(8.25,67,2)],
 [(0,64,1.95),(2,67,.95),(3,71,2),(5,69,.9),(6,64,3.8)]
]
# Bass and individually voiced harmony. Common tones link consecutive chords.
D = (38,50,57,62,66,69)
G = (43,50,55,59,62,69)
A = (45,52,57,61,64,69)
Bm = (35,54,57,59,62,66)
Em = (40,52,55,59,62,66)
Ds = (42,50,57,62,66,69)
As = (45,52,57,59,62,64)
Fsm = (42,49,54,57,61,64)
chords = [
 D,G,As,D, Ds,Bm,A,D,
 Bm,G,Em,A, Bm,G,Ds,As,
 G,Ds,Em,A, Bm,Fsm,G,As,
 D,G,As,D, Bm,G,Em,As
]
dynamics = [.75,.73,.78,.71, .83,.86,.9,.8, .84,.87,.85,.85, .94,.99,1,.83,
            .73,.67,.69,.74,.78,.82,.88,.93, 1,.97,1,.94, .88,.77,.68,.67]

def clock(duration):
    return np.arange(round(SR*duration),dtype=np.float64)/SR

def noise(t,lo,hi):
    x = sosfilt(butter(2,[lo,hi],btype='bandpass',fs=SR,output='sos'),rng.standard_normal(t.size))
    return x/(np.std(x)+1e-8)

def env(t,d,attack,release):
    return (1-exp(-t/attack)) * exp(-np.maximum(t-d,0)/release)

def osc(f):
    return np.cumsum(f)*(2*pi/SR)

def flute(f,d):
    t = clock(d+.39)
    # The first column of air is a shade flat, then warms into vibrato.
    wobble = sin(2*pi*random(4.7,5.26)*t+random(0,2))
    a = 1-exp(-t/.26)
    ph = osc(f*(1-.011*exp(-t/.024) + .0039*wobble*a + .0009*noise(t,1,16)))
    air = noise(t,1250,6400) + .56*noise(t,1.5*f,2.5*f)
    breath = .014+.04*exp(-t/.072)
    sw = 1+.057*a*wobble+.019*noise(t,2,19)
    tone = sin(ph)+.23*sin(2*ph+.7)+.084*sin(3*ph+1)+.025*sin(4*ph-1)
    tone += .12*exp(-t/.073)*sin(3*ph+.4)
    return env(t,d,.019,.053)*sw*(tone+air*breath)

def bell(f,d):
    t=clock(d+2.3)
    v=np.zeros_like(t)
    # Bell plates with a little felt on the mallet and a wooden resonator.
    for ratio,g,tau in [(1,.88,.77),(1.0013,.22,.85),(2.003,.31,.32),
                        (3.002,.108,.23),(5.32,.09,.16),(8.62,.038,.085)]:
        v+=g*exp(-t/tau)*sin(2*pi*f*ratio*t)
    v+=noise(t,1350,5900)*.051*exp(-t/.022)
    return v*env(t,d+.062,.0031,.34)

def harp(f,d):
    t=clock(d+1.2)
    v=np.zeros_like(t)
    for n in range(1,10):
        g=np.sin(n*1.21)*n**-1.42
        v+=g*sin(2*pi*f*n*(1+n*n*.000031)*t)*exp(-t*(1.76+n*.85))
    v+=.07*noise(t,600,5600)*exp(-t/.018)
    return v*env(t,d,.0025,.18)

def strings(f,d):
    t=clock(d+1.16)
    v=np.zeros_like(t)
    for detune in [-.0035,.004,.0004]:
        slow=sin(2*pi*t*random(4.1,5.49)+random(0,tau))
        pt=osc(f*(1+detune+.0048*slow+.0018*noise(t,1,12)))+random(0,tau)
        # Band-limited bowed partials with a darker, woody body resonance.
        for n in range(1,12):
            body=.84+.34*cos(2*pi*f*n/880)+.48*exp(-((f*n-550)/210)**2)
            v+=body*sin(n*pt+n*.32)*n**-1.29
    swell=1-.21*cos(2*pi*t/(d+.34))
    return v*.54*swell*env(t,d,.136,.158)

def horn(f,d):
    t=clock(d+.83)
    p=osc(f*(1+.003*sin(t*29)*(.7-.69*exp(-t/.45))-.012*exp(-t/.027)))
    v=sin(p)+.85*sin(2*p+.12)+.4*sin(3*p+.45)+.25*sin(4*p+.94)+.11*sin(5*p+1.3)
    return v*.72*env(t,d,.065,.115)

def drum():
    t=clock(1.36)
    v=sin(osc(76+52*exp(-t/.018)))+.4*sin(osc(112+52*exp(-t/.041)))
    v+=.25*exp(-t/.08)*noise(t,140,1000)+.055*exp(-t/.023)*noise(t,900,4800)
    return v*(1-exp(-t/.002))*exp(-t/.212)

def wash():
    t=clock(1.9)
    return noise(t,3400,11000)*(1-exp(-t/.014))*exp(-t/.49)

tau=2*pi
form=(N,2)
voice,base,orchestra=[np.zeros(form,dtype=np.float32) for _ in range(3)]

def add(bus,at,data,gain,pan):
    start=round(at*SR)%len(bus)
    n=min(len(data),len(bus)-start)
    v=(data*gain).astype(np.float32)
    for j,p in enumerate([1-pan,1+pan]):
        w=v*np.sqrt(.5*p)
        bus[start:start+n,j]+=w[:n]
        if len(w)>n:bus[:len(w)-n,j]+=w[n:]

@lru_cache(maxsize=260)
def take(inst,key,d):
    f=440*2**((key-69)/12)
    wave=inst(f,d)
    wave[-256:]*=np.linspace(1,0,256)
    return wave.astype(np.float32)

def note(bus,inst,at,key,d,gain,pan):
    add(bus,at,take(inst,key,d),gain,pan)

def score():
    for i,phrase in enumerate(verse):
        for j,(tick,key,length) in enumerate(phrase):
            t=(12*i+tick)*TICK+(random(-.009,.009) if j else 0)
            d=length*TICK
            accent=1 if tick in [0,3,6] else .8
            gain=accent*(.86+.14*dynamics[2*i])*random(.96,1.03)
            if i%2==0:
                note(voice,flute,t,key,d,.74*gain,-.14)
                note(base,harp,t+.015,key-12,d,.27*gain,-.26)
            else:
                note(voice,bell,t,key,d,.88*gain,.17)
                note(voice,bell,t+.012,key+12,d,.28*gain,.34)
                note(voice,flute,t+.031,key,d*.94,.29*gain,.16)
            note(orchestra,horn,t+.029,key-12,d*.95,(.345 if i%2==0 else .198)*gain,.23)
    for b,ch in enumerate(chords):
        at=b*BAR
        dyn=dynamics[b]
        bass,*notes=ch
        # Harp rocks from the bass to the fifth and back over two pulses.
        order=[0,2,3,4,2,3] if b%2==0 else [0,1,3,4,3,1]
        for k,n in enumerate(order):
            t=at+TICK*k+random(.004,.024)
            v=[.35,.18,.115,.2,.127,.12][k]*dyn
            if b%8 not in [3,7] or k<4:note(base,harp,t,notes[n],.7,v,-.4+.11*n)
            if k in [0,3]:note(orchestra,harp,t+.009,notes[n]+12,.72,v*.8,.42)
        for k,n in enumerate([bass]+notes[:4]):
            note(base,strings,at+random(.01,.044),n,BAR-.061,
                 dyn*[.225,.1,.093,.11,.092][k],[-.06,.43,-.47,.28,-.32][k])
        # On the bridge the upper strings crest above the melody. Two
        # bowed pulses underneath give the airborne arrangement its lift.
        for k,n in enumerate([bass+12,notes[2]+12,notes[3]+12]):
            note(orchestra,strings,at+.014*k,n,BAR-.026,dyn*[.235,.174,.15][k],[.36,-.61,.57][k])
        note(orchestra,horn,at+.017,notes[0],BAR*.85,.225*dyn,-.31)
        for k,n in enumerate([notes[0],notes[1],notes[2],notes[1]]):
            phrase=[0,2,3,5][k]
            note(orchestra,strings,at+TICK*phrase+.016,n,[.32,.123,.28,.105][k],
                 dyn*[.234,.152,.195,.147][k],-.34+.19*k)
        for k,n in enumerate([notes[2],notes[3],notes[4],notes[3],notes[1],notes[2]]):
            note(orchestra,harp,at+TICK*k+.018,n+12,.45,dyn*.116,.41)
        add(orchestra,at,drum(),.56*dyn,0)
        if b%4!=3:
            add(orchestra,at+3*TICK,drum(),.325*dyn,.17)
            if b%2:add(orchestra,at+5*TICK,drum(),.115*dyn,-.12)
        if b in [0,8,16,24]:
            add(orchestra,at,wash(),.06,b/26-.44)
        if b in [7,15,23]:
            add(orchestra,at+BAR-1.9,wash()[::-1],.048,-.39)
        if b in [3,11,19,27]:
            for i,key in enumerate([notes[1],notes[2],notes[3],notes[4]]):
                note(base,harp,at+.92+i*.094,key+12,.47,.135,.13+i*.15)

def hall():
    t=clock(2.85)
    tail=np.zeros((len(t),2),np.float32)
    for k in [0,1]:
        v=.76*noise(t,245,3900)*exp(-t*3.6)+.34*noise(t,3200,10000)*exp(-t*5.3)
        v*=np.clip((t-.033)/.022,0,1)
        v/=np.linalg.norm(v)
        for delay,g in [(22,.24),(34,.29),(49,.21),(66,.19),(92,.16),(136,.118)]:
            v[round((delay+random(-4,4))*.001*SR)]+=g
        tail[:,k]=v
    return tail

def master(dry,ir,wet=.225,loop=True):
    out=dry.copy()
    for k in [0,1]:
        tail=oaconvolve(.72*dry[:,k]+.28*dry[:,1-k],ir[:,k])*wet
        out[:,k]+=tail[:len(out)]
        if loop:
            out[:len(tail)-N,k]+=tail[N:]
        # Warm up the high-pass filter with the loop's own previous beat.
        warm=np.r_[out[-8192:,k] if loop else np.zeros(8192),out[:,k]]
        out[:,k]=sosfilt(butter(2,43,'highpass',fs=SR,output='sos'),warm)[8192:]
    # Keep edge transients from the MP3 filter bank inaudible.
    ramp=.5-.5*cos(np.linspace(0,pi,112))
    out[:112]*=ramp[:,None]
    out[-112:]*=ramp[::-1,None]
    return out

def rescue(ir):
    # One clear call, a moment of silence, and Pip's reply. The bell
    # lands on D, joined by a single bright cascade across the harp.
    cue=np.zeros((round(4*BAR*SR),2),dtype=np.float32)
    for i,(tick,key,length) in enumerate(call):
        t=tick*TICK
        note(cue,flute,t,key,length*TICK,.74 if i%2==0 else .62,-.17)
        note(cue,harp,t+.01,key-12,.74,.23,.22)
    for tick,key,length in reply:
        t=(12+tick)*TICK
        note(cue,bell,t,key,length*TICK,.92,.14)
        note(cue,bell,t+.019,key+12,length*TICK,.34,.35)
        note(cue,flute,t+.04,key,length*TICK,.35,-.14)
    for b,ch in enumerate([D,G,As,D]):
        for i,key in enumerate(ch):
            strength=[.104,.085,.14,.224][b]
            note(cue,strings,b*BAR+i*.016,key,1.06 if b!=3 else .84,strength,(-1)**i*.42)
        if b>=2:
            note(cue,horn,b*BAR+.034,ch[1],.88,.247,-.25)
            note(cue,strings,b*BAR+.030,ch[3]+12,.90,.174,.59)
    add(cue,2*BAR-1.9,wash()[::-1],.041,.34)
    add(cue,3*BAR,wash(),.075,.34)
    add(cue,3*BAR,drum(),.48,0)
    for i,key in enumerate([50,57,62,66,69,74,78,81,86]):
        note(cue,harp,3*BAR+i*.063,key,.8,.317,-.58+i*.141)
    note(cue,bell,3*BAR+.504,86,.59,.24,.40)
    result=master(cue,ir,.27,False)
    result[-round(.64*SR):]*=(.5+.5*cos(np.linspace(0,pi,round(.64*SR))))[:,None]
    return result

def encode(path,v):
    peak=np.max(np.abs(v))
    v=.94*np.tanh(v*(.215/np.std(v)))
    print(path.name,'seconds',len(v)/SR,'dB RMS',round(20*np.log10(np.std(v)),2),'peak',round(peak,2),flush=True)
    run(['ffmpeg','-hide_banner','-loglevel','error','-y','-f','f32le','-ar',str(SR),
         '-ac','2','-i','-','-c:a','libmp3lame','-b:a','160k','-write_xing','1',str(path)],
        input=v.astype('<f4').tobytes(),check=True)

def render():
    score()
    ir=hall()
    a=master(voice+base,ir)
    b=master(voice+base+orchestra*1.29,ir,.242)
    sting=rescue(ir)
    # A ten-bar excerpt, moving from the quiet mill into the skybridge,
    # followed by the self-contained rescue cue.
    n=round(10*BAR*SR)
    u=np.clip((np.arange(n)/SR-3.35*BAR)/(.71*BAR),0,1)
    u=(.5-.5*cos(pi*u))[:,None]
    preview=(a[:n]/a.std())*(1-u)+(b[:n]/b.std())*u
    preview[-12000:]*=(.5+.5*cos(np.linspace(0,pi,12000)))[:,None]
    preview=np.concatenate([preview,sting/sting.std()])
    encode(HERE.parent.parent/'Previews'/'Lorelei and Pip.mp3',preview)
    encode(HERE/'call.mp3',a)
    encode(HERE/'sky.mp3',b)
    encode(HERE/'rescue.mp3',sting)

if __name__=='__main__':render()
