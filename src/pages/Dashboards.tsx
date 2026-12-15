import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
} from "recharts";
import {
  Building2,
  CalendarCheck,
  ChevronRight,
  CircleAlert,
  ClipboardCheck,
  Megaphone,
  Package,
  Plus,
  Users,
  WalletCards,
} from "lucide-react";
import { Link, useOutletContext } from "react-router";
import StatCard from "../components/StatCard";
import { Badge, Button, Card } from "../components/ui";
import { PageHeader } from "../layouts/AppShell";
import type { Role } from "../types";
import { useTenant } from "../contexts/TenantContext";
import useTenantData from "../hooks/useTenantData";
import useLocalStorage from "../hooks/useLocalStorage";
import {
  initialNotices,
  initialPackages,
  initialRequests,
  initialReservations,
} from "../data/mock";
import type { Notice, Package as CondoPackage, Reservation, ServiceRequest } from "../types";

const deliveries = [
  { day: "Seg", value: 8 },
  { day: "Ter", value: 12 },
  { day: "Qua", value: 9 },
  { day: "Qui", value: 17 },
  { day: "Sex", value: 14 },
  { day: "Sáb", value: 7 },
  { day: "Dom", value: 4 },
];
const areas = [
  { name: "Salão", value: 14 },
  { name: "Churrasqueira", value: 10 },
  { name: "Gourmet", value: 8 },
  { name: "Quadra", value: 12 },
];
const requests = [
  { name: "Abertas", value: 8, color: "#f59e0b" },
  { name: "Em andamento", value: 13, color: "#2563eb" },
  { name: "Concluídas", value: 24, color: "#16a34a" },
];

function ChartCard({
  title,
  subtitle,
  children,
}: {
  title: string;
  subtitle: string;
  children: React.ReactNode;
}) {
  return (
    <Card className="p-5">
      <h3 className="font-bold text-slate-900">{title}</h3>
      <p className="mt-0.5 text-xs text-slate-400">{subtitle}</p>
      <div className="mt-5 h-56">{children}</div>
    </Card>
  );
}

