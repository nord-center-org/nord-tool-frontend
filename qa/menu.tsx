/**
 * Laboratório do menu de entrada de um jogo, sem login. ?jogo=kart (padrão).
 */
import { createRoot } from "react-dom/client";
import MenuArcade from "../src/react-app/components/games/central/MenuArcade";
import { CAPAS_JOGOS } from "../src/react-app/utils/games/capasJogos";
import "../src/react-app/index.css";

const jogo = new URLSearchParams(location.search).get("jogo") ?? "kart";
const capa = (CAPAS_JOGOS as Record<string, string>)[jogo];
createRoot(document.getElementById("root")!).render(
  <MenuArcade nome={jogo === "kart" ? "Nord Kart" : jogo} jogoId={jogo}
    arte={capa ? <img src={capa} alt="" style={{ width: "100%", height: "100%", objectFit: "cover" }} /> : null}
    opcoes={<p>Opções</p>} online={null} salas={<p>Salas</p>}
    voltar={() => {}} abrirOnline={() => {}} cancelarOnline={() => {}} />,
);
