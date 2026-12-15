import { nomeJogo } from "@/react-app/utils/games/catalogo";
import {useCallback,type ComponentProps} from "react";
import MolduraPartida,{type VagaJogo} from "../../comum/MolduraPartida";
import {criarMotorFutebol} from "./MotorFutebol";
import type {CampoFut,ModoFut} from "@/react-app/utils/games/futebolArcade";
type Comum=Omit<ComponentProps<typeof MolduraPartida>,"titulo"|"modoRotulo"|"detalhe"|"botoes"|"ajudaTeclado"|"criarMotor"|"vagas"|"textosSolo"|"bpm">;
export default function FutebolArcade({vagas,modo,campo,...resto}:Comum&{vagas:VagaJogo[];modo:ModoFut;campo:CampoFut}){const criarMotor=useCallback<ComponentProps<typeof MolduraPartida>["criarMotor"]>((c,g)=>criarMotorFutebol(c,vagas,modo,campo,g),[vagas,modo,campo]);return <MolduraPartida {...resto} vagas={vagas} criarMotor={criarMotor} bpm={118} titulo={nomeJogo("futebol")} modoRotulo={modo==="copa"?"Copa (120 s)":modo==="coop"?"Time Coop":"Partida"} detalhe={campo==="gramado"?"Gramado Clássico":campo==="society"?"Society com Tabelas":"Arena de Praia"} botoes={{a:"Chute / Passe",b:"Carrinho"}} ajudaTeclado="Setas/WASD: mover e mirar · segure A para carregar e solte para chutar · B: carrinho · Esc/P: pausa" textosSolo={{venceu:"Vitória!",perdeu:"Fim de jogo"}}/>}
