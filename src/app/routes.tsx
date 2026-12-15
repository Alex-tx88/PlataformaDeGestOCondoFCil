import { createBrowserRouter, Navigate, useParams } from "react-router";
import AppShell from "../layouts/AppShell";
import LoginPage from "../pages/LoginPage";
import DashboardRouter from "../pages/Dashboards";
import PackagesPage from "../pages/PackagesPage";
import ReservationsPage from "../pages/ReservationsPage";
import NoticesPage from "../pages/NoticesPage";
import RequestsPage from "../pages/RequestsPage";
import { CondosPage, GenericPage, SettingsPage } from "../pages/AdminPages";
import {
  ActivationPage,
  InvitesPage,
  NewCondominiumPage,
  ResponsibleAdminsPage,
  UsersOverviewPage,
} from "../pages/TenantManagement";
import ResidentsPage from "../features/residents/ResidentsPage";
import EmployeesPage from "../features/employees/EmployeesPage";
import UnitsPage from "../features/units/UnitsPage";
import { GlobalUsersPage, PlansPage, SubscriptionsPage } from "../features/platform/PlatformPages";
import ReportsPage from "../features/reports/ReportsPage";
import ProfilePage from "../features/profile/ProfilePage";
import AreasPage from "../features/areas/AreasPage";
import ForgotPasswordPage from "../features/auth/ForgotPasswordPage";
import type { Role } from "../types";
import { useAuth } from "../contexts/AuthContext";

function ProtectedShell({ role }: { role: Role }) {
  const { session, loading } = useAuth();
  if (loading)
    return (
      <div className="grid min-h-screen place-items-center bg-slate-50 text-sm text-slate-500">
        Carregando sessão...
      </div>
    );
  if (!session) return <Navigate to="/" replace />;
  if (session.profile !== role) return <Navigate to={`/${session.profile}`} replace />;
  return <AppShell role={role} />;
}

function LegacyRoleRedirect() {
  const { role = "sindico" } = useParams();
  return <Navigate to={`/${role}`} replace />;
}

const commonCondoServices = [
  { path: "encomendas", Component: PackagesPage },
  { path: "reservas", Component: ReservationsPage },
  { path: "comunicados", Component: NoticesPage },
  { path: "solicitacoes", Component: RequestsPage },
];

export const router = createBrowserRouter([
  { path: "/", Component: LoginPage },
  { path: "/recuperar-senha", Component: ForgotPasswordPage },
  { path: "/ativar-convite/:token", Component: ActivationPage },
  { path: "/app/:role/*", Component: LegacyRoleRedirect },
  {
    path: "/admin",
    element: <ProtectedShell role="admin" />,
    children: [
      { index: true, Component: DashboardRouter },
      { path: "condominios", Component: CondosPage },
      { path: "condominios/novo", Component: NewCondominiumPage },
      { path: "planos", Component: PlansPage },
      { path: "assinaturas", Component: SubscriptionsPage },
      { path: "usuarios", Component: GlobalUsersPage },
      { path: "financeiro", element: <GenericPage title="Financeiro" /> },
      { path: "configuracoes", element: <GenericPage title="Configurações da plataforma" /> },
      { path: "*", element: <GenericPage title="Página não encontrada" /> },
    ],
  },
  {
    path: "/sindico",
    element: <ProtectedShell role="sindico" />,
    children: [
      { index: true, Component: DashboardRouter },
      { path: "usuarios", Component: UsersOverviewPage },
      { path: "funcionarios", Component: EmployeesPage },
      { path: "moradores", Component: ResidentsPage },
      { path: "unidades", Component: UnitsPage },
      { path: "convites", Component: InvitesPage },
      { path: "configuracoes", Component: SettingsPage },
      { path: "configuracoes/responsaveis", Component: ResponsibleAdminsPage },
      { path: "areas", Component: AreasPage },
      { path: "relatorios", Component: ReportsPage },
      ...commonCondoServices,
      { path: "*", element: <GenericPage title="Página não encontrada" /> },
    ],
  },
  {
    path: "/porteiro",
    element: <ProtectedShell role="porteiro" />,
    children: [
      { index: true, Component: DashboardRouter },
      { path: "encomendas", Component: PackagesPage },
      { path: "*", element: <Navigate to="/porteiro" replace /> },
    ],
  },
  {
    path: "/morador",
    element: <ProtectedShell role="morador" />,
    children: [
      { index: true, Component: DashboardRouter },
      ...commonCondoServices,
      { path: "minhas-reservas", element: <GenericPage title="Minhas reservas" /> },
      { path: "perfil", Component: ProfilePage },
      { path: "*", element: <Navigate to="/morador" replace /> },
    ],
  },
]);
