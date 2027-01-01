import { useEffect, useState } from "react";
import { Download, ExternalLink, KeyRound, Link2, LogOut, PlugZap, ShieldCheck, Trash2 } from "lucide-react";
import { Link } from "react-router";

import { useAuth } from "@/react-app/hooks/useAuth";
import { ApiError } from "@/react-app/services/apiClient";
import { integracaoService } from "@/react-app/services/IntegracaoService";
import { ENDERECO_EXE } from "@/react-app/utils/appAndroid";
import { aparelhoNoCofre, invocadorExe } from "@/react-app/utils/appExe";
import type { IntegracaoToken } from "@/react-app/utils/integracao";
import { lerProgramas } from "@/react-app/utils/paleta";
import { atalhoSeguranca, ordenarLinks, servidorDoAparelho, situacaoLink } from "@/react-app/utils/painelIntegracoes";
import { avaliar, lerSaude, type Area } from "@/react-app/utils/saudePc";

const COR: Record<Area["estado"], string> = { ok: "bg-emerald-50 text-emerald-800", atencao: "bg-amber-50 text-amber-800", sem: "bg-slate-50 text-slate-600" };

/** Painel de integrações (SPEC-40 E111): Defender, cofre do Windows e links da conta, num lugar só, com as ações confirmadas na tela. */
export default function FerramentaIntegracoes() {
  const exe = invocadorExe();
  const [links, setLinks] = useState<IntegracaoToken[] | null>(null);
  const [erroLinks, setErroLinks] = useState<string | null>(null);
  const [defender, setDefender] = useState<Area | null>(null);
  const [cofre, setCofre] = useState<{ lembrado: boolean; servidor: string } | null>(null);
  const [confirmar, setConfirmar] = useState<number | "aparelho" | null>(null);
  const [aviso, setAviso] = useState<string | null>(null);
  const [recarga, setRecarga] = useState(0);
  const { sair } = useAuth();

  useEffect(() => {
    let vivo = true;
    integracaoService.listar().then(l => { if (vivo) setLinks(l); }, (e: unknown) => {
      if (vivo) setErroLinks(e instanceof ApiError && (e.status === 401 || e.status === 403) ? "Sua conta não tem acesso aos links de integração." : "Não deu para ler os links de integração. Veja a conexão e abra de novo.");
    });
    if (exe) {
      exe("saude_ler").then(v => {
        const s = lerSaude(v);
        if (vivo) setDefender(s ? avaliar(s, new Date()).find(a => a.titulo === "Defender") ?? null : { titulo: "Defender", estado: "sem", frase: "A resposta do Exe veio num formato estranho." });
      }, () => { if (vivo) setDefender({ titulo: "Defender", estado: "sem", frase: "Não deu para ler o Defender agora." }); });
      aparelhoNoCofre(exe).then(a => { if (vivo) setCofre(a ? { lembrado: true, servidor: servidorDoAparelho(a.api) } : { lembrado: false, servidor: "" }); });
    }
    return () => { vivo = false; };
  }, [exe, recarga]);

  const revogar = async (t: IntegracaoToken) => {
    setConfirmar(null); setAviso(null);
    try { await integracaoService.revogar(t.idToken); setAviso(`O link ${t.nmRotulo} foi revogado. Quem usava esse link não lê mais o cronograma.`); setRecarga(n => n + 1); }
    catch { setAviso("Não deu para revogar o link agora. Veja a conexão e tente de novo."); }
  };
  const abrirSeguranca = async () => {
    if (!exe) return;
    setAviso(null);
    try {
      const atalho = atalhoSeguranca(lerProgramas(await exe("paleta_programas")));
      if (!atalho) { setAviso("Não achei a Segurança do Windows no menu Iniciar. Abra pelo menu Iniciar do Windows."); return; }
      await exe("paleta_abrir", { caminho: atalho.caminho });
    } catch (e) { setAviso(typeof e === "string" ? e : "Não deu para abrir a Segurança do Windows. Abra pelo menu Iniciar."); }
  };

  const agora = new Date();
  const ordenados = links ? ordenarLinks(links, agora) : [];
  const caixa = "rounded-2xl border border-slate-200 bg-white p-4 text-sm shadow-sm";
  const botao = "inline-flex items-center gap-1.5 rounded-xl border border-slate-200 px-3 py-1.5 text-xs font-bold text-slate-700";
  return (
    <div className="flex flex-col gap-3 py-4">
      <h1 className="flex items-center gap-2 text-lg font-bold text-slate-800"><PlugZap className="h-5 w-5 text-blue-600" />Integrações</h1>
      <p className="text-xs text-slate-500">O antivírus, o acesso guardado neste computador e os links que sua conta deu a assistentes, num lugar só. Revogar e esquecer pedem confirmação aqui mesmo.</p>
      {aviso && <p role="status" className="rounded-xl bg-blue-50 px-3 py-2 text-sm text-blue-800">{aviso}</p>}
      {exe ? (
        <div className="grid gap-3 sm:grid-cols-2">
          <section className={caixa}>
            <h2 className="flex items-center gap-2 font-bold text-slate-700"><ShieldCheck className="h-4 w-4 text-blue-600" aria-hidden />Defender</h2>
            <p className={`mt-2 rounded-xl px-3 py-2 text-xs ${COR[defender?.estado ?? "sem"]}`}>{defender?.frase ?? "Lendo…"}</p>
            <button type="button" onClick={() => void abrirSeguranca()} className={`${botao} mt-2`}><ExternalLink className="h-4 w-4" />Abrir a Segurança do Windows</button>
          </section>
          <section className={caixa}>
            <h2 className="flex items-center gap-2 font-bold text-slate-700"><KeyRound className="h-4 w-4 text-blue-600" aria-hidden />Cofre do Windows</h2>
            <p className="mt-2 text-xs text-slate-600">
              {!cofre ? "Lendo…" : cofre.lembrado ? `Este computador está lembrado para ${cofre.servidor}: o NordTool entra sozinho com o acesso guardado no cofre, nunca com a sua senha.` : "Este computador não está lembrado. O NordTool pede a senha ao abrir."}
            </p>
            <p className="mt-1 text-xs text-slate-400">O acesso também para de valer sozinho depois de 60 dias sem uso.</p>
            {cofre?.lembrado && (confirmar !== "aparelho"
              ? <button type="button" className={`${botao} mt-2`} onClick={() => setConfirmar("aparelho")}><LogOut className="h-4 w-4" />Esquecer este computador</button>
              : (
                <div role="group" className="mt-2 flex flex-wrap items-center gap-2 text-xs text-slate-700">
                  Esquecer este computador? Você sai da conta aqui e vai precisar da senha para entrar de novo.
                  <button type="button" className={`${botao} border-red-600 bg-red-600 text-white`} onClick={sair}>Esquecer e sair</button>
                  <button type="button" className={botao} onClick={() => setConfirmar(null)}>Cancelar</button>
                </div>
              ))}
          </section>
        </div>
      ) : (
        <p className="rounded-2xl border border-slate-200 bg-white px-4 py-3 text-xs text-slate-600">
          O Defender e o cofre do Windows aparecem aqui no NordTool para Windows. <a href={ENDERECO_EXE} className="inline-flex items-center gap-1 font-bold text-blue-700"><Download className="h-3.5 w-3.5" />Baixar o Exe</a>
        </p>
      )}
      <section className={caixa}>
        <h2 className="flex items-center gap-2 font-bold text-slate-700"><Link2 className="h-4 w-4 text-blue-600" aria-hidden />Links de integração ({links?.length ?? "…"})</h2>
        <p className="mt-1 text-xs text-slate-500">Links que deixam um assistente, como o Gemini ou o ChatGPT, ler o seu cronograma. <Link to="/organizacional/cronograma" className="font-bold text-blue-700">Criar um link novo no Cronograma</Link></p>
        {erroLinks && <p role="alert" className="mt-2 rounded-xl bg-red-50 px-3 py-2 text-xs text-red-700">{erroLinks}</p>}
        {links && !links.length && <p className="mt-2 text-xs text-slate-400">Nenhum link criado.</p>}
        <ul className="mt-2 space-y-1.5">
          {ordenados.map(t => {
            const s = situacaoLink(t, agora);
            return (
              <li key={t.idToken} className={`flex flex-wrap items-center gap-x-2 rounded-xl px-3 py-2 text-xs ${s.atencao ? "bg-amber-50" : "bg-slate-50"}`}>
                <span className="font-bold text-slate-800">{t.nmRotulo}</span>
                <code className="text-slate-500">{t.txPrefixo}…</code>
                <span className={s.atencao ? "text-amber-800" : "text-slate-600"}>{s.frase}</span>
                {confirmar !== t.idToken
                  ? <button type="button" className="ml-auto inline-flex items-center gap-1 font-bold text-red-600" onClick={() => setConfirmar(t.idToken)}><Trash2 className="h-3.5 w-3.5" />Revogar</button>
                  : (
                    <span className="ml-auto flex items-center gap-2">Revogar? Quem usa o link para de ler o cronograma.
                      <button type="button" className="font-bold text-red-600" onClick={() => void revogar(t)}>Revogar</button>
                      <button type="button" className="font-bold text-slate-600" onClick={() => setConfirmar(null)}>Cancelar</button>
                    </span>
                  )}
              </li>
            );
          })}
        </ul>
      </section>
    </div>
  );
}
