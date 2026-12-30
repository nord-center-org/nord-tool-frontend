/** Coordenadas por metade da faixa inferior: 0 = borda externa, 100 = centro
 * para movimento; para os botoes 0 = centro, 100 = borda externa. */
export type OrientacaoToque = "retrato" | "paisagem";
export type AlvoToque = "movimento" | "a" | "b";
export type PosicaoToque = Readonly<{ x:number;y:number }>;
export type LayoutToque = Readonly<Record<AlvoToque,PosicaoToque>>;
export type LayoutsToque = Readonly<Record<OrientacaoToque,LayoutToque>>;
export type BaseAnalogicoToque = "fixa" | "dinamica" | "infinita";
const padrao:LayoutToque = Object.freeze({movimento:Object.freeze({x:4,y:100}),a:Object.freeze({x:96,y:18}),b:Object.freeze({x:30,y:94})});
const padraoPaisagem:LayoutToque=Object.freeze({...padrao,a:Object.freeze({x:96,y:12}),b:Object.freeze({x:74,y:92})});
export const LAYOUT_TOQUE_PADRAO:LayoutsToque=Object.freeze({retrato:padrao,paisagem:padraoPaisagem});
const alvos=["movimento","a","b"] as const;
const clamp=(n:number,min:number,max:number)=>Math.min(max,Math.max(min,n));
const pct=(v:unknown,p:number)=>typeof v==="number"&&Number.isFinite(v)?clamp(Math.round(v),0,100):p;
export function validarLayoutsToque(v:unknown):LayoutsToque{
 const raw=(v&&typeof v==="object"?v:{}) as Partial<Record<OrientacaoToque,unknown>>;
 function ler(o:OrientacaoToque):LayoutToque{
  const l=(raw[o]&&typeof raw[o]==="object"?raw[o]:{}) as Partial<Record<AlvoToque,PosicaoToque>>;
  const base=LAYOUT_TOQUE_PADRAO[o];
  return Object.fromEntries(alvos.map(k=>[k,{x:pct(l[k]?.x,base[k].x),y:pct(l[k]?.y,base[k].y)}])) as unknown as LayoutToque;
 }
 return {retrato:ler("retrato"),paisagem:ler("paisagem")};
}
export function moverLayoutToque(layout:LayoutToque,alvo:AlvoToque,pos:PosicaoToque):LayoutToque{
 return {...layout,[alvo]:{x:pct(pos.x,layout[alvo].x),y:pct(pos.y,layout[alvo].y)}};
}
export type GeometriaToque={centros:Record<AlvoToque,PosicaoToque>;diametros:Record<AlvoToque,number>};
const interpolar=(a:number,b:number,p:number)=>a+(b-a)*p/100;

/** Mantem controles dentro da faixa, cada grupo na propria metade e A/B sem
 * sobreposicao. Coordenadas fisicas sao espelhadas para canhotos. */
export function resolverLayoutToque(w:number,h:number,tam:number,l:LayoutToque,canhoto=false):GeometriaToque{
 w=Math.max(1,w);h=Math.max(1,h);
 const margem=Math.min(12,w*.025,h*.055);
 const metade=w/2;
 const d=Math.max(1,Math.min(tam,metade-2*margem,h-2*margem,w*.36));
 const b=Math.max(1,Math.min(d*.57,metade-2*margem,h-2*margem));
 const diametros={movimento:d,a:b,b};
 const centro=(alvo:AlvoToque,pos:PosicaoToque):PosicaoToque=>{
  const r=diametros[alvo]/2, inicio=alvo==="movimento"?0:metade, fim=inicio+metade;
  return {x:interpolar(inicio+margem+r,fim-margem-r,pos.x),y:interpolar(margem+r,h-margem-r,pos.y)};
 };
 const centros={movimento:centro("movimento",l.movimento),a:centro("a",l.a),b:centro("b",l.b)};
 const separacao=Math.hypot(centros.a.x-centros.b.x,centros.a.y-centros.b.y);
 // Resolve collision by choosing closest valid point to the requested B.
 // If a very narrow band leaves no valid position, reduce both face buttons.
 if(separacao<b+3){
  const desejado=centros.b;
  const opcoes=[0,25,50,75,100].flatMap(x=>[0,25,50,75,100].map(y=>centro("b",{x,y})))
   .filter(p=>Math.hypot(p.x-centros.a.x,p.y-centros.a.y)>=b+3)
   .sort((a,b)=>Math.hypot(a.x-desejado.x,a.y-desejado.y)-Math.hypot(b.x-desejado.x,b.y-desejado.y));
  if(opcoes.length)centros.b=opcoes[0];
  else{
   const pos=[{x:0,y:0},{x:100,y:100}].map(p=>centro("b",p));
   if(Math.hypot(pos[0].x-pos[1].x,pos[0].y-pos[1].y)<b+3){
    const novo=Math.max(1,Math.min(b,(metade-3*margem)/2,(h-2*margem)));
    diametros.a=diametros.b=novo;
   }
   centros.a=centro("a",{x:100,y:0});centros.b=centro("b",{x:0,y:100});
  }
 }
 if(canhoto)for(const k of alvos)centros[k]={...centros[k],x:w-centros[k].x};
 return {centros,diametros};
}
/** Converte arrasto na previa para a coordenada logica de cada metade. */
export function posicaoLayoutToque(x:number,y:number,w:number,h:number,alvo:AlvoToque,canhoto:boolean):PosicaoToque{
 const px=canhoto?w-x:x, metade=w/2;
 const local=alvo==="movimento"?px:px-metade;
 return {x:clamp(Math.round(local/Math.max(1,metade)*100),0,100),y:clamp(Math.round(y/Math.max(1,h)*100),0,100)};
}

/** Fixo usa centro configurado; dinamico nasce no primeiro toque; infinito
 * segue arrastos longos sem retornar involuntariamente ao centro anterior. */
export function atualizarOrigemToque(base:BaseAnalogicoToque,origem:PosicaoToque,atual:PosicaoToque,limite:number){
 let dx=atual.x-origem.x,dy=atual.y-origem.y;
 const d=Math.hypot(dx,dy);
 let centro=origem;
 if(base==="infinita"&&d>limite&&limite>0){
  centro={x:atual.x-dx*limite/d,y:atual.y-dy*limite/d};
  dx=atual.x-centro.x;dy=atual.y-centro.y;
 }
 const escala=d>limite&&d>0&&base!=="infinita"?limite/d:1;
 return {origem:centro,dx,dy,pinoX:dx*escala,pinoY:dy*escala};
}
