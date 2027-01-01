import { nomeJogo } from "@/react-app/utils/games/catalogo";
import {useCallback,type ComponentProps} from "react";
import MolduraPartida,{type VagaJogo} from "../../comum/MolduraPartida";
import {criarMotorArkanoid} from "./motorArkanoid";
import type {ModoArkanoid} from "@/react-app/utils/games/arkanoid";
type Comum=Omit<ComponentProps<typeof MolduraPartida>,"titulo"|"modoRotulo"|"detalhe"|"botoes"|"ajudaTeclado"|"criarMotor"|"vagas"|"textosSolo"|"bpm">;
export default function ArkanoidDuel({vagas,modo,telaPrincipal=false,...resto}:Comum&{vagas:VagaJogo[];modo:ModoArkanoid;telaPrincipal?:boolean}){const criarMotor=useCallback<ComponentProps<typeof MolduraPartida>["criarMotor"]>((caixa,g)=>criarMotorArkanoid(caixa,vagas,modo,g,telaPrincipal),[vagas,modo,telaPrincipal]);return <MolduraPartida {...resto} vagas={vagas} criarMotor={criarMotor} bpm={0} titulo={nomeJogo("arkanoid")} modoRotulo={modo==="muralha"?"Muralha Coop":modo==="copa"?"Copa":"Duelo"} detalhe="120 segundos · rebata a esfera · limpe blocos e preserve suas vidas" botoes={{a:"Lançar",b:"—"}} ajudaTeclado="←/→ ou A/D: mover a barra · Espaço/Z: lançar a esfera · Esc/P: pausa" textosSolo={{venceu:"Formação limpa!",perdeu:"Sem esferas"}}/>}
