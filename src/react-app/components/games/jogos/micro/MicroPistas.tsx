import {useCallback,type ComponentProps} from "react";
import MolduraPartida,{type VagaJogo} from "../../comum/MolduraPartida";
import {criarMotorMicro} from "./motorMicro";
import type {ModoMicro,PistaMicro} from "@/react-app/utils/games/microCorrida";
type Comum=Omit<ComponentProps<typeof MolduraPartida>,"titulo"|"modoRotulo"|"detalhe"|"botoes"|"ajudaTeclado"|"criarMotor"|"vagas"|"textosSolo"|"bpm">;
export default function MicroPistas({vagas,modo,pista,...resto}:Comum&{vagas:VagaJogo[];modo:ModoMicro;pista:PistaMicro}){const criarMotor=useCallback<ComponentProps<typeof MolduraPartida>["criarMotor"]>((c,g)=>criarMotorMicro(c,vagas,modo,pista,g),[vagas,modo,pista]);return <MolduraPartida {...resto} vagas={vagas} criarMotor={criarMotor} bpm={0} titulo="Micro-Pistas" modoRotulo={modo==="copa"?"Copa (90 s)":modo==="eliminacao"?"Eliminação":"Corrida de 3 voltas"} detalhe={pista==="oficina"?"Bancada da Oficina":pista==="cafe"?"Mesa do Café":"Circuito de Brinquedo"} botoes={{a:"Turbo",b:"Freio"}} ajudaTeclado="↑ acelera · ↓ freia · ←/→ dirige · Espaço/Z: turbo · Esc/P: pausa" textosSolo={{venceu:"Corrida concluída!",perdeu:"Tente outra volta"}}/>}
