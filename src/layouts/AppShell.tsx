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
  Moon,
  Package,
  Settings,
  ShieldCheck,
  Sun,
  Users,
  UserPen,
  WalletCards,
  X,
  UserRound,
  UserCog,
} from "lucide-react";
import { useEffect, useState, type ReactNode } from "react";
import { Link, NavLink, Outlet, useLocation, useNavigate, useParams } from "react-router";
import type { AppNotification, Role } from "../types";
import { roleLabels } from "../data/mock";
import { initialNotifications } from "../data/mock";
import { Button, cn, Dialog, DialogContent, Field, inputClass } from "../components/ui";
import useLocalStorage from "../hooks/useLocalStorage";
import { useAuth } from "../contexts/AuthContext";
import { useTenant } from "../contexts/TenantContext";

const menus: Record<Role, { label: string; to: string; icon: typeof Home }[]> = {
  sindico: [
    { label: "Visão geral", to: "", icon: LayoutDashboard },
    { label: "Usuários e acessos", to: "usuarios", icon: ShieldCheck },
    { label: "Moradores", to: "moradores", icon: Users },
    { label: "Unidades", to: "unidades", icon: Building2 },
    { label: "Funcionários", to: "funcionarios", icon: UserCog },
    { label: "Convites", to: "convites", icon: MessageSquareText },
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

export default function AppShell({ role: forcedRole }: { role?: Role }) {
  const { role: routeRole } = useParams();
  const typedRole = forcedRole || (routeRole as Role) || "sindico";
  const { logout } = useAuth();
  const { currentTenant, currentMembership, availableTenants, selectTenant, hasPermission } =
    useTenant();
  const location = useLocation();
  const navigate = useNavigate();
  const [open, setOpen] = useState(false);
  const [notificationsOpen, setNotificationsOpen] = useState(false);
  const [profileMenuOpen, setProfileMenuOpen] = useState(false);
  const [editProfileOpen, setEditProfileOpen] = useState(false);
  const [darkMode, setDarkMode] = useState(
    () => localStorage.getItem("condofacil-theme") === "dark",
  );
  const [allNotifications, setAllNotifications] = useLocalStorage<AppNotification[]>(
    "condofacil-notifications",
    initialNotifications,
  );
  const [profiles, setProfiles] = useLocalStorage<Record<Role, { name: string; email: string }>>(
    "condofacil-profiles",
    {
      sindico: { name: "Roberto Almeida", email: "roberto@vistaazul.com.br" },
      porteiro: { name: "Paulo Mendes", email: "paulo@vistaazul.com.br" },
      morador: { name: "Mariana Costa", email: "mariana@vistaazul.com.br" },
      admin: { name: "Fernanda Rocha", email: "fernanda@condofacil.com.br" },
    },
  );
  const activeLabel =
    menus[typedRole]?.find((item) => location.pathname.endsWith(item.to))?.label || "Visão geral";
  const notifications = allNotifications.filter(
    (item) =>
      item.condominiumId === currentTenant?.id &&
      (!item.membershipId || item.membershipId === currentMembership?.id),
  );
  const unreadCount = notifications.filter((item) => !item.read).length;
  const currentProfile = profiles[typedRole];
  const visibleMenu =
    typedRole === "porteiro"
      ? menus[typedRole].filter(
          (item) =>
            item.to === "" ||
            hasPermission("Encomendas") ||
            hasPermission("Registrar encomendas") ||
            hasPermission("Consultar encomendas"),
        )
      : menus[typedRole];

  useEffect(() => {
    document.documentElement.classList.toggle("dark", darkMode);
    localStorage.setItem("condofacil-theme", darkMode ? "dark" : "light");
  }, [darkMode]);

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
        {visibleMenu.map((item) => {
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
            {currentProfile.name
              .split(" ")
              .map((n) => n[0])
              .slice(0, 2)
              .join("")}
          </div>
          <div className="min-w-0 flex-1">
            <p className="truncate text-sm font-semibold text-white">{currentProfile.name}</p>
            <p className="truncate text-xs text-slate-400">{roleLabels[typedRole]}</p>
          </div>
          <Link to="/" title="Sair" onClick={logout}>
            <LogOut size={17} />
          </Link>
        </div>
      </div>
    </aside>
  );

  return (
    <div className="min-h-screen bg-slate-50 transition-colors dark:bg-slate-950">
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
        <header className="sticky top-0 z-30 flex h-20 items-center justify-between border-b border-slate-200/80 bg-white/90 px-4 backdrop-blur transition-colors dark:border-slate-800 dark:bg-slate-900/90 md:px-8">
          <div className="flex items-center gap-3">
            <button
              className="rounded-xl border border-slate-200 p-2.5 lg:hidden"
              onClick={() => setOpen(true)}
            >
              <Menu size={20} />
            </button>
            <div className="min-w-0">
              {typedRole !== "admin" && availableTenants.length > 1 ? (
                <select
                  value={currentTenant?.id || ""}
                  onChange={(event) => selectTenant(event.target.value)}
                  className="max-w-[180px] cursor-pointer border-0 bg-transparent p-0 text-xs font-semibold text-blue-600 outline-none dark:text-blue-400 sm:max-w-[280px]"
                  aria-label="Selecionar condomínio"
                >
                  {availableTenants.map((tenant) => (
                    <option key={tenant.id} value={tenant.id}>
                      {tenant.name} • {tenant.address.split("•")[1]?.trim()}
                    </option>
                  ))}
                </select>
              ) : (
                <p className="truncate text-xs font-medium text-slate-400">
                  {typedRole === "admin" ? "Visão global da plataforma" : currentTenant?.name}
                </p>
              )}
              <h1 className="text-lg font-bold text-slate-900 dark:text-white">{activeLabel}</h1>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <button
              onClick={() => setDarkMode((value) => !value)}
              className="rounded-xl p-2.5 text-slate-500 transition hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-800"
              title={darkMode ? "Ativar tema claro" : "Ativar tema escuro"}
              aria-label={darkMode ? "Ativar tema claro" : "Ativar tema escuro"}
            >
              {darkMode ? <Sun size={20} /> : <Moon size={20} />}
            </button>
            <div className="relative">
              <button
                onClick={() => {
                  setNotificationsOpen((value) => !value);
                  setProfileMenuOpen(false);
                }}
                className="relative rounded-xl p-2.5 text-slate-500 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-800"
                aria-label={`Notificações: ${unreadCount} não lidas`}
              >
                <Bell size={20} />
                {unreadCount > 0 && (
                  <span className="absolute right-1 top-1 grid size-4 place-items-center rounded-full bg-red-500 text-[9px] font-bold text-white ring-2 ring-white dark:ring-slate-900">
                    {unreadCount}
                  </span>
                )}
              </button>
              {notificationsOpen && (
                <div className="absolute right-0 top-14 w-[min(380px,calc(100vw-2rem))] overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-2xl dark:border-slate-700 dark:bg-slate-900">
                  <div className="flex items-center justify-between border-b border-slate-100 p-4 dark:border-slate-800">
                    <div>
                      <p className="font-bold text-slate-900 dark:text-white">Notificações</p>
                      <p className="text-xs text-slate-400">{unreadCount} não lidas</p>
                    </div>
                    <button
                      onClick={() =>
                        setAllNotifications(
                          allNotifications.map((item) =>
                            item.condominiumId === currentTenant?.id
                              ? { ...item, read: true }
                              : item,
                          ),
                        )
                      }
                      className="text-xs font-semibold text-blue-600 hover:underline"
                    >
                      Marcar todas como lidas
                    </button>
                  </div>
                  <div className="max-h-[360px] overflow-y-auto">
                    {notifications.map((item) => {
                      const unread = !item.read;
                      return (
                        <button
                          key={item.id}
                          onClick={() => {
                            setAllNotifications(
                              allNotifications.map((notification) =>
                                notification.id === item.id
                                  ? { ...notification, read: true }
                                  : notification,
                              ),
                            );
                            setNotificationsOpen(false);
                            navigate(item.route);
                          }}
                          className={cn(
                            "flex w-full gap-3 border-b border-slate-100 p-4 text-left transition hover:bg-slate-50 dark:border-slate-800 dark:hover:bg-slate-800",
                            unread && "bg-blue-50/60 dark:bg-blue-950/20",
                          )}
                        >
                          <span
                            className={cn(
                              "mt-1.5 size-2 shrink-0 rounded-full",
                              unread ? "bg-blue-600" : "bg-slate-300 dark:bg-slate-600",
                            )}
                          />
                          <span className="min-w-0">
                            <span className="block text-sm font-semibold text-slate-800 dark:text-slate-100">
                              {item.title}
                            </span>
                            <span className="mt-1 block text-xs leading-relaxed text-slate-500 dark:text-slate-400">
                              {item.message}
                            </span>
                            <span className="mt-2 block text-[11px] font-medium text-blue-600">
                              {new Date(item.createdAt).toLocaleString("pt-BR", {
                                dateStyle: "short",
                                timeStyle: "short",
                              })}
                            </span>
                          </span>
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}
            </div>
            <div className="hidden h-8 w-px bg-slate-200 dark:bg-slate-700 sm:block" />
            <div className="relative">
              <button
                onClick={() => {
                  setProfileMenuOpen((value) => !value);
                  setNotificationsOpen(false);
                }}
                className="flex items-center gap-2 rounded-xl px-2 py-1.5 text-sm font-semibold text-slate-700 hover:bg-slate-50 dark:text-slate-200 dark:hover:bg-slate-800"
              >
                <span className="grid size-8 place-items-center rounded-full bg-blue-100 text-xs font-bold text-blue-700 sm:hidden">
                  {currentProfile.name.charAt(0)}
                </span>
                <span className="hidden sm:inline">{currentProfile.name.split(" ")[0]}</span>
                <ChevronDown
                  size={15}
                  className={cn("hidden transition sm:block", profileMenuOpen && "rotate-180")}
                />
              </button>
              {profileMenuOpen && (
                <div className="absolute right-0 top-12 w-60 rounded-2xl border border-slate-200 bg-white p-2 shadow-2xl dark:border-slate-700 dark:bg-slate-900">
                  <div className="border-b border-slate-100 px-3 py-3 dark:border-slate-800">
                    <p className="truncate text-sm font-bold text-slate-900 dark:text-white">
                      {currentProfile.name}
                    </p>
                    <p className="truncate text-xs text-slate-400">{currentProfile.email}</p>
                  </div>
                  <button
                    onClick={() => {
                      setEditProfileOpen(true);
                      setProfileMenuOpen(false);
                    }}
                    className="mt-1 flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium text-slate-700 hover:bg-slate-50 dark:text-slate-200 dark:hover:bg-slate-800"
                  >
                    <UserPen size={17} />
                    Editar perfil
                  </button>
                  <Link
                    to="/"
                    onClick={logout}
                    className="flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium text-red-600 hover:bg-red-50 dark:hover:bg-red-950/30"
                  >
                    <LogOut size={17} />
                    Sair da conta
                  </Link>
                </div>
              )}
            </div>
          </div>
        </header>
        <main className="mx-auto max-w-[1600px] p-4 md:p-8">
          <Outlet context={{ role: typedRole }} />
        </main>
      </div>
      <Dialog open={editProfileOpen} onOpenChange={setEditProfileOpen}>
        <DialogContent
          title="Editar perfil"
          description="Atualize os dados exibidos na sua conta demonstrativa."
        >
          <form
            className="grid gap-4"
            onSubmit={(event) => {
              event.preventDefault();
              const data = new FormData(event.currentTarget);
              setProfiles({
                ...profiles,
                [typedRole]: {
                  name: String(data.get("name")),
                  email: String(data.get("email")),
                },
              });
              setEditProfileOpen(false);
            }}
          >
            <Field label="Nome completo">
              <input
                name="name"
                required
                className={inputClass}
                defaultValue={currentProfile.name}
              />
            </Field>
            <Field label="E-mail">
              <input
                name="email"
                type="email"
                required
                className={inputClass}
                defaultValue={currentProfile.email}
              />
            </Field>
            <Field label="Perfil de acesso">
              <input className={inputClass} value={roleLabels[typedRole]} disabled />
            </Field>
            <div className="mt-2 flex justify-end gap-2">
              <Button type="button" variant="secondary" onClick={() => setEditProfileOpen(false)}>
                Cancelar
              </Button>
              <Button type="submit">Salvar alterações</Button>
            </div>
          </form>
        </DialogContent>
      </Dialog>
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
        <h2 className="text-2xl font-extrabold tracking-tight text-slate-900 dark:text-white">
          {title}
        </h2>
        <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">{description}</p>
      </div>
      {action}
    </div>
  );
}
