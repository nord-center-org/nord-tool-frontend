export type ModalidadeEntrada = "gamepad" | "touch" | "desktop";
export interface EstadoEntradaAtiva { modo:ModalidadeEntrada; ultimaSemPad:"touch"|"desktop"; pads:number }
export function entradaInicial(touch:boolean,pads:number):EstadoEntradaAtiva {
  const anterior=touch?"touch":"desktop";
  return {modo:pads>0?"gamepad":anterior,ultimaSemPad:anterior,pads:Math.max(0,pads)};
}
export type EventoEntrada = {tipo:"pad-conexao";quantidade:number}|{tipo:"pad-acao"}|{tipo:"touch"|"desktop"};
/** Hot-swap por evento/entrada realmente ativa, sem reiniciar sessão. */
export function transicaoEntrada(e:EstadoEntradaAtiva,evento:EventoEntrada):EstadoEntradaAtiva {
  if(evento.tipo==="pad-conexao"){
    const pads=Math.max(0,evento.quantidade);
    return { ...e,pads,modo:pads>e.pads?"gamepad":pads===0&&e.modo==="gamepad"?e.ultimaSemPad:e.modo };
  }
  if(evento.tipo==="pad-acao")return e.pads>0?{...e,modo:"gamepad"}:e;
  return {...e,modo:evento.tipo,ultimaSemPad:evento.tipo};
}
let estado:EstadoEntradaAtiva|null=null;
const ouvintes=new Set<()=>void>();
export const entradaAtual=()=>estado?.modo??null;
export function iniciarEntrada(touch:boolean,pads:number){
  estado=entradaInicial(touch,pads);publicar();
}
export function registrarEntrada(ev:EventoEntrada){
  if(!estado)return;
  const depois=transicaoEntrada(estado,ev);
  if(depois.modo===estado.modo&&depois.pads===estado.pads&&depois.ultimaSemPad===estado.ultimaSemPad)return;
  estado=depois;publicar();
}
function publicar(){
  if(typeof document!=="undefined"&&estado)document.documentElement.dataset.nordEntrada=estado.modo;
  ouvintes.forEach(f=>f());
}
export function assinarEntrada(f:()=>void){ouvintes.add(f);return()=>ouvintes.delete(f);}
