import { createBrowserRouter } from "react-router";
import AppShell from "../layouts/AppShell";
import LoginPage from "../pages/LoginPage";
import DashboardRouter from "../pages/Dashboards";
import PackagesPage from "../pages/PackagesPage";
import ReservationsPage from "../pages/ReservationsPage";
import NoticesPage from "../pages/NoticesPage";
import RequestsPage from "../pages/RequestsPage";
import { CondosPage, GenericPage, SettingsPage } from "../pages/AdminPages";

export const router = createBrowserRouter([
  { path: "/", Component: LoginPage },
  {
    path: "/app/:role",
    Component: AppShell,
    children: [
      { index: true, Component: DashboardRouter },
      { path: "encomendas", Component: PackagesPage },
      { path: "reservas", Component: ReservationsPage },
      { path: "comunicados", Component: NoticesPage },
      { path: "solicitacoes", Component: RequestsPage },
      { path: "condominios", Component: CondosPage },
      { path: "configuracoes", Component: SettingsPage },
      { path: "moradores", element: <GenericPage title="Moradores" /> },
      { path: "unidades", element: <GenericPage title="Unidades" /> },
      { path: "funcionarios", element: <GenericPage title="Funcionários" /> },
      { path: "areas", element: <GenericPage title="Áreas comuns" /> },
      { path: "relatorios", element: <GenericPage title="Relatórios" /> },
      { path: "minhas-reservas", element: <GenericPage title="Minhas reservas" /> },
      { path: "perfil", element: <GenericPage title="Meu perfil" /> },
      { path: "planos", element: <GenericPage title="Planos" /> },
      { path: "assinaturas", element: <GenericPage title="Assinaturas" /> },
      { path: "usuarios", element: <GenericPage title="Usuários" /> },
      { path: "financeiro", element: <GenericPage title="Financeiro" /> },
      { path: "*", element: <GenericPage title="Página não encontrada" /> },
    ],
  },
]);
