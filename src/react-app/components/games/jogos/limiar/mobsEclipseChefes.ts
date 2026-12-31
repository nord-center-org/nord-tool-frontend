import * as T from "three";
import { bancadaMob } from "./malhasBestiario.ts";
import { ROXO,PEDRA,SOMBRA,LAT,OSSO,CARVAO,SIM,placa,selo,lua,mascara } from "./mobsEclipseForma.ts";
export function esfinge(raiz:T.Group){
  function junta(pai:T.Group,nome:string,p:[number,number,number]){
    const j=new T.Group(),g=new T.Group();j.name="esfinge:"+nome;j.position.set(...p);
    g.position.copy(j.position).negate();j.add(g);pai.add(j);return g;
  }
  const corpo=junta(raiz,"corpo",[0,.72,-.13]),m=bancadaMob(corpo);
  m.ovo(ROXO,[0,.712,-.13],[.38,.385,.68],.18).name="esfinge:dorso";
  m.ovo(SOMBRA,[0,.93,.29],[.352,.406,.35],.23);
  const h=bancadaMob(junta(corpo,"mascara",[0,1.10,.31]));
  placa(h,[0,1.27,.37],[.274,.54,.238],PEDRA);
  mascara(h,0,1.42,.523,.248);selo(h,0,1.01,.59,.118);
  const cauda=junta(corpo,"cauda",[0,.61,-.63]);
  bancadaMob(cauda).galho(ROXO,[[0,.61,-.63,.107],[-.29,.49,-.81,.077],[-.52,.59,-.93,.058]]);
  bancadaMob(junta(cauda,"ponta",[-.52,.59,-.93])).galho(ROXO,[[-.52,.59,-.93,.058],[-.51,.84,-.83,.032],[-.391,.899,-.78,.005]]);
  const fissuras=new T.Group();fissuras.name="esfinge:fissuras";corpo.add(fissuras);
  const luz=bancadaMob(fissuras);
  for(const s of SIM){
    luz.galho("#b389e9",[[s*.104,1.087,-.28,.008],[s*.163,1.062,-.19,.012],[s*.141,1.074,-.107,.008],[s*.231,1.049,-.06,.007],[s*.253,1.016,-.002,.003]],5,true);
    for(const z of [-.52,.31]){
      const id=(z>0?"frente:":"tras:")+s;
      const perna=junta(corpo,"perna:"+id,[s*.243,.76,z]);
      bancadaMob(perna).galho(PEDRA,[[s*.243,.76,z,.138],[s*.263,.577,z-.039,.122],[s*.289,.431,z-.065,.103]],9);
      const canela=junta(perna,"canela:"+id,[s*.289,.431,z-.065]);
      bancadaMob(canela).galho(PEDRA,[[s*.289,.431,z-.065,.105],[s*.301,.303,z+.015,.088],[s*.287,.15,z+.13,.088]],9);
      const pata=bancadaMob(junta(canela,"pata:"+id,[s*.287,.15,z+.13]));
      pata.rocha(ROXO,[s*.289,.115,z+.211],[.138,.117,.174],.16*s);
      for(let i=0;i<3;i++)pata.ovo(OSSO,[s*.288+(i-1)*.065,.083,z+.34],[.030,.047,.065]);
    }
    h.galho(LAT,[[s*.05,1.48,.443,.038],[s*.275,1.50,.365,.04],[s*.307,1.204,.455,.028],[s*.224,1.074,.537,.004]],7);
    const asa=junta(corpo,"asa:"+s,[s*.22,1.22,-.18]);
    for(let i=0;i<5;i++){
      const x=s*(.22+i*.169),y=1.22+i*.057,z=-.18-i*.066;
      const a=bancadaMob(junta(asa,"placa:"+s+":"+i,[x,y,z]));
      a.rocha(i%2?PEDRA:ROXO,[x,y,z],[.12,.22+i*.018,.104],s*(-.13+i*.19)).rotation.z=s*(-.41+i*.06);
      a.folha(i%2?PEDRA:SOMBRA,[x,y+.049,z],[x+s*.122,y+.26,-.31-i*.07],[x+s*.228,y+.183,-.48-i*.071],.087,LAT);
    }
  }
}

