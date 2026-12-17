import { useCallback, type ComponentProps } from "react";
import MolduraPartida, { type VagaJogo } from "../../comum/MolduraPartida";
import { criarMotorRun } from "./MotorRun";
import { ROTULOS_RUN, NAVES_RUN, type FaseRun, type ModoRun, type NaveTipoRun } from "@/react-app/utils/games/runGun";

type Comum = Omit<ComponentProps<typeof MolduraPartida>, "titulo"|"modoRotulo"|"detalhe"|"botoes"|"ajudaTeclado"|"criarMotor"|"vagas"|"textosSolo"|"bpm">;
export default function RunGun({ vagas, modo, faseRun, nave, ...resto }: Comum & { vagas: VagaJogo[]; modo: ModoRun; faseRun: FaseRun; nave?: NaveTipoRun }) {
  const criarMotor = useCallback<ComponentProps<typeof MolduraPartida>["criarMotor"]>((c,g) => criarMotorRun(c,vagas,modo,faseRun,g,nave), [vagas,modo,faseRun,nave]);
  return <MolduraPartida {...resto} vagas={vagas} criarMotor={criarMotor} bpm={128} titulo="1945"
    modoRotulo={modo === "copa" ? "Copa aérea (120 s)" : "Campanha aérea (240 s)"}
    detalhe={ROTULOS_RUN[faseRun] + " · Esquadrão pronto para decolar"} botoes={{a:"Disparar",b:NAVES_RUN[nave ?? "falcao"].especial}}
    ajudaTeclado="Setas/WASD: pilotar · Espaço/Z: disparar · X: especial · Esc/P: pausa"
    textosSolo={{venceu:"Missão concluída!",perdeu:"Esquadrão abatido"}} />;
}
