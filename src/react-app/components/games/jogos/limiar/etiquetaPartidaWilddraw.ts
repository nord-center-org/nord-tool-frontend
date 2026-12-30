/** Etiqueta em pixels CSS, jamais proporcional ao zoom do terreno. */
export function pintarEtiquetaPartidaWilddraw(ctx:CanvasRenderingContext2D,nome:string,x:number,y:number,w:number,h:number){
 if(!nome||!Number.isFinite(x)||!Number.isFinite(y)||x<0||y<0||x>w||y>h)return;
 const largura=Math.min(166,Math.max(48,w*.45)),font=w<600?11:12,pad=5;
 ctx.save();ctx.textAlign="center";ctx.textBaseline="middle";
 ctx.font="600 "+font+"px system-ui, sans-serif";
 let tamanho=font,medida=ctx.measureText(nome).width;
 if(medida>largura-2*pad){tamanho=Math.max(8,Math.floor(font*(largura-2*pad)/medida*10)/10);ctx.font="600 "+tamanho+"px system-ui, sans-serif";medida=ctx.measureText(nome).width;}
 const tx=Math.min(largura-2*pad,medida),b=tx+2*pad,altura=tamanho+5;
 const cx=Math.max(b*.5+2,Math.min(w-b*.5-2,x)),cy=Math.max(altura*.5+2,Math.min(h-altura*.5-2,y));
 ctx.fillStyle="#172018d9";ctx.beginPath();ctx.roundRect(cx-b*.5,cy-altura*.5,b,altura,4);ctx.fill();
 ctx.fillStyle="#f7f1da";ctx.fillText(nome,cx,cy,tx);ctx.restore();
}