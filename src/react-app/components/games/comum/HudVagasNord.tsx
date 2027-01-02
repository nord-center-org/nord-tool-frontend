import Avatar from "@/react-app/components/avatar/Avatar";
import type { AvatarConfig } from "@/react-app/utils/avatar";
import { nomeDaVagaJogo, nomeCompactoVagaJogo } from "@/react-app/utils/games/nomesPartida";
import { CORES_JOGADORES } from "../central/sprites";

type Vaga = { nome: string; bot: unknown; avatar?: unknown; controle?: number; gamepad?: number; reserva?: boolean };
type Info = { vivo: boolean; texto?: string };
interface Props {
  vagas: readonly Vaga[];
  placar?: readonly Info[];
  vitorias?: readonly number[];
  mostrarVitorias: boolean;
  sobreposto?: boolean;
  eu?: number;
  avatares?: boolean;
}

/** Todas as vagas ficam visíveis; nomes completos permanecem acessíveis mesmo no espaço compacto. */
export default function HudVagasNord({ vagas, placar, vitorias, mostrarVitorias, sobreposto, eu, avatares }: Props) {
  const pequenas = vagas.length < 2 ? "grid-cols-1" : vagas.length === 2 ? "grid-cols-2" : vagas.length === 3 ? "grid-cols-3" : "grid-cols-4";
  const largas = vagas.length === 5 ? "sm:grid-cols-5" : vagas.length === 6 ? "sm:grid-cols-6" : vagas.length === 7 ? "sm:grid-cols-7" : vagas.length >= 8 ? "sm:grid-cols-8" : "";
  return <ul aria-label={eu === undefined ? "Jogadores" : "Placar"} data-games-placar
    className={`grid min-w-0 flex-1 shrink-0 gap-1 ${pequenas} ${largas}`}>
    {vagas.map((v, i) => {
      const j = placar?.[i], nome = nomeDaVagaJogo(vagas, i);
      const origem = i === eu ? "Você" : v.reserva ? "Vaga livre" : v.bot ? "Bot" : v.controle !== undefined ? "Celular" : v.gamepad !== undefined ? "Controle" : "";
      const pontos = mostrarVitorias ? ` · ★${vitorias?.[i] ?? 0}` : "";
      const cor = CORES_JOGADORES[i] ?? "#94a3b8";
      return <li key={i} data-games-vaga={i}
        aria-label={[nome, origem, j?.texto, pontos, j && !j.vivo ? "Eliminado" : ""].filter(Boolean).join(", ")}
        className={`flex min-w-0 items-center gap-1 rounded-lg border px-1.5 py-1 ${j && !j.vivo ? "opacity-50" : ""}`}
        style={{ borderColor: cor, background: sobreposto ? "rgba(5,12,24,.84)" : i === eu ? `${cor}40` : `${cor}20` }}>
        {avatares && v.avatar != null && <span className="hidden shrink-0 min-[1100px]:inline-flex"><Avatar config={v.avatar as AvatarConfig} tamanho={24} semFundo /></span>}
        <div className="min-w-0 flex-1 leading-tight">
          <p className="line-clamp-2 break-words text-[11px] font-black text-white sm:text-xs" title={nome}>
            <span className="sm:hidden">{nomeCompactoVagaJogo(vagas, i)}</span><span className="hidden sm:inline">{nome}</span>{i === eu && <span className="text-cyan-200"> · você</span>}
          </p>
          <p className="line-clamp-2 break-words text-[10px] tabular-nums text-white/85" title={`${j?.texto ?? ""}${pontos}`}>{j?.texto ?? ""}{pontos}{!j?.texto && !pontos && origem}</p>
        </div>
      </li>;
    })}
  </ul>;
}
