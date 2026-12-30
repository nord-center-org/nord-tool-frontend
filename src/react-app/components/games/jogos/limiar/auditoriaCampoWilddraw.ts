import {perfilCampoWilddraw} from "./perfisCampoWilddraw.ts";
import type {CampoPartidaWilddraw} from "./campoPartidaWilddraw.ts";
/** Gate da malha física: amostragem fixa para detectar ilhas, spawn e obstáculos inválidos. */
export function auditarCampoWilddraw(c:CampoPartidaWilddraw){
 const C=56,L=36,N=C*L,E=.5,livres=new Uint8Array(N),vistos=new Uint8Array(N);
 let acessiveis=0,agua=0;
 const ponto=(i:number)=>({x:(i%C+.5)*E,y:(Math.floor(i/C)+.5)*E});
 for(let i=0;i<N;i++){const p=ponto(i),h=c.solo(p.x,p.y,.3);if(Number.isFinite(h)){livres[i]=1;acessiveis++;}if(c.classe(p.x,p.y)==="agua")agua++;}
 let inicial=-1,melhor=Infinity;
 for(let i=0;i<N;i++)if(livres[i]){const p=ponto(i),d=(p.x-c.centro.x)**2+(p.y-c.centro.y)**2;if(d<melhor){melhor=d;inicial=i;}}
 const fila:number[]=[];if(inicial>=0){fila.push(inicial);vistos[inicial]=1;}
 const quad=[0,0,0,0];
 for(let i=0;i<fila.length;i++){const k=fila[i],x=k%C,y=Math.floor(k/C);quad[(x>=C/2?1:0)+(y>=L/2?2:0)]++;
   for(const [dx,dy] of [[-1,0],[1,0],[0,-1],[0,1]]){const xx=x+dx,yy=y+dy;if(xx<0||xx>=C||yy<0||yy>=L)continue;const z=yy*C+xx;if(livres[z]&&!vistos[z]){vistos[z]=1;fila.push(z);}}
 }
 const cobertura=acessiveis?fila.length/acessiveis:0;
 const erros:string[]=[];
 if(!Number.isFinite(c.solo(c.centro.x,c.centro.y,.3))||melhor>1.2**2)erros.push("spawn");
 if(acessiveis<800||cobertura<.985||quad.some(n=>n<45))erros.push("rotas");
 if(c.sentinela&&agua>0)erros.push("sentinela-molhada");
 if(c.obstaculos.length>64||c.obstaculos.some(o=>!Number.isFinite(o.x+o.y+o.r)||o.r<=0||o.x<0||o.x>28||o.y<0||o.y>18))erros.push("obstaculos");
 if(!c.sentinela&&!c.perfil.traçados.includes(c.tipo))erros.push("perfil-bioma");
 return {valido:erros.length===0,erros,acessiveis,cobertura,quad,agua};
}
export type VersaoQualidadeCampoWilddraw=1|2;
type Classe=ReturnType<CampoPartidaWilddraw["classe"]>;
const classes:Classe[]=["borda","agua","ponte","trilha","terra"];
/** Métricas determinísticas, em unidades do próprio campo. Sem cronômetro de
 * aparelho no sorteio: o mesmo capítulo não muda em um telefone mais lento. */
