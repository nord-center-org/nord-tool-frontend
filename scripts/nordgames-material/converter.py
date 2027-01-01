"""Adaptacao WebGL2 do export Material Maker bc8ed144, sem alterar as expressoes dos grafos."""
import json,re,sys
from pathlib import Path
root,out=map(Path,sys.argv[1:]); materials={}; common=None
for nome in ('madeira','couro','tecido','metal','pedra','vidro','agua'):
    x=json.loads((root/(nome+'.json')).read_text(encoding='utf8')); c=x['common']; c=re.sub(r'varying float elapsed_time;\s*void vertex\(\)\s*\{[^}]*\}\s*','',c,count=1); assert 'TIME' not in c
    if common is None: common=c
    assert common==c
    materiais={}
    for canal,v in x['channels'].items():
        body='\n'.join([v['uniforms'],v['globals'],v['defs'],'in vec2 ngUv;\nout vec4 ngOut;\nuniform float ngSeed;','void main(){\nvec2 UV=fract(ngUv);\nfloat _seed_variation_=ngSeed;\nvec4 _controlled_variation_=vec4(0.0);',v['code'],f'vec4 gerar={v["output"]};', 'vec3 srgb=clamp(gerar.rgb,0.,1.); vec3 linear=mix(srgb/12.92,pow((srgb+.055)/1.055,vec3(2.4)),step(vec3(.04045),srgb)); ngOut=vec4(linear,1.);' if canal=='cor' else 'ngOut=vec4(vec3(clamp(gerar.r,0.,1.)),1.);','}'])
        ids={}
        def troca(m):
            key=m.group(0)
            if key not in ids: ids[key]='o'+str(len(ids)+1)
            return ids[key]
        body=re.sub(r'o\d{7,}',troca,body).replace('pow(2,','pow(2.0,'); body=re.sub(r'(p_o\d+_offset, )1\);',r'\g<1>1.0);',body); materiais[canal]='\n'.join(line.rstrip() for line in body.splitlines())+'\n'
    materials[nome]=materiais
# Uma copia do codigo comum; strings separadas por material/canal, evitando redundancia no bundle.
res='// Gerado por converter.py a partir de grafos originais e Material Maker bc8ed144 (MIT, LICENSE-MaterialMaker.txt).\n'
res+='export const MM_COMUM = '+json.dumps(common,ensure_ascii=False)+';\n'
res+='export const MM_GRAFOS = '+json.dumps(materials,ensure_ascii=False,indent=2)+' as const;\n'
out.write_text(res,encoding='utf8',newline='\n')