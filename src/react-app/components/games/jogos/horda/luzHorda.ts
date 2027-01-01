/** Presets originais da direção de arte E130; não entram na lógica de ondas nem em colisões. */
export const LUZ_HORDA = {
  bairro: { clima: "Rua sob a lua", ceu: "#293d58", nevoa: "#344761", ambiente: "#afc6e4", terra: "#594a3d", lua: "#9fc1ff", recorte: "#81a0d0", lanterna: "#fff1cf", interior: "#ffbf79", densidade: .046, ambienteForca: 1.25, luaForca: 1.38, interiorForca: 33, exposicao: 1.1 },
  fazenda: { clima: "Bruma de lavoura", ceu: "#3f3048", nevoa: "#504250", ambiente: "#d5b2dd", terra: "#665039", lua: "#b7a6e4", recorte: "#e2a47d", lanterna: "#ffedc9", interior: "#ffb76d", densidade: .057, ambienteForca: 1.18, luaForca: 1.22, interiorForca: 38, exposicao: 1.12 },
  hospital: { clima: "Vigília de emergência", ceu: "#21394d", nevoa: "#344e61", ambiente: "#a9d7e8", terra: "#40535b", lua: "#9bd6e8", recorte: "#78dbd5", lanterna: "#ecfaff", interior: "#7df1dc", densidade: .042, ambienteForca: 1.28, luaForca: 1.33, interiorForca: 31, exposicao: 1.13 },
} as const;
export type ClimaHorda = keyof typeof LUZ_HORDA;

export function quadroLuzHorda(clima: ClimaHorda, onda: boolean, t: number, disparo: number) {
  const p = LUZ_HORDA[clima], fase = Number.isFinite(t) ? t : 0, flash = Number.isFinite(disparo) ? Math.max(0,Math.min(1,disparo)) : 0;
  // Oscilação lenta discreta, luz da casa estável e breve clarão já comandado pelo evento real.
  return {densidade:Math.max(.035,p.densidade+(onda?.006:0)+Math.sin(fase*.35)*.002),
    lanterna:46+flash*49,interior:p.interiorForca*(onda?.93:1)+(Math.sin(fase*2.2)+Math.cos(fase*3.7))*.65,
    recorte:onda?.55:.74};
}

import { criarRuido } from "../../../../utils/games/ruido.ts";
export const BRUMA_W=128, BRUMA_H=64;
/** Máscara de bruma procedural, bordas transparentes e duas escalas FBm. Sem atlas externo. */
export function pixelsBrumaHorda(clima:ClimaHorda,variante:0|1):Uint8Array{
  const seed={bairro:791,fazenda:231,hospital:913}[clima]+variante*17;
  const rgb={bairro:[135,171,210],fazenda:[169,145,177],hospital:[121,188,201]}[clima];
  const n=criarRuido(seed,.047,3),m=criarRuido(seed+9,.105,2);
  const data=new Uint8Array(BRUMA_W*BRUMA_H*4);
  for(let y=0;y<BRUMA_H;y++)for(let x=0;x<BRUMA_W;x++){
    const u=x/(BRUMA_W-1)*2-1,v=y/(BRUMA_H-1)*2-1;
    const edge=Math.max(0,1-u*u-v*v);
    const a=Math.pow(edge,1.5)*Math.max(0,Math.min(1,.6+n(x,y)*.65+m(x,y)*.18));
    const i=(y*BRUMA_W+x)*4;
    data[i]=rgb[0];data[i+1]=rgb[1];data[i+2]=rgb[2];data[i+3]=Math.round(a*145);
  }
  return data;
}
