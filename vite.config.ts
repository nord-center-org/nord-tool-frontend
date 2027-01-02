import { defineConfig, loadEnv, type Plugin } from 'vite';
import react from '@vitejs/plugin-react';
import path from 'path';
import { lerLiberacaoJogos } from './src/react-app/utils/games/liberacaoJogos.ts';
import { JOGOS } from './src/react-app/utils/games/catalogo.ts';

/**
 * CSP do app publicado: só scripts próprios e chamadas para a própria origem e a API. Entra apenas no build
 * (no modo dev bloquearia o HMR do Vite). O token fica em sessionStorage, então limitar scripts é a defesa contra XSS.
 */
function cspDoBuild(origens: string): Plugin {
  const politica = [
    "default-src 'self'",
    "script-src 'self'",
    "style-src 'self' 'unsafe-inline'",
    // Marketing: fotos das contas e miniaturas dos posts vêm das CDNs do YouTube, do Instagram e do TikTok.
    "img-src 'self' data: blob: https://i.ytimg.com https://*.ytimg.com https://yt3.ggpht.com "
      + "https://yt3.googleusercontent.com https://*.cdninstagram.com https://*.fbcdn.net https://*.tiktokcdn.com "
      + "https://*.tiktokcdn-us.com https://*.tiktokcdn-eu.com",
    "font-src 'self' data:",
    // v11 (Repertório): o reconhecedor de letra baixa o modelo do Hugging Face uma vez (o áudio não sai do aparelho)
    `connect-src 'self' ${origens} https://huggingface.co https://*.huggingface.co https://*.hf.co`.replace(/\s+/g, ' ').trim(),
    "worker-src 'self' blob:",
    // áudio do Repertório (arquivos do aparelho e faixas separadas tocam por blob:)
    "media-src 'self' blob:",
    "frame-src 'self' blob:",
    "object-src 'none'",
    "base-uri 'self'",
    "form-action 'self'",
  ].join('; ');
  return {
    name: 'nord-csp',
    apply: 'build',
    transformIndexHtml(html, contexto) {
      if (path.resolve(contexto.filename) !== path.resolve(__dirname, "index.html")) return html;
      return html.replace('<head>', `<head>\n    <meta http-equiv="Content-Security-Policy" content="${politica}" />`);
    },
  };
}

/** O player PS2 é um documento separado; o restante do site não ganha COOP/COEP. */
function isolamentoPs2(): Plugin {
  const prepararServidor = (servidor: { middlewares: { use: (middleware: (
    req: { url?: string }, res: { setHeader: (nome: string, valor: string) => void }, next: () => void,
  ) => void) => void } }) => {
    servidor.middlewares.use((req, res, next) => {
      if ((req.url ?? '').startsWith('/games-player/ps2/')) {
        res.setHeader('Cross-Origin-Opener-Policy', 'same-origin');
        res.setHeader('Cross-Origin-Embedder-Policy', 'require-corp');
      }
      next();
    });
  };
  return { name: 'nord-isolamento-ps2', configureServer: prepararServidor, configurePreviewServer: prepararServidor };
}

export default defineConfig(({ command, mode }) => {
  const env = loadEnv(mode, process.cwd(), 'VITE_');
  const apiBase = env.VITE_API_BASE_URL ?? '';
  const lugiaBase = env.VITE_LUGIA_BASE_URL ?? '';
  let origemApi = '';
  let origemLugia = '';
  let origemErros = '';
  if (command === 'build') {
    const liberacao = lerLiberacaoJogos(env.VITE_NORDGAMES_AMBIENTE, env.VITE_NORDGAMES_LIBERACAO, JOGOS.map(j => j.id));
    if (process.env.RAILWAY_ENVIRONMENT_NAME?.toLowerCase() === 'develop' && liberacao.ambiente === 'producao') {
      throw new Error('Develop não pode receber o modo de liberação de produção do NordGames.');
    }
    const dsn = env.VITE_ERROS_DSN?.trim();
    if (dsn) {
      const alvo = URL.parse(dsn);
      if (!alvo || alvo.protocol !== 'https:' || alvo.port || alvo.password || !/^[a-f0-9]{32}$/i.test(alvo.username)
          || !/^o\d+\.ingest(?:\.us|\.de|\.eu)?\.sentry\.io$/.test(alvo.hostname) || !/^\/\d+$/.test(alvo.pathname)
          || alvo.search || alvo.hash) throw new Error('VITE_ERROS_DSN inválido para ingestão HTTPS do Sentry.');
      origemErros = alvo.origin;
    }
    if (!apiBase) {
      throw new Error('Defina VITE_API_BASE_URL (ex.: https://<backend>/api/v1/nord-tool) para gerar o build.');
    }
    origemApi = /^https?:\/\//.test(apiBase) ? new URL(apiBase).origin : '';
    // Lugia (chat multi-IA) fica no backend; a variável só aponta para outro servidor, se houver.
    origemLugia = /^https?:\/\//.test(lugiaBase) ? new URL(lugiaBase).origin : '';
  }

  return {
    // Games (multiplayer): o WebSocket das salas fica na mesma origem da API, em ws(s)://. Com API relativa, 'self' cobre.
    plugins: [react(), isolamentoPs2(), cspDoBuild([origemApi, origemApi.replace(/^http/, 'ws'), origemLugia, origemErros].filter(Boolean).join(' '))],
    build: {
      rollupOptions: {
        input: {
          app: path.resolve(__dirname, 'index.html'),
          ps2: path.resolve(__dirname, 'games-player/ps2/index.html'),
        },
      },
    },
    resolve: {
      alias: {
        '@': path.resolve(__dirname, './src'),
      },
    },
    server: {
      port: 5173,
      strictPort: true,
      proxy: {
        '/api': {
          target: 'http://localhost:8081',
          changeOrigin: true,
          secure: false,
        },
      },
    },
  };
});
