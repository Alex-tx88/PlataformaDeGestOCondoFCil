import { createBrowserRouter, Navigate, useParams } from "react-router";
import AppShell from "../layouts/AppShell";
import LoginPage from "../pages/LoginPage";
import DashboardRouter from "../pages/Dashboards";
import PackagesPage from "../pages/PackagesPage";
import ReservationsPage from "../pages/ReservationsPage";
import NoticesPage from "../pages/NoticesPage";
import RequestsPage from "../pages/RequestsPage";
import { CondosPage, GenericPage, PlatformSettingsPage, SettingsPage } from "../pages/AdminPages";
import { ActivationPage, InvitationsPage } from "../features/invitations/InvitationPages";
import {
  NewCondominiumPage,
  ResponsibleAdminsPage,
  UsersOverviewPage,
} from "../features/condominiums/CondominiumPages";
import ResidentsPage from "../features/residents/ResidentsPage";
import EmployeesPage from "../features/employees/EmployeesPage";
import UnitsPage from "../features/units/UnitsPage";
import { GlobalUsersPage, PlansPage, SubscriptionsPage } from "../features/platform/PlatformPages";
import ReportsPage from "../features/reports/ReportsPage";
import ProfilePage from "../features/profile/ProfilePage";
import AreasPage from "../features/areas/AreasPage";
import ForgotPasswordPage from "../features/auth/ForgotPasswordPage";
import FinancePage from "../features/finance/FinancePage";
import MyReservationsPage from "../features/reservations/MyReservationsPage";
import type { Role } from "../types";
import { useAuth } from "../contexts/AuthContext";
import { useTenant } from "../contexts/TenantContext";
import { RequireAccess } from "../components/shared/AccessControl";

function ProtectedShell({ role }: { role: Role }) {
  const { session, loading } = useAuth();
  const { activeRole, currentMembership } = useTenant();
  if (loading)
    return (
      <div className="grid min-h-screen place-items-center bg-slate-50 text-sm text-slate-500">
        Carregando sessão...
      </div>
    );
  if (!session) return <Navigate to="/" replace />;
  if (role === "admin" && session.globalRole !== "admin")
    return <Navigate to={`/${activeRole || ""}`} replace />;
  if (role !== "admin" && session.globalRole === "admin") return <Navigate to="/admin" replace />;
  if (role !== "admin" && !currentMembership) return <Navigate to="/" replace />;
  if (activeRole !== role) return <Navigate to={`/${activeRole || ""}`} replace />;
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
      { path: "financeiro", Component: FinancePage },
      { path: "configuracoes", Component: PlatformSettingsPage },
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
      { path: "convites", Component: InvitationsPage },
      { path: "configuracoes", Component: SettingsPage },
      { path: "configuracoes/responsaveis", Component: ResponsibleAdminsPage },
      { path: "areas", Component: AreasPage },
      { path: "relatorios", Component: ReportsPage },
      { path: "financeiro", Component: FinancePage },
      ...commonCondoServices,
      { path: "*", element: <GenericPage title="Página não encontrada" /> },
    ],
  },
  {
    path: "/porteiro",
    element: <ProtectedShell role="porteiro" />,
    children: [
      { index: true, Component: DashboardRouter },
      {
        path: "encomendas",
        element: (
          <RequireAccess permission="packages.view">
            <PackagesPage />
          </RequireAccess>
        ),
      },
      {
        path: "moradores",
        element: (
          <RequireAccess permission="residents.view">
            <ResidentsPage />
          </RequireAccess>
        ),
      },
      {
        path: "reservas",
        element: (
          <RequireAccess permission="reservations.view">
            <ReservationsPage />
          </RequireAccess>
        ),
      },
      {
        path: "solicitacoes",
        element: (
          <RequireAccess permission="requests.view">
            <RequestsPage />
          </RequireAccess>
        ),
      },
      {
        path: "comunicados",
        element: (
          <RequireAccess permission="notices.view">
            <NoticesPage />
          </RequireAccess>
        ),
      },
      {
        path: "funcionarios",
        element: (
          <RequireAccess permission="employees.manage">
            <EmployeesPage />
          </RequireAccess>
        ),
      },
      {
        path: "configuracoes",
        element: (
          <RequireAccess permission="settings.manage">
            <SettingsPage />
          </RequireAccess>
        ),
      },
      {
        path: "relatorios",
        element: (
          <RequireAccess permission="reports.view">
            <ReportsPage />
          </RequireAccess>
        ),
      },
      {
        path: "financeiro",
        element: (
          <RequireAccess permission="finance.view">
            <FinancePage />
          </RequireAccess>
        ),
      },
      { path: "*", element: <Navigate to="/porteiro" replace /> },
    ],
  },
  {
    path: "/morador",
    element: <ProtectedShell role="morador" />,
    children: [
      { index: true, Component: DashboardRouter },
      ...commonCondoServices,
      { path: "minhas-reservas", Component: MyReservationsPage },
      { path: "perfil", Component: ProfilePage },
      { path: "*", element: <Navigate to="/morador" replace /> },
    ],
  },
]);
