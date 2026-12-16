import { useCallback, type ComponentProps } from "react";
import MolduraPartida, { type VagaJogo } from "../../comum/MolduraPartida";
import { criarMotorRun } from "./MotorRun";
import { ROTULOS_RUN, type FaseRun, type ModoRun } from "@/react-app/utils/games/runGun";

type Comum = Omit<ComponentProps<typeof MolduraPartida>, "titulo"|"modoRotulo"|"detalhe"|"botoes"|"ajudaTeclado"|"criarMotor"|"vagas"|"textosSolo"|"bpm">;
export default function RunGun({ vagas, modo, faseRun, ...resto }: Comum & { vagas: VagaJogo[]; modo: ModoRun; faseRun: FaseRun }) {
  const criarMotor = useCallback<ComponentProps<typeof MolduraPartida>["criarMotor"]>((c,g) => criarMotorRun(c,vagas,modo,faseRun,g), [vagas,modo,faseRun]);
  return <MolduraPartida {...resto} vagas={vagas} criarMotor={criarMotor} bpm={128} titulo="1945"
    modoRotulo={modo === "copa" ? "Copa aérea (120 s)" : "Campanha aérea (240 s)"}
    detalhe={ROTULOS_RUN[faseRun] + " · Esquadrão pronto para decolar"} botoes={{a:"Disparar",b:"Pulso"}}
    ajudaTeclado="Setas/WASD: pilotar · Espaço/Z: disparar · X: pulso · Esc/P: pausa"
    textosSolo={{venceu:"Missão concluída!",perdeu:"Esquadrão abatido"}} />;
}
