import {
  Bell,
  Building2,
  CalendarDays,
  ChevronDown,
  ClipboardList,
  CreditCard,
  FileBarChart,
  Home,
  LayoutDashboard,
  LogOut,
  Menu,
  MessageSquareText,
  Package,
  Settings,
  ShieldCheck,
  Users,
  WalletCards,
  X,
  UserRound,
  UserCog,
} from "lucide-react";
import { useState, type ReactNode } from "react";
import { Link, NavLink, Outlet, useLocation, useParams } from "react-router";
import type { Role } from "../types";
import { roleLabels } from "../data/mock";
import { Button, cn } from "../components/ui";

const menus: Record<Role, { label: string; to: string; icon: typeof Home }[]> = {
  sindico: [
    { label: "Visão geral", to: "", icon: LayoutDashboard },
    { label: "Moradores", to: "moradores", icon: Users },
    { label: "Unidades", to: "unidades", icon: Building2 },
    { label: "Funcionários", to: "funcionarios", icon: UserCog },
    { label: "Encomendas", to: "encomendas", icon: Package },
    { label: "Reservas", to: "reservas", icon: CalendarDays },
    { label: "Áreas comuns", to: "areas", icon: Home },
    { label: "Comunicados", to: "comunicados", icon: MessageSquareText },
    { label: "Solicitações", to: "solicitacoes", icon: ClipboardList },
    { label: "Relatórios", to: "relatorios", icon: FileBarChart },
    { label: "Configurações", to: "configuracoes", icon: Settings },
  ],
  porteiro: [
    { label: "Visão geral", to: "", icon: LayoutDashboard },
    { label: "Registrar encomenda", to: "encomendas?nova=1", icon: Package },
    { label: "Encomendas pendentes", to: "encomendas", icon: ClipboardList },
    { label: "Histórico de entregas", to: "encomendas?status=entregue", icon: FileBarChart },
  ],
  morador: [
    { label: "Início", to: "", icon: Home },
    { label: "Minhas encomendas", to: "encomendas", icon: Package },
    { label: "Reservar espaço", to: "reservas", icon: CalendarDays },
    { label: "Minhas reservas", to: "minhas-reservas", icon: ClipboardList },
    { label: "Comunicados", to: "comunicados", icon: MessageSquareText },
    { label: "Solicitações", to: "solicitacoes", icon: ShieldCheck },
    { label: "Meu perfil", to: "perfil", icon: UserRound },
  ],
  admin: [
    { label: "Dashboard", to: "", icon: LayoutDashboard },
    { label: "Condomínios", to: "condominios", icon: Building2 },
    { label: "Planos", to: "planos", icon: WalletCards },
    { label: "Assinaturas", to: "assinaturas", icon: CreditCard },
    { label: "Usuários", to: "usuarios", icon: Users },
    { label: "Financeiro", to: "financeiro", icon: FileBarChart },
    { label: "Configurações", to: "configuracoes", icon: Settings },
  ],
};

function Logo() {
  return (
    <Link to="/" className="flex items-center gap-3">
      <span className="grid size-10 place-items-center rounded-xl bg-blue-600 text-white shadow-lg shadow-blue-900/20">
        <Building2 size={22} />
      </span>
      <span className="text-xl font-extrabold tracking-tight text-white">
        Condo<span className="text-blue-400">Fácil</span>
      </span>
    </Link>
  );
}

