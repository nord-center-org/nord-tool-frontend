import * as T from "three";
import {bancadaMob} from "./malhasBestiario.ts";
const aço="#657185", sombra="#424050", ouro="#b69768", vidro="#9caaba";
export function galgoDaGaleria(g:T.Group){
 const artic=(pai:T.Group,n:string,p:[number,number,number])=>{const j=new T.Group(),q=new T.Group();j.name="espelhos:galgo:"+n;j.position.set(...p);q.position.copy(j.position).negate();j.add(q);pai.add(j);return q;};
 const corpo=artic(g,"corpo",[0,.561,.082]),m=bancadaMob(corpo),h=artic(corpo,"cabeca",[0,.824,.343]),mh=bancadaMob(h),mt=bancadaMob(artic(corpo,"cauda",[0,.540,-.413]));

  m.galho(sombra,[[0,.512,-.443,.134],[0,.514,-.205,.131],[0,.561,.082,.180],[0,.572,.259,.151],[0,.688,.319,.119],[0,.824,.343,.093]],12);
  m.ovo(aço,[0,.566,.107],[.187,.188,.238],.15);
  mh.ovo(vidro,[0,.844,.373],[.111,.101,.130],.21).material.metalness=.25;
  mh.ovo(aço,[0,.803,.488],[.089,.051,.120],.19);
  mh.ovo(sombra,[0,.808,.596],[.039,.035,.034]);
  mt.galho(aço,[[0,.540,-.413,.051],[.060,.508,-.566,.040],[.124,.384,-.683,.030],[.148,.207,-.712,.014],[.112,.168,-.668,.005]],8);
  for(const s of [-1,1]){
    mh.olho(s*.066,.855,.473,.026,"#ead3a3");
    const mo=bancadaMob(artic(h,"orelha:"+s,[s*.071,.892,.371]));mo.folha(sombra,[s*.071,.892,.371],[s*.160,.991,.269],[s*.185,.918,.218],.066,ouro);
    mo.galho(aço,[[s*.067,.896,.375,.017],[s*.111,.927,.314,.021],[s*.163,.921,.251,.013],[s*.183,.916,.226,.005]],7);
    for(const z of [.204,-.354]){
      const frente=z>0,b=s*(frente?.142:.153),c=s*(frente?.154:.181);
      const kz=z+(frente?-.026:.065),u=artic(corpo,"coxa:"+s+":"+z,[b,.575,z]),mu=bancadaMob(u),ml=bancadaMob(artic(u,"canela:"+s+":"+z,[b,.356,kz]));mu.galho(aço,[[b,.575,z,.071],[b,.356,kz,.064]],9);ml.galho(aço,[[b,.356,kz,.064],[c,.169,z+(frente?.006:-.084),.034],[c,.059,z+.032,.028]],9);
      ml.ovo(sombra,[c,.050,z+.070],[.057,.049,.089]);
      mu.ovo(ouro,[b,.367,z+(frente?-.020:.057)],[.062,.061,.062]);
      ml.galho(vidro,[[b+s*.011,.305,z,.022],[c+s*.015,.210,z-.011,.019],[c+s*.019,.145,z+.001,.013]],7);
    }
    for(let k=0;k<6;k++){
      const z=.18-k*.088,w=.147-.008*k,y=.571-.009*k;
      const mr=bancadaMob(artic(corpo,"costela:"+s+":"+k,[0,y,z]));const malha=new T.BufferGeometry();
      malha.setAttribute("position",new T.Float32BufferAttribute([s*w*.38,y+.119,z,s*(w+.026),y+.068,z-.032,s*(w+.038),y-.057,z-.056,s*(w+.007),y-.115,z-.005,s*(w+.062),y+.023,z+.036],3));
      malha.setIndex([0,1,4,1,2,4,2,3,4,3,0,4]);malha.computeVertexNormals();mr.malha(malha,k%2?aço:vidro).material.metalness=.32;
      mr.galho(ouro,[[s*w*.42,y+.105,z,.008],[s*(w+.030),y+.064,z-.032,.007],[s*(w+.041),y-.060,z-.055,.006]],6);
    }
  }
}