export function auditarComposicaoCampoWilddraw(c:CampoPartidaWilddraw,bioma:string){
 const C=56,L=36,E=.5,N=C*L,tipos=new Uint8Array(N),alturas=new Float32Array(N);
 const contagem:Record<Classe,number>={borda:0,agua:0,ponte:0,trilha:0,terra:0},erros:string[]=[];
 let baixo=Infinity,alto=-Infinity,transicoes=0,declives=0,soloInvalido=0,amostrasSolo=0,assinatura=2166136261;
 for(let i=0;i<N;i++){
  const x=(i%C+.5)*E,y=(Math.floor(i/C)+.5)*E,tipo=c.classe(x,y),idx=classes.indexOf(tipo);tipos[i]=idx<0?255:idx;
  if(idx<0){soloInvalido++;continue;}contagem[tipo]++;
  const h=c.altura(x,y);alturas[i]=h;assinatura=Math.imul(assinatura^(idx*31+Math.round(h*20)),16777619);
  if(!Number.isFinite(h)||h<-.55||h>2.4){soloInvalido++;continue;}
  if(tipo==="terra"||tipo==="trilha"||tipo==="ponte"){baixo=Math.min(baixo,h);alto=Math.max(alto,h);amostrasSolo++;const solo=c.solo(x,y,0);if(solo!==undefined&&(!Number.isFinite(solo)||Math.abs(solo-h)>.04))soloInvalido++;}
 }
 for(let i=0;i<N;i++)for(const j of [...(i%C<C-1?[i+1]:[]),...(Math.floor(i/C)<L-1?[i+C]:[])]){
  if(tipos[i]!==tipos[j])transicoes++;
  if(tipos[i]>=2&&tipos[i]<5&&tipos[j]>=2&&tipos[j]<5&&Math.abs(alturas[i]-alturas[j])>.39)declives++;
 }
 const amplitude=alto-baixo,perfil=perfilCampoWilddraw(bioma);
 if(c.perfil.marco!==perfil.marco||c.perfil.piso!==perfil.piso||c.perfil.aguaTipo!==perfil.aguaTipo||!["terra","musgo","pedra","mort","agua","brilho","luz"].every(k=>c.perfil[k as "terra"]===perfil[k as "terra"])||c.perfil.folhas.join("|")!==perfil.folhas.join("|"))erros.push("identidade");
 if(contagem.terra<460||contagem.trilha<65||contagem.borda<30||contagem.borda>640||contagem.trilha>1050||transicoes<110)erros.push("composicao");
 if(c.aberto?(contagem.agua!==0||contagem.ponte!==0):(contagem.agua<25||contagem.ponte<16||Math.abs(c.pontes[0]-c.pontes[1])<4))erros.push("travessias");
 if(soloInvalido||amostrasSolo<800||amplitude<.075||amplitude>1.7||declives>8)erros.push("relevo");
 if(c.obstaculos.some(o=>{const h=c.altura(o.x,o.y);return !Number.isFinite(h)||["agua","borda"].includes(c.classe(o.x,o.y));}))erros.push("apoio");
 // Um proxy conservador de complexidade para malhas, bordas e instâncias.
 // Restrições determinísticas limitam cada candidato; FPS medido é QA, não RNG.
 const complexidade=amostrasSolo*2+transicoes*8+c.obstaculos.length*40;
 if(complexidade>12800||transicoes>1100||c.obstaculos.length>48)erros.push("orcamento");
 return {valido:!erros.length,erros,contagem,amplitude,declives,transicoes,complexidade,assinatura:(assinatura>>>0).toString(16)};
}
/** A semente do capítulo permanece a mesma, mesmo se um candidato inválido for rejeitado. */
export function selecionarCampoValidadoWilddraw(semente:number,gerar:(s:number)=>CampoPartidaWilddraw,versao:VersaoQualidadeCampoWilddraw=1,bioma="jardim"){
 const rejeitados:number[]=[];
 const sementes=[semente>>>0,...Array.from({length:4},(_,i)=>(semente+Math.imul(i+1,0x9e3779b9))>>>0),11];
 for(const candidata of sementes){
   const campo=gerar(candidata),auditoria=auditarCampoWilddraw(campo),composicao=versao===2?auditarComposicaoCampoWilddraw(campo,bioma):undefined;
   if(auditoria.valido&&(!composicao||composicao.valido))return {campo:{...campo,semente:semente>>>0},auditoria,rejeitados,composicao};
   rejeitados.push(candidata);
 }
 throw new Error("Wilddraw: não foi encontrada uma arena válida para a semente solicitada.");
}