import { BookOpen, Crown, Flame, Shield, Sparkles, Swords, Target, Zap } from "lucide-react";
import { cartasBestiario,type FiltroBestiario } from "./navegacaoBestiario";
import { CLASSES_BESTIARIO, type ClasseBestiario, type FichaBestiario } from "./bestiarioJardim";
import type { BiomaBestiario } from "./catalogosBestiario";
import RetratoCriaturaWilddraw from "./RetratoCriaturaWilddraw";

const SELOS={simples:Zap,forte:Shield,distancia:Target,elite:Swords,suporte:Sparkles,subchefe:Flame,chefe:Crown} satisfies Record<ClasseBestiario,typeof Zap>;

type Props={
  tipo:FiltroBestiario;
  mudarTipo:(tipo:FiltroBestiario)=>void;
  biomaAtivo:BiomaBestiario;
  criaturaAtiva:string;
  mobsVistos?:ReadonlySet<string>;
  abrir:(bioma:BiomaBestiario,criatura:FichaBestiario)=>void;
};

export default function CatalogoCriaturasWilddraw({tipo,mudarTipo,biomaAtivo,criaturaAtiva,abrir,mobsVistos}:Props){

  const cartas=cartasBestiario(tipo);
  const total=cartas.length;

  return <section className="wd-cat" aria-labelledby="wd-cat-titulo">
    <header className="wd-cat-header">
      <div><h3 id="wd-cat-titulo"><BookOpen aria-hidden="true"/> Catálogo de criaturas</h3><p>Abra qualquer carta para conferir o modelo em 3D.</p></div>
      <div className="wd-cat-filtros">
        <label htmlFor="wd-cat-tipo">Tipo</label>
        <select id="wd-cat-tipo" value={tipo} onChange={e=>{
          const alvo=e.currentTarget.value;
          mudarTipo(alvo in CLASSES_BESTIARIO ? alvo as ClasseBestiario : "todos");
        }}>
          <option value="todos">Todos os tipos</option>
          {Object.entries(CLASSES_BESTIARIO).map(([id,nome])=><option key={id} value={id}>{nome}</option>)}
        </select>
        <span className="wd-cat-total" role="status">{total} {total===1?"criatura":"criaturas"}</span>
      </div>
    </header>
    {total===0&&<p>Nenhuma criatura para este filtro.</p>}
    <div className="wd-cat-grade">{cartas.map(({bioma,f})=>{
      const Selo=SELOS[f.classe];
      const tipoCriatura=CLASSES_BESTIARIO[f.classe];
      const visto=mobsVistos?.has(bioma.id+":"+f.id)??true;
      return <button className="wd-cat-carta" type="button" key={bioma.id+"/"+f.id} data-tipo={f.classe} data-descoberto={visto}
        aria-label={f.nome+", "+tipoCriatura+", bioma "+bioma.numero+(visto?" · Descoberto":" · Não descoberto")}
        aria-pressed={bioma.id===biomaAtivo&&f.id===criaturaAtiva} onClick={()=>abrir(bioma.id,f)}>
        <RetratoCriaturaWilddraw bioma={bioma.id} ficha={f}/>
        <span className="wd-cat-selo"><Selo aria-hidden="true"/></span>
        <span className="wd-cat-numero" title={bioma.nome} aria-hidden="true">{String(bioma.numero).padStart(2,"0")}</span>
        <strong>{f.nome}</strong><small>{visto?tipoCriatura:"Não descoberto"}</small>
      </button>;
    })}</div>
  </section>;
}
