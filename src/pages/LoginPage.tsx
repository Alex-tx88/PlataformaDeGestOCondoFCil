import { Building2, Check, Eye, EyeOff, LockKeyhole, Mail, Moon, Sun } from "lucide-react";
import { useEffect, useState } from "react";
import { useNavigate } from "react-router";
import { Button, inputClass } from "../components/ui";
import { roleLabels } from "../data/mock";
import useTenantData from "../hooks/useTenantData";
import type { Role } from "../types";

const roles: { id: Role; helper: string }[] = [
  { id: "sindico", helper: "Gestão completa do condomínio" },
  { id: "porteiro", helper: "Controle de portaria e entregas" },
  { id: "morador", helper: "Serviços e comunicação" },
  { id: "admin", helper: "Gestão da plataforma SaaS" },
];

export default function LoginPage() {
  const [role, setRole] = useState<Role>("sindico");
  const [show, setShow] = useState(false);
  const [email, setEmail] = useState("demo@condofacil.com.br");
  const [password, setPassword] = useState("12345678");
  const [error, setError] = useState("");
  const [darkMode, setDarkMode] = useState(
    () => localStorage.getItem("condofacil-theme") === "dark",
  );
  const navigate = useNavigate();
  const { credentials } = useTenantData();

  useEffect(() => {
    document.documentElement.classList.toggle("dark", darkMode);
    localStorage.setItem("condofacil-theme", darkMode ? "dark" : "light");
  }, [darkMode]);

  return (
    <main className="relative grid min-h-screen bg-white transition-colors dark:bg-slate-950 lg:grid-cols-[1.05fr_.95fr]">
      <button
        type="button"
        onClick={() => setDarkMode((value) => !value)}
        className="absolute right-5 top-5 z-20 grid size-11 place-items-center rounded-xl border border-slate-200 bg-white text-slate-600 shadow-sm transition hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200 dark:hover:bg-slate-800"
        title={darkMode ? "Ativar tema claro" : "Ativar tema escuro"}
        aria-label={darkMode ? "Ativar tema claro" : "Ativar tema escuro"}
      >
        {darkMode ? <Sun size={19} /> : <Moon size={19} />}
      </button>
      <section className="relative hidden overflow-hidden bg-[#122b42] p-12 text-white dark:bg-[#081a2b] lg:flex lg:flex-col lg:justify-between">
        <div className="absolute -right-40 -top-40 size-[500px] rounded-full bg-blue-500/15 blur-3xl" />
        <div className="absolute -bottom-24 left-20 size-80 rounded-full bg-cyan-400/10 blur-3xl" />
        <div className="relative flex items-center gap-3">
          <span className="grid size-11 place-items-center rounded-xl bg-blue-600">
            <Building2 />
          </span>
          <span className="text-2xl font-extrabold">
            Condo<span className="text-blue-400">Fácil</span>
          </span>
        </div>
        <div className="relative max-w-xl">
          <span className="mb-6 inline-flex rounded-full border border-blue-400/20 bg-blue-400/10 px-4 py-2 text-xs font-bold uppercase tracking-wider text-blue-300">
            Gestão que aproxima
          </span>
          <h1 className="text-5xl font-extrabold leading-[1.08] tracking-tight">
            Seu condomínio mais simples, conectado e eficiente.
          </h1>
          <p className="mt-6 max-w-lg text-lg leading-relaxed text-slate-300">
            Todas as rotinas do seu condomínio em uma plataforma segura, intuitiva e feita para
            facilitar o dia a dia.
          </p>
        </div>
        <div className="relative flex gap-8 text-sm text-slate-300">
          {["Dados protegidos", "Suporte humanizado", "Acesso 24 horas"].map((item) => (
            <span className="flex items-center gap-2" key={item}>
              <Check className="text-emerald-400" size={17} />
              {item}
            </span>
          ))}
        </div>
      </section>
      <section className="flex items-center justify-center bg-white p-5 transition-colors dark:bg-slate-950 md:p-10">
        <form
          className="w-full max-w-[480px]"
          onSubmit={(e) => {
            e.preventDefault();
            const credential = credentials.find(
              (item) =>
                item.email.toLowerCase() === email.trim().toLowerCase() &&
                item.password === password &&
                item.profile === role,
            );
            if (!credential) {
              setError("E-mail, senha ou perfil de acesso inválido.");
              return;
            }
            setError("");
            localStorage.setItem("condofacil-role", credential.profile);
            localStorage.setItem("condofacil-credential-id", credential.id);
            navigate(`/${credential.profile}`);
          }}
        >
          <div className="mb-9 flex items-center gap-3 lg:hidden">
            <span className="grid size-10 place-items-center rounded-xl bg-blue-600 text-white">
              <Building2 />
            </span>
            <span className="text-xl font-extrabold text-slate-900 dark:text-white">
              CondoFácil
            </span>
          </div>
          <h2 className="text-3xl font-extrabold tracking-tight text-slate-900 dark:text-white">
            Bem-vindo de volta
          </h2>
          <p className="mt-2 text-slate-500 dark:text-slate-400">
            Entre com sua conta para acessar o condomínio.
          </p>
          <div className="mt-8 grid gap-5">
            <label className="grid gap-2 text-sm font-semibold text-slate-700 dark:text-slate-200">
              E-mail
              <div className="relative">
                <Mail className="absolute left-3.5 top-3.5 text-slate-400" size={18} />
                <input
                  className={`${inputClass} pl-11`}
                  type="email"
                  value={email}
                  onChange={(event) => {
                    setEmail(event.target.value);
                    setError("");
                  }}
                  required
                />
              </div>
            </label>
            <label className="grid gap-2 text-sm font-semibold text-slate-700 dark:text-slate-200">
              <span className="flex justify-between">
                Senha
                <a className="font-medium text-blue-600 hover:underline" href="#">
                  Esqueci minha senha
                </a>
              </span>
              <div className="relative">
                <LockKeyhole className="absolute left-3.5 top-3.5 text-slate-400" size={18} />
                <input
                  className={`${inputClass} pl-11 pr-11`}
                  type={show ? "text" : "password"}
                  value={password}
                  onChange={(event) => {
                    setPassword(event.target.value);
                    setError("");
                  }}
                  required
                />
                <button
                  type="button"
                  onClick={() => setShow(!show)}
                  className="absolute right-3.5 top-3.5 text-slate-400"
                >
                  {show ? <EyeOff size={18} /> : <Eye size={18} />}
                </button>
              </div>
            </label>
          </div>
          {error && (
            <div className="mt-4 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm font-medium text-red-700 dark:border-red-900 dark:bg-red-950/40 dark:text-red-300">
              {error}
            </div>
          )}
          <div className="mt-7">
            <p className="mb-3 text-xs font-bold uppercase tracking-wider text-slate-400">
              Escolha um perfil de demonstração
            </p>
            <div className="grid gap-2 sm:grid-cols-2">
              {roles.map((item) => (
                <button
                  type="button"
                  key={item.id}
                  onClick={() => setRole(item.id)}
                  className={`rounded-xl border p-3 text-left transition ${role === item.id ? "border-blue-500 bg-blue-50 ring-3 ring-blue-100 dark:bg-blue-950/50 dark:ring-blue-950" : "border-slate-200 hover:border-slate-300 dark:border-slate-700 dark:hover:border-slate-500 dark:hover:bg-slate-900"}`}
                >
                  <span className="block text-sm font-bold text-slate-800 dark:text-slate-100">
                    {roleLabels[item.id]}
                  </span>
                  <span className="mt-0.5 block text-xs text-slate-500 dark:text-slate-400">
                    {item.helper}
                  </span>
                </button>
              ))}
            </div>
          </div>
          <Button className="mt-7 w-full" type="submit">
            Entrar no CondoFácil
          </Button>
          <p className="mt-8 text-center text-xs text-slate-400">
            Ambiente demonstrativo • Seus dados estão protegidos
          </p>
        </form>
      </section>
    </main>
  );
}