export function ManagerDashboard() {
  const { currentTenant } = useTenant();
  const { memberships, units } = useTenantData();
  const [packages] = useLocalStorage<CondoPackage[]>("condofacil-packages-v2", initialPackages);
  const [reservations] = useLocalStorage<Reservation[]>(
    "condofacil-reservations",
    initialReservations,
  );
  const [serviceRequests] = useLocalStorage<ServiceRequest[]>(
    "condofacil-requests",
    initialRequests,
  );
  const [notices] = useLocalStorage<Notice[]>("condofacil-notices", initialNotices);
  const tenantId = currentTenant?.id;
  const activeResidents = memberships.filter(
    (item) => item.condominiumId === tenantId && item.role === "Morador" && item.active,
  ).length;
  const employees = memberships.filter(
    (item) =>
      item.condominiumId === tenantId &&
      (item.role === "Porteiro" || item.role === "Funcionário") &&
      item.active,
  ).length;
  const tenantUnits = units.filter((item) => item.condominiumId === tenantId && item.active).length;
  const pendingPackages = packages.filter(
    (item) =>
      item.condominiumId === tenantId && item.status !== "Retirada" && item.status !== "Cancelada",
  ).length;
  const pendingReservations = reservations.filter(
    (item) => item.condominiumId === tenantId && item.status === "Pendente",
  ).length;
  const openRequests = serviceRequests.filter(
    (item) => item.condominiumId === tenantId && !["Concluída", "Cancelada"].includes(item.status),
  ).length;
  const publishedNotices = notices.filter(
    (item) => item.condominiumId === tenantId && item.status === "Publicado",
  ).length;
  return (
    <>
      <PageHeader
        title="Olá, Roberto!"
        description={`Indicadores calculados para ${currentTenant?.name || "o condomínio selecionado"}.`}
        action={
          <Button asChild>
            <Link to="encomendas">
              <Plus size={17} />
              Nova encomenda
            </Link>
          </Button>
        }
      />
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-6">
        <StatCard label="Moradores ativos" value={activeResidents} icon={Users} />
        <StatCard label="Funcionários" value={employees} icon={Users} tone="green" />
        <StatCard label="Unidades" value={tenantUnits} icon={Building2} tone="violet" />
        <StatCard label="Aguardando retirada" value={pendingPackages} icon={Package} tone="amber" />
        <StatCard
          label="Reservas pendentes"
          value={pendingReservations}
          icon={CalendarCheck}
          tone="blue"
        />
        <StatCard
          label="Solicitações abertas"
          value={openRequests}
          icon={ClipboardCheck}
          tone="rose"
        />
      </div>
      <p className="mt-3 text-xs text-slate-400">
        {publishedNotices} comunicados publicados neste condomínio.
      </p>
      <div className="mt-6 grid gap-5 xl:grid-cols-3">
        <ChartCard title="Encomendas recebidas" subtitle="Últimos 7 dias">
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={deliveries}>
              <defs>
                <linearGradient id="fillBlue" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#2563eb" stopOpacity=".3" />
                  <stop offset="100%" stopColor="#2563eb" stopOpacity="0" />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e2e8f0" />
              <XAxis dataKey="day" axisLine={false} tickLine={false} fontSize={12} />
              <Tooltip />
              <Area
                type="monotone"
                dataKey="value"
                stroke="#2563eb"
                strokeWidth={3}
                fill="url(#fillBlue)"
              />
            </AreaChart>
          </ResponsiveContainer>
        </ChartCard>
        <ChartCard title="Reservas por área" subtitle="Mês de junho">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={areas}>
              <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e2e8f0" />
              <XAxis dataKey="name" axisLine={false} tickLine={false} fontSize={10} />
              <Tooltip />
              <Bar dataKey="value" fill="#2563eb" radius={[5, 5, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </ChartCard>
        <ChartCard title="Solicitações por status" subtitle="45 solicitações no total">
          <ResponsiveContainer width="100%" height="100%">
            <PieChart>
              <Pie
                data={requests}
                dataKey="value"
                innerRadius={55}
                outerRadius={80}
                paddingAngle={4}
              >
                {requests.map((item) => (
                  <Cell key={item.name} fill={item.color} />
                ))}
              </Pie>
              <Tooltip />
            </PieChart>
          </ResponsiveContainer>
        </ChartCard>
      </div>
      <div className="mt-6 grid gap-5 xl:grid-cols-[1.5fr_1fr]">
        <RecentActivities />
        <QuickActions />
      </div>
    </>
  );
}

function RecentActivities() {
  const items = [
    {
      icon: Package,
      text: "Encomenda registrada para Mariana Costa",
      meta: "Unidade 804-B • há 18 min",
      color: "bg-amber-50 text-amber-600",
    },
    {
      icon: CalendarCheck,
      text: "Reserva solicitada para o Salão de Festas",
      meta: "Lucas Ferreira • há 42 min",
      color: "bg-blue-50 text-blue-600",
    },
    {
      icon: CircleAlert,
      text: "Nova solicitação de manutenção",
      meta: "Unidade 302-A • há 1 hora",
      color: "bg-red-50 text-red-600",
    },
    {
      icon: Megaphone,
      text: "Comunicado publicado",
      meta: "Manutenção preventiva dos elevadores • há 2 h",
      color: "bg-violet-50 text-violet-600",
    },
  ];
  return (
    <Card>
      <div className="flex items-center justify-between border-b border-slate-100 p-5">
        <div>
          <h3 className="font-bold">Atividades recentes</h3>
          <p className="text-xs text-slate-400">Atualizações do condomínio</p>
        </div>
        <Button variant="ghost" size="sm">
          Ver todas
        </Button>
      </div>
      <div className="divide-y divide-slate-100">
        {items.map(({ icon: Icon, ...item }) => (
          <div key={item.text} className="flex items-center gap-4 p-4 sm:px-5">
            <span className={`grid size-10 shrink-0 place-items-center rounded-xl ${item.color}`}>
              <Icon size={18} />
            </span>
            <div className="min-w-0 flex-1">
              <p className="truncate text-sm font-semibold text-slate-800">{item.text}</p>
              <p className="mt-0.5 text-xs text-slate-400">{item.meta}</p>
            </div>
            <ChevronRight size={17} className="text-slate-300" />
          </div>
        ))}
      </div>
    </Card>
  );
}

function QuickActions() {
  const items = [
    { icon: Package, label: "Registrar encomenda", to: "encomendas" },
    { icon: Megaphone, label: "Criar comunicado", to: "comunicados" },
    { icon: CalendarCheck, label: "Gerenciar reservas", to: "reservas" },
    { icon: Users, label: "Adicionar morador", to: "moradores" },
  ];
  return (
    <Card className="p-5">
      <h3 className="font-bold">Ações rápidas</h3>
      <p className="text-xs text-slate-400">Atalhos para tarefas frequentes</p>
      <div className="mt-5 grid grid-cols-2 gap-3">
        {items.map(({ icon: Icon, ...item }) => (
          <Link
            to={item.to}
            key={item.label}
            className="group rounded-xl border border-slate-200 p-4 hover:border-blue-300 hover:bg-blue-50/40"
          >
            <Icon className="text-blue-600" size={21} />
            <p className="mt-3 text-sm font-semibold text-slate-700 group-hover:text-blue-700">
              {item.label}
            </p>
          </Link>
        ))}
      </div>
    </Card>
  );
}

export function DoormanDashboard() {
  const { currentTenant } = useTenant();
  const [packages] = useLocalStorage<CondoPackage[]>("condofacil-packages-v2", initialPackages);
  const tenantPackages = packages.filter((item) => item.condominiumId === currentTenant?.id);
  const today = new Date().toDateString();
  const receivedToday = tenantPackages.filter(
    (item) => new Date(item.receivedAt).toDateString() === today,
  ).length;
  const deliveredToday = tenantPackages.filter(
    (item) => item.pickedUpAt && new Date(item.pickedUpAt).toDateString() === today,
  ).length;
  const pending = tenantPackages.filter(
    (item) => item.status !== "Retirada" && item.status !== "Cancelada",
  ).length;
  return (
    <>
      <PageHeader
        title="Bom trabalho, Paulo!"
        description="Resumo das movimentações da portaria hoje."
        action={
          <Button asChild>
            <Link to="encomendas?nova=1">
              <Plus size={17} />
              Registrar encomenda
            </Link>
          </Button>
        }
      />
      <div className="grid gap-4 md:grid-cols-3">
        <StatCard label="Aguardando retirada" value={pending} icon={Package} tone="amber" />
        <StatCard label="Recebidas hoje" value={receivedToday} icon={Package} />
        <StatCard
          label="Entregues hoje"
          value={deliveredToday}
          icon={ClipboardCheck}
          tone="green"
        />
      </div>
      <div className="mt-6">
        <RecentActivities />
      </div>
    </>
  );
}

export function ResidentDashboard() {
  const { currentTenant, currentMembership } = useTenant();
  const [packages] = useLocalStorage<CondoPackage[]>("condofacil-packages-v2", initialPackages);
  const [reservations] = useLocalStorage<Reservation[]>(
    "condofacil-reservations",
    initialReservations,
  );
  const [notices] = useLocalStorage<Notice[]>("condofacil-notices", initialNotices);
  const [serviceRequests] = useLocalStorage<ServiceRequest[]>(
    "condofacil-requests",
    initialRequests,
  );
  const pendingPackages = packages.filter(
    (item) =>
      item.condominiumId === currentTenant?.id &&
      (item.residentId === currentMembership?.id || item.resident === currentMembership?.name) &&
      item.status !== "Retirada" &&
      item.status !== "Cancelada",
  ).length;
  const upcoming = reservations.filter(
    (item) =>
      item.condominiumId === currentTenant?.id &&
      item.residentId === currentMembership?.id &&
      new Date(`${item.date}T23:59`) >= new Date() &&
      item.status !== "Cancelada",
  ).length;
  const recentNotices = notices.filter(
    (item) => item.condominiumId === currentTenant?.id && item.status === "Publicado",
  ).length;
  const openRequests = serviceRequests.filter(
    (item) =>
      item.condominiumId === currentTenant?.id &&
      item.residentId === currentMembership?.id &&
      !["Concluída", "Cancelada"].includes(item.status),
  ).length;
  return (
    <>
      <PageHeader
        title="Boa tarde, Mariana!"
        description="Tudo o que você precisa do seu condomínio, em um só lugar."
      />
      <Card className="relative mb-6 overflow-hidden border-0 bg-gradient-to-r from-blue-700 to-blue-500 p-6 text-white shadow-lg shadow-blue-900/15">
        <div className="absolute -right-10 -top-16 size-48 rounded-full bg-white/10" />
        <div className="relative flex flex-col justify-between gap-5 sm:flex-row sm:items-center">
          <div className="flex gap-4">
            <span className="grid size-12 shrink-0 place-items-center rounded-2xl bg-white/15">
              <Package />
            </span>
            <div>
              <p className="text-lg font-bold">Você tem uma nova encomenda!</p>
              <p className="mt-1 text-sm text-blue-100">
                Ela está aguardando retirada na portaria desde 14:32.
              </p>
            </div>
          </div>
          <Button className="bg-white text-blue-700 hover:bg-blue-50" asChild>
            <Link to="encomendas">Ver detalhes</Link>
          </Button>
        </div>
      </Card>
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          label="Encomendas para retirar"
          value={pendingPackages}
          icon={Package}
          tone="amber"
        />
        <StatCard label="Próximas reservas" value={upcoming} icon={CalendarCheck} />
        <StatCard
          label="Comunicados recentes"
          value={recentNotices}
          icon={Megaphone}
          tone="violet"
        />
        <StatCard
          label="Solicitações em andamento"
          value={openRequests}
          icon={ClipboardCheck}
          tone="green"
        />
      </div>
      <div className="mt-6 grid gap-5 xl:grid-cols-2">
        <Card className="p-5">
          <h3 className="font-bold">Próxima reserva</h3>
          <div className="mt-4 flex items-center gap-4 rounded-xl bg-slate-50 p-4">
            <span className="grid size-12 place-items-center rounded-xl bg-blue-100 text-blue-700">
              <CalendarCheck />
            </span>
            <div className="flex-1">
              <p className="font-semibold">Espaço Gourmet</p>
              <p className="text-sm text-slate-500">22/06/2025 • 18:00 às 22:00</p>
            </div>
            <Badge tone="green">Confirmada</Badge>
          </div>
        </Card>
        <Card className="p-5">
          <h3 className="font-bold">Comunicado em destaque</h3>
          <p className="mt-4 font-semibold text-slate-800">Assembleia geral ordinária</p>
          <p className="mt-1 text-sm leading-relaxed text-slate-500">
            Dia 25/06, às 19h, no salão de festas. Sua presença é muito importante.
          </p>
        </Card>
      </div>
    </>
  );
}

export function AdminDashboard() {
  const { condominiums, memberships } = useTenantData();
  const activeCondos = condominiums.filter((item) => item.status === "Ativo").length;
  const pendingCondos = condominiums.filter((item) => item.status === "Pendente").length;
  const totalUnits = condominiums.reduce((total, item) => total + item.units, 0);
  const growth = [
    { m: "Jan", v: 42 },
    { m: "Fev", v: 48 },
    { m: "Mar", v: 53 },
    { m: "Abr", v: 61 },
    { m: "Mai", v: 69 },
    { m: "Jun", v: 78 },
  ];
  return (
    <>
      <PageHeader
        title="Visão geral da plataforma"
        description="Acompanhe os principais indicadores do CondoFácil."
        action={
          <Button asChild>
            <Link to="condominios/novo">
              <Plus size={17} />
              Novo condomínio
            </Link>
          </Button>
        }
      />
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-5">
        <StatCard label="Condomínios" value={condominiums.length} icon={Building2} />
        <StatCard label="Unidades gerenciadas" value={totalUnits} icon={Users} tone="violet" />
        <StatCard label="Assinaturas ativas" value={activeCondos} icon={WalletCards} tone="green" />
        <StatCard label="Pendentes" value={pendingCondos} icon={CircleAlert} tone="amber" />
        <StatCard label="Usuários vinculados" value={memberships.length} icon={Users} tone="blue" />
        <StatCard
          label="Receita recorrente"
          value="R$ 94,8 mil"
          icon={WalletCards}
          tone="blue"
          trend="+8,4%"
        />
      </div>
      <Card className="mt-6 p-6">
        <div>
          <h3 className="font-bold">Crescimento de condomínios</h3>
          <p className="text-xs text-slate-400">Total de clientes ativos nos últimos 6 meses</p>
        </div>
        <div className="mt-6 h-72">
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={growth}>
              <defs>
                <linearGradient id="adminFill" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#2563eb" stopOpacity=".25" />
                  <stop offset="100%" stopColor="#2563eb" stopOpacity="0" />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e2e8f0" />
              <XAxis dataKey="m" axisLine={false} tickLine={false} />
              <Tooltip />
              <Area
                type="monotone"
                dataKey="v"
                stroke="#2563eb"
                strokeWidth={3}
                fill="url(#adminFill)"
              />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      </Card>
    </>
  );
}

export default function DashboardRouter() {
  const { role } = useOutletContext<{ role: Role }>();
  if (role === "porteiro") return <DoormanDashboard />;
  if (role === "morador") return <ResidentDashboard />;
  if (role === "admin") return <AdminDashboard />;
  return <ManagerDashboard />;
}
