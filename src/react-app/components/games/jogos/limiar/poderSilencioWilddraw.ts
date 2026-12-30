/** Círculo Silente: relógio de bruma de 3,2 unidades, marcas lentas
 * em volta do alcance e anéis frios nos mobs realmente sob o efeito. */
export const PODER_SILENCIO=1024;
export const RAIO_SILENCIO=3.2;
export const CORES_SILENCIO={aro:"#7186b2",marca:"#acc5e6",bruma:"#a0b5d8"} as const;
export function poseSilencio(t:number){
 return {raio:RAIO_SILENCIO,marcas:Array.from({length:12},(_,i)=>({a:i*Math.PI/6-t*.08,tam:i%3===0?.14:.085,z:.06+.03*Math.sin(t*.7+i)})),bruma:Array.from({length:6},(_,i)=>({a:i*Math.PI/3-t*.18,r:2.38+.22*Math.sin(t*.8+i),tam:.08+.02*Math.sin(t+i)}))};
}
export function alvoSilenciado(m:{x:number;y:number;frio:number},js:readonly {x:number;y:number;hp:number;cartas:readonly string[];visualPassivo?:number}[],passo:number){
 if(m.frio>passo)return false;let menor=Infinity,alvo:typeof js[number]|undefined;
 for(const j of js){if(j.hp<=0)continue;const d=Math.hypot(m.x-j.x,m.y-j.y);if(d<menor){menor=d;alvo=j;}}
 return !!alvo&&menor<RAIO_SILENCIO&&((alvo.visualPassivo??(alvo.cartas.includes("silencio")?PODER_SILENCIO:0))&PODER_SILENCIO)!==0;
}
