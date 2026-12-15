import { nomeJogo } from "@/react-app/utils/games/catalogo";
import {useCallback,type ComponentProps} from "react";
import MolduraPartida,{type VagaJogo} from "../../comum/MolduraPartida";
import {criarMotorParkour} from "./MotorParkour";
import type {CursoParkour,ModoParkour} from "@/react-app/utils/games/parkour";
type Comum=Omit<ComponentProps<typeof MolduraPartida>,"titulo"|"modoRotulo"|"detalhe"|"botoes"|"ajudaTeclado"|"criarMotor"|"vagas"|"textosSolo"|"bpm">;
export default function ParkourPrecision({vagas,modo,curso,...resto}:Comum&{vagas:VagaJogo[];modo:ModoParkour;curso:CursoParkour}){const criarMotor=useCallback<ComponentProps<typeof MolduraPartida>["criarMotor"]>((c,g)=>criarMotorParkour(c,vagas,modo,curso,g),[vagas,modo,curso]);return <MolduraPartida {...resto} vagas={vagas} criarMotor={criarMotor} bpm={132} titulo={nomeJogo("parkour")} modoRotulo={modo==="copa"?"Copa (120 s)":modo==="coop"?"Corrida Coop":"Corrida"} detalhe="Salte, use o dash aéreo e chegue ao final com o melhor tempo" botoes={{a:"Pulo",b:"Dash"}} ajudaTeclado="←/→: correr · Espaço/Z/↑: pular · X/Shift: dash · Esc/P: pausa" textosSolo={{venceu:"Percurso concluído!",perdeu:"O tempo acabou"}}/>}
