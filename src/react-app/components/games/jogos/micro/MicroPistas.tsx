import { nomeJogo } from "@/react-app/utils/games/catalogo";
import { useCallback, useEffect, useRef, type ComponentProps } from "react";
import MolduraPartida, { type VagaJogo } from "../../comum/MolduraPartida";
import { criarMotorMicro } from "./MotorMicro";
import { PISTAS_MICRO, type ModoMicro, type PistaMicro } from "@/react-app/utils/games/microCorrida";

type Comum = Omit<ComponentProps<typeof MolduraPartida>, "titulo" | "modoRotulo" | "detalhe" | "botoes" | "ajudaTeclado" | "criarMotor" | "vagas" | "textosSolo" | "bpm">;

export default function MicroPistas({ vagas, modo, pista, aoResultado, ...resto }: Comum & {
  vagas: VagaJogo[]; modo: ModoMicro; pista: PistaMicro; aoResultado?: (ids: number[]) => void;
}) {
  const resultado = useRef(aoResultado);
  useEffect(() => { resultado.current = aoResultado; }, [aoResultado]);
  const criarMotor = useCallback<ComponentProps<typeof MolduraPartida>["criarMotor"]>(
    (canvas, game) => criarMotorMicro(canvas, vagas, modo, pista, game, true, undefined, ids => resultado.current?.(ids)),
    [vagas, modo, pista],
  );
  return <MolduraPartida {...resto} vagas={vagas} perfilEntrada="corrida" telaLimpa criarMotor={criarMotor} bpm={0} titulo={nomeJogo("micro")}
    modoRotulo={modo === "copa" ? "Copa contra o relógio (90 s)" : "Corrida de 3 voltas"}
    detalhe={PISTAS_MICRO[pista].nome}
    botoes={{ a: "Turbo", b: "Freio" }} ajudaTeclado="↑ acelera · ↓/X freia · ←/→ dirige · Espaço/Z: turbo · LT/RT: freio/acelera · Esc/P: pausa"
    textosSolo={{ venceu: "Corrida concluída!", perdeu: "Tente outra volta" }} />;
}
