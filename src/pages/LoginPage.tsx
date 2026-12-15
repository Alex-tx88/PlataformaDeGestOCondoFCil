import { Building2, Check, Moon, ShieldCheck, Sun, Users } from "lucide-react";
import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router";
import { Button } from "../components/ui";
import { useAuth } from "../contexts/AuthContext";
import { demoIdentities, initialMemberships } from "../data/tenantMock";
import { roleFromMembership } from "../services/authorizationService";

export default function LoginPage() {
  const [identityId, setIdentityId] = useState("demo-roberto");
  const [darkMode, setDarkMode] = useState(
    () => localStorage.getItem("condofacil-theme") === "dark",
  );
  const { startDemoSession } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    document.documentElement.classList.toggle("dark", darkMode);
    localStorage.setItem("condofacil-theme", darkMode ? "dark" : "light");
  }, [darkMode]);

  const enterDemo = () => {
    const identity = demoIdentities.find((item) => item.id === identityId);
    if (!identity) return;
    startDemoSession(identity.id);
    const membership = initialMemberships.find((item) => item.id === identity.primaryMembershipId);
    if (membership) {
      localStorage.setItem("condofacil-selected-tenant", membership.condominiumId);
    }
    const role = identity.globalRole || roleFromMembership(membership?.role) || "morador";
    navigate(`/${role}`);
  };

  return (
    <main className="relative grid min-h-screen bg-white transition-colors dark:bg-slate-950 lg:grid-cols-[1.05fr_.95fr]">
      <button
        type="button"
        onClick={() => setDarkMode((value) => !value)}
        className="absolute right-5 top-5 z-20 grid size-11 place-items-center rounded-xl border border-slate-200 bg-white text-slate-600 shadow-sm dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200"
        aria-label={darkMode ? "Ativar tema claro" : "Ativar tema escuro"}
      >
        {darkMode ? <Sun size={19} /> : <Moon size={19} />}
      </button>
      <section className="relative hidden overflow-hidden bg-[#122b42] p-12 text-white dark:bg-[#081a2b] lg:flex lg:flex-col lg:justify-between">
        <div className="absolute -right-40 -top-40 size-[500px] rounded-full bg-blue-500/15 blur-3xl" />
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
            Um único acesso, diferentes condomínios e papéis.
          </h1>
          <p className="mt-6 max-w-lg text-lg leading-relaxed text-slate-300">
            Cada vínculo possui seu próprio papel, permissões e dados isolados.
          </p>
        </div>
        <div className="relative flex gap-8 text-sm text-slate-300">
          {["Dados isolados", "Permissões por vínculo", "Acesso responsivo"].map((item) => (
            <span className="flex items-center gap-2" key={item}>
              <Check className="text-emerald-400" size={17} />
              {item}
            </span>
          ))}
        </div>
      </section>
      <section className="flex items-center justify-center p-5 md:p-10">
        <div className="w-full max-w-[500px]">
          <div className="mb-8 flex items-center gap-3 lg:hidden">
            <span className="grid size-10 place-items-center rounded-xl bg-blue-600 text-white">
              <Building2 />
            </span>
            <span className="text-xl font-extrabold">CondoFácil</span>
          </div>
          <div className="inline-flex items-center gap-2 rounded-full bg-amber-50 px-3 py-1.5 text-xs font-bold text-amber-700 dark:bg-amber-950/40 dark:text-amber-300">
            <ShieldCheck size={14} /> Modo demonstração
          </div>
          <h2 className="mt-4 text-3xl font-extrabold tracking-tight">Escolha uma identidade</h2>
          <p className="mt-2 text-slate-500 dark:text-slate-400">
            O protótipo não valida credenciais reais nem simula JWT. A autenticação será substituída
            pela API ASP.NET Core.
          </p>
          <div className="mt-7 grid gap-2">
            {demoIdentities.map((identity) => (
              <button
                type="button"
                key={identity.id}
                onClick={() => setIdentityId(identity.id)}
                className={`flex items-center gap-3 rounded-xl border p-3 text-left transition ${
                  identityId === identity.id
                    ? "border-blue-500 bg-blue-50 ring-3 ring-blue-100 dark:bg-blue-950/40 dark:ring-blue-950"
                    : "border-slate-200 hover:border-slate-300 dark:border-slate-700"
                }`}
              >
                <span className="grid size-10 shrink-0 place-items-center rounded-full bg-slate-100 font-bold text-slate-600 dark:bg-slate-800 dark:text-slate-200">
                  {identity.name
                    .split(" ")
                    .map((part) => part[0])
                    .slice(0, 2)
                    .join("")}
                </span>
                <span className="min-w-0">
                  <span className="block font-bold">{identity.label}</span>
                  <span className="block truncate text-xs text-slate-500">{identity.email}</span>
                </span>
                <Users className="ml-auto text-slate-300" size={18} />
              </button>
            ))}
          </div>
          <Button className="mt-6 w-full" onClick={enterDemo}>
            Acessar ambiente demonstrativo
          </Button>
          <div className="mt-6 flex justify-center">
            <Link to="/recuperar-senha" className="text-sm font-semibold text-blue-600">
              Fluxo demonstrativo de recuperação de senha
            </Link>
          </div>
        </div>
      </section>
    </main>
  );
}
