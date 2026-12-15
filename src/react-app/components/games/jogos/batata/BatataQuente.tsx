import { nomeJogo } from "@/react-app/utils/games/catalogo";
import { useCallback, type ComponentProps } from "react";
import MolduraPartida, { type VagaJogo } from "../../comum/MolduraPartida";
import { criarMotorBatata } from "./motorBatata";

type Comum = Omit<ComponentProps<typeof MolduraPartida>, "titulo"|"modoRotulo"|"detalhe"|"botoes"|"ajudaTeclado"|"criarMotor"|"vagas"|"textosSolo"|"bpm">;

/** Hot Potato: eliminação por pavio, proteção antidevolução e dash. */
export default function BatataQuente({ vagas, ...resto }: Comum & { vagas: VagaJogo[] }) {
  const criarMotor = useCallback<ComponentProps<typeof MolduraPartida>["criarMotor"]>(
    (caixa, ganchos) => criarMotorBatata(caixa, vagas, ganchos), [vagas]);
  return <MolduraPartida {...resto} vagas={vagas} criarMotor={criarMotor} bpm={120}
    titulo={nomeJogo("batata")} modoRotulo="Sobrevivência" detalhe="90 segundos · passe a bomba no contato · dash recarrega em 2 s"
    botoes={{a:"Dash",b:"—"}} ajudaTeclado="Setas/WASD: mover · Espaço/Z: dash · encoste em alguém para passar a bomba · Esc pausa"
    textosSolo={{venceu:"Último sobrevivente!",perdeu:"O tempo acabou"}} />;
}