export default function AppShell() {
  const { role = "sindico" } = useParams();
  const typedRole = role as Role;
  const location = useLocation();
  const [open, setOpen] = useState(false);
  const activeLabel =
    menus[typedRole]?.find((item) => location.pathname.endsWith(item.to))?.label || "Visão geral";
  const userNames: Record<Role, string> = {
    sindico: "Roberto Almeida",
    porteiro: "Paulo Mendes",
    morador: "Mariana Costa",
    admin: "Fernanda Rocha",
  };

  if (!menus[typedRole]) return <div>Perfil inválido</div>;

  const Sidebar = ({ mobile = false }: { mobile?: boolean }) => (
    <aside
      className={cn(
        "flex h-full w-[268px] flex-col bg-[#122b42] text-slate-300",
        mobile ? "w-[285px]" : "fixed inset-y-0 left-0 hidden lg:flex",
      )}
    >
      <div className="flex h-20 items-center justify-between border-b border-white/8 px-6">
        <Logo />
        {mobile && (
          <button onClick={() => setOpen(false)}>
            <X />
          </button>
        )}
      </div>
      <div className="px-5 pb-3 pt-5">
        <p className="px-3 text-[10px] font-bold uppercase tracking-[.18em] text-slate-500">
          Menu principal
        </p>
      </div>
      <nav className="flex-1 space-y-1 overflow-y-auto px-3 pb-5">
        {menus[typedRole].map((item) => {
          const Icon = item.icon;
          return (
            <NavLink
              end={!item.to}
              key={item.label}
              to={item.to}
              onClick={() => setOpen(false)}
              className={({ isActive }) =>
                cn(
                  "flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition",
                  isActive
                    ? "bg-blue-600 text-white shadow-md shadow-blue-950/20"
                    : "hover:bg-white/7 hover:text-white",
                )
              }
            >
              <Icon size={18} />
              {item.label}
            </NavLink>
          );
        })}
      </nav>
      <div className="border-t border-white/8 p-4">
        <div className="flex items-center gap-3 rounded-xl bg-white/5 p-3">
          <div className="grid size-9 shrink-0 place-items-center rounded-full bg-blue-100 font-bold text-blue-700">
            {userNames[typedRole]
              .split(" ")
              .map((n) => n[0])
              .slice(0, 2)
              .join("")}
          </div>
          <div className="min-w-0 flex-1">
            <p className="truncate text-sm font-semibold text-white">{userNames[typedRole]}</p>
            <p className="truncate text-xs text-slate-400">{roleLabels[typedRole]}</p>
          </div>
          <Link to="/" title="Sair">
            <LogOut size={17} />
          </Link>
        </div>
      </div>
    </aside>
  );

  return (
    <div className="min-h-screen bg-slate-50">
      <Sidebar />
      {open && (
        <div
          className="fixed inset-0 z-50 flex bg-slate-950/45 lg:hidden"
          onClick={() => setOpen(false)}
        >
          <div onClick={(e) => e.stopPropagation()}>
            <Sidebar mobile />
          </div>
        </div>
      )}
      <div className="lg:pl-[268px]">
        <header className="sticky top-0 z-30 flex h-20 items-center justify-between border-b border-slate-200/80 bg-white/90 px-4 backdrop-blur md:px-8">
          <div className="flex items-center gap-3">
            <button
              className="rounded-xl border border-slate-200 p-2.5 lg:hidden"
              onClick={() => setOpen(true)}
            >
              <Menu size={20} />
            </button>
            <div>
              <p className="text-xs font-medium text-slate-400">Condomínio Vista Azul</p>
              <h1 className="text-lg font-bold text-slate-900">{activeLabel}</h1>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <button className="relative rounded-xl p-2.5 text-slate-500 hover:bg-slate-100">
              <Bell size={20} />
              <span className="absolute right-2 top-2 size-2 rounded-full bg-red-500 ring-2 ring-white" />
            </button>
            <div className="hidden h-8 w-px bg-slate-200 sm:block" />
            <button className="hidden items-center gap-2 rounded-xl px-2 py-1.5 text-sm font-semibold text-slate-700 hover:bg-slate-50 sm:flex">
              {userNames[typedRole].split(" ")[0]}
              <ChevronDown size={15} />
            </button>
          </div>
        </header>
        <main className="mx-auto max-w-[1600px] p-4 md:p-8">
          <Outlet context={{ role: typedRole }} />
        </main>
      </div>
    </div>
  );
}

export function PageHeader({
  title,
  description,
  action,
}: {
  title: string;
  description: string;
  action?: ReactNode;
}) {
  return (
    <div className="mb-7 flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
      <div>
        <h2 className="text-2xl font-extrabold tracking-tight text-slate-900">{title}</h2>
        <p className="mt-1 text-sm text-slate-500">{description}</p>
      </div>
      {action}
    </div>
  );
}
