import { useEffect, useState } from "react";
import { FolderCode } from "lucide-react";

import { invocadorExe } from "@/react-app/utils/appExe";

const mensagem = (e: unknown) => (typeof e === "string" ? e : e instanceof Error ? e.message : "Não deu certo agora.");

/** Editor de código, parte 2 (SPEC-40 E099): abre a pasta do projeto no VS Code instalado. Só no Exe. */
export default function AbrirNoVsCode() {
  const exe = invocadorExe();
  const [instalado, setInstalado] = useState<boolean | null>(null);
  const [pasta, setPasta] = useState("");
  const [aviso, setAviso] = useState<string | null>(null);

  useEffect(() => {
    exe?.("vscode_instalado").then(v => setInstalado(!!(v as { caminho?: unknown } | null)?.caminho), () => setInstalado(false));
  }, [exe]);

  if (!exe || instalado === null) return null;
  if (!instalado) return <p className="text-xs text-slate-500">Para abrir um projeto inteiro no VS Code, instale o VS Code neste computador.</p>;

  const abrir = () => {
    setAviso(null);
    exe("vscode_abrir", { pasta }).then(() => setAviso("O VS Code está abrindo a pasta."), e => setAviso(mensagem(e)));
  };
  return (
    <section className="flex flex-wrap items-center gap-2 rounded-2xl border border-slate-200 p-3 text-xs shadow-sm">
      <FolderCode className="h-4 w-4 text-blue-600" aria-hidden />
      <input value={pasta} onChange={e => setPasta(e.target.value)} onKeyDown={e => { if (e.key === "Enter" && pasta.trim()) abrir(); }}
        placeholder="Pasta do projeto, como C:\Projetos\site" aria-label="Pasta do projeto" className="min-w-0 flex-1 rounded-lg border border-slate-200 px-2 py-1 font-mono" />
      <button type="button" disabled={!pasta.trim()} onClick={abrir} className="rounded-xl border border-slate-200 px-3 py-1.5 font-bold text-slate-700 disabled:opacity-40">Abrir no VS Code</button>
      {aviso && <span className="w-full text-slate-600">{aviso}</span>}
    </section>
  );
}
