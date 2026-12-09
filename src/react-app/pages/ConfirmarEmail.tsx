import { useEffect, useRef, useState } from "react";
import { Link, useSearchParams } from "react-router";
import { CheckCircle2, Loader2, MailWarning } from "lucide-react";

import TelaPublica, { classeBotaoPublico } from "@/react-app/components/auth/TelaPublica";
import { ApiError } from "@/react-app/services/apiClient";
import { authService } from "@/react-app/services/AuthService";

/** Acessos v4: o link do e-mail de cadastro abre aqui e confirma a conta sozinho (o token vale uma vez). */
export default function ConfirmarEmailPage() {
  const [params] = useSearchParams();
  const token = params.get("token") ?? "";
  const [estado, setEstado] = useState<{ ok: boolean; texto: string } | null>(
    token ? null : { ok: false, texto: "Link inválido. Entre no NordTool e peça um novo link de confirmação." },
  );
  const enviado = useRef(false);

  useEffect(() => {
    // Em modo estrito o efeito roda duas vezes: o token só pode ser gasto uma.
    if (!token || enviado.current) return;
    enviado.current = true;
    authService.confirmarEmail(token)
      .then(r => setEstado({ ok: true, texto: r?.txMensagem ?? "E-mail confirmado." }))
      .catch(e => setEstado({ ok: false, texto: e instanceof ApiError ? e.message : "Não foi possível conectar ao servidor. Tente novamente." }));
  }, [token]);

  return (
    <TelaPublica subtitulo="Confirmar e-mail">
      {estado === null ? (
        <p role="status" className="flex items-center justify-center gap-2 text-sm text-slate-500">
          <Loader2 className="h-4 w-4 animate-spin" /> Confirmando...
        </p>
      ) : (
        <div role={estado.ok ? "status" : "alert"} className="space-y-3 text-center">
          {estado.ok ? <CheckCircle2 className="mx-auto h-12 w-12 text-green-500" /> : <MailWarning className="mx-auto h-12 w-12 text-amber-500" />}
          <p className="text-sm text-slate-600">{estado.texto}</p>
          <Link to="/" className={classeBotaoPublico}>Entrar no NordTool</Link>
        </div>
      )}
    </TelaPublica>
  );
}
