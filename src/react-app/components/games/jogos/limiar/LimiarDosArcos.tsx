import { nomeJogo } from "@/react-app/utils/games/catalogo";
import { useCallback,type ComponentProps } from "react";
import MolduraPartida from "../../comum/MolduraPartida";
import type { BiomaLimiar,ModoLimiar } from "@/react-app/utils/games/limiar";
import { PALETA_LIMIAR } from "./CenaLimiar";
import { criarMotorLimiar } from "./motorLimiar";
type Props=Omit<ComponentProps<typeof MolduraPartida>,"titulo"|"modoRotulo"|"detalhe"|"botoes"|"ajudaTeclado"|"criarMotor"|"textosSolo"> & { modo:ModoLimiar; bioma:BiomaLimiar };
const MODOS:Record<ModoLimiar,string>={expedicao:"Expedição",surto:"Surto",selo:"Selo",arena:"Arena"};
export default function LimiarDosArcos({modo,bioma,vagas,...resto}:Props){
  const m=useCallback<ComponentProps<typeof MolduraPartida>["criarMotor"]>((c,g)=>criarMotorLimiar(c,vagas,modo,bioma,g),[vagas,modo,bioma]);
  return <MolduraPartida {...resto} vagas={vagas} criarMotor={m} titulo={nomeJogo("limiar")} modoRotulo={MODOS[modo]} detalhe={PALETA_LIMIAR[bioma].nome+" · RECOMP"}
    botoes={{a:"Escolher",b:"Alternar / Esquivar"}} ajudaTeclado="WASD, setas, analógico ou toque para andar. Ataque automático. Z ou Espaço confirma a carta; X alterna ou esquiva. Fique perto de um aliado caído para levantá-lo. Esc abre a pausa."
    textosSolo={{venceu:"Você atravessou o Limiar!",perdeu:"O jardim ficou em silêncio."}} bpm={110} umaRodada cooperativoContinuo={modo!=="arena"} />;
}
