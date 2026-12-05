import { useEffect, useState } from "react";
import { CalendarClock } from "lucide-react";
import { useNavigate } from "react-router";
import Botao from "@/react-app/components/ui/Botao";
import { CronogramaSemanalService, type CronogramaSemanalItem } from "@/react-app/services/CronogramaSemanalService";
import { chaveIgnoradas, moverPara, sugestoesDaSemana, type Sugestao } from "@/react-app/utils/lugiaProativa";

function lerIgnoradas(chave: string): string[] {
  try {
    const valor = JSON.parse(window.localStorage.getItem(chave) ?? "[]");
    return Array.isArray(valor) ? valor.filter((v): v is string => typeof v === "string") : [];
  } catch {
    return [];
  }
}

function gravarIgnoradas(chave: string, lista: string[]) {
  try {
    // Só as últimas 50: as antigas já passaram de data.
    window.localStorage.setItem(chave, JSON.stringify(lista.slice(-50)));
  } catch {
    /* sem armazenamento: o "Agora não" vale só nesta visita */
  }
}

/**
 * Lugia v4: na tela inicial, avisa sozinha quando um dia da semana está cheio e outro está livre, e oferece mover a
 * demanda. Regras locais, sem IA paga. Some quando não há o que sugerir (ou o Cronograma não responde).
 */
export default function SugestoesLugia({ idUsuario, hoje }: { idUsuario?: number | null; hoje: string }) {
  const navigate = useNavigate();
  const chave = chaveIgnoradas(idUsuario);
  const [itens, setItens] = useState<CronogramaSemanalItem[] | null>(null);
  const [puladas, setPuladas] = useState<Set<string>>(new Set());
  const [ignoradas, setIgnoradas] = useState<string[]>(() => lerIgnoradas(chave));
  const [movendo, setMovendo] = useState<string | null>(null);
  const [aviso, setAviso] = useState<string | null>(null);

  useEffect(() => {
    let vivo = true;
    (async () => {
      try {
        const [dados, excecoes] = await Promise.all([
          CronogramaSemanalService.listar(),
          CronogramaSemanalService.listarExcecoes().catch(() => []),
        ]);
        if (!vivo) return;
        setItens(dados);
        setPuladas(new Set(excecoes.map(e => `${e.idCronogramaSemanal}|${e.dtExcecao.slice(0, 10)}`)));
      } catch {
        if (vivo) setItens([]);
      }
    })();
    return () => { vivo = false; };
  }, []);

  if (!itens) return null;
  const sugestoes = sugestoesDaSemana(itens, hoje, { puladas, ignoradas: new Set(ignoradas) });
  if (!sugestoes.length && !aviso) return null;

  const dispensar = (s: Sugestao) => {
    const nova = [...ignoradas, s.chave];
    setIgnoradas(nova);
    gravarIgnoradas(chave, nova);
  };

  const mover = async (s: Sugestao) => {
    setMovendo(s.chave);
    setAviso(null);
    try {
      const movido = moverPara(s.item, s.para);
      await CronogramaSemanalService.alterar(movido);
      setItens(atual => atual?.map(i => (i.id === s.item.id ? { ...movido, dtAgendamento: `${s.para.split("-").reverse().join("/")} ${movido.dtAgendamento!.slice(11)}:00` } : i)) ?? null);
      setAviso(`Pronto: “${s.item.nmCronogramaSemanal}” foi para o novo dia.`);
    } catch (err) {
      setAviso(err instanceof Error ? `Não deu para mover: ${err.message}` : "Não deu para mover. Tente pelo Cronograma.");
    } finally {
      setMovendo(null);
    }
  };

  return (
    <section aria-labelledby="sugestoes-lugia-titulo" className="mb-8 w-full rounded-2xl border border-blue-200 bg-blue-50/70 p-4 text-slate-800 sm:p-5">
      <div className="flex items-start gap-3">
        <span aria-hidden="true" className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-blue-600 text-white">
          <CalendarClock className="h-5 w-5" />
        </span>
        <div className="min-w-0 flex-1">
          <h2 id="sugestoes-lugia-titulo" className="text-base font-black text-slate-900">Sugestões da Lugia</h2>
          <p className="text-xs text-slate-600">Olhei seu Cronograma dos próximos 7 dias.</p>
        </div>
      </div>
      {aviso && <p role="status" className="mt-3 text-sm font-semibold text-blue-800">{aviso}</p>}
      {!!sugestoes.length && (
        <ul className="mt-3 space-y-3">
          {sugestoes.map(s => (
            <li key={s.chave} className="rounded-xl border border-blue-100 bg-white p-3 shadow-sm">
              <p className="text-sm leading-snug">{s.texto}</p>
              <div className="mt-2 flex flex-wrap gap-2">
                <Botao variante="primaria" tamanho="compacto" disabled={movendo !== null} onClick={() => void mover(s)}>
                  {movendo === s.chave ? "Movendo…" : "Mover"}
                </Botao>
                <Botao variante="fantasma" tamanho="compacto" disabled={movendo !== null} onClick={() => dispensar(s)}>Agora não</Botao>
                <Botao variante="fantasma" tamanho="compacto" onClick={() => navigate("/organizacional/cronograma")}>Abrir Cronograma</Botao>
              </div>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
