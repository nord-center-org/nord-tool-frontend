import { nomeJogo } from "@/react-app/utils/games/catalogo";
import { useCallback, type ComponentProps } from "react";
import MolduraPartida, { type VagaJogo } from "../../comum/MolduraPartida";
import { META_ONDAS, META_ONDAS_SOLO, type ModoHorda } from "@/react-app/utils/games/horda";
import { CENARIOS_HORDA, criarMotorHorda, type CenarioHorda } from "./motorHorda";

type Comum = Omit<ComponentProps<typeof MolduraPartida>, "titulo" | "modoRotulo" | "detalhe" | "botoes" | "ajudaTeclado" | "criarMotor" | "vagas" | "textosSolo" | "bpm">;

const ROTULOS: Record<ModoHorda, string> = { ondas: "Ondas", resgate: "Resgate", chefe: "Chefão", infinito: "Infinito" };

/** Call of zombie: sobrevivência cooperativa de 1 a 8, com primeira pessoa 3D e mapa tático. */
export default function HordaZumbi({ vagas, modo, cenario, ...resto }: Comum & { vagas: VagaJogo[]; modo: ModoHorda; cenario: CenarioHorda }) {
  const solo = vagas.length === 1;
  const criarMotor = useCallback<ComponentProps<typeof MolduraPartida>["criarMotor"]>(
    (caixa, ganchos) => criarMotorHorda(caixa, vagas, modo, cenario, ganchos), [vagas, modo, cenario]);
  const regra = modo === "ondas" ? `sobreviva a ${solo ? META_ONDAS_SOLO : META_ONDAS} ondas` : modo === "resgate" ? "leve os 3 sobreviventes ao centro da casa" : modo === "infinito" ? "ondas sem limite; um colosso a cada 5" : "3 ondas e o chefão";
  return (
    <MolduraPartida {...resto} vagas={vagas} criarMotor={criarMotor} bpm={92}
      titulo={nomeJogo("horda")} modoRotulo={ROTULOS[modo]}
      detalhe={`${CENARIOS_HORDA[cenario].nome} · ${regra} · juntos`}
      botoes={{ a: "Pulso", b: "Usar" }}
      ajudaTeclado="WASD/setas: mover · mouse ou Q/E e I/K: mirar · clique/Z: pulso · R: recarregar · Shift: correr · X: interagir · M: mapa tático. No toque, arraste na arena e use os controles da tela."
      textosSolo={{ venceu: "🧟 Você sobreviveu à horda!", perdeu: "A horda venceu…" }} />
  );
}
