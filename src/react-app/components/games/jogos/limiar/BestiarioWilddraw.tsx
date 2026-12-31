import {AFINIDADE_ELEMENTAL_BIOMA_WILDDRAW} from "./defesaTipadaWilddraw";
import {FRAQUEZA_ELEMENTAL_BIOMA_WILDDRAW} from "../../../../utils/games/elementosCombateWilddraw";
import { lazy, Suspense, useRef } from "react";
import { CLASSES_BESTIARIO,type FichaBestiario } from "./bestiarioJardim";
import { BIOMAS_BESTIARIO,type BiomaBestiario } from "./catalogosBestiario";
import { criaturasDoBioma,navegarBestiario,type FiltroBestiario } from "./navegacaoBestiario";
import CatalogoCriaturasWilddraw from "./CatalogoCriaturasWilddraw";
import "./BestiarioWilddraw.css";

const VisorBestiario=lazy(()=>import("./VisorBestiario"));
const grupos=Object.entries(CLASSES_BESTIARIO);
type Selecao={bioma:BiomaBestiario;id:string};
export default function BestiarioWilddraw({bioma,mudarBioma,tipo,mudarTipo,selecao,definirSelecao,mobsVistos}:{
  bioma:BiomaBestiario;mudarBioma:(b:BiomaBestiario)=>void;
  tipo:FiltroBestiario;mudarTipo:(t:FiltroBestiario)=>void;
  selecao:Selecao|null;definirSelecao:(s:Selecao)=>void;mobsVistos?:ReadonlySet<string>;
}){
  const ficha=BIOMAS_BESTIARIO.find(b=>b.id===bioma)!;
  const criaturas=criaturasDoBioma(bioma,tipo);
  const gruposVisiveis=grupos.filter(([classe])=>tipo==="todos"||classe===tipo);
  const visor=useRef<HTMLDivElement>(null);
  const mob=(selecao?.bioma===bioma?criaturas.find(f=>f.id===selecao.id):undefined)??criaturas[0];
  function selecionar(f: FichaBestiario){definirSelecao({bioma,id:f.id});}
  function abrirCarta(origem: BiomaBestiario,f: FichaBestiario){
    definirSelecao({bioma:origem,id:f.id});
    if(origem!==bioma)mudarBioma(origem);
    visor.current?.focus({preventScroll:true});
    visor.current?.scrollIntoView({block:"start"});
  }
  const indice=criaturas.indexOf(mob);
  const visto=(f: FichaBestiario)=>mobsVistos?.has(bioma+":"+f.id)??true;
  function ir(delta:number){
    const alvo=navegarBestiario(bioma,mob.id,tipo,delta);
    definirSelecao({bioma:alvo.bioma.id,id:alvo.f.id});
    if(alvo.bioma.id!==bioma)mudarBioma(alvo.bioma.id);
  }
  return <section className="wd-best" aria-labelledby="wd-best-titulo">
    <header className="wd-best-cabeca">
      <div><p>Bioma {ficha.numero} · {ficha.nome}</p><h2 id="wd-best-titulo">Bestiário</h2></div>
      <div className="wd-best-bioma"><label htmlFor="wd-best-bioma">Bioma</label><select id="wd-best-bioma" value={bioma} onChange={e=>{const alvo=BIOMAS_BESTIARIO.find(b=>b.id===e.target.value);if(alvo){definirSelecao({bioma:alvo.id,id:criaturasDoBioma(alvo.id,tipo)[0].id});mudarBioma(alvo.id);}}}>
        {BIOMAS_BESTIARIO.map(b=><option key={b.id} value={b.id}>{b.nome}</option>)}
      </select><span>{criaturas.length} criaturas</span></div>
    </header>
    <div className="wd-best-escolher"><label htmlFor="wd-best-escolher">Criatura</label>
      <select id="wd-best-escolher" value={mob.id} onChange={e=>{const alvo=criaturas.find(f=>f.id===e.target.value);if(alvo)selecionar(alvo);}}>
        {gruposVisiveis.map(([classe,nome])=><optgroup key={classe} label={nome}>
          {criaturas.filter(f=>f.classe===classe).map(f=><option key={f.id} value={f.id}>{f.nome}{visto(f)?"":" · Não descoberto"}</option>)}
        </optgroup>)}
      </select>
    </div>
    <div className="wd-best-corpo">
      <div className="wd-best-ficha" data-classe={mob.classe} data-descoberto={visto(mob)} ref={visor} tabIndex={-1}>
        <div className="wd-best-head" aria-live="polite">
          <small>{CLASSES_BESTIARIO[mob.classe]} · {String(indice+1).padStart(2,"0")}/{criaturas.length}</small>
          <h3>{mob.nome}</h3>
          {visto(mob)&&<small className="wd-best-afinidade" style={{display:"block",letterSpacing:"normal",textTransform:"none",fontSize:".85rem",marginTop:".25rem"}}>Resiste a {AFINIDADE_ELEMENTAL_BIOMA_WILDDRAW[bioma]} · Vulnerável a {FRAQUEZA_ELEMENTAL_BIOMA_WILDDRAW[bioma]}</small>}
        </div>
        <Suspense fallback={<div className="wd-best-visual" role="status">Carregando modelo…</div>}>
          <div className="wd-colecao-previa-mob">{!visto(mob)&&<span className="wd-descoberta-selo">Não descoberto</span>}<VisorBestiario key={bioma} mob={mob} bioma={bioma}/></div>
        </Suspense>
        <div className="wd-best-detalhe">
          <p><strong>{mob.marca}</strong><br/>{mob.descricao}</p>
          <div className="wd-best-paginacao" role="group" aria-label="Navegar entre criaturas">
            <button type="button" aria-label="Criatura anterior" onClick={()=>ir(-1)}>‹</button>
            <button type="button" aria-label="Próxima criatura" onClick={()=>ir(1)}>›</button>
          </div>
        </div>
      </div>
      <div className="wd-best-lista" aria-label="Criaturas por categoria">
        {gruposVisiveis.map(([classe,nome])=><div className="wd-best-grupo" key={classe}>
          <h3>{nome}</h3>
          {criaturas.filter(f=>f.classe===classe).map(f=>
            <button type="button" key={f.id} aria-pressed={mob.id===f.id} data-descoberto={visto(f)} aria-label={f.nome+(visto(f)?" · Descoberto":" · Não descoberto")} onClick={()=>selecionar(f)}>{f.nome}</button>)}
        </div>)}
      </div>
    </div>
    <CatalogoCriaturasWilddraw tipo={tipo} mudarTipo={t=>{mudarTipo(t);const lista=criaturasDoBioma(bioma,t);definirSelecao({bioma,id:lista.find(f=>f.id===mob.id)?.id??lista[0].id});}} biomaAtivo={bioma} criaturaAtiva={mob.id} abrir={abrirCarta} mobsVistos={mobsVistos}/>
  </section>;
}
