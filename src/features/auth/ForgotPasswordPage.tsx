import { ArrowLeft, Building2, Check, Mail } from "lucide-react";
import { useState } from "react";
import { Link } from "react-router";
import { Button, Card, Field, inputClass } from "../../components/ui";

export default function ForgotPasswordPage() {
  const [sent, setSent] = useState(false);
  return (
    <main className="grid min-h-screen place-items-center bg-slate-50 p-4 dark:bg-slate-950">
      <Card className="w-full max-w-md p-7">
        <span className="grid size-11 place-items-center rounded-xl bg-blue-600 text-white">
          <Building2 />
        </span>
        {sent ? (
          <div className="mt-6">
            <span className="grid size-12 place-items-center rounded-full bg-emerald-100 text-emerald-700">
              <Check />
            </span>
            <h1 className="mt-4 text-2xl font-bold">Solicitação registrada</h1>
            <p className="mt-2 text-sm text-slate-500">
              Em produção, um link temporário seria enviado por e-mail. Nenhuma mensagem externa foi
              enviada neste protótipo.
            </p>
            <Button asChild className="mt-6 w-full">
              <Link to="/">Voltar ao login</Link>
            </Button>
          </div>
        ) : (
          <>
            <h1 className="mt-6 text-2xl font-bold">Recuperar senha</h1>
            <p className="mt-2 text-sm text-slate-500">
              Informe o e-mail da sua conta para simular a recuperação.
            </p>
            <form
              className="mt-6 grid gap-4"
              onSubmit={(event) => {
                event.preventDefault();
                setSent(true);
              }}
            >
              <Field label="E-mail">
                <div className="relative">
                  <Mail className="absolute left-3.5 top-3.5 text-slate-400" size={17} />
                  <input type="email" required className={`${inputClass} pl-10`} />
                </div>
              </Field>
              <Button type="submit">Continuar</Button>
            </form>
            <Link
              to="/"
              className="mt-5 flex items-center justify-center gap-2 text-sm font-semibold text-blue-600"
            >
              <ArrowLeft size={15} />
              Voltar ao login
            </Link>
          </>
        )}
      </Card>
    </main>
  );
}
