"""Textura de pedra original, sem fontes externas, periodica por construcao."""
from PIL import Image
from random import Random
from math import floor,sin,cos,pi
from pathlib import Path
import sys
r=Random(17041)
N=128
layers={s:[[r.random() for _ in range(s)] for _ in range(s)] for s in (5,13,29,61)}
def ruido(x,y,s):
    X=x*s/N;Y=y*s/N;i=floor(X);j=floor(Y);u=X-i;v=Y-j;u=u*u*(3-2*u);v=v*v*(3-2*v);g=layers[s]
    a=g[j%s][i%s]*(1-u)+g[j%s][(i+1)%s]*u;b=g[(j+1)%s][i%s]*(1-u)+g[(j+1)%s][(i+1)%s]*u
    return a*(1-v)+b*v
im=Image.new('RGB',(N,N));p=im.load()
for y in range(N):
    for x in range(N):
        f=.43*ruido(x,y,5)+.31*ruido(x,y,13)+.18*ruido(x,y,29)+.08*ruido(x,y,61)
        vein=abs(sin(2*pi*(x+2*y)/N+4*ruido(x,y,5)))
        crack=max(0,.055-vein)*2.8
        base=124+110*f-55*crack
        p[x,y]=tuple(max(0,min(255,round(base*k))) for k in (1.04,1.01,.96))
im.save(Path(sys.argv[1]))