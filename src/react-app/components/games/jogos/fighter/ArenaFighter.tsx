import { nomeJogo } from "@/react-app/utils/games/catalogo";
import {useCallback,type ComponentProps} from "react";
import MolduraPartida,{type VagaJogo} from "../../comum/MolduraPartida";
import {criarMotorFight} from "./MotorFight";
import type {ArenaFight,ModoFight} from "@/react-app/utils/games/arenaFighter";
type Comum=Omit<ComponentProps<typeof MolduraPartida>,"titulo"|"modoRotulo"|"detalhe"|"botoes"|"ajudaTeclado"|"criarMotor"|"vagas"|"textosSolo"|"bpm">;
export default function ArenaFighter({vagas,modo,arena,...resto}:Comum&{vagas:VagaJogo[];modo:ModoFight;arena:ArenaFight}){const criarMotor=useCallback<ComponentProps<typeof MolduraPartida>["criarMotor"]>((c,g)=>criarMotorFight(c,vagas,modo,arena,g),[vagas,modo,arena]);return <MolduraPartida {...resto} vagas={vagas} criarMotor={criarMotor} bpm={140} titulo={nomeJogo("fighter")} modoRotulo={modo==="copa"?"Copa (99 s)":"Versus"} detalhe={arena==="vulcao"?"Arenas da Caldeira":arena==="glaciar"?"Arenas do Glaciar":"Arenas da Forja"} botoes={{a:"Ataque",b:"Especial / Forma Suprema"}} ajudaTeclado="←/→: mover · ↑: pular · ↓: fast fall · Z/Space: combo · X/Shift: especial ou transformação · Esc/P: pausa" textosSolo={{venceu:"Campeão da arena!",perdeu:"Tente novamente"}}/>}
