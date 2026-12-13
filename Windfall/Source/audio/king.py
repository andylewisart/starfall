"""King Nightfeather, an original 24-bar battle cue for Windfall.
Run python king.py next to windfall.py with NumPy, SciPy and ffmpeg.
"""
import sys
sys.dont_write_bytecode = True
from pathlib import Path
import numpy as np
from numpy import sin, cos, pi, exp
import windfall as w

HERE = Path(__file__).resolve().parent
SR = w.SR
BAR = 1.28       # 6/8 at 93.75 dotted-quarter beats per minute
TICK = BAR / 6
w.N = round(24 * BAR * SR)
bus = np.zeros((w.N,2), np.float32)

def owl(f,d):
    """Air from a rounded throat with a scooped attack and falling tail."""
    t = w.clock(d+.59)
    a = np.clip(t/d,0,1)
    pitch = 1-.088*exp(-t/.028)+.012*sin(pi*a)-.064*a**6
    pitch += .0053*sin(2*pi*t*6.1)*a + .0018*w.noise(t,2,22)
    p = w.osc(f*pitch)
    air = .032*w.noise(t,.74*f,1.32*f)+.009*w.noise(t,720,3500)
    tone = sin(p)+.076*sin(2*p-.66)+.03*sin(3*p+.42)
    v = (tone+air)*(.97-.28*a**4+.05*sin(2*pi*t*5))
    return v*w.env(t,d,.025,.069)

def reed(f,d):
    """Chalumeau in the low register, rounded bassoon above."""
    t=w.clock(d+.47)
    p=w.osc(f*(1-.009*exp(-t/.024)+.0035*sin(2*pi*t*5.17+.1)+.001*w.noise(t,1,13)))
    a=1-exp(-t/.044)
    v=sin(p)+.13*sin(2*p+.5)+.56*sin(3*p-.27)*a
    v+=.088*sin(4*p-.1)+.22*sin(5*p+.88)+.077*sin(7*p+1.57)
    v+=.022*w.noise(t,650,3200)*(.43+exp(-t/.08))
    return v*(1-.12*cos(2*pi*t/(d+.04)))*w.env(t,d,.021,.057)

def bronze(f,d):
    t=w.clock(3.8)
    v=np.zeros_like(t)
    for ratio,gain,decay in [(.502,.29,1.34),(1,.73,1.21),(1.003,.18,1.56),
                             (1.202,.14,.8),(1.496,.06,.94),(2.005,.49,.86),
                             (2.506,.13,.58),(3.017,.08,.62),(4.189,.09,.322)]:
        v+=sin(2*pi*f*ratio*t)*gain*exp(-t/decay)
    return (v+.04*w.noise(t,2200,5800)*exp(-t/.018))*w.env(t,d,.004,.29)

def bow(f,d):
    t=w.clock(d+.36)
    v=np.zeros_like(t)
    for side in [-1,1]:
        phase=w.osc(f*(1+.0036*side+.0023*w.noise(t,1,22)))
        for n in range(1,12):
            v+=.63*sin(n*phase+side*n*.63)*n**-1.18
    v+=.064*w.noise(t,630,4600)*exp(-t/.043)
    return v*w.env(t,d,.013,.052)*(.51+.73*exp(-t/.064))

def timpani(f,d):
    t=w.clock(1.24)
    v=np.zeros_like(t)
    for ratio,gain,decay in [(1,.89,.33),(1.492,.67,.26),(2.01,.42,.25),
                             (2.418,.22,.13),(2.91,.16,.22)]:
        v+=gain*sin(w.osc(ratio*f*(1+.14*exp(-t/.029))))*exp(-t/decay)
    v+=.25*w.noise(t,150,1800)*exp(-t/.056)
    return v*w.env(t,d,.003,.128)

def play(inst,b,k,key,ticks,gain,pan=0,delay=0):
    w.note(bus,inst,b*BAR+k*TICK+delay,key,ticks*TICK,gain,pan)

def hoot(b,upper,lower,gain):
    for tick,key,d,p in [(0,upper,1.91,-.12),(2.74,lower,2.46,.1)]:
        play(owl,b,tick,key,d,gain,p,.011)
        play(owl,b,tick,key,d,gain*.147,-p*4,.228)
        play(w.horn,b,tick,key-12,d,.165*gain,-p,.055)

def phrase(b,notes,strength,high=False):
    for i,(tick,key,d) in enumerate(notes):
        a=strength*(1 if tick in [0,3,6,9] else .78)
        play(reed,b,tick,key,d,a*.661,-.15)
        play(w.strings,b,tick,key-12,d,a*.39,.33,.018)
        play(w.horn,b,tick,key-12,d,a*.24,.05,.016)
        if high:
            play(w.strings,b,tick,key+12,d,a*.195,-.49,.006)
        if i in [0,2,4]:
            play(bronze,b,tick,key+12,2.83,a*.213,.49,.036)

