"""Converte exportacao do grafo Material Maker em GLSL WebGL2 deterministicamente."""
from pathlib import Path
import json, re, sys
if len(sys.argv) != 3:
    raise SystemExit("python converter-material.py EXPORT.json DIRETORIO_DESTINO")
d = Path(sys.argv[2]); d.mkdir(parents=True, exist_ok=True)
export=json.loads(Path(sys.argv[1]).read_text(encoding='utf-8'));common=export['common'];common=re.sub(r'varying float elapsed_time;\s*void vertex\(\)\s*\{[^}]*\}\s*','',common,count=1);assert 'TIME' not in common
# Exact Material Maker generated expressions; convert only entry point and deterministic names.
for name,v in export['channels'].items():
    body='\n'.join([common,v['uniforms'],v['globals'],v['defs'], 'in vec2 wdUv;\nout vec4 wdOut;\nuniform float wdSeed;\nuniform sampler2D wdMacro;','void main(){\nvec2 UV=fract(wdUv);\nfloat _seed_variation_=wdSeed;\nvec4 _controlled_variation_=vec4(0.0);',v['code'],f'vec4 generado={v["output"]};','float macro=texture(wdMacro,UV).r;'])
    if name=='cor':body+='\nwdOut=vec4(clamp(generado.rgb*(.88+.24*macro),0.,1.),1.);'
    if name=='altura':body+='\nwdOut=vec4(clamp(generado.r*.82+.18*macro,0.,1.),0.,0.,1.);'
    if name=='aspereza':body+='\nwdOut=vec4(clamp(generado.r+.09*(macro-.5),.56,1.),0.,0.,1.);'
    body+='\n}\n';ids={}
    def rename(m):
        v=m.group(0)
        if v not in ids:ids[v]='o'+str(len(ids)+1)
        return ids[v]
    body=re.sub(r'o\d{7,}',rename,body)
    body="\n".join(line.rstrip() for line in body.splitlines())+"\n"
    (d/f'jardim-{name}.glsl').write_text('// Material Maker bc8ed144: grafo autoral Wilddraw; adaptacao WebGL2. MIT (ver LICENSE-MaterialMaker.txt).\n'+body,encoding='utf-8',newline='\n')
