import { useEffect, useState } from "react";

import { useAuth } from "@/react-app/hooks/useAuth";
import { invocadorExe, type Invocar } from "@/react-app/utils/appExe";
import { cofreClipboard } from "@/react-app/utils/cofreClipboard";
import {
  emGravacao, juntarCapturados, lerEstadoVigia, lerIgnorados, lerPendentes, prazoGuardado, telaAberta, textoPausa, type Copiado, type EstadoVigia,
} from "@/react-app/utils/capturaClipboard";

const novoId = () => (typeof crypto !== "undefined" && "randomUUID" in crypto ? crypto.randomUUID() : `${Date.now()}-${Math.random()}`);
const mensagem = (e: unknown) => (typeof e === "string" ? e : e instanceof Error ? e.message : "Não deu certo agora.");
const botao = "rounded-xl border border-slate-200 px-3 py-1.5 text-xs font-bold text-slate-700 disabled:opacity-40";

/** No app inteiro (só no Exe): com a tela do histórico fechada, pega o que chegou e guarda cifrado na conta. */
export function VigiaClipboardExe() {
  const { usuario } = useAuth();
  const conta = usuario?.id ?? 0;
  useEffect(() => {
    const exe = invocadorExe();
    if (!exe || conta <= 0 || typeof indexedDB === "undefined") return;
    const cofre = cofreClipboard(conta);
    let ligado = false, vivo = true, voltas = 0;
    const volta = async () => {
      if (voltas++ % 6 === 0) ligado = await exe("clipvigia_ler").then(v => !!lerEstadoVigia(v)?.ligado, () => false);
      if (!ligado || telaAberta()) return;
      const chegaram = await exe("clipvigia_pendentes").then(lerPendentes, () => []);
      if (!chegaram.length || !vivo) return;
      await emGravacao((async () => {
        const r = juntarCapturados(await cofre.ler(), chegaram, Date.now(), prazoGuardado(), novoId);
        if (r.guardados) await cofre.gravar(r.lista);
      })());
    };
    const t = setInterval(() => { void volta().catch(() => undefined); }, 5000);
    return () => { vivo = false; clearInterval(t); };
  }, [conta]);
  return null;
}

/** O painel da captura na tela do histórico: ligar, pausar e os programas ignorados. Enquanto aberto, pega o que chegou. */
export default function CapturaClipboardExe({ aoChegar }: { aoChegar: (c: Copiado[]) => void }) {
  const [exe] = useState<Invocar | null>(() => invocadorExe());
  const [estado, setEstado] = useState<EstadoVigia | null>(null);
  const [ignorados, setIgnorados] = useState("");
  const [aviso, setAviso] = useState<string | null>(null);

  useEffect(() => {
    exe?.("clipvigia_ler").then(v => { const e = lerEstadoVigia(v); setEstado(e); setIgnorados(e?.ignorados.join(", ") ?? ""); }, e => setAviso(mensagem(e)));
  }, [exe]);

  useEffect(() => {
    if (!exe || !estado?.ligado) return;
    const t = setInterval(() => { exe("clipvigia_pendentes").then(v => { const c = lerPendentes(v); if (c.length) aoChegar(c); }, () => undefined); }, 3000);
    return () => clearInterval(t);
  }, [exe, estado?.ligado, aoChegar]);

  if (!exe) return null;
  const pedir = (comando: string, args: Record<string, unknown>) => {
    setAviso(null);
    exe(comando, args).then(v => { const e = lerEstadoVigia(v); setEstado(e); if (e) setIgnorados(e.ignorados.join(", ")); }, e => setAviso(mensagem(e)));
  };
  const salvar = (ligado: boolean) => pedir("clipvigia_salvar", { config: { ligado, ignorados: lerIgnorados(ignorados) } });

  return (
    <section className="flex flex-col gap-2 rounded-2xl border border-slate-200 p-3 text-xs shadow-sm">
      <div className="flex flex-wrap items-center gap-2">
        <b className="mr-auto text-slate-800">Guardar sozinho o que eu copiar no Windows</b>
        <button type="button" className={`${botao} ${estado?.ligado ? "" : "border-blue-600 bg-blue-600 text-white"}`} disabled={!estado} onClick={() => salvar(!estado?.ligado)}>{estado?.ligado ? "Desligar" : "Ligar"}</button>
      </div>
      <p className="text-slate-500">Só texto. O que o programa marca para não entrar em histórico (os gerenciadores de senha marcam) e o que parece senha ficam de fora. Com esta tela fechada, o NordTool guarda a cada poucos segundos enquanto estiver aberto.</p>
      {estado?.ligado && (
        <div className="flex flex-wrap items-center gap-2">
          <span className="text-slate-600">{estado.pausa ? `Captura ${textoPausa(estado.pausa)}.` : estado.rodando ? "Capturando agora." : "Ligada, esperando o Windows."}</span>
          {estado.pausa ? <button type="button" className={botao} onClick={() => pedir("clipvigia_pausar", { minutos: 0 })}>Voltar a capturar</button>
            : [15, 60].map(m => <button key={m} type="button" className={botao} onClick={() => pedir("clipvigia_pausar", { minutos: m })}>Pausar {m === 60 ? "1 h" : `${m} min`}</button>)}
        </div>
      )}
      <label className="flex flex-wrap items-center gap-2 text-slate-600">Programas ignorados
        <input value={ignorados} onChange={e => setIgnorados(e.target.value)} placeholder="KeePass.exe, 1Password.exe" aria-label="Programas ignorados"
          className="min-w-0 flex-1 rounded-lg border border-slate-200 px-2 py-1 font-mono" />
        <button type="button" className={botao} disabled={!estado} onClick={() => salvar(!!estado?.ligado)}>Salvar</button>
      </label>
      {aviso && <p role="status" className="text-slate-700">{aviso}</p>}
    </section>
  );
}
