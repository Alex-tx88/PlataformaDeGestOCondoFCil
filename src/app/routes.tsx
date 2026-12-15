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
  EmployeesPage,
  InvitesPage,
  NewCondominiumPage,
  ResidentsPage,
  ResponsibleAdminsPage,
  UsersOverviewPage,
} from "../pages/TenantManagement";
import type { Role } from "../types";

function ProtectedShell({ role }: { role: Role }) {
  const selectedRole = localStorage.getItem("condofacil-role") as Role | null;
  if (selectedRole && selectedRole !== role) return <Navigate to={`/${selectedRole}`} replace />;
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
  { path: "/ativar-convite/:token", Component: ActivationPage },
  { path: "/app/:role/*", Component: LegacyRoleRedirect },
  {
    path: "/admin",
    element: <ProtectedShell role="admin" />,
    children: [
      { index: true, Component: DashboardRouter },
      { path: "condominios", Component: CondosPage },
      { path: "condominios/novo", Component: NewCondominiumPage },
      { path: "planos", element: <GenericPage title="Planos" /> },
      { path: "assinaturas", element: <GenericPage title="Assinaturas" /> },
      { path: "usuarios", element: <GenericPage title="Usuários globais da plataforma" /> },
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
      { path: "unidades", element: <GenericPage title="Blocos e unidades" /> },
      { path: "convites", Component: InvitesPage },
      { path: "configuracoes", Component: SettingsPage },
      { path: "configuracoes/responsaveis", Component: ResponsibleAdminsPage },
      { path: "areas", element: <GenericPage title="Áreas comuns" /> },
      { path: "relatorios", element: <GenericPage title="Relatórios" /> },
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
      { path: "perfil", element: <GenericPage title="Meu perfil" /> },
      { path: "*", element: <Navigate to="/morador" replace /> },
    ],
  },
]);
