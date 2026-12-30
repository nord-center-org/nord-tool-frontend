import type {Elemento} from "../../../../utils/games/cartasLimiar.ts";
import type {GolpeTipadoWilddraw} from "./defesaTipadaWilddraw.ts";
import {perfilArmaWilddraw,type ArmaFantasiaWilddraw} from "./catalogoArmasFantasiaWilddraw.ts";

/** Metadados visuais de um abate confirmado pelo motor. Nunca decide dano ou recompensa. */
export const MOTIVOS_DERROTA_WILDDRAW=["impacto","corte","perfuracao","magia","brasa","gelo","faísca","névoa","persistente","ambiente"] as const;
export type MotivoDerrotaWilddraw=typeof MOTIVOS_DERROTA_WILDDRAW[number];
export type DerrotaVisualWilddraw={id:number;motivo:MotivoDerrotaWilddraw;dx:number;dy:number};
type Perfil={ritmo:number;preparo:number;compressao:number;ressalto:number;torcao:number;cor:string};
export const PERFIS_DERROTA_WILDDRAW:Readonly<Record<MotivoDerrotaWilddraw,Perfil>>={
 impacto:{ritmo:.88,preparo:.04,compressao:.16,ressalto:.085,torcao:.07,cor:"#e8d6b0"},
 corte:{ritmo:1,preparo:.08,compressao:.18,ressalto:.035,torcao:.14,cor:"#e7c38e"},
 perfuracao:{ritmo:1.08,preparo:.15,compressao:.22,ressalto:.025,torcao:.04,cor:"#d6c6a5"},
 magia:{ritmo:1.12,preparo:.14,compressao:.16,ressalto:.045,torcao:.18,cor:"#c4a4f4"},
 brasa:{ritmo:1.02,preparo:.14,compressao:.19,ressalto:.047,torcao:.17,cor:"#f3a34f"},
 gelo:{ritmo:1.23,preparo:.23,compressao:.07,ressalto:.014,torcao:.025,cor:"#b4ebff"},
 "faísca":{ritmo:.83,preparo:.035,compressao:.09,ressalto:.075,torcao:.20,cor:"#f6db7a"},
 "névoa":{ritmo:1.28,preparo:.25,compressao:.24,ressalto:.014,torcao:.035,cor:"#a9dba9"},
 persistente:{ritmo:1.36,preparo:.30,compressao:.26,ressalto:.014,torcao:.04,cor:"#b9d4b5"},
 ambiente:{ritmo:1.12,preparo:.20,compressao:.19,ressalto:.04,torcao:.08,cor:"#d7c5a2"},
};
export function motivoDerrotaWilddraw(v:unknown):v is MotivoDerrotaWilddraw{return typeof v==="string"&&(MOTIVOS_DERROTA_WILDDRAW as readonly string[]).includes(v);}
export function motivoGolpeDerrotaWilddraw(golpe?:GolpeTipadoWilddraw,ambiente=false):MotivoDerrotaWilddraw{
 return golpe?.elemento??golpe?.fisico??(ambiente?"ambiente":"impacto");
}
export function motivoArmaDerrotaWilddraw(arma:ArmaFantasiaWilddraw,elementos:readonly Elemento[]=[]):MotivoDerrotaWilddraw{
 const impacto=perfilArmaWilddraw(arma).impacto;
 return elementos[0]??(impacto==="perfurante"?"perfuracao":impacto);
}
export function criarDerrotaVisualWilddraw(id:number,motivo:MotivoDerrotaWilddraw,dx=0,dy=0):DerrotaVisualWilddraw{
 const n=Math.hypot(dx,dy);
 return {id,motivo,dx:Number.isFinite(n)&&n>.001?dx/n:0,dy:Number.isFinite(n)&&n>.001?dy/n:0};
}
export function lerDerrotaVisualWilddraw(v:unknown):DerrotaVisualWilddraw|undefined{
 if(!v||typeof v!=="object")return;
 const d=v as Partial<DerrotaVisualWilddraw>;
 if(!Number.isSafeInteger(d.id)||d.id!<0||!motivoDerrotaWilddraw(d.motivo)||!Number.isFinite(d.dx)||!Number.isFinite(d.dy))return;
 return criarDerrotaVisualWilddraw(d.id!,d.motivo,d.dx,d.dy);
}