export function rei(raiz:T.Group){
  function junta(pai:T.Group,nome:string,p:[number,number,number]){
    const j=new T.Group(),g=new T.Group();j.name="rei-eclipse:"+nome;j.position.set(...p);
    g.position.copy(j.position).negate();j.add(g);pai.add(j);return g;
  }
  const trono=junta(raiz,"trono",[0,.17,-.113]),m=bancadaMob(trono);
  const assento=m.malha(new T.BoxGeometry(.83,.25,.78),CARVAO,[0,.17,-.113]);assento.rotation.y=.074;assento.name="rei-eclipse:assento";
  placa(m,[0,.67,-.342],[.37,.9,.223],PEDRA);
  const tronco=junta(trono,"tronco",[0,.51,.08]),t=bancadaMob(tronco);
  t.galho("#3b3148",[[0,.26,.08,.31],[0,.576,.102,.32],[0,1.21,.159,.24],[0,1.59,.177,.32],[0,1.8,.17,.231]],12);
  placa(t,[0,1.44,.337],[.32,.57,.157],ROXO);selo(t,0,1.525,.473,.151);
  const cabeca=junta(tronco,"cabeca",[0,1.81,.18]),h=bancadaMob(cabeca);
  const coroa=junta(cabeca,"coroa",[0,2.244,.078]),c=bancadaMob(coroa);
  const disco=c.malha(new T.CylinderGeometry(.492,.492,.081,48),CARVAO,[0,2.244,.078]);disco.rotateX(Math.PI/2);
  c.malha(new T.TorusGeometry(.527,.028,8,48),LAT,[0,2.245,.068]);
  c.malha(new T.TorusGeometry(.490,.015,7,48),"#eca786",[0,2.245,.123],true).name="rei-eclipse:halo";
  placa(h,[0,2.012,.221],[.203,.46,.171],SOMBRA);mascara(h,0,2.063,.357,.211);
  for(const s of SIM){
    bancadaMob(junta(tronco,"manto:"+s,[s*.087,1.346,.324])).folha(SOMBRA,[s*.087,1.346,.324],[s*.42,.784,.357],[s*.42,.252,.416],.234,LAT);
    for(const alto of [true,false]){
      const id=(alto?"alto:":"baixo:")+s,y=alto?1.599:1.276;
      const ombro=junta(tronco,"ombro:"+id,[s*(alto?.331:.249),y,alto?.148:.197]),o=bancadaMob(ombro);
      const cot=alto?[s*.645,1.685,.186] as [number,number,number]:[s*.626,1.103,.125] as [number,number,number];
      const pun=alto?[s*.772,2.258,.416] as [number,number,number]:[s*.884,1.43,.461] as [number,number,number];
      if(alto)o.rocha(PEDRA,[s*.402,1.619,.119],[.21,.211,.177],s*.31);
      o.galho(alto?ROXO:SOMBRA,[[s*(alto?.331:.249),y,alto?.148:.197,alto?.133:.112],[...cot,alto?.101:.105]],9);
      const cotovelo=junta(ombro,"cotovelo:"+id,cot);
      bancadaMob(cotovelo).galho(alto?ROXO:SOMBRA,[[...cot,alto?.101:.105],[s*(alto?.715:.79),alto?1.96:1.26,alto?.369:.297,.082],[...pun,alto?.079:.071]],9);
      const mao=bancadaMob(junta(cotovelo,"mao:"+id,pun));
      const [x,yy,z]=pun;
      for(let i=0;i<3;i++){const xx=x+(i-1)*.055;
        mao.galho(OSSO,[[xx,yy,z,.039],[xx+s*.043,yy+.126,z+.035,.027],[xx+s*.031,yy+.174,z+.12,.005]],6);
      }
    }
    lua(c,s*.109,2.352,.209,.133).rotateZ(s*.211);
    for(let i=0;i<3;i++)placa(m,[s*(.184+i*.131),.49-i*.072,.267-i*.12],[.135,.187,.151],i%2?PEDRA:ROXO,.21*s);
  }
}
