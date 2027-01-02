import { BARRAMENTOS, type Barramento } from "../audio/mixagem";
import type { AlteracaoPerfil, PerfilJogo } from "./perfilJogo";
import type { Daltonismo } from "@/react-app/utils/games/preferenciasGames";

type Props = { perfil: PerfilJogo; mudar: (parte: AlteracaoPerfil) => void };
const nomes: Record<Barramento, string> = { musica: "Música", efeitos: "Efeitos", interface: "Interface" };
export function AjustesAudioJogo({ perfil, mudar }: Props) {
  return <section className="space-y-3 rounded-xl bg-white/5 p-3">
    <p className="text-xs text-white/70">Preferências desta conta neste aparelho.</p>
    <label className="block text-sm">Volume geral · {perfil.medidas.volume}%
      <input aria-label="Volume geral" className="block w-full accent-cyan-300" type="range" min="0" max="100" step="5" value={perfil.medidas.volume} onChange={e => mudar({ medidas: { volume: Number(e.target.value) } })} />
    </label>
    <label className="flex min-h-10 items-center gap-2"><input type="checkbox" checked={perfil.medidas.mudo} onChange={e => mudar({ medidas: { mudo: e.target.checked } })} />Silenciar</label>
    {BARRAMENTOS.map(b => <label key={b} className="block text-sm">{nomes[b]} · {Math.round(perfil.volumes[b] * 100)}%
      <input aria-label={nomes[b]} className="block w-full accent-cyan-300" type="range" min="0" max="100" step="5" value={Math.round(perfil.volumes[b] * 100)} onChange={e => mudar({ volumes: { [b]: Number(e.target.value) / 100 } })} />
    </label>)}
  </section>;
}
export function AjustesAcessibilidadeJogo({ perfil, mudar }: Props) {
  const p = perfil.preferencias;
  return <section className="space-y-2 rounded-xl bg-white/5 p-3">
    <h3 className="font-bold text-cyan-200">Acessibilidade</h3>
    <p className="text-xs text-white/70">Preferências da conta. Aplicação no HUD comum e efeitos de jogos compatíveis.</p>
    {([["textoGrande", "Texto maior no placar"], ["menosMovimento", "Reduzir movimento"], ["menosFlash", "Reduzir clarões"], ["vibracao", "Vibração da conta"]] as const).map(([k, nome]) =>
      <label key={k} className="flex min-h-10 items-center gap-2 text-sm"><input type="checkbox" checked={p[k]} onChange={e => mudar({ preferencias: { [k]: e.target.checked } })} />{nome}</label>)}
    <label className="grid gap-2 text-sm">Paleta do placar
      <select aria-label="Paleta do placar" className="min-h-11 rounded-lg bg-slate-900 p-2" value={p.daltonismo} onChange={e => mudar({ preferencias: { daltonismo: e.target.value as Daltonismo } })}>
        <option value="nenhum">Padrão</option><option value="protanopia">Protanopia</option><option value="deuteranopia">Deuteranopia</option><option value="tritanopia">Tritanopia</option>
      </select>
    </label>
  </section>;
}