export type RegistroDerrotaWilddraw=DerrotaVisualWilddraw & {x:number;y:number;r:number;t:number};
type EventoDerrota={tipo:string;derrotaVisual?:unknown;dono?:number;x:number;y:number;r?:number};
type EstadoDerrota={bioma:string;andar:number;andarCenario?:number;passo:number;jogadores:readonly {id:number;hp:number}[];monstros:readonly {id:number}[]};
export function criarRegistroDerrotasWilddraw(){
 const mobs=new Map<number,RegistroDerrotaWilddraw>(),jogadores=new Map<number,RegistroDerrotaWilddraw>();
 let mapa="",passo=-1;
 function limpar(){mobs.clear();jogadores.clear();mapa="";passo=-1;}
 function sincronizar(e:EstadoDerrota,t:number){
  const atual=e.bioma+":"+String(e.andarCenario??e.andar);
  if(mapa!==atual||e.passo<passo)limpar();
  mapa=atual;passo=e.passo;
  for(const j of e.jogadores)if(j.hp>0)jogadores.delete(j.id);
  const vivos=new Set(e.monstros.map(m=>m.id));
  for(const [id,d] of mobs)if(t-d.t>2.6||vivos.has(id))mobs.delete(id);
 }
 function capturar(ev:EventoDerrota,t:number){
  if(ev.tipo!=="abate"&&ev.tipo!=="queda")return;
  const d=lerDerrotaVisualWilddraw(ev.derrotaVisual);
  if(!d||!Number.isFinite(ev.x)||!Number.isFinite(ev.y)||ev.tipo==="queda"&&(d.id!==ev.dono||d.id>7))return;
  const lista=ev.tipo==="abate"?mobs:jogadores;
  if(lista.has(d.id))return;
  if(lista.size>=(ev.tipo==="abate"?64:8))lista.delete(lista.keys().next().value!);
  lista.set(d.id,{...d,x:ev.x,y:ev.y,r:Number.isFinite(ev.r)?Math.max(.16,Math.min(2,ev.r!)):.33,t});
 }
 return {mobs,jogadores,sincronizar,capturar,limpar};
}
export type RegistroDerrotasWilddraw=ReturnType<typeof criarRegistroDerrotasWilddraw>;

export function poseDerrotaMobWilddraw(idade:number,base:number,motivo?:MotivoDerrotaWilddraw){
 const p=motivo?PERFIS_DERROTA_WILDDRAW[motivo]:undefined;
 const dur=Math.max(.12,Math.min(2.2,base*(p?.ritmo??1))),f=Math.max(0,idade/dur);
 const fase=Math.min(1,f),atraso=p?Math.max(0,p.preparo-.1)*.6:0;
 const u=Math.min(1,Math.max(0,(fase-atraso)/(1-atraso)));
 const arco=Math.sin(Math.PI*u),sumir=Math.max(.001,1-Math.max(0,f-1)/.23);
 return {fase:u,sumir,acabou:f>1.23,compressao:1-(p?.compressao??0)*arco,torcao:(p?.torcao??0)*arco};
}

/** Fallback utiliza formas simples coerentes com o mapa 2D, mas queda tem direcao e ritmo reais. */
export function pintarDerrota2dWilddraw(ctx:CanvasRenderingContext2D,d:RegistroDerrotaWilddraw,tempo:number,u:number,cor:string,jogador=false,altura=0){
 const p=PERFIS_DERROTA_WILDDRAW[d.motivo],q=poseDerrotaMobWilddraw(Math.max(0,tempo-d.t),jogador?1.05:.84,d.motivo);
 if(!jogador&&q.acabou)return;
 const f=q.fase,op=jogador?1:q.sumir;
 const r=d.r*u,angulo=Math.hypot(d.dx,d.dy)>.01?Math.atan2(d.dy,d.dx):0;
 ctx.save();ctx.translate(d.x*u,(d.y-altura)*u);ctx.rotate(angulo+q.torcao);ctx.globalAlpha=op;
 ctx.fillStyle="#18201a";ctx.beginPath();ctx.ellipse(0,r*.12,r*(1+.34*f),r*.45,0,0,Math.PI*2);ctx.fill();
 ctx.fillStyle=cor;ctx.strokeStyle=p.cor;ctx.lineWidth=Math.max(1,r*.07);
 ctx.beginPath();ctx.ellipse(0,0,r*(1+.35*f),r*(1-.50*f)*q.compressao,0,0,Math.PI*2);ctx.fill();ctx.stroke();
 if(jogador){ctx.fillStyle=p.cor;ctx.beginPath();ctx.ellipse(r*.78*f,-r*.12,r*.38,r*.36,0,0,Math.PI*2);ctx.fill();}
 if(f<.78){ctx.globalAlpha=op*(1-f);ctx.strokeStyle=p.cor;ctx.beginPath();ctx.ellipse(0,0,r*(1+f*.75),r*(.6+f*.24),0,0,Math.PI*2);ctx.stroke();}
 ctx.restore();
}
