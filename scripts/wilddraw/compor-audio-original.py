"""Wilddraw original, score and chiptune recordings authored for this project.
No samples or external music. Python 3 standard library only, deterministic PCM.
Run from any directory with python scripts/wilddraw/compor-audio-original.py.
"""
from array import array
from functools import lru_cache
import hashlib, math, random, re, wave
from pathlib import Path
ROOT=Path(__file__).resolve().parents[2]
DEST=ROOT/'public/games-player/wilddraw/audio'
DEST.mkdir(parents=True,exist_ok=True)
RATE=22050
TAU=2*math.pi
N=256

def seed(key):return int.from_bytes(hashlib.sha256(key.encode('utf-8')).digest()[:8],'big')
def freq(n):return 440*2**((n-69)/12)
@lru_cache(maxsize=256)
def table(kind,note):
    f=freq(note); h=max(1,min(11,int(9000/f)))
    vals=[]
    for i in range(N):
        a=TAU*i/N
        if kind=='triangle': v=sum((-1)**((k-1)//2)*math.sin(k*a)/(k*k) for k in range(1,h+1,2))
        elif kind=='pluck': v=.8*math.sin(a)+.25*math.sin(2*a)+.10*math.sin(3*a)
        else:
            duty=.25 if kind=='pulse25' else .5
            v=sum((2*math.sin(math.pi*k*duty)/(math.pi*k))*math.cos(k*a-math.pi*k*duty) for k in range(1,h+1))
        vals.append(v)
    peak=max(abs(x) for x in vals)
    return tuple(x/peak for x in vals)

def add_note(buf,start,dur,note,amp,kind='pulse25',release=.045,soft=.010):
    a=round(start*RATE); length=min(round(dur*RATE),len(buf)-a)
    if length<=0 or a<0:return
    wave0=table(kind,note);step=freq(note)*N/RATE; attack=max(1,round(soft*RATE));rel=max(1,round(release*RATE))
    phase=0.
    for i in range(length):
        pos=int(phase); frac=phase-pos
        env=min(1.,i/attack,(length-1-i)/rel)
        if kind=='pluck':env*=math.exp(-2.1*i/length)
        buf[a+i]+=amp*env*(wave0[pos%N]*(1-frac)+wave0[(pos+1)%N]*frac)
        phase+=step

def noise(buf,start,dur,amp,salt,kind='hat'):
    a=round(start*RATE);n=min(round(dur*RATE),len(buf)-a)
    if a<0 or n<3:return
    r=random.Random(seed(salt));last=0.;smooth=0.
    for i in range(n):
        x=r.uniform(-1,1);t=i/n;env=(1-t)**2*min(1,i/55)
        if kind=='kick':v=.87*math.sin(TAU*(105*(i/RATE)-250*(i/RATE)**2))+.08*x
        elif kind=='snare': smooth=.45*smooth+.55*x;v=.75*smooth+.2*math.sin(TAU*155*i/RATE)
        else:v=(x-last)*.45
        last=x;buf[a+i]+=amp*env*v

def write(path,buf,target=.70):
    peak=max(abs(v) for v in buf)
    gain=target/max(peak,.001)
    pcm=array('h',(round(max(-.99,min(.99,v*gain))*32767) for v in buf))
    with wave.open(str(path),'wb') as f:
        f.setnchannels(1);f.setsampwidth(2);f.setframerate(RATE);f.writeframes(pcm.tobytes())
    print(path.name,len(buf)/RATE,'s peak',max(abs(v) for v in pcm))

# Hand-written original 8-bar phrases, scale degrees with octave displacement.
# Part A/B/C/D vary timing, counterpoint, cadence and orchestration. No existing tune.
SCORES={
'hub':(96,(0,2,3,5,7,9,10),[0,5,3,6,0,2,4,0],
 [[(0,0,1.5),(1.5,2,.5),(2,4,1),(3,3,.8)],[(0,1,1),(1,0,.65),(2,5,1.5)],[(.5,2,.7),(1.5,4,.7),(2.5,6,1.15)],[(0,5,1.5),(2,3,1),(3,1,.65)],
  [(0,0,.7),(1,2,1.4),(2.5,7,.9)],[(0,6,1.4),(1.5,4,.7),(3,2,.7)],[(0,3,1.3),(1.5,2,.6),(2.25,1,.8)],[(0,2,.6),(1,0,2.3)]],.18),
'combate':(124,(0,2,3,5,7,8,10),[0,0,3,5,0,6,4,4],
 [[(0,0,.45),(.75,3,.35),(1.5,4,.7),(2.5,2,.40),(3,6,.7)],[(0,4,.55),(.75,3,.55),(1.75,1,.55),(2.75,0,.8)],[(0,2,.75),(1,5,.4),(1.75,7,.9),(3,4,.7)],[(0,6,.5),(.75,5,.6),(2,3,.8),(3,2,.6)],
  [(0,0,.35),(.5,2,.35),(1.25,4,.75),(2.25,7,.75),(3.25,6,.45)],[(0,5,1), (1.5,3,.5),(2.25,1,1.1)],[(.25,4,.35),(.75,5,.5),(1.75,2,.6),(2.75,4,.65)],[(0,1,.75),(1.5,3,.5),(2.5,0,1.1)]],.22),
'chefe':(144,(0,1,3,5,7,8,10),[0,1,0,6,3,1,4,0],
 [[(0,0,.65),(.75,1,.3),(1.25,4,.7),(2.25,2,.5),(3,3,.7)],[(0,1,.4),(.5,4,.35),(1,6,.6),(2,3,.75),(3,1,.65)],[(0,0,.6),(.75,3,.3),(1.25,5,.7),(2.5,7,1.1)],[(0,6,.65),(1,4,.45),(1.75,1,.65),(3,2,.65)],
  [(0,2,.35),(.5,5,.35),(1,6,.7),(2,8,.4),(2.75,7,.9)],[(0,6,.55),(.75,4,.35),(1.5,3,.7),(2.5,1,1.1)],[(0,4,.4),(.5,5,.4),(1,1,.6),(2,3,.8),(3,4,.6)],[(0,1,.5),(1,0,.9),(2.25,-3,.6),(3,0,.6)]],.23)
}
def render_music(key,score):
    bpm,scale,chords,phrases,amp=score;b=60/bpm
    length=round(32*4*b*RATE);buf=array('f',[0.])*length
    def degree(k,octave=62):return octave+scale[k%7]+12*(k//7)
    for bar in range(32):
        part=bar//8;ib=bar%8;root=chords[ib];start=bar*4*b
        # bass with space; triad at varied inversions, pulse lead with quiet echo.
        bass=[(0,root,1.5),(2,root+4,.8),(3,root,.8)] if key=='hub' else [(0,root,.8),(1,root,.55),(2,root+4,.65),(3,root,.75)]
        for at,k,d in bass:add_note(buf,start+at*b,d*b,degree(k,38),.12 if key=='hub' else .17,'triangle',.055)
        steps=([0,1,2,3] if key=='hub' else [0,.5,1.5,2,2.75,3.5])
        for j,at in enumerate(steps):
            k=root+[0,2,4,2,7,4][(j+part)%6]
            add_note(buf,start+at*b,(.52 if key=='hub' else .28)*b,degree(k,50),.065 if key=='hub' else .074,'pluck',.04)
        for at,k,d in phrases[ib]:
            if part==2 and ib%2==0:k+=2
            if part==1 and ib%2==1:k-=7
            if part==3 and ib in (4,5):k+=7 if k<3 else 0
            if part==3 and ib==7:k=0 if at>=1 else k
            add_note(buf,start+at*b,d*b,degree(k),amp,'pulse25' if part!=1 else 'pluck',.065,.014)
            if at+.22<3.9:add_note(buf,start+(at+.22)*b,min(.54,d)*b,degree(k),amp*.16,'triangle',.05)
        if key!='hub':
            for beat in (0,2):noise(buf,start+beat*b,.12,.14,key+str(bar)+str(beat),'kick')
            for beat in (1,3):noise(buf,start+beat*b,.075,.058,key+str(bar)+str(beat),'snare')
            for beat in ((.5,1.5,2.5,3.5) if key=='chefe' else (.5,2.5)):noise(buf,start+beat*b,.035,.025,key+str(bar)+str(beat))
        elif ib in (3,7):noise(buf,start+3*b,.08,.028,key+str(bar))
    # Explicit zero crossing endpoints, no looping clicks.
    f=round(RATE*.010)
    for i in range(f):buf[i]*=i/f;buf[-1-i]*=i/f
    write(DEST/(key+'.wav'),buf,.61)

for k,v in SCORES.items():render_music(k,v)

# One PCM sprite: every weapon, talent and biome/species has an original short
# recording. Playback selects a semantic cue, not live oscillators.
weapon_profiles={
'arco':(72,48,.13,.09),'besta':(65,35,.19,.19),'cajado':(57,74,.30,.03),
'espada-curta':(82,51,.16,.18),'varinha':(77,91,.12,.025),'funda':(57,39,.13,.16),
'arremesso':(90,58,.10,.12),'adaga':(88,66,.085,.12),'espada-pesada':(59,35,.29,.25),
'machado':(64,40,.21,.22),'machado-pesado':(52,27,.31,.30),'martelo':(49,30,.22,.21),
'martelo-pesado':(43,22,.36,.25),'lanca':(76,46,.19,.13)}
cards=(ROOT/'src/react-app/utils/games/cartasLimiar.ts').read_text(encoding='utf-8')
talents=list(dict.fromkeys(re.findall(r'\b[am]\("([^"]+)"',cards)))
biomas=re.findall(r'\{id:"([^"]+)"', (ROOT/'src/react-app/components/games/jogos/limiar/catalogoBiomasWilddraw.ts').read_text(encoding='utf-8'))
assert len(biomas)==20 and len(talents)>=90,(len(biomas),len(talents))
bank=array('f');entries={}
def cue(key,dur,notes,noise_amp=0.,noise_kind='snare',noise_dur=.07):
    clip=array('f',[0.])*round(RATE*dur)
    for at,note,length,amp,kind in notes:add_note(clip,at,min(length,dur-at),note,amp,kind,.035,.004)
    if noise_amp:noise(clip,0,min(dur,noise_dur),noise_amp,key,noise_kind)
    peak=max(abs(x) for x in clip);g=.44/max(peak,.01)
    start=len(bank);bank.extend(x*g for x in clip);entries[key]=[start,len(clip)];bank.extend([0.]*round(RATE*.018))
for key,(hi,lo,d,n) in weapon_profiles.items():
    cue('arma:'+key,d,[(0,hi,d*.41,.33,'pulse25'),(d*.22,lo,d*.75,.32,'triangle')],n,'snare',d*.58)
for key in talents:
    r=random.Random(seed('talento:'+key));root=58+r.randrange(12); k=r.choice((3,4,5,7,9));d=.23+r.random()*.10
    cue('talento:'+key,d,[(0,root,.09,.32,'pulse25'),(.07,root+k,.11,.29,'triangle'),(.14,root+12,d-.14,.19,'pluck')])
for i,bio in enumerate(biomas):
    # Stable voice for each of 11 species in the biome, simple/strong variants.
    classes=[('simples',j) for j in range(3)]+[('forte',j) for j in range(3)]+[(c,0) for c in ('distancia','elite','suporte','subchefe','chefe')]
    for k,(cl,v) in enumerate(classes):
        root=57-(k//3)*6+(i%5)*2+v;dur=.13+k*.020
        cue(f'mob:{bio}:{cl}:{v}',dur,[(0,root,dur*.43,.25,'triangle'),(dur*.25,root-5-(i%3),dur*.65,.25,'pulse25')],.05+(k%4)*.015,'snare',dur*.60)
    cue('projetil:'+bio,.16,[(0,70+i%12,.065,.23,'pulse25'),(.035,48+i%9,.12,.26,'triangle')],.025,'hat',.07)
common={
'impacto':(.12,[(0,44,.09,.26,'triangle')],.22,'snare'),
'critico':(.20,[(0,79,.08,.28,'pulse25'),(.055,86,.12,.26,'triangle')],.12,'snare'),
'brasa':(.18,[(0,50,.12,.28,'pulse25'),(.07,57,.10,.2,'triangle')],.11,'snare'),
'gelo':(.22,[(0,81,.08,.25,'pluck'),(.08,76,.13,.18,'triangle')],.035,'hat'),
'raio':(.15,[(0,92,.058,.22,'pulse25'),(.04,62,.09,.22,'pulse25')],.12,'hat'),
'veneno':(.20,[(0,62,.09,.24,'triangle'),(.075,58,.12,.20,'pulse25')],.055,'snare'),
'cura':(.32,[(0,60,.13,.22,'triangle'),(.09,65,.14,.22,'triangle'),(.19,69,.12,.23,'pluck')],0,'hat'),
'moeda':(.16,[(0,84,.075,.26,'pluck'),(.065,89,.085,.20,'triangle')],0,'hat'),
'diamante':(.26,[(0,77,.085,.24,'pluck'),(.07,84,.09,.25,'pluck'),(.15,91,.105,.18,'triangle')],0,'hat'),
'item':(.29,[(0,62,.12,.23,'triangle'),(.10,69,.10,.24,'pluck'),(.18,74,.10,.20,'pluck')],0,'hat'),
'menu':(.09,[(0,64,.075,.22,'triangle')],0,'hat'),
'contagem':(.10,[(0,59,.085,.23,'triangle')],0,'hat'),
'inicio':(.19,[(0,67,.09,.25,'pulse25'),(.08,74,.10,.22,'triangle')],0,'hat'),
'queda':(.36,[(0,55,.13,.25,'triangle'),(.11,48,.15,.26,'triangle'),(.23,39,.12,.25,'triangle')],.08,'snare'),
'vitoria':(.64,[(0,62,.20,.23,'triangle'),(.14,65,.20,.23,'pluck'),(.28,69,.31,.24,'pulse25'),(.43,74,.20,.21,'triangle')],.025,'hat'),
'alerta':(.24,[(0,51,.10,.22,'pulse25'),(.115,56,.11,.21,'pulse25')],.05,'snare'),
'magia':(.23,[(0,68,.11,.25,'triangle'),(.10,75,.12,.22,'pulse25')],0,'hat'),
'abate':(.14,[(0,55,.07,.23,'triangle'),(.055,43,.08,.19,'pulse25')],.07,'snare')
}
for key,(d,n,a,k) in common.items():cue(key,d,n,a,k)
write(DEST/'efeitos.wav',bank,.44)
ts=ROOT/'src/react-app/components/games/jogos/limiar/dadosAudioOriginalWilddraw.ts'
ts.write_text('// Generated by scripts/wilddraw/compor-audio-original.py — original PCM sprite.\nexport const TAXA_AUDIO_WILDDRAW=22050;\nexport const CUES_AUDIO_WILDDRAW:Readonly<Record<string,readonly [number,number]>>=Object.freeze({\n'+''.join(f' {key!r}:[{a},{n}],\n' for key,(a,n) in entries.items())+'});\n',encoding='utf-8')
print('original cues',len(entries),'talents',len(talents),'biomes',len(biomas))
