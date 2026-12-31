export interface ParticipanteTorneio {id:string;nome:string}
export interface DueloTorneio {
  id:string;a:string|null;b:string|null;estado:"aguarda"|"pronto"|"bye"|"concluido";vencedor:string|null;
}
export interface ChaveTorneio {
  participantes:readonly ParticipanteTorneio[];
  resultados:Readonly<Record<string,string>>;
  rodadas:readonly (readonly DueloTorneio[])[];
  campeao:string|null;
}
function pares(n:number){return n===2?[1,2]:n===4?[1,4,2,3]:[1,8,4,5,2,7,3,6];}
function montar(participantes:readonly ParticipanteTorneio[],resultados:Readonly<Record<string,string>>):ChaveTorneio{
  const tamanho=participantes.length<=2?2:participantes.length<=4?4:8;
  let slots:(string|null)[]=pares(tamanho).map(i=>participantes[i-1]?.id??null);
  let anteriores:readonly DueloTorneio[]=[];
  const rodadas:DueloTorneio[][]=[];
  for(let r=0;slots.length>1;r++){
    const atual:DueloTorneio[]=[];
    for(let i=0;i<slots.length;i+=2){
      const id=`r${r+1}-${i/2+1}`,a=slots[i],b=slots[i+1];
      // Uma vaga nula na primeira rodada é bye; nas demais, pode ainda estar aguardando resultado.
      const determinados=r===0||(anteriores[i].estado!=="aguarda"&&anteriores[i].estado!=="pronto"&&anteriores[i+1].estado!=="aguarda"&&anteriores[i+1].estado!=="pronto");
      let estado:DueloTorneio["estado"]="aguarda",vencedor:string|null=null;
      if(determinados){
        if(!a||!b){estado="bye";vencedor=a??b;}
        else if(Object.hasOwn(resultados,id)&&(resultados[id]===a||resultados[id]===b)){estado="concluido";vencedor=resultados[id];}
        else estado="pronto";
      }
      atual.push({id,a,b,estado,vencedor});
    }
    rodadas.push(atual);anteriores=atual;slots=atual.map(p=>p.vencedor);
  }
  return {participantes,resultados,rodadas,campeao:rodadas.at(-1)?.[0]?.vencedor??null};
}
/** 2–8 participantes ordenados pela classificação, bye para melhores sementes. */
export function criarChaveTorneio(lista:readonly ParticipanteTorneio[]):ChaveTorneio{
  if(lista.length<2||lista.length>8)throw new Error("Torneio exige 2 a 8 participantes");
  const vistos=new Set<string>(),participantes:ParticipanteTorneio[]=[];
  for(const p of lista){
    if(typeof p.id!=="string"||!/^[a-zA-Z0-9_-]{1,64}$/.test(p.id)||vistos.has(p.id)||typeof p.nome!=="string"||!p.nome.trim()||p.nome.length>160)throw new Error("Participante inválido");
    vistos.add(p.id);participantes.push({...p});
  }
  return montar(participantes,{});
}
/** Resultado só para a partida pronta e participante real; repetição/conflito não muda a chave. */
export function registrarDueloTorneio(chave:ChaveTorneio,duelo:string,vencedor:string):ChaveTorneio{
  const jogo=chave.rodadas.flat().find(p=>p.id===duelo);
  if(!jogo||jogo.estado!=="pronto"||(vencedor!==jogo.a&&vencedor!==jogo.b))return chave;
  return montar(chave.participantes,{...chave.resultados,[duelo]:vencedor});
}