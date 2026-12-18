/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/react-app/**/*.{js,ts,jsx,tsx}",
  ],
  // A regex /[-:T]/ do ComprovantesModal vira a classe inválida "-: T"; o minificador
  // de CSS do Vite 8 (lightningcss) recusa a regra, então ela não é gerada.
  blocklist: ["[-:T]"],
  theme: {
    extend: {
      // Padrão visual NordTool (ver docs/PADRAO_VISUAL.md).
      keyframes: {
        "nt-aparecer": { from: { opacity: "0" }, to: { opacity: "1" } },
        "nt-entrada": { from: { opacity: "0", transform: "translateY(6px)" }, to: { opacity: "1", transform: "none" } },
        "nt-surgir": { from: { opacity: "0", transform: "scale(0.96)" }, to: { opacity: "1", transform: "none" } },
        "nt-da-esquerda": { from: { opacity: "0", transform: "translateX(-8px)" }, to: { opacity: "1", transform: "none" } },
        "nt-da-direita": { from: { opacity: "0", transform: "translateX(8px)" }, to: { opacity: "1", transform: "none" } },
        "nt-flutuar": { "0%, 100%": { transform: "translateY(0)" }, "50%": { transform: "translateY(-5px)" } },
      },
      // "backwards": a animação não fica aplicada depois de terminar. Com "both" o elemento seguia criando
      // contexto de empilhamento e prendia os modais das telas debaixo do botão do menu.
      animation: {
        aparecer: "nt-aparecer 200ms ease-out backwards",
        entrada: "nt-entrada 260ms cubic-bezier(0.2, 0.8, 0.2, 1) backwards",
        surgir: "nt-surgir 200ms cubic-bezier(0.2, 0.8, 0.2, 1) backwards",
        "da-esquerda": "nt-da-esquerda 220ms ease-out backwards",
        "da-direita": "nt-da-direita 220ms ease-out backwards",
        // Só o mascote Lugia Nexus (tela inicial): flutuação lenta e contínua.
        flutuar: "nt-flutuar 3.2s ease-in-out infinite",
      },
    },
  },
  plugins: [],
};
