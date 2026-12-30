import * as T from 'three'
import { bancadaMob } from './malhasBestiario.ts'

export function lagartixaDeCinabrio(g:T.Group) {const artic=(pai:T.Group,n:string,p:[number,number,number])=>{const j=new T.Group(),q=new T.Group();j.name="cratera:lagartixa:"+n;j.position.set(...p);q.position.copy(j.position).negate();j.add(q);pai.add(j);return q;};const c=artic(g,"corpo",[0,.32,0]),b=bancadaMob(c),h=artic(c,"cabeca",[0,.35,.40]),hm=bancadaMob(h),jm=bancadaMob(artic(h,"mandibula",[0,.32,.54])),tail=artic(c,"cauda",[0,.32,-.48]),tm=bancadaMob(tail);
  const pele = '#6e3038', barriga = '#352631', escama = '#ac4848', cinza = '#29252f'
  b.ovo(pele, [0, .32, -.08], [.33, .22, .62])
  b.ovo(barriga, [0, .22, .01], [.29, .12, .53])
  hm.ovo(pele, [0, .35, .40], [.23, .17, .33])
  hm.ovo(escama, [0, .40, .61], [.25, .16, .25])
  jm.ovo(barriga, [0, .32, .73], [.23, .076, .21])
  hm.ovo('#773238', [0, .39, .77], [.214, .078, .15])
  tm.galho(pele, [[0,.32,-.48,.19],[.10,.25,-.72,.14],[.29,.19,-.96,.11],[.53,.16,-1.08,.075],[.76,.14,-1.03,.046],[.91,.19,-.87,.011]], 12)
  for (const s of [-1, 1]) {
    for (const z of [-.32, .29]) {
      const dz = z < 0 ? -.19 : .12
      const l=artic(c,"pata:"+s+":"+z,[s*.22,.32,z]),lm=bancadaMob(l),k:[number,number,number]=[s*.41,.17,z+dz];lm.galho(pele, [[s*.22,.32,z,.091],[...k,.067]], 10);const fm=bancadaMob(artic(l,"cotovelo:"+s+":"+z,k));fm.ovo(pele,k,[.068,.068,.068]);fm.galho(pele,[[...k,.067],[s*.53,.072,z+dz+.12,.039]],10)
      fm.ovo(cinza,[s*.54,.052,z+dz+.13],[.095,.047,.083])
      for (let k = -1; k <= 1; k++) {
        const x = s*(.55+k*.059)
        fm.galho(cinza, [[x,.043,z+dz+.15,.023],[x+s*.025,.03,z+dz+.215,.016],[x+s*.042,.015,z+dz+.26,.004]], 6)
        fm.rocha('#c6a586',[x+s*.042,.019,z+dz+.26],[.012,.012,.033], -.35)
      }
    }
    hm.ovo(cinza,[s*.196,.473,.677],[.069,.071,.095])
    hm.olho(s*.239,.484,.718,.043,'#ffc56b')
    hm.ovo('#291421',[s*.257,.486,.745],[.016,.036,.012])
    hm.ovo(cinza,[s*.112,.428,.892],[.024,.012,.022])
    for (let i = 0; i < 6; i++) {
      const z = .32-i*.152
      b.rocha(i % 2 ? '#cb5550' : '#a43742',[s*(.165+i*.014),.469,z],[.07,.044,.093], .42)
      b.ovo('#e67857',[s*(.294-i*.006),.328,z],[.037,.014,.049])
    }
  }
  for (let i = 0; i < 11; i++) {
    const z = .48-i*.114, y = .493-Math.max(0,i-6)*.027
    const espinho = new T.ConeGeometry(.065-i*.003,.126-i*.005,5)
    espinho.rotateX(-.44);
    (z>.40?hm:z<-.48?tm:b).malha(espinho, i<4 ? '#dfa683' : '#a56964', [0,y,z])
  }
}
