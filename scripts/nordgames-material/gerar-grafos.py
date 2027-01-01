"""Grafos Material Maker originais NordGames, sete materiais; sem assets de exemplo."""
from pathlib import Path
import json

def perlin(x,y,it=4,p=.58): return ("perlin",dict(iterations=it,persistence=p,scale_x=x,scale_y=y))
def grad(pts): return {"gradient":{"type":"Gradient","interpolation":1,"points":[dict(pos=p,r=r,g=g,b=b,a=1.0) for p,r,g,b in pts]}}
def gray(a,b): return [(0,a,a,a),(1,b,b,b)]
# Forma macroscopica, microestrutura, paleta, intervalo de altura e rugosidade.
SPECS={
 "madeira": (perlin(4,34,4),perlin(3,7,3),[(0,.13,.075,.038),(.25,.28,.15,.06),(.52,.49,.28,.12),(.8,.64,.43,.23),(1,.82,.62,.38)],(.19,.79),(.84,.52)),
 "couro": (("shard_fbm",dict(folds=0,iter=4,off=0,per=.5,sharp=.7,sx=44,sy=39)),perlin(8,11,3),[(0,.19,.095,.044),(.23,.28,.15,.075),(.6,.43,.25,.13),(1,.60,.39,.22)],(.36,.66),(.88,.55)),
 "tecido": (("weave2",dict(columns=42,rows=38,stitch=1,width_x=.83,width_y=.88)),perlin(5,5,4),[(0,.12,.19,.29),(.3,.22,.31,.44),(.65,.39,.49,.64),(1,.67,.72,.78)],(.22,.81),(.94,.67)),
 "metal": (("noise_anisotropic",dict(interpolation=1,scale_x=4,scale_y=112,smoothness=.65)),perlin(7,3,3),[(0,.19,.23,.26),(.25,.36,.42,.46),(.6,.62,.68,.72),(1,.91,.88,.78)],(.44,.57),(.42,.13)),
 "pedra": (("shard_fbm",dict(folds=1,iter=4,off=.13,per=.53,sharp=.58,sx=7,sy=8)),perlin(19,21,4),[(0,.26,.27,.28),(.10,.40,.41,.40),(.34,.57,.57,.54),(.68,.72,.70,.65),(1,.85,.83,.77)],(.25,.78),(.94,.64)),
 "vidro": (perlin(4,7,3), ("noise_anisotropic",dict(interpolation=1,scale_x=4,scale_y=20,smoothness=.85)),[(0,.31,.52,.6),(.35,.55,.73,.78),(.7,.79,.9,.91),(1,.96,.99,.98)],(.46,.54),(.20,.05)),
 "agua": (("wavelet_noise2",dict(frequency=2,iterations=3,offset=.17,persistence=.48,scale_x=6,scale_y=8,type=0)),perlin(12,5,3),[(0,.045,.19,.26),(.3,.08,.36,.48),(.63,.18,.59,.65),(1,.57,.84,.84)],(.24,.76),(.31,.08)),
}

def graph(name, spec):
    main,micro,palette,height,rough=spec
    nodes=[]; links=[]
    def node(key,typ,params,x,y): nodes.append(dict(name=key,type=typ,node_position=dict(x=x,y=y),parameters=params))
    def link(a,b,port=0): links.append(dict(**{"from":a,"from_port":0,"to":b,"to_port":port}))
    node("ng_forma",*main,0,0);node("ng_micro",*micro,0,230)
    node("ng_relevo","math",dict(op=2,clamp=True,default_in1=0,default_in2=0),280,90);link("ng_forma","ng_relevo");link("ng_micro","ng_relevo",1)
    for i,(key,pts) in enumerate([("cor",palette),("altura",gray(*height)),("aspereza",gray(*rough))]):
        k="ng_"+key;debug="wd_debug_"+key;node(k,"colorize",grad(pts),510,i*240);node(debug,"debug",{},760,i*240);link("ng_relevo",k);link(k,debug)
    return dict(type="graph",name="NordGames_"+name,label="NordGames / "+name,node_position=dict(x=0,y=0),parameters={},nodes=nodes,connections=links)
root=Path(__file__).parent
for n, spec in SPECS.items(): (root/(n+".ptex")).write_text(json.dumps(graph(n,spec),ensure_ascii=False,indent=2)+"\n",encoding="utf-8",newline="\n")