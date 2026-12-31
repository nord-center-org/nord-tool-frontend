import { chaoEm, projetar, type Pista } from "../../../../utils/games/kartNatalPistas.ts";

export interface ApoioKart { x: number; y: number; z: number; nx: number; ny: number; nz: number; valido: boolean }

/** Posicao visual no piso 3D. Nunca altera coordenadas da simulacao. */
export function apoioKart(p: Pista | null, x: number, z: number): ApoioKart {
  if (!p) return { x, y: 0, z, nx: 0, ny: 1, nz: 0, valido: true };
  const n = p.pontos.length;
  let i = 0, md = Infinity;
  for (let k = 0; k < n; k++) {
    const q = p.pontos[k], d = (q.x-x)**2+(q.z-z)**2;
    if (d < md) { md=d; i=k; }
  }
  const y = chaoEm(p,i,x,z);
  if (y < -50) return { x,y,z,nx:0,ny:1,nz:0,valido:false };
  const q = projetar(p,i,x,z,y), t=p.tangentes[i], th=p.inclinacao[i]??0;
  const l = -(x-p.pontos[i].x)*Math.sin(t)+(z-p.pontos[i].z)*Math.cos(t);
  const viz = (j:number) => { const a=p.pontos[j], aT=p.tangentes[j]; return projetar(p,j,a.x-Math.sin(aT)*l,a.z+Math.cos(aT)*l,p.alturas[j]); };
  const a=viz((i-1+n)%n), b=viz((i+1)%n);
  const tx=b.x-a.x, ty=b.y-a.y, tz=b.z-a.z;
  const lx=-Math.sin(t)*Math.cos(th), ly=Math.sin(th), lz=Math.cos(t)*Math.cos(th);
  let nx=ly*tz-lz*ty, ny=lz*tx-lx*tz, nz=lx*ty-ly*tx, m=Math.hypot(nx,ny,nz);
  if(m<1e-6) { nx=0; ny=1; nz=0; m=1; }
  const s=ny<0?-1/m:1/m;
  return {x:q.x,y:q.y,z:q.z,nx:nx*s,ny:ny*s,nz:nz*s,valido:true};
}

/** Reutiliza o apoio de objetos fixos; descarta cache quando a pista muda. */
export function criarCacheApoioKart() {
  let anterior: Pista|null|undefined;
  const cache = new Map<string,ApoioKart>();
  return (p:Pista|null,x:number,z:number) => {
    if (p!==anterior) { cache.clear(); anterior=p; }
    const chave=x+";"+z, salvo=cache.get(chave);
    if (salvo) return salvo;
    if (cache.size>=512) cache.clear();
    const q=apoioKart(p,x,z); cache.set(chave,q); return q;
  };
}
