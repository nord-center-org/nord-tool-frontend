import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import "@/react-app/index.css";
import "@/react-app/tema-escuro.css";
import "@/react-app/estudio.css";
import App from "@/react-app/App.tsx";
import { prepararSessaoDoApp } from "@/react-app/services/sessaoApp";

import { instalarTelemetria } from "@/react-app/services/telemetriaErros";

const versaoBuild = import.meta.env.VITE_BUILD_REVISION?.trim()
  || import.meta.env.VITE_BUILD_DEPLOYMENT_ID?.replace(/-/g, "")
  || "";
instalarTelemetria(import.meta.env.VITE_ERROS_DSN, versaoBuild);

// No app Android e no Exe, se o app foi fechado, a sessão volta pelo aparelho antes da primeira tela (sem passar pelo login).
void prepararSessaoDoApp().finally(() => {
  createRoot(document.getElementById("root")!).render(
    <StrictMode>
      <App />
    </StrictMode>
  );
});

// Service worker só para as notificações no celular (sem cache: ver public/sw.js).
if ("serviceWorker" in navigator) {
  window.addEventListener("load", () => { navigator.serviceWorker.register("/sw.js").catch(() => { /* sem notificações */ }); });
}
