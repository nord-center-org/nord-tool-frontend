import type {LeituraGamepad} from "./configControles.ts";

export type FonteEntrada="teclado"|"toque"|"gamepad";
const ativo=(p:LeituraGamepad|null)=>!!p&&(!!p.direcao||p.a||p.b||p.pausa);
const mudou=(a:LeituraGamepad|null,b:LeituraGamepad)=>!a||a.direcao!==b.direcao||a.a!==b.a||a.b!==b.b||a.pausa!==b.pausa||
 Math.abs((a.eixoX??0)-(b.eixoX??0))>.08||Math.abs((a.eixoY??0)-(b.eixoY??0))>.08;

/** Identifica a última entrada intencional da vaga local. Conectar um pad
 * neutro não esconde toque; uma tecla/eixo mantido não rouba a fonte do dedo. */
export class AlternadorFonteEntrada{
 private atual:FonteEntrada;
 private retorno:Exclude<FonteEntrada,"gamepad">;
 private indice:number|null=null;
 private anterior:LeituraGamepad|null=null;
 private ouvintes=new Set<(f:FonteEntrada)=>void>();
 constructor(inicial:Exclude<FonteEntrada,"gamepad">="teclado"){this.atual=inicial;this.retorno=inicial;}
 get fonte(){return this.atual;}
 observar(f:(fonte:FonteEntrada)=>void){this.ouvintes.add(f);f(this.atual);return()=>{this.ouvintes.delete(f);};}
 private mudar(f:FonteEntrada){if(f===this.atual)return;this.atual=f;this.ouvintes.forEach(cb=>cb(f));}
 toque(){this.retorno="toque";this.mudar("toque");}
 teclado(){this.retorno="teclado";this.mudar("teclado");}
 pad(indice:number|null,p:LeituraGamepad|null,toquePressionado=false){
  const trocou=this.indice!==indice;
  const anterior=trocou?null:this.anterior;
  if((trocou||!p)&&this.atual==="gamepad")this.mudar(this.retorno);
  this.indice=indice;this.anterior=p;
  if(indice!==null&&p&&ativo(p)&&mudou(anterior,p)&&!toquePressionado)this.mudar("gamepad");
 }
 desconectar(indice:number){if(this.indice===indice){this.indice=null;this.anterior=null;if(this.atual==="gamepad")this.mudar(this.retorno);}}
}
