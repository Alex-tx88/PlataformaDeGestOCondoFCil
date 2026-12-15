import { Download, FileBarChart } from "lucide-react";
import { useState } from "react";
import { Button, Card, inputClass } from "../../components/ui";
import { useTenant } from "../../contexts/TenantContext";
import {
  initialNotices,
  initialPackages,
  initialRequests,
  initialReservations,
} from "../../data/mock";
import useLocalStorage from "../../hooks/useLocalStorage";
import useTenantData from "../../hooks/useTenantData";
import { PageHeader } from "../../layouts/AppShell";
import type { Notice, Package, Reservation, ServiceRequest } from "../../types";

export default function ReportsPage() {
  const { currentTenant } = useTenant();
  const { memberships } = useTenantData();
  const [period, setPeriod] = useState("30");
  const [packages] = useLocalStorage<Package[]>("condofacil-packages-v2", initialPackages);
  const [reservations] = useLocalStorage<Reservation[]>(
    "condofacil-reservations",
    initialReservations,
  );
  const [requests] = useLocalStorage<ServiceRequest[]>("condofacil-requests", initialRequests);
  const [notices] = useLocalStorage<Notice[]>("condofacil-notices", initialNotices);
  const tenantId = currentTenant?.id;
  const cutoff = new Date();
  cutoff.setDate(cutoff.getDate() - Number(period));
  const metrics = [
    [
      "Encomendas recebidas",
      packages.filter(
        (item) => item.condominiumId === tenantId && new Date(item.receivedAt) >= cutoff,
      ).length,
    ],
    [
      "Encomendas retiradas",
      packages.filter((item) => item.condominiumId === tenantId && item.status === "Retirada")
        .length,
    ],
    [
      "Reservas realizadas",
      reservations.filter(
        (item) => item.condominiumId === tenantId && new Date(item.requestedAt) >= cutoff,
      ).length,
    ],
    [
      "Solicitações abertas",
      requests.filter(
        (item) =>
          item.condominiumId === tenantId && !["Concluída", "Cancelada"].includes(item.status),
      ).length,
    ],
    [
      "Comunicados publicados",
      notices.filter((item) => item.condominiumId === tenantId && item.status === "Publicado")
        .length,
    ],
    [
      "Moradores cadastrados",
      memberships.filter((item) => item.condominiumId === tenantId && item.role === "Morador")
        .length,
    ],
    [
      "Funcionários ativos",
      memberships.filter(
        (item) =>
          item.condominiumId === tenantId &&
          ["Funcionário", "Porteiro"].includes(item.role) &&
          item.active,
      ).length,
    ],
  ] as const;
  const exportCsv = () => {
    const csv = [
      "Indicador,Quantidade",
      ...metrics.map(([label, value]) => `"${label}",${value}`),
    ].join("\n");
    const link = document.createElement("a");
    link.href = URL.createObjectURL(new Blob([csv], { type: "text/csv;charset=utf-8" }));
    link.download = `relatorio-${currentTenant?.name || "condominio"}.csv`;
    link.click();
    URL.revokeObjectURL(link.href);
  };
  return (
    <>
      <PageHeader
        title="Relatórios"
        description={`Indicadores de ${currentTenant?.name || "condomínio"}.`}
        action={
          <div className="flex gap-2">
            <select
              className={`${inputClass} w-44`}
              value={period}
              onChange={(event) => setPeriod(event.target.value)}
            >
              <option value="7">Últimos 7 dias</option>
              <option value="30">Últimos 30 dias</option>
              <option value="365">Último ano</option>
            </select>
            <Button onClick={exportCsv}>
              <Download size={16} />
              Exportar CSV
            </Button>
          </div>
        }
      />
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {metrics.map(([label, value]) => (
          <Card className="p-5" key={label}>
            <span className="grid size-10 place-items-center rounded-xl bg-blue-50 text-blue-600">
              <FileBarChart size={18} />
            </span>
            <p className="mt-4 text-3xl font-extrabold">{value}</p>
            <p className="mt-1 text-sm text-slate-500">{label}</p>
          </Card>
        ))}
      </div>
    </>
  );
}
