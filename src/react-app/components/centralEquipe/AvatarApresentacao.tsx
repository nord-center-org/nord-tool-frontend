import { useEffect, useRef, useState } from "react";
import { APRESENTACAO, quadroDeApresentacao, siglaDoNome, slugDeApresentacao } from "@/react-app/utils/centralEquipe/apresentacao";

const raiz = `${import.meta.env.BASE_URL}assets/team/`;
const { altura, largura, duracao, colunas } = APRESENTACAO;

export default function AvatarApresentacao({ slug, nome, aceno, permitirMovimento }: {
  slug: string; nome: string; aceno: boolean; permitirMovimento: boolean;
}) {
  const oficial = slugDeApresentacao(slug);
  const [falhas, setFalhas] = useState<ReadonlySet<string>>(() => new Set());
  const [folha, setFolha] = useState<{ slug: string; imagem: HTMLImageElement }>();
  const palco = useRef<HTMLDivElement>(null);
  const tela = useRef<HTMLCanvasElement>(null);
  const [proximo, setProximo] = useState(false);
  const animacao = useRef(0);
  const poster = `apresentacao-${slug}.webp?v=corpo-fixo`;
  const mostrar = oficial && !falhas.has(poster);

  useEffect(() => {
    const alvo = palco.current;
    if (!alvo || !mostrar || typeof IntersectionObserver === "undefined") return;
    const obs = new IntersectionObserver(([e]) => {
      if (e.isIntersecting) { setProximo(true); obs.disconnect(); }
    }, { rootMargin: "130px" });
    obs.observe(alvo);
    return () => obs.disconnect();
  }, [mostrar]);

  const carregar = mostrar && (proximo || aceno);
  useEffect(() => {
    if (!carregar) return;
    let ativo = true;
    const imagem = new Image();
    imagem.decoding = "async";
    imagem.src = `${raiz}apresentacao-${slug}-movimento32.webp`;
    void imagem.decode().then(() => {
      if (!ativo) return;
      const ctx = tela.current?.getContext("2d");
      ctx?.drawImage(imagem, 0, 0, largura, altura, 0, 0, largura, altura);
      setFolha({ slug, imagem });
    }, () => {});
    return () => { ativo = false; };
  }, [carregar, slug]);

  useEffect(() => {
    const alvo = tela.current;
    return () => {
      if (animacao.current) cancelAnimationFrame(animacao.current);
      animacao.current = 0;
      if (alvo) alvo.dataset.pronto = "false";
    };
  }, [permitirMovimento, slug, mostrar]);

  useEffect(() => {
    if (!mostrar || !aceno || !permitirMovimento || folha?.slug !== slug || animacao.current) return;
    const alvo = tela.current;
    const ctx = alvo?.getContext("2d");
    if (!alvo || !ctx) return;
    let inicio: number | undefined;
    let ultimo = -1;
    const pintar = (agora: number) => {
      inicio ??= agora;
      const decorrido = agora - inicio;
      const quadro = quadroDeApresentacao(decorrido);
      if (quadro !== ultimo) {
        const sx = (quadro % colunas) * largura, sy = Math.floor(quadro / colunas) * altura;
        ctx.clearRect(0, 0, largura, altura);
        ctx.drawImage(folha.imagem, sx, sy, largura, altura, 0, 0, largura, altura);
        if (ultimo === -1) alvo.dataset.pronto = "true";
        ultimo = quadro;
      }
      if (decorrido >= duracao) {
        alvo.dataset.pronto = "false";
        animacao.current = 0;
      } else animacao.current = requestAnimationFrame(pintar);
    };
    animacao.current = requestAnimationFrame(pintar);
  }, [aceno, permitirMovimento, folha, slug, mostrar]);

  return <div className="ce-apresentacao" aria-hidden="true">
    <span className="ce-apresentacao-chao" />
    {mostrar ? <div className="ce-apresentacao-palco" ref={palco}>
      <img className="ce-apresentacao-avatar ce-apresentacao-poster" src={raiz + poster}
        alt="" width={224} height={256} draggable={false} decoding="async"
        onError={() => setFalhas(antes => new Set([...antes, poster]))} />
      <canvas ref={tela} className="ce-apresentacao-avatar ce-apresentacao-gesto"
        width={largura} height={altura} data-pronto="false" />
    </div> : <span className="ce-apresentacao-iniciais">{siglaDoNome(nome)}</span>}
  </div>;
}