# The stolen call keeps Lorelei's exact rhythm. A lowered second and sixth
# make her familiar tune sound like a question from beyond the door.
stolen=[(tick,key-12-(key in (76,71)),d) for tick,key,d in w.call]
shadow=[(0,57,1.94),(2,62,.91),(3,63,1.93),(5,62,.92),
        (6,58,1.86),(8,57,.92),(9,53,1.77)]
flight=[(0,62,1.89),(2,65,.92),(3,67,1.85),(5,69,.9),
        (6,70,2.6),(9,69,.95),(10,67,1.61)]
turn=[(0,65,1.85),(2,64,.94),(3,62,2.42),(6,61,1.8),(8,58,.87),(9,57,1.85)]

D=(38,45,50,53,57,62)
Bb=(34,41,46,50,53,58)
A=(33,40,45,49,55,61)
G=(31,43,46,50,55,58)
Eb=(39,46,51,55,58,63)
F=(41,48,53,57,60,65)
C=(36,43,48,52,55,60)
route=[D,D,Bb,A, D,Eb,G,A, F,C,G,A, Bb,D,Eb,A, D,D,Bb,A, G,Eb,D,A]
curve=[.41,.74,.83,.62, .67,.83,.84,.78, .98,1,.94,.76,
       .54,.73,.8,.9, .92,1,1,.85, 1.09,1.13,.95,.61]

def score():
    for b,hi,lo,g in [(0,62,57,1.04),(4,62,57,.94),(12,58,53,.94),(16,62,57,1.01),(22,62,57,.88)]:
        hoot(b,hi,lo,g)
    phrase(1,stolen,1)
    phrase(5,shadow,1)
    phrase(8,flight,.91,True)
    phrase(10,turn,.89,True)
    phrase(13,stolen,.92)
    phrase(17,stolen,1.14,True)
    phrase(20,[(0,58,1.9),(2,62,.89),(3,67,2.45),(6,63,2.13),
               (8,62,.86),(9,58,1.39),(10.5,57,1.24)],1.08,True)
    for b in [3,7,15,19,23]:
        for tick,key,d in [(0,64,1.79),(2,61,.83),(3,57,1.88)]:
            play(bronze,b,tick,key,4.5,.35,.36)
            play(w.horn,b,tick,key-12,d,.323,-.23,.042)
    for b,ch in enumerate(route):
        root,low,mid,third,fifth,top=ch
        a=curve[b]
        # Sway between a measured pair of steps and a restless 3+2+1.
        for i,key in enumerate([root,mid,third,fifth,top]):
            play(w.strings,b,0,key,5.74,a*[.32,.2,.155,.151,.143][i],
                 [-.09,.44,-.5,.06,.58][i],.015*i)
        if b in [0,4,12,16,22]:
            play(bronze,b,0,top+12,7,.12,.48,.25)
            play(w.horn,b,3,low,2.52,a*.21,-.27)
        if b!=0:
            pulse=[(0,root,1.62,.48),(2,low,.58,.25),(3,mid,1.32,.36),(5,low,.68,.224)]
            for j,(tick,key,d,gain) in enumerate(pulse):
                if b in [11,23] and j>1:break
                play(bow,b,tick,key,d,a*gain,.17,.012)
                play(w.harp,b,tick,key+12,.91,a*gain*.71,-.37,.014)
        if 8<=b<12 or 16<=b<23:
            for i,key in enumerate([mid,third,fifth,third,mid,low]):
                play(bow,b,i,key+12,.55,a*(.131 if i%3 else .187),-.61,.007)
            play(w.horn,b,0,third,4.58,a*.206,.38,.016)
        play(timpani,b,0,root,2.32,.465*a)
        if b not in [0,3,11,12,23]:
            play(timpani,b,3,low,1.76,.257*a,-.19)
            if b%2:
                play(timpani,b,5,mid,.8,.14*a,.28)
        if b in [8,16,20]:
            w.add(bus,b*BAR-1.82,w.wash()[::-1],.041,-.33)
            w.add(bus,b*BAR,w.wash(),.059,.37)

def render():
    score()
    cue=w.master(bus,w.hall(),.275)
    preview=cue[:round(12*BAR*SR)].copy()
    preview[-round(SR*.56):]*=(.5+.5*cos(np.linspace(0,pi,round(SR*.56))))[:,None]
    w.encode(HERE.parent.parent/'Previews'/'King Nightfeather.mp3',preview)
    w.encode(HERE/'king.mp3',cue)

if __name__=='__main__':
    render()
