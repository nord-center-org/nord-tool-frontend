import { nomeJogo } from "@/react-app/utils/games/catalogo";
import { useCallback, type ComponentProps } from "react";
import MolduraPartida, { type VagaJogo } from "../../comum/MolduraPartida";
import { criarMotorTruco } from "./motorTruco";
import type { VarianteTruco } from "@/react-app/utils/games/truco";

type PropsComuns = Omit<ComponentProps<typeof MolduraPartida>,
  "titulo" | "modoRotulo" | "detalhe" | "botoes" | "ajudaTeclado" | "criarMotor" | "vagas" | "textosSolo" | "bpm">;

const ROTULO: Record<VarianteTruco | "rapido", string> = { paulista: "Paulista", mineiro: "Mineiro", rapido: "Corrida a 6 tentos" };

/** Truco Nord: vaza de três cartas e blefe em 1v1 ou duplas, com a mão privada no celular. */
export default function VazaBlefe({ vagas, modo, tema, ...resto }: PropsComuns & { vagas: VagaJogo[]; modo: VarianteTruco | "rapido"; tema?: string }) {
  const criarMotor = useCallback<ComponentProps<typeof MolduraPartida>["criarMotor"]>(
    (caixa, ganchos) => criarMotorTruco(caixa, vagas, modo, ganchos, tema), [vagas, modo, tema]);
  return (
    <MolduraPartida {...resto} vagas={vagas} criarMotor={criarMotor} bpm={0}
      titulo={nomeJogo("truco")} modoRotulo={"Truco " + ROTULO[modo]}
      detalhe={modo === "rapido" ? "Paulista · partida rápida até seis tentos" : modo === "paulista" ? "Manilha definida pela vira · alvo de 12 tentos" : "Manilhas fixas · mão inicial de 2 tentos"}
      botoes={{ a: "Jogar / aceitar", b: "Truco / correr" }}
      ajudaTeclado="←/→ escolhe a carta · Espaço/Z joga ou aceita · X/Shift pede Truco ou corre · ↓ corre durante a aposta · Esc/P pausa"
      textosSolo={{ venceu: "🏆 Você venceu a partida", perdeu: "A dupla adversária levou a melhor" }} />
  );
}
