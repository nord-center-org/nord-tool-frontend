import { useEffect, useRef } from "react";
import { UNO_ABERTURA } from "@/react-app/utils/games/animacaoCartas";
import { avatarPadrao } from "@/react-app/utils/avatar";
import { criarMotorCartas, type MesaCartas } from "./motorCartas";

export default function AberturaUno({ mesa }: { mesa: MesaCartas }) {
  const caixa = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const el = caixa.current;
    if (!el) return;
    const slots = ["Norte", "Oeste", "Sul", "Leste"].map((nome, i) => ({ nome, bot: "medio" as const, avatar: avatarPadrao(9010 + i) }));
    const vazio = () => {};
    const motor = criarMotorCartas(el, slots, "classico", mesa, { morte: vazio, privado: vazio, vibrarLocal: vazio });
    motor.iniciarRodada();
    const obs = new ResizeObserver(() => { motor.redimensionar(); motor.desenhar(1, 0, "jogando", null); });
    obs.observe(el);
    const reduzir = matchMedia("(prefers-reduced-motion: reduce)");
    let raf = 0, anterior = 0, tempo = 0;
    function frame(t: number) {
      if (document.hidden || reduzir.matches) { anterior = 0; return; }
      const dt = anterior ? Math.min(.04, (t - anterior) / 1000) : 0;
      anterior = t;
      tempo += dt;
      if (tempo >= 6.5) { tempo = 0; motor.iniciarRodada(); }
      motor.desenhar(1, dt, tempo < UNO_ABERTURA + .14 ? "contagem" : "jogando", null);
      raf = requestAnimationFrame(frame);
    }
    const atualizar = () => {
      cancelAnimationFrame(raf); anterior = 0;
      if (!document.hidden && !reduzir.matches) raf = requestAnimationFrame(frame);
      else motor.desenhar(1, 0, "jogando", null);
    };
    atualizar();
    document.addEventListener("visibilitychange", atualizar);
    reduzir.addEventListener("change", atualizar);
    return () => {
      cancelAnimationFrame(raf); obs.disconnect(); motor.destruir();
      document.removeEventListener("visibilitychange", atualizar);
      reduzir.removeEventListener("change", atualizar);
    };
  }, [mesa]);

  return <div ref={caixa} className="h-full w-full" aria-hidden="true" data-previa-uno />;
}