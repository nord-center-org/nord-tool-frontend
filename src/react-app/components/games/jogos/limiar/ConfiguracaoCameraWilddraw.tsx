import {useEffect,useState} from "react";
import {lerCameraWilddraw,salvarCameraWilddraw,observarCameraWilddraw,type CameraWilddraw} from "./preferenciaCameraWilddraw";
export default function ConfiguracaoCameraWilddraw({idUsuario}:{idUsuario?:number}={}){
 const [valor,setValor]=useState(()=>lerCameraWilddraw(idUsuario));
 useEffect(()=>observarCameraWilddraw(setValor,idUsuario),[idUsuario]);
 function mudar(p:CameraWilddraw){setValor(salvarCameraWilddraw(p,idUsuario));}
 return <section className="wd-config-camera" aria-label="Câmera Wilddraw">
 <h3>Câmera do Wilddraw</h3><label>Distância da câmera (3D)
 <select value={valor.zoom} onChange={e=>mudar({...valor,zoom:Number(e.target.value) as CameraWilddraw["zoom"]})}>
 <option value={1}>Visão ampla</option><option value={1.12}>Mais próxima</option><option value={1.24}>Próxima</option>
 </select></label><label className="wd-config-camera-check"><input type="checkbox" checked={valor.cinematica} onChange={e=>mudar({...valor,cinematica:e.target.checked})}/>Aproximar suavemente em chefes e impactos importantes</label>
 <p>A Coleção continua mostrando o mapa completo.</p></section>;
}
