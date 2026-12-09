import { useEffect, useRef, useState, type ReactNode } from "react";
import { ArrowLeft, ArrowRight, Crosshair, Flame, Gamepad2, RadioTower, SlidersHorizontal, Zap } from "lucide-react";
import { NOME_BOMBAS } from "@/react-app/utils/games/nomeBombas";
import { PASSOS_POR_SEGUNDO, type Bioma } from "@/react-app/utils/games/bombas";
import { menosMovimentoEfetivo, lerPreferencia } from "@/react-app/utils/tema";
import { avatarDaVaga } from "../../central/sprites";
import { iniciarLaco } from "../../motor2d/laco";
import { criarMotorBombas } from "./motorBombas";
import { BIOMAS } from "./desenho";
import "./menuBombas.css";

export function ArenaDemonstracao({ bioma }: { bioma: Bioma }) {
  const palco = useRef<HTMLDivElement>(null);
  const [rodar, setRodar] = useState(true);
  const rodarRef = useRef(true);
  const atualizar = useRef<() => void>(() => {});
  useEffect(() => {
    const caixa = palco.current;
    if (!caixa) return;
    const movimento = matchMedia("(prefers-reduced-motion: reduce)");
    const reduzir = () => {
      if (!rodarRef.current) return true;
      try { return menosMovimentoEfetivo(lerPreferencia(localStorage).animacoes, movimento.matches); }
      catch { return movimento.matches; }
    };
    const motor = criarMotorBombas(caixa, ["Faísca", "Ferro", "Brasa", "Voltz"].map((nome, i) => ({
      nome, bot: i % 2 ? "medio" : "dificil", avatar: avatarDaVaga(i, null),
    })), "sobrevivencia", bioma, { morte() {}, vibrarLocal() {}, privado() {} }, 0, true);
    motor.iniciarRodada();
    let fim = 0;
    let laco: ReturnType<typeof iniciarLaco> | undefined;
    const sincronizar = () => {
      laco?.parar();
      laco = undefined;
      if (document.hidden || reduzir()) {
        motor.desenhar(1, 0, "contagem", null);
        return;
      }
      laco = iniciarLaco(() => {
        if (fim > 0) {
          if (--fim === 0) motor.iniciarRodada();
          return;
        }
        if (motor.passo([])) fim = 2 * PASSOS_POR_SEGUNDO;
      }, (alfa, dt) => motor.desenhar(fim ? 1 : alfa, dt, "jogando", null), PASSOS_POR_SEGUNDO);
    };
    const resize = new ResizeObserver(() => { if (!laco) motor.desenhar(1, 0, "contagem", null); });
    const ajustes = new MutationObserver(sincronizar);
    resize.observe(caixa);
    ajustes.observe(document.documentElement, { attributes: true, attributeFilter: ["class"] });
    movimento.addEventListener("change", sincronizar);
    document.addEventListener("visibilitychange", sincronizar);
    atualizar.current = sincronizar;
    sincronizar();
    return () => {
      atualizar.current = () => {};
      laco?.parar();
      resize.disconnect();
      ajustes.disconnect();
      movimento.removeEventListener("change", sincronizar);
      document.removeEventListener("visibilitychange", sincronizar);
      motor.destruir();
    };
  }, [bioma]);
  return <figure className="bombas-monitor">
    <div className="bombas-monitor__barra"><span><i /> CÂMERA DA ARENA</span><button type="button" aria-pressed={!rodar} onClick={() => { rodarRef.current = !rodarRef.current; setRodar(rodarRef.current); atualizar.current(); }}>{rodar ? "Pausar prévia" : "Retomar prévia"}</button></div>
    <div ref={palco} className="bombas-monitor__palco" aria-hidden="true" />
    <figcaption>{BIOMAS[bioma].nome}<span>DEMONSTRAÇÃO · 4 CPUs</span></figcaption>
  </figure>;
}

export default function MenuBombas({ bioma, voltar, arena, campanha, continuar, ajustar, sala }: {
  bioma: Bioma; voltar: () => void; arena: () => void; campanha: () => void;
  continuar?: { nome: string; entrar: () => void }; ajustar: () => void; sala?: ReactNode;
}) {
  return <div className="bombas-menu">
    <header className="bombas-menu__barra">
      <button type="button" onClick={voltar}><ArrowLeft size={16} aria-hidden="true" /> Biblioteca</button>
      <span><RadioTower size={16} aria-hidden="true" /> NORD GAMES / ARENA</span>
    </header>
    <main className="bombas-menu__grade">
      <section className="bombas-menu__painel" aria-label="Modos do jogo">
        <p className="bombas-menu__tag"><Flame size={16} aria-hidden="true" /> A ÚLTIMA CENTELHA</p>
        <h1>{NOME_BOMBAS}</h1>
        <p className="bombas-menu__chamada">Posicione a bomba, abra caminho e não deixe a própria explosão te pegar.</p>
        <div className="bombas-menu__acoes">
          <button type="button" className="bombas-acao bombas-acao--arena" onClick={arena}><Crosshair aria-hidden="true" /><span><strong>Batalha na arena</strong><small>Competitivo · revanche para quem cair</small></span><ArrowRight aria-hidden="true" /></button>
          <button type="button" className="bombas-acao" onClick={campanha}><Zap aria-hidden="true" /><span><strong>Nova campanha</strong><small>9 fases · 3 chefes · até 8 em coop</small></span><ArrowRight aria-hidden="true" /></button>
          {continuar && <button type="button" className="bombas-acao" onClick={continuar.entrar}><Zap aria-hidden="true" /><span><strong>Continuar campanha</strong><small>{continuar.nome}</small></span><ArrowRight aria-hidden="true" /></button>}
        </div>
        <div className="bombas-menu__ajustes"><button type="button" onClick={ajustar}><SlidersHorizontal size={18} aria-hidden="true" /> Configurações</button>{sala}</div>
      </section>
      <ArenaDemonstracao bioma={bioma} />
      <p className="bombas-menu__legenda"><Gamepad2 size={18} aria-hidden="true" /> Direcional para andar <span>A · Bomba</span><span>B · Habilidade</span></p>
    </main>
  </div>;
}
