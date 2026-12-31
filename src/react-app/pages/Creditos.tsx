import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router";
import { ArrowLeft, Loader2, Search } from "lucide-react";
import { contarLicencas, filtrarCreditos, lerCreditos, type Creditos } from "@/react-app/utils/creditos";

// Créditos e licenças (SPEC-40 E009): as bibliotecas de código aberto que o NordTool usa.
export default function CreditosPage() {
  const [creditos, setCreditos] = useState<Creditos | null>(null);
  const [estado, setEstado] = useState<"carregando" | "pronto" | "ausente">("carregando");
  const [termo, setTermo] = useState("");

  useEffect(() => {
    let ativo = true;
    fetch(`${import.meta.env.BASE_URL}creditos.json`, { cache: "no-cache" })
      .then(r => (r.ok ? r.json() : null))
      .then(dado => {
        if (!ativo) return;
        const lido = lerCreditos(dado);
        setCreditos(lido);
        setEstado(lido ? "pronto" : "ausente");
      })
      .catch(() => ativo && setEstado("ausente"));
    return () => { ativo = false; };
  }, []);

  const lista = useMemo(() => filtrarCreditos(creditos?.dependencias ?? [], termo), [creditos, termo]);
  const licencas = useMemo(() => contarLicencas(creditos?.dependencias ?? []), [creditos]);

  return (
    <div className="mx-auto max-w-4xl space-y-6 p-4 md:p-6">
      <Link to="/configuracoes" className="inline-flex items-center gap-2 text-sm font-bold text-slate-600 hover:text-slate-900">
        <ArrowLeft className="h-4 w-4" /> Voltar para as configurações
      </Link>
      <header className="space-y-2">
        <h1 className="text-2xl font-bold text-slate-800">Créditos e licenças</h1>
        <p className="max-w-prose text-sm text-slate-600">
          O NordTool é feito com bibliotecas de código aberto. Esta lista traz cada uma, com a versão e a licença.
          Obrigado a quem as mantém.
        </p>
      </header>

      {estado === "carregando" && (
        <p className="inline-flex items-center gap-2 text-sm text-slate-500"><Loader2 className="h-4 w-4 animate-spin" /> Carregando a lista…</p>
      )}
      {estado === "ausente" && (
        <p className="rounded-2xl border border-slate-200 p-5 text-sm text-slate-600">
          A lista de créditos ainda não foi gerada nesta versão. Ela sai junto com o build do NordTool.
        </p>
      )}
      {estado === "pronto" && creditos && (
        <>
          <section aria-labelledby="creditos-resumo" className="rounded-2xl border border-slate-200 p-5">
            <h2 id="creditos-resumo" className="text-sm font-bold text-slate-700">
              {creditos.dependencias.length} bibliotecas, lista de {new Date(`${creditos.geradoEm}T12:00:00`).toLocaleDateString("pt-BR")}
            </h2>
            <ul className="mt-3 flex flex-wrap gap-2">
              {licencas.map(([licenca, quantas]) => (
                <li key={licenca}>
                  <button type="button" onClick={() => setTermo(licenca)} className="rounded-lg border border-slate-200 px-2.5 py-1 text-xs font-medium text-slate-700 hover:bg-slate-50">
                    {licenca}: {quantas}
                  </button>
                </li>
              ))}
            </ul>
          </section>

          <label className="block space-y-1">
            <span className="text-sm font-bold text-slate-700">Buscar biblioteca ou licença</span>
            <span className="relative block">
              <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
              <input type="search" value={termo} onChange={e => setTermo(e.target.value)} placeholder="ex.: react, MIT"
                className="w-full rounded-xl border border-slate-200 py-2 pl-9 pr-3 text-sm focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-200" />
            </span>
          </label>

          {lista.length === 0 ? (
            <p className="text-sm text-slate-600">Nenhuma biblioteca com “{termo}”. <button type="button" onClick={() => setTermo("")} className="font-bold text-blue-700 underline">Limpar a busca</button></p>
          ) : (
            <div className="overflow-x-auto rounded-2xl border border-slate-200">
              <table className="w-full text-left text-sm">
                <caption className="sr-only">Bibliotecas de código aberto do NordTool</caption>
                <thead className="bg-slate-50 text-xs text-slate-500">
                  <tr><th scope="col" className="px-4 py-2">Biblioteca</th><th scope="col" className="px-4 py-2">Versão</th><th scope="col" className="px-4 py-2">Licença</th></tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {lista.map(d => (
                    <tr key={`${d.origem}:${d.nome}@${d.versao}`}>
                      <td className="px-4 py-2 font-medium text-slate-800">{d.nome}{d.origem === "cargo" && <span className="ml-2 text-xs text-slate-500">(app para Windows)</span>}</td>
                      <td className="px-4 py-2 text-slate-600">{d.versao}</td>
                      <td className="px-4 py-2 text-slate-600">{d.licenca}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </>
      )}
    </div>
  );
}
