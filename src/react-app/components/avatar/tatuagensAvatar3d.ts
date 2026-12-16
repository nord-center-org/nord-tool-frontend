/**
 * Tatuagens desenhadas no shader da pele, nas coordenadas da malha de referência (iguais para qualquer corpo):
 * o desenho acompanha o corpo em qualquer forma e pose, sem textura nem UV.
 *
 * Cada desenho é uma função GLSL só de floats (x, y, z da referência → quantidade de tinta 0..1),
 * escrita num subconjunto que os scripts de conferência também executam em JavaScript.
 * Referência: +z é a frente, +x é o lado esquerdo do avatar (.L), y é a altura em metros.
 */
import type { Tatuagem } from "../../utils/avatarEstudio.ts";

/** Funções de apoio. tW é a largura da borda suave (calculada por pixel no shader). */
export const TATUAGEM_APOIO = `
float tW;
float tComp(float a,float b){return sqrt(a*a+b*b);}
float tFaixa(float d,float r){return 1.0-smoothstep(r-tW,r+tW,abs(d));}
float tDentro(float d){return 1.0-smoothstep(-tW,tW,d);}
float tJanela(float v,float a,float b){return smoothstep(a-.004,a,v)*(1.0-smoothstep(b,b+.004,v));}
float tCoracao(float u,float v,float s){
  float a=u/s; float b=v/s+.25;
  float q=a*a+b*b-1.0;
  return tDentro((q*q*q-a*a*b*b*b)*.6*s);
}
`;

