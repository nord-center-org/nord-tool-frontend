import { nomeJogo } from "@/react-app/utils/games/catalogo";
import { useCallback, type ComponentProps } from "react";
import MolduraPartida, { type VagaJogo } from "../../comum/MolduraPartida";
import { criarMotorDomino } from "./motorDomino";

type PropsComuns = Omit<ComponentProps<typeof MolduraPartida>,
  "titulo" | "modoRotulo" | "detalhe" | "botoes" | "ajudaTeclado" | "criarMotor" | "vagas" | "textosSolo" | "bpm">;

/** Mesa de dominó original: compra do monte, encaixe nas extremidades e duplas cruzadas. */
export default function MesaDomino({ vagas, modo, tema, ...resto }: PropsComuns & { vagas: VagaJogo[]; modo: "individual" | "duplas" | "rapido"; tema?:string }) {
  const criarMotor = useCallback<ComponentProps<typeof MolduraPartida>["criarMotor"]>(
    (caixa, ganchos) => criarMotorDomino(caixa, vagas, modo, ganchos,tema), [vagas, modo,tema]);
  const nomeModo = modo === "duplas" ? "Duplas" : modo === "rapido" ? "Corrida até 50" : "Individual";
  return (
    <MolduraPartida {...resto} vagas={vagas} criarMotor={criarMotor} bpm={0} controlesNaMesa
      titulo={nomeJogo("domino")} modoRotulo={nomeModo}
      detalhe="Duplo-seis · vence quem fechar a mão ou tiver menos pontos quando a mesa trancar"
      botoes={{ a: "Encaixar", b: "Comprar / passar" }}
      ajudaTeclado="←/→ escolhe peça · ↑/↓ troca a ponta · Espaço/Z encaixa · X/Shift compra, passa ou troca a ponta · Esc/P pausa"
      textosSolo={{ venceu: "🏆 Você venceu a mesa", perdeu: "A mesa ficou com a dupla rival" }} />
  );
}
