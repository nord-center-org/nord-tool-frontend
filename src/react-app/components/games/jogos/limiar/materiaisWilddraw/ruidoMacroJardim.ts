import FastNoiseLite from "fastnoise-lite";
/** Noise macro periodico: duas camadas fBm, sem costura no tile e sem tocar RNG da partida. */
export function criarRuidoMacroJardim(semente:number){
 const n=new FastNoiseLite((semente|0)^0x29ad07b);n.SetNoiseType(FastNoiseLite.NoiseType.OpenSimplex2S);n.SetFrequency(.047);n.SetFractalType(FastNoiseLite.FractalType.FBm);n.SetFractalOctaves(4);
 const smooth=(x:number)=>x*x*(3-2*x),mix=(a:number,b:number,t:number)=>a+(b-a)*t,mod=(x:number)=>x-Math.floor(x);
 return (u:number,v:number)=>{u=mod(u);v=mod(v);const x=u*64,y=v*64;return Math.max(0,Math.min(1,.5+.5*mix(mix(n.GetNoise(x,y),n.GetNoise(x-64,y),smooth(u)),mix(n.GetNoise(x,y-64),n.GetNoise(x-64,y-64),smooth(u)),smooth(v))));};
}
export function pixelsRuidoMacroJardim(semente:number,n=64){if(!Number.isInteger(n)||n<8||n>128)throw Error("Tamanho fora do orcamento");const noise=criarRuidoMacroJardim(semente),b=new Uint8Array(n*n*4);for(let i=0;i<n*n;i++){const x=i%n,y=Math.floor(i/n),v=Math.round(noise((x+.5)/n,(y+.5)/n)*255);b[i*4]=b[i*4+1]=b[i*4+2]=v;b[i*4+3]=255;}return b;}
