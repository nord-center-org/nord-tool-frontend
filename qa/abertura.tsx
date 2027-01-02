/**
 * Laboratório da abertura da Copa (lobby → roleta → vinheta) sem login.
 * ?pads=N simula N gamepads conectados (índices 0..N-1). Estado em window.__aberturaQA.
 */
import { useState } from "react";
import { createRoot } from "react-dom/client";
import { AberturaCopa, VinhetaCopa, type VagaAbertura } from "../src/react-app/components/games/central/AberturaCopa";
import { JOGOS_DA_VITRINE } from "../src/react-app/utils/games/catalogo";
import { MODOS_COPA_RAPIDA } from "../src/react-app/utils/games/registroJogos";
import { sortearCopa } from "../src/react-app/utils/games/copa";
import { p1UsaGamepad } from "../src/react-app/components/games/entrada/entrada";
import "../src/react-app/index.css";

declare global { interface Window { __aberturaQA?: { etapa: string; ordem?: string[]; vinhetas: number } } }

const q = new URLSearchParams(location.search);
const nPads = Math.max(0, Math.min(4, Number(q.get("pads") ?? 0)));
const pads = Array.from({ length: nPads }, (_, i) => ({ indice: i, nome: `Controle virtual ${i + 1}` }));
const JOGOS = JOGOS_DA_VITRINE.filter(j => j.disponivel && !!MODOS_COPA_RAPIDA[j.id]);
window.__aberturaQA = { etapa: "lobby", vinhetas: 0 };

function App() {
  const [padsJogando, setPadsJogando] = useState<number[]>([]);
  const [ordem, setOrdem] = useState<string[] | null>(null);
  const [rodada, setRodada] = useState(0);
  if (ordem && rodada < ordem.length) {
    const id = ordem[rodada];
    return <VinhetaCopa key={rodada} numero={rodada + 1} rodadas={ordem.length} id={id} nome={JOGOS.find(j => j.id === id)?.nome ?? id}
      onFim={() => { window.__aberturaQA!.vinhetas++; setRodada(r => r + 1); }} />;
  }
  if (ordem) { window.__aberturaQA!.etapa = "fim"; return <p className="p-8 text-white">Fim: {ordem.join(", ")}</p>; }
  const vagas: VagaAbertura[] = [{ nome: "Você", tipo: "voce" }];
  padsJogando.filter(i => !(p1UsaGamepad() && i === pads[0]?.indice)).forEach(i => vagas.push({ nome: `Controle ${i + 1}`, tipo: "pad" }));
  while (vagas.length < 3) vagas.push({ nome: `Bot ${vagas.length}`, tipo: "bot" });
  return <AberturaCopa jogos={JOGOS} rodadas={5} vagas={vagas} pads={pads} padsJogando={padsJogando}
    alternarPad={(i, entrar) => setPadsJogando(a => entrar ? (a.includes(i) ? a : [...a, i]) : a.filter(x => x !== i))}
    pularLobby={false} sortear={() => sortearCopa(JOGOS.map(j => j.id), 5)}
    onComecar={o => { window.__aberturaQA!.etapa = "vinheta"; window.__aberturaQA!.ordem = o; setOrdem(o); }}
    onCancelar={() => { window.__aberturaQA!.etapa = "cancelado"; }} />;
}
createRoot(document.getElementById("root")!).render(<App />);
