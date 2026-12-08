import { useEffect, useRef, useState } from "react";
import { escolherRoteiroNpc, duracaoNpc, posicaoNpc, quadroNpc, type RoteiroNpc } from "@/react-app/utils/centralEquipe/npcs";

const arte = `${import.meta.env.BASE_URL}assets/team/bento-npc.png`;

export default function PersonagemEscritorio({ animar, nome, onCracha, onFora }: {
  animar: boolean; nome: string; onCracha: () => void; onFora: (fora: boolean) => void;
}) {
  const [carregou, setCarregou] = useState(false);
  const sessao = useRef<{ tempo: number; roteiro: RoteiroNpc } | null>(null);
  const [frame, setFrame] = useState(() => quadroNpc(escolherRoteiroNpc(.4), 0));
  const fora = frame.acao !== "sentado";

  useEffect(() => {
    const img = new Image();
    img.onload = () => setCarregou(true);
    img.src = arte;
    return () => { img.onload = null; };
  }, []);

  useEffect(() => {
    onFora(fora);
  }, [fora, onFora]);
  useEffect(() => () => onFora(false), [onFora]);

  useEffect(() => {
    if (!animar || !carregou) return;
    const estado = sessao.current ?? { tempo: 0, roteiro: escolherRoteiroNpc(Math.random()) };
    sessao.current = estado;
    let id = 0, amostra = 0, anterior = 0;
    const atualizar = (agora: number) => {
      const delta = anterior ? Math.min(agora - anterior, 80) : 0;
      anterior = agora;
      estado.tempo += delta;
      if (estado.tempo >= duracaoNpc(estado.roteiro)) {
        estado.roteiro = escolherRoteiroNpc(Math.random(), estado.roteiro.paradouro);
        estado.tempo = 0;
      }
      if (agora - amostra >= 32) {
        amostra = agora;
        setFrame(quadroNpc(estado.roteiro, estado.tempo));
      }
      id = requestAnimationFrame(atualizar);
    };
    id = requestAnimationFrame(atualizar);
    return () => cancelAnimationFrame(id);
  }, [animar, carregou]);

  if (!fora) return null;
  const pos = posicaoNpc(frame.ponto);
  const fala = frame.acao === "conversando" ? "Clara, pode dar uma olhada?" : "";
  return <>
    <button type="button" className="ce-npc" data-atras={frame.ponto.atras === true} data-acao={frame.acao}
      style={pos} aria-label={nome} aria-haspopup="dialog" onClick={onCracha}>
      <span aria-hidden="true" className="ce-npc-folha" style={{ backgroundImage: `url("${arte}")`,
        backgroundPosition: `${frame.quadro * 100 / 7}% ${frame.linha * 10}%` }} />
    </button>
    <span aria-hidden="true" className="ce-marcador-nome ce-npc-nome" style={pos}>{nome.split(" ")[0]}</span>
    {fala && <span aria-hidden="true" className="ce-balao ce-npc-fala" style={pos}>{fala}</span>}
  </>;
}