export const TATUAGEM_GLSL: Record<Tatuagem, string> = {
  // Bracelete tribal no braço esquerdo: faixa com dentes cheios entre duas linhas.
  bracadeira: `
float tat_bracadeira(float x,float y,float z){
  float cx=.207; float cz=-.043;
  float r=tComp(x-cx,z-cz);
  if(x<.155||r>.07||y<1.23||y>1.31)return 0.0;
  float u=atan(z-cz,x-cx)/6.2832*9.0;
  float dente=abs(fract(u)-.5)*2.0;
  float topo=1.257+dente*.021;
  float cheio=tDentro(y-topo)*tDentro(1.252-y);
  return max(cheio,max(tFaixa(y-1.284,.0016),tFaixa(y-1.249,.0012)));
}`,
  // Antebraço direito: rosas com pétalas e ramos que dão a volta no braço.
  mangaFloral: `
float tat_mangaFloral(float x,float y,float z){
  float X=-x;
  if(X<.17||y<1.04||y>1.18)return 0.0;
  float t=clamp((1.18-y)/.14,0.0,1.0);
  float cx=mix(.214,.252,t); float cz=mix(-.027,.06,t);
  float r=tComp(X-cx,z-cz);
  if(r>.075)return 0.0;
  float a=atan(z-cz,X-cx);
  float u=a*.036; float v=y;
  float cel=.042;
  float iu=floor(u/cel+.5); float iv=floor((v-1.04)/cel+.5+mod(iu,2.0)*.5);
  float du=u-iu*cel; float dv=v-1.04-(iv-mod(iu,2.0)*.5)*cel;
  float d=tComp(du,dv);
  float th=atan(dv,du);
  float petala=.011*(.78+.22*cos(5.0*th));
  float flor=max(tFaixa(d-petala,.0011),tFaixa(d-.0055*(.8+.2*cos(5.0*th+1.0)),.0009));
  flor=max(flor,tDentro(d-.0018));
  float ramo=tFaixa(dv-.006*sin(du*230.0),.0008)*step(.014,d);
  float folha=tDentro(tComp((du-.016)*1.0,(dv-.004)*2.2)-.004)*step(.014,d);
  float borda=tJanela(y,1.05,1.17);
  return max(flor,max(ramo*.9,folha))*borda;
}`,
  // Rosa no peito esquerdo: espiral no miolo, pétalas em volta e duas folhas.
  rosaPeito: `
float tat_rosaPeito(float x,float y,float z){
  if(z<.03)return 0.0;
  float dx=(x-.088)/1.45; float dy=(y-1.33)/1.45;
  float d=tComp(dx,dy);
  if(d>.05)return 0.0;
  float th=atan(dy,dx);
  float espiral=0.0;
  if(d<.014){float f=fract(d*190.0-th/6.2832); espiral=1.0-smoothstep(.12,.22,abs(f-.5)*2.0-.6);}
  float petalas=tFaixa(d-.022*(.86+.14*cos(5.0*th)),.0012);
  petalas=max(petalas,tFaixa(d-.015*(.84+.16*cos(5.0*th+.6)),.001));
  float f1=tDentro(tComp((dx+.025)*1.0,(dy+.024)*2.3)-.007);
  float f2=tDentro(tComp((dx-.024)*1.0,(dy+.026)*2.3)-.006);
  return max(max(espiral,petalas),max(f1,f2));
}`,
  // Mandala no meio das costas.
  mandalaCostas: `
float tat_mandalaCostas(float x,float y,float z){
  if(z>-.04)return 0.0;
  float dy=y-1.30;
  float d=tComp(x,dy);
  if(d>.075)return 0.0;
  float th=atan(dy,x);
  float aneis=max(tFaixa(d-.017,.0013),max(tFaixa(d-.041,.0014),tFaixa(d-.066,.0016)));
  float petalas=tFaixa(d-(.041+.019*abs(cos(6.0*th))),.0012);
  float miudas=tFaixa(d-(.017+.012*abs(cos(12.0*th))),.0009);
  float s=fract(th/6.2832*24.0)-.5;
  float pontos=tDentro(tComp(s*d*.26,d-.0535)-.0019);
  return max(max(aneis,petalas),max(miudas,pontos*step(.045,d)));
}`,
  // Duas andorinhas abaixo das clavículas, voando para fora.
  andorinhas: `
float tat_andorinhas(float x,float y,float z){
  if(z<.0||y<1.36||y>1.43)return 0.0;
  float u=abs(x)-.078; float v=y-1.392;
  if(abs(u)>.04)return 0.0;
  float corpo=tDentro(tComp(u/1.0,v*2.2)-.0055);
  float asa=0.0;
  float au=abs(u);
  if(au<.026){
    float curva=.42*au-14.0*au*au;
    float esp=.0034*(1.0-au/.026)+.0006;
    asa=tDentro(abs(v-curva-.002)-esp);
  }
  float cauda=0.0;
  if(u<-.004&&u>-.022){float k=-(u+.004);cauda=max(tFaixa(v+.55*k,.0011),tFaixa(v-.15*k,.001));}
  return max(corpo,max(asa,cauda));
}`,
  // Coração pequeno na parte de dentro do pulso esquerdo.
  pulso: `
float tat_pulso(float x,float y,float z){
  if(x<.17||y<1.03||y>1.1)return 0.0;
  float cx=.244; float cz=.044;
  if(x>cx)return 0.0;
  return tCoracao(z-cz,y-1.068,.0065);
}`,
  // Tornozeleira de ramos no tornozelo direito.
  tornozelo: `
float tat_tornozelo(float x,float y,float z){
  if(x>-.03||y<.07||y>.14)return 0.0;
  float cx=-.13; float cz=-.03;
  float a=atan(z-cz,x-cx);
  float onda=.104+.004*sin(a*7.0);
  float linha=tFaixa(y-onda,.0009);
  float f=fract(a/6.2832*14.0)-.5;
  float folha=tDentro(tComp(f*.026,(y-onda-.004*sign(f))*1.6)-.0028);
  return max(linha,folha);
}`,
  // Três pontos e um triângulo na nuca.
  nuca: `
float tat_nuca(float x,float y,float z){
  if(z>-.03||abs(x)>.03||y<1.46||y>1.55)return 0.0;
  float p=max(tDentro(tComp(x,y-1.488)-.0032),max(tDentro(tComp(x,y-1.501)-.0025),tDentro(tComp(x,y-1.512)-.0018)));
  float tri=max(abs(x)*1.7+(y-1.534),-(y-1.522))-.0;
  return max(p,tFaixa(tri,.0011)*step(y,1.537));
}`,
  // Frase cursiva na lateral esquerda do tronco, descendo pelas costelas.
  costela: `
float tat_costela(float x,float y,float z){
  if(x<.085||x>.17||y<1.1||y>1.27||z<-.05||z>.06)return 0.0;
  float s=(1.27-y);
  float eixo=.006+.004*sin(s*18.0);
  float laco=sin(s*520.0);
  float traco=z-eixo-.0042*laco;
  float letras=tFaixa(traco,.0008)*(.6+.4*smoothstep(-.3,.3,cos(s*140.0)));
  float corte=step(fract(s*22.0),.82);
  return letras*corte*tJanela(y,1.12,1.25);
}`,
};

/** Trecho que entra no fragment shader da pele: soma a tinta de todas as tatuagens escolhidas. */
export function glslTatuagens(lista: readonly Tatuagem[]) {
  const nomes = lista.filter(n => TATUAGEM_GLSL[n]);
  if (!nomes.length) return { funcoes: "", chamada: "" };
  return {
    funcoes: TATUAGEM_APOIO + nomes.map(n => TATUAGEM_GLSL[n]).join("\n"),
    chamada: `float tTinta=0.0;\n${nomes.map(n => `tTinta=max(tTinta,tat_${n}(vTatRef.x,vTatRef.y,vTatRef.z));`).join("\n")}`,
  };
}
