import * as T from "three";
import {BIOMAS_WILDDRAW,type BiomaLimiar} from "./catalogoBiomasWilddraw.ts";

// Materiais desenhados em escala do mundo: texturas de 256px com mipmaps,
// sem mudar a malha, a colisao, os pontos de spawn ou o seed do capitulo.
// Cada familia tem um motivo grisalho proprio; a cor continua no vertice.
const N=256,TAU=Math.PI*2,clamp=(v:number)=>Math.max(0,Math.min(1,v)),fract=(v:number)=>v-Math.floor(v),sm=(a:number,b:number,v:number)=>{const t=clamp((v-a)/(b-a));return t*t*(3-2*t);};
const lerp=(a:number,b:number,t:number)=>a+(b-a)*t;
const hash=(x:number,y:number,s:number)=>{let n=Math.imul(x+127,374761393)^Math.imul(y+619,668265263)^Math.imul(s+7,1442695041);n=Math.imul(n^(n>>>13),1274126177);return ((n^(n>>>16))>>>0)/4294967295;};
const mod=(a:number,b:number)=>((a%b)+b)%b;
const curva=(f:number)=>f*f*(3-2*f);
// Suave e periodico, inclusive nos cantos: sem costura de textura na geracao.
function ruido(x:number,y:number,n:number,s:number){const a=x*n,b=y*n,i=Math.floor(a),j=Math.floor(b),u=curva(fract(a)),v=curva(fract(b));return lerp(lerp(hash(mod(i,n),mod(j,n),s),hash(mod(i+1,n),mod(j,n),s),u),lerp(hash(mod(i,n),mod(j+1,n),s),hash(mod(i+1,n),mod(j+1,n),s),u),v);}
function celula(x:number,y:number,n:number,s:number){let d=8,d2=9;const a=x*n,b=y*n,i=Math.floor(a),j=Math.floor(b);let centro=0;for(let v=-1;v<=1;v++)for(let u=-1;u<=1;u++){const k=mod(i+u,n),l=mod(j+v,n),dx=i+u+.15+.7*hash(k,l,s)-a,dy=j+v+.15+.7*hash(k,l,s+11)-b,z=dx*dx+dy*dy;if(z<d){d2=d;d=z;centro=hash(k,l,s+43);}else if(z<d2)d2=z;}return {d:Math.sqrt(d),linha:1-sm(.016,.14,d2-d),centro};}
const onda=(n:number)=>Math.sin(TAU*n),crista=(n:number,a=.09)=>1-sm(a,a+.12,Math.abs(onda(n)));
const tabua=(x:number,y:number,n:number,m:number,s:number)=>{const fy=fract(y*n),linha=1-sm(.018,.065,Math.min(fy,1-fy)),fx=fract(x*m+.5*(Math.floor(y*n)%2)),tampa=1-sm(.015,.07,Math.min(fx,1-fx));return -.32*linha-.26*tampa+.16*(hash(mod(Math.floor(x*m),m),mod(Math.floor(y*n),n),s)-.5);};
type PerfilTextura={nome:string;escala:number;intensidade:number;motivo:(x:number,y:number,s:number,n:number)=>number};
// Motivos nao sao uma recoloracao: sulcos, veios, mosaicos, graos e fissuras
// tem distribucao, tamanho e orientacao propria de cada familia.
const perfis={
 jardim:{nome:"Musgo nas lajes",escala:5.4,intensidade:.25,motivo:(x,y,s,n)=>{const moss=sm(.43,.72,ruido(x,y,12,s+4)),g=celula(x,y,14,s);return moss*.34-g.linha*.19*(1-moss)+(n-.5)*.25;}},
 geada:{nome:"Cristais de geada",escala:6,intensidade:.30,motivo:(x,y,s,n)=>{const c=celula(x,y,11,s);return c.linha*.36+crista(x*12+y*5+ruido(x,y,6,s)*.8)*.12+(c.centro-.5)*.24+(n-.5)*.1;}},
 eclipse:{nome:"Lajedo lunar",escala:5.8,intensidade:.28,motivo:(x,y,s,n)=>{const c=celula(x,y,7,s+7),lua=onda(x*7-y*5+n*.55);return -.38*c.linha+.18*lua*(1-c.linha)+(c.centro-.5)*.24;}},
 "brejo-sinos":{nome:"Lodo e canais sedimentares",escala:5.8,intensidade:.25,motivo:(x,y,s,n)=>{const fluxo=onda(y*19+2*ruido(x,y,5,s)+x*2),pocos=sm(.42,.72,ruido(x,y,9,s+2));return .21*fluxo*(.5+pocos)-.26*pocos+(n-.5)*.18;}},
 "costa-afundada":{nome:"Ondulacoes de areia molhada",escala:6.4,intensidade:.28,motivo:(x,y,s,n)=>{const corrente=.35+.65*sm(.3,.72,ruido(x,y,6,s+8)),u=y*21+x*5+2.1*ruido(x,y,4,s);return corrente*(.31*onda(u)+.10*onda(u*2+ruido(x,y,8,s)))+(n-.5)*.18;}},
 "mina-ambar":{nome:"Veios minerais de ambar",escala:5.6,intensidade:.31,motivo:(x,y,s,n)=>{const veio=crista(x*9-y*7+1.7*ruido(x,y,4,s),.05);return .43*veio*sm(.24,.7,n)-.2*(1-veio)+(n-.5)*.28;}},
 "desfiladeiro-sal":{nome:"Crosta cristalizada de sal",escala:5.4,intensidade:.30,motivo:(x,y,s,n)=>{const c=celula(x,y,15,s);return -.40*c.linha+.20*(1-c.d)*sm(.25,.8,n)+(c.centro-.5)*.17;}},
 "forja-submersa":{nome:"Placas marteladas e oxidacao",escala:5.5,intensidade:.30,motivo:(x,y,s,_n)=>tabua(x,y,10,6,s)+.25*(ruido(x,y,25,s+9)-.5)+.22*sm(.62,.79,ruido(x,y,7,s+4))},
 "picos-vidro":{nome:"Laminas de vidro e fraturas",escala:6.3,intensidade:.33,motivo:(x,y,s,n)=>{const a=crista(x*13-y*8+n*.55,.038),b=crista(y*9+x*2+ruido(x,y,6,s)*.65,.05);return .39*a+.19*b-.20*(1-a)*(1-b)+(n-.5)*.16;}},
 "deserto-cinza":{nome:"Cinzas arrastadas pelo vento",escala:6.0,intensidade:.29,motivo:(x,y,s,n)=>{const vento=.25+.75*sm(.2,.76,ruido(x,y,6,s+5)),u=x*7+y*16+2.7*ruido(x,y,4,s);return vento*(.32*onda(u)+.12*onda(u*2+n*.4))+(n-.5)*.24;}},
 "falesias-cobre":{nome:"Estratos de cobre e patina",escala:5.8,intensidade:.30,motivo:(x,y,s,n)=>{const v=crista(x*11-y*4+ruido(x,y,7,s)*1.4,.05);return .34*v-.31*sm(.47,.78,ruido(x,y,10,s+14))+(n-.5)*.31;}},
 "biblioteca-viva":{nome:"Madeira antiga e fibras",escala:5.5,intensidade:.30,motivo:(x,y,s,n)=>tabua(x,y,12,4,s)+.21*onda(y*31+ruido(x,y,8,s)*1.5)+.15*onda(y*63+x*2+n*.3)},
 "campo-esporos":{nome:"Hifas e colonias de esporos",escala:5.6,intensidade:.31,motivo:(x,y,s,n)=>{const c=celula(x,y,16,s),halo=1-sm(.10,.39,c.d),rede=crista(x*9+y*7+n*1.6);return .35*halo+.14*rede*sm(.31,.70,n)-.18*c.linha;}},
 "bosque-invertido":{nome:"Raizes retorcidas sob musgo",escala:6.1,intensidade:.32,motivo:(x,y,s,n)=>{const a=crista(x*6+y*5+2.3*ruido(x,y,4,s),.04),b=crista(x*5-y*3+2.1*ruido(x,y,5,s+2),.05);return .29*a+.17*b-.23*sm(.5,.81,n)+(ruido(x,y,18,s)-.5)*.2;}},
 "bastilha-trovao":{nome:"Basalto facetado",escala:5.5,intensidade:.32,motivo:(x,y,s,n)=>{const c=celula(x,y,9,s);return -.40*c.linha+.24*(c.centro-.5)+.14*crista(x*18+y*9+n*.2);}},
 "recife-madreperola":{nome:"Anéis de concha e calcario",escala:5.8,intensidade:.27,motivo:(x,y,s,n)=>{const c=celula(x,y,9,s);return .31*onda(c.d*4.8)*sm(.38,.78,n)*sm(.35,.75,c.centro)+.16*(1-c.d)-.19*c.linha;}},
 "salao-espelhos":{nome:"Mosaico polido e filetes",escala:5.6,intensidade:.27,motivo:(x,y,_s,n)=>{const a=fract(x*8),b=fract(y*12),lin=1-sm(.018,.065,Math.min(a,b,1-a,1-b)),damas=(Math.floor(x*8)+Math.floor(y*12))%2;return -.40*lin+(damas?.16:-.12)+.11*onda(x*14-y*11+n*.2);}},
 "pomar-celeste":{nome:"Sulcos de terra cultivada",escala:6.5,intensidade:.27,motivo:(x,y,s,n)=>{const sulco=.38+.62*sm(.27,.76,ruido(x,y,5,s+3)),u=x*17+ruido(x,y,5,s)*1.5;return sulco*(.30*onda(u)+.11*onda(u*2+y*2))+(n-.5)*.24;}},
 "vale-ossadas":{nome:"Areia fossilifera e sedimentos",escala:5.9,intensidade:.30,motivo:(x,y,s,n)=>{const c=celula(x,y,8,s),fos=onda(c.d*3.7)*sm(.55,.77,n);return .31*fos+.21*onda(x*6+y*12+ruido(x,y,4,s)*1.7)+(n-.5)*.2;}},
 "cratera-rubra":{nome:"Basalto e fraturas de obsidiana",escala:5.3,intensidade:.35,motivo:(x,y,s,n)=>{const c=celula(x,y,8,s);return .49*c.linha*sm(.36,.72,n)-.23*c.centro+.18*crista(x*12-y*9+n*.3,.04);}},
} satisfies Record<BiomaLimiar,PerfilTextura>;
const perfil=(id:string)=>perfis[id as BiomaLimiar]??perfis.jardim;
export function metadadosTexturaFamiliaWilddraw(id:string){const {nome,escala,intensidade}=perfil(id);return {nome,escala,intensidade};}
export const FAMILIAS_TEXTURA_WILDDRAW=BIOMAS_WILDDRAW.map(b=>({id:b.id,...metadadosTexturaFamiliaWilddraw(b.id)}));
function gerar(id:BiomaLimiar){const p=perfil(id),s=BIOMAS_WILDDRAW.findIndex(b=>b.id===id)+101,bytes=new Uint8Array(N*N*4);for(let y=0;y<N;y++)for(let x=0;x<N;x++){const a=(x+.5)/N,b=(y+.5)/N,m=ruido(a,b,6,s),det=ruido(a,b,32,s+4),micro=ruido(a,b,64,s+9),macro=ruido(a,b,4,s+29),wx=fract(a+.055*(ruido(a,b,3,s+21)-.5)),wy=fract(b+.055*(ruido(a,b,5,s+22)-.5)),motivo=p.motivo(wx,wy,s,m);const c=clamp(.50+motivo*.80*(.48+.52*sm(.20,.77,macro))+(macro-.5)*.21+(det-.5)*.14+(micro-.5)*.07);const idx=(y*N+x)*4,v=Math.round(c*255);bytes[idx]=bytes[idx+1]=bytes[idx+2]=v;bytes[idx+3]=255;}return bytes;}
const cache=new Map<BiomaLimiar,{bytes:Uint8Array;map?:T.DataTexture}>();
function dados(id:string){const b=BIOMAS_WILDDRAW.find(b=>b.id===id)?.id??"jardim";let d=cache.get(b);if(!d){d={bytes:gerar(b)};cache.set(b,d);}return d;}
export function pixelsTexturaFamiliaWilddraw(id:string){return dados(id).bytes.slice();}
export function deslocamentoTexturaWilddraw(seed:number){return new T.Vector2(hash(seed>>>0,12,19),hash(seed>>>0,31,7));}
export function mapaTexturaFamiliaWilddraw(id:string){const d=dados(id);if(!d.map){const t=new T.DataTexture(d.bytes,N,N,T.RGBAFormat,T.UnsignedByteType);t.wrapS=t.wrapT=T.RepeatWrapping;t.magFilter=T.LinearFilter;t.minFilter=T.LinearMipmapLinearFilter;t.generateMipmaps=true;t.colorSpace=T.NoColorSpace;t.anisotropy=4;t.needsUpdate=true;t.name="Wilddraw material: "+perfil(id).nome;d.map=t;}return d.map;}
export function criarAmostradorTexturaFamiliaWilddraw(id:string,seed:number){const p=perfil(id),d=dados(id).bytes,ox=hash(seed>>>0,12,19),oy=hash(seed>>>0,31,7);const pix=(i:number,j:number)=>d[(mod(j,N)*N+mod(i,N))*4]/255;return (x:number,z:number)=>{const u=fract(x/p.escala+ox)*N-.5,v=fract(z/p.escala+oy)*N-.5,i=Math.floor(u),j=Math.floor(v),a=fract(u),b=fract(v);const valor=lerp(lerp(pix(i,j),pix(i+1,j),a),lerp(pix(i,j+1),pix(i+1,j+1),a),b);return 1+(valor-.5)*2*p.intensidade;};}
export function amostraTexturaFamiliaWilddraw(id:string,x:number,z:number,seed:number){return criarAmostradorTexturaFamiliaWilddraw(id,seed)(x,z);}
/** Mesmo material no WebGL: uma amostra mipmapped; sem custo por vertice ou por quadro de CPU. */
export function incluirTexturaFamiliaWilddraw(s:{uniforms:Record<string,unknown>;fragmentShader:string},id:string,seed:number){const p=perfil(id);s.uniforms.wdFamiliaTextura={value:mapaTexturaFamiliaWilddraw(id)};s.uniforms.wdFamiliaEscala={value:p.escala};s.uniforms.wdFamiliaIntensidade={value:p.intensidade};s.uniforms.wdFamiliaOffset={value:deslocamentoTexturaWilddraw(seed)};s.fragmentShader=s.fragmentShader.replace("#include <common>","#include <common>\nuniform sampler2D wdFamiliaTextura; uniform float wdFamiliaEscala; uniform float wdFamiliaIntensidade; uniform vec2 wdFamiliaOffset;");const anchor="diffuseColor.rgb*=.94+(grao-.4)";s.fragmentShader=s.fragmentShader.replace(anchor,`float texturaFamilia=texture2D(wdFamiliaTextura,q.xz/wdFamiliaEscala+wdFamiliaOffset).r;\n      float topoFamilia=abs(normalize(cross(dFdx(q),dFdy(q))).y);\n      diffuseColor.rgb*=1.+(texturaFamilia-.5)*2.*wdFamiliaIntensidade*mix(.42,1.,topoFamilia);\n      ${anchor}`);}
