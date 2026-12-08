import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { useNavigate } from "react-router";

import GatoPixel from "@/react-app/components/davi/GatoPixel";
import { PELAGENS } from "@/react-app/utils/daviJob/sprites";
import { EVENTO_DAVI, criarDetectorPalavra, ehCampoDeTexto } from "@/react-app/utils/segredo";
import "./GatinhoSecreto.css";

const VARIANTES = PELAGENS.map(p => p.id);
const PARADO = { pose: "parado", cauda: 0 } as const;
const PASSO = { pose: "passo", cauda: 1 } as const;
type Visita = { chave: number; variante: string; chegou: boolean };

/** Easter egg: digitar "davi" (fora de campos de texto) ou disparar EVENTO_DAVI faz um gatinho atravessar a tela. */
export default function GatinhoSecreto() {
  const navigate = useNavigate();
  const contador = useRef(0);
  const [visita, setVisita] = useState<Visita | null>(null);

  useEffect(() => {
    const aparecer = () => {
      const chave = ++contador.current;
      setVisita({ chave, variante: VARIANTES[Math.floor(Math.random() * VARIANTES.length)], chegou: false });
    };
    const detectar = criarDetectorPalavra("davi");
    const aoTeclar = (e: KeyboardEvent) => {
      if (e.defaultPrevented || e.repeat || e.isComposing || e.ctrlKey || e.metaKey || e.altKey ||
        ehCampoDeTexto(e.target as HTMLElement | null)) return;
      if (detectar(e.key)) aparecer();
    };
    window.addEventListener("keydown", aoTeclar);
    window.addEventListener(EVENTO_DAVI, aparecer);
    return () => {
      window.removeEventListener("keydown", aoTeclar);
      window.removeEventListener(EVENTO_DAVI, aparecer);
    };
  }, []);

  if (typeof document === "undefined") return null;
  return createPortal(<>
    <div className="sr-only" role="status">{visita ? "Um gatinho apareceu! Abra o Davi Job ou dispense a visita." : ""}</div>
    {visita && <div key={visita.chave} className="gatinho-secreto" data-chegou={visita.chegou}
      onAnimationEnd={e => {
        if (e.target !== e.currentTarget || e.animationName !== "gatinho-atravessa") return;
        setVisita(atual => atual?.chave === visita.chave ? { ...atual, chegou: true } : atual);
      }}
      onKeyDown={e => {
        if (e.key !== "Escape") return;
        e.preventDefault();
        setVisita(null);
      }}>
      <button type="button" className="gatinho-secreto__abrir" aria-label="Abrir o Davi Job"
        onClick={() => { setVisita(null); navigate("/gestao/davi-job"); }}>
        <span className="gatinho-secreto__balao">Miau! Me toca 🐾</span>
        <span className="gatinho-secreto__corpo" aria-hidden="true">
          <GatoPixel pelagem={visita.variante} quadro={PARADO} tamanho={80} className="gatinho-secreto__parado" />
          <GatoPixel pelagem={visita.variante} quadro={PASSO} tamanho={80} className="gatinho-secreto__passo" />
        </span>
      </button>
      <button type="button" className="gatinho-secreto__fechar" aria-label="Dispensar o gatinho" onClick={() => setVisita(null)}>×</button>
    </div>}
  </>, document.body);
}
