import type { ModoP1, PadLocal } from "./distribuicaoLocal";

interface Props {
  pads: readonly PadLocal[];
  modo: ModoP1;
  principal: string | null;
  compartilhado: string | null;
  configurar: (modo: ModoP1, principal: string | null, compartilhado: string | null) => void;
}

/** Uma escolha de vínculo por sessão, sem persistir modelos/identificadores nem mexer nas vagas ativas. */
export default function SeletorP1({ pads, modo, principal, compartilhado, configurar }: Props) {
  const ativos = pads.filter(p => !p.pendente);
  const atual = ativos.find(p => p.token === principal)?.token ?? ativos[0]?.token ?? null;
  const compartilhadoAtivo = ativos.some(p => p.token === compartilhado) ? compartilhado : null;
  const nome = (p: PadLocal) => `Controle ${p.index+1} · ${p.id.replace(/\s*\(.*\)\s*$/, "").slice(0,40)}`;
  const campo = "min-h-11 w-full rounded-lg border border-white/20 bg-slate-950 px-2 text-sm text-white";
  return <fieldset className="grid gap-2 rounded-xl bg-white/5 p-3 text-white" aria-label="Controle do jogador 1">
    <legend className="px-1 text-xs font-black text-cyan-200">Quem controla o P1?</legend>
    <label className="grid gap-1 text-xs">Modo do P1
      <select className={campo} value={modo} onChange={e=>{
        const m=e.target.value as ModoP1;
        configurar(m,m==="controle"||m==="compartilhado"?atual:null,m==="compartilhado"?compartilhadoAtivo:null);
      }}>
        <option value="automatico">Automático (teclado/toque + 1 controle)</option>
        <option value="teclado">Somente teclado / toque</option>
        <option value="controle" disabled={!ativos.length}>Somente controle escolhido</option>
        <option value="compartilhado" disabled={!ativos.length}>Compartilhado (teclado/toque + controles)</option>
      </select>
    </label>
    {(modo==="controle"||modo==="compartilhado")&&<>
      <label className="grid gap-1 text-xs">Controle principal
        <select className={campo} value={principal??""} onChange={e=>configurar(modo,e.target.value,compartilhadoAtivo===e.target.value?null:compartilhadoAtivo)}>
          {!ativos.some(p=>p.token===principal)&&<option value={principal??""} disabled>Controle desconectado</option>}
          {ativos.map(p=><option key={p.token} value={p.token}>{nome(p)}</option>)}
        </select>
      </label>
      {modo==="compartilhado"&&<label className="grid gap-1 text-xs">Segundo controle (opcional)
        <select className={campo} value={compartilhado??""} onChange={e=>configurar(modo,principal,e.target.value||null)}>
          <option value="">Nenhum · outra vaga</option>
          {compartilhado&&!compartilhadoAtivo&&<option value={compartilhado} disabled>Controle desconectado</option>}
          {ativos.filter(p=>p.token!==principal).map(p=><option key={p.token} value={p.token}>{nome(p)}</option>)}
        </select>
      </label>}
    </>}
    <p className="text-xs text-white/65">A escolha vale na preparação desta partida. Controles não agrupados continuam em vagas próprias; uma desconexão não transfere a vaga.</p>
  </fieldset>;
}
