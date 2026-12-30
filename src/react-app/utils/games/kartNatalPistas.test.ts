import { test } from "node:test";
import assert from "node:assert/strict";
import { LARGURA_PISTA, LARGURA_RAMPA, PISTAS_KART_IDS, montarPista, projetar, type Pista } from "./kartNatalPistas.ts";

type XZ = { x: number; z: number };
const ponto = (p: Pista, i: number, l: number) => { const q=p.pontos[i], t=p.tangentes[i]; return projetar(p,i,q.x-Math.sin(t)*l,q.z+Math.cos(t)*l,p.alturas[i]); };
// Área orientada XZ com a mesma ordem de índices do renderer: positiva em toda a fita (normal Y negativa).
const areaXZ = (a: XZ,b: XZ,c: XZ) => (b.x-a.x)*(c.z-a.z)-(b.z-a.z)*(c.x-a.x);
const cruza = (a:XZ,b:XZ,c:XZ,d:XZ) => {
  if (Math.max(a.x,b.x)<=Math.min(c.x,d.x)||Math.max(c.x,d.x)<=Math.min(a.x,b.x)||Math.max(a.z,b.z)<=Math.min(c.z,d.z)||Math.max(c.z,d.z)<=Math.min(a.z,b.z)) return false;
  return areaXZ(a,b,c)*areaXZ(a,b,d)<0 && areaXZ(c,d,a)*areaXZ(c,d,b)<0;
};
function faixa(p:Pista, de:number, ate:number, pares:readonly [number,number][], nome:string) {
  for(const [i,j] of pares){const a=ponto(p,i,de),b=ponto(p,i,ate),c=ponto(p,j,de),d=ponto(p,j,ate);assert.ok(areaXZ(a,b,c)>0.09&&areaXZ(b,d,c)>0.09,`${nome}: face invertida ${i}/${j}`);}
}
function bordas(p:Pista, offsets:number[], pares:readonly [number,number][], nome:string){
  const seg=offsets.flatMap(l=>pares.map(([i,j])=>({l,i,j,a:ponto(p,i,l),b:ponto(p,j,l)})));
  for(let i=0;i<seg.length;i++) for(let j=i+1;j<seg.length;j++) {const s=seg[i],t=seg[j];if(s.l===t.l&&(s.i===t.j||s.j===t.i))continue;assert.ok(!cruza(s.a,s.b,t.a,t.b),`${nome}: bordas cruzadas ${s.l}/${s.i} e ${t.l}/${t.i}`);}
}
test("oito pistas: asfalto, zebras e rampas têm orientação consistente e bordas sem auto/intercruzamentos",()=>{
 const m=LARGURA_PISTA/2,r=LARGURA_RAMPA/2;
 for(const nome of PISTAS_KART_IDS){const p=montarPista(nome),n=p.pontos.length;const pares:[number,number][]=[];const fosso=(i:number)=>!!p.rampa&&i>=p.rampa.buraco0&&i<p.rampa.buraco1;
  for(let i=0;i<n-1;i++){const j=i+1;if(!fosso(i)&&!fosso(j)&&j!==p.rampa?.buraco0)pares.push([i,j]);}pares.push([n-1,0]);
  faixa(p,m,-m,pares,nome);faixa(p,m+1.1,m,pares,nome);faixa(p,-m,-m-1.1,pares,nome);bordas(p,[-m-1.1,-m,m,m+1.1],pares,nome);
  if(p.rampa){const a:[number,number][]=Array.from({length:6},(_,k)=>[p.rampa!.ini-6+k,p.rampa!.ini-5+k]);faixa(p,r,-r,a,`${nome} rampa`);bordas(p,[-r,r],a,`${nome} rampa`);}
 }
});
