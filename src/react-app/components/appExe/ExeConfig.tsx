import { useEffect, useState, type KeyboardEvent } from "react";
import { Keyboard, LifeBuoy, Monitor } from "lucide-react";
import { invocadorExe } from "@/react-app/utils/appExe";
import { atalhoDoTeclado, buscarPreferencias, criarPontoRestauracao, definirAtalho, definirInicio, motivoDoErro, mostrarAtalho, type PreferenciasExe } from "@/react-app/utils/preferenciasExe";

/** Configurações → NordTool para Windows (SPEC-40 E006). Só aparece dentro do exe. */
export default function ExeConfig({ aoMudar }: { aoMudar?: () => void }) {
  const [invocar] = useState(() => invocadorExe());
  const [prefs, setPrefs] = useState<PreferenciasExe | null>(null);
  const [gravando, setGravando] = useState(false);
  const [aviso, setAviso] = useState<string | null>(null);

  useEffect(() => {
    if (invocar) buscarPreferencias(invocar).then(setPrefs);
  }, [invocar]);

  if (!invocar || !prefs) return null;

  const trocarInicio = async () => {
    try {
      const ligado = await definirInicio(invocar, !prefs.inicio);
      setPrefs({ ...prefs, inicio: ligado });
      aoMudar?.();
      setAviso(ligado ? "O NordTool vai abrir na bandeja quando o Windows iniciar." : "O NordTool não abre mais sozinho com o Windows.");
    } catch (e) {
      setAviso(`Não mudou: ${motivoDoErro(e)}.`);
    }
  };

  const salvarAtalho = async (atalho: string | null) => {
    setGravando(false);
    try {
      const salvo = await definirAtalho(invocar, atalho);
      setPrefs({ ...prefs, atalho: salvo });
      aoMudar?.();
      setAviso(salvo ? `Atalho salvo: ${mostrarAtalho(salvo)}.` : "Atalho desligado.");
    } catch (e) {
      setAviso(`O atalho não mudou: ${motivoDoErro(e)}.`);
    }
  };

  const pontoRestauracao = async () => {
    setAviso("Confirme no Windows para criar o ponto de restauração…");
    try {
      await criarPontoRestauracao(invocar);
      setAviso("Ponto de restauração criado. Ele aparece em \"Restauração do sistema\" no Windows.");
      aoMudar?.();
    } catch (e) {
      setAviso(`O ponto de restauração não foi criado: ${motivoDoErro(e)}.`);
    }
  };

  const aoApertar = (e: KeyboardEvent<HTMLButtonElement>) => {
    if (!gravando) return;
    e.preventDefault();
    if (e.key === "Escape") { setGravando(false); return; }
    const atalho = atalhoDoTeclado(e.nativeEvent);
    if (atalho) void salvarAtalho(atalho);
  };

  const botao = "rounded-xl border border-slate-200 bg-white px-4 py-2 text-sm font-bold text-slate-700 hover:bg-slate-50";

  return (
    <section className="space-y-4 rounded-2xl border border-slate-200 p-5 shadow-sm" aria-labelledby="config-exe">
      <div className="flex items-center gap-3">
        <Monitor className="h-5 w-5 text-slate-500" />
        <div>
          <h3 id="config-exe" className="text-lg font-bold text-slate-800">NordTool para Windows</h3>
          <p className="text-sm text-slate-500">Fechar a janela deixa o NordTool na bandeja, perto do relógio. Para sair de vez, use "Sair do NordTool" no menu da bandeja.</p>
        </div>
      </div>
      <label className="flex items-center gap-3 text-sm font-medium text-slate-700">
        <input type="checkbox" checked={prefs.inicio} onChange={trocarInicio} className="h-4 w-4" />
        Iniciar com o Windows, escondido na bandeja
      </label>
      <div className="flex flex-wrap items-center gap-3">
        <Keyboard className="h-4 w-4 text-slate-500" />
        <span className="text-sm text-slate-700">Atalho para mostrar e esconder: <strong>{mostrarAtalho(prefs.atalho)}</strong></span>
        <button type="button" className={botao} onClick={() => setGravando(true)} onKeyDown={aoApertar} onBlur={() => setGravando(false)}>
          {gravando ? "Aperte o atalho (Esc cancela)" : "Trocar atalho"}
        </button>
        {prefs.atalho && <button type="button" className={botao} onClick={() => salvarAtalho(null)}>Desligar atalho</button>}
        {prefs.atalho !== prefs.padrao && <button type="button" className={botao} onClick={() => salvarAtalho(prefs.padrao)}>Usar {mostrarAtalho(prefs.padrao)}</button>}
      </div>
      <div className="flex flex-wrap items-center gap-3">
        <LifeBuoy className="h-4 w-4 text-slate-500" />
        <span className="text-sm text-slate-700">Ponto de restauração do Windows, para voltar o PC a como está agora.</span>
        <button type="button" className={botao} onClick={pontoRestauracao}>Criar agora</button>
      </div>
      {aviso && <p role="status" className="text-sm text-slate-600">{aviso}</p>}
    </section>
  );
}
