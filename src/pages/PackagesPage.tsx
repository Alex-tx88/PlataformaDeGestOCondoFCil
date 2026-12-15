import { Check, Eye, PackagePlus, Search } from "lucide-react";
import { useEffect, useMemo, useState } from "react";
import { useOutletContext, useSearchParams } from "react-router";
import {
  Badge,
  Button,
  Card,
  Dialog,
  DialogClose,
  DialogContent,
  Field,
  inputClass,
} from "../components/ui";
import { useTenant } from "../contexts/TenantContext";
import { initialNotifications, initialPackages } from "../data/mock";
import useLocalStorage from "../hooks/useLocalStorage";
import useTenantData from "../hooks/useTenantData";
import { PageHeader } from "../layouts/AppShell";
import type { AppNotification, Package, PackageStatus, Role } from "../types";

const statuses: (PackageStatus | "Todos")[] = [
  "Todos",
  "Aguardando retirada",
  "Notificado",
  "Retirada",
  "Cancelada",
];

export default function PackagesPage() {
  const { role } = useOutletContext<{ role: Role }>();
  const { currentTenant, currentMembership, hasPermission } = useTenant();
  const { memberships } = useTenantData();
  const [allPackages, setAllPackages] = useLocalStorage<Package[]>(
    "condofacil-packages-v2",
    initialPackages,
  );
  const [notifications, setNotifications] = useLocalStorage<AppNotification[]>(
    "condofacil-notifications",
    initialNotifications,
  );
  const [params] = useSearchParams();
  const [open, setOpen] = useState(params.get("nova") === "1");
  const [query, setQuery] = useState("");
  const [status, setStatus] = useState<string>(
    params.get("status") === "entregue" ? "Retirada" : "Todos",
  );
  const [block, setBlock] = useState("Todos");
  const [unit, setUnit] = useState("Todos");
  const [period, setPeriod] = useState("30");
  const [page, setPage] = useState(1);
  const [selected, setSelected] = useState<Package | null>(null);
  const [pickupFor, setPickupFor] = useState<Package | null>(null);
  const [toast, setToast] = useState("");
  const tenantId = currentTenant?.id || "";
  const residents = memberships.filter(
    (item) => item.condominiumId === tenantId && item.role === "Morador" && !item.endedAt,
  );
  const tenantPackages = allPackages.filter(
    (item) =>
      item.condominiumId === tenantId &&
      (role !== "morador" ||
        item.residentId === currentMembership?.id ||
        item.resident === currentMembership?.name),
  );
  const blocks = [...new Set(tenantPackages.map((item) => item.block))];
  const units = [
    ...new Set(
      tenantPackages
        .filter((item) => block === "Todos" || item.block === block)
        .map((item) => item.unit),
    ),
  ];

  useEffect(() => {
    if (!toast) return;
    const timer = setTimeout(() => setToast(""), 2800);
    return () => clearTimeout(timer);
  }, [toast]);

  const filtered = useMemo(() => {
    const cutoff = new Date();
    cutoff.setDate(cutoff.getDate() - Number(period));
    return tenantPackages
      .filter((item) => status === "Todos" || item.status === status)
      .filter((item) => block === "Todos" || item.block === block)
      .filter((item) => unit === "Todos" || item.unit === unit)
      .filter((item) => new Date(item.receivedAt) >= cutoff)
      .filter((item) =>
        `${item.resident} ${item.unit} ${item.carrier} ${item.trackingCode || ""}`
          .toLowerCase()
          .includes(query.toLowerCase()),
      )
      .sort((a, b) => new Date(b.receivedAt).getTime() - new Date(a.receivedAt).getTime());
  }, [block, period, query, status, tenantPackages, unit]);
  const pageSize = 6;
  const pageCount = Math.max(1, Math.ceil(filtered.length / pageSize));
  const visible = filtered.slice((page - 1) * pageSize, page * pageSize);

  const updatePackage = (id: number, patch: Partial<Package>) =>
    setAllPackages(allPackages.map((item) => (item.id === id ? { ...item, ...patch } : item)));
  const canCreate = role !== "morador" && hasPermission("packages.create");
  const canUpdate = role !== "morador" && hasPermission("packages.update");

  if (role === "porteiro" && !hasPermission("packages.view")) {
    return (
      <Card className="p-8 text-center">
        <h2 className="text-xl font-bold">Acesso não autorizado</h2>
        <p className="mt-2 text-sm text-slate-500">
          O síndico não concedeu permissão para consultar encomendas neste condomínio.
        </p>
      </Card>
    );
  }

  return (
    <>
      <PageHeader
        title={role === "morador" ? "Minhas encomendas" : "Encomendas"}
        description={`${currentTenant?.name || ""} • recebimento, notificação e retirada com histórico.`}
        action={
          canCreate ? (
            <Button onClick={() => setOpen(true)}>
              <PackagePlus size={17} />
              Registrar encomenda
            </Button>
          ) : undefined
        }
      />
      {toast && (
        <div className="fixed right-5 top-24 z-50 flex items-center gap-2 rounded-xl bg-emerald-600 px-4 py-3 text-sm font-semibold text-white shadow-xl">
          <Check size={17} />
          {toast}
        </div>
      )}
      <Card>
        <div className="grid gap-3 border-b border-slate-100 p-4 md:grid-cols-2 xl:grid-cols-[1fr_190px_150px_150px_150px]">
          <div className="relative">
            <Search className="absolute left-3 top-3 text-slate-400" size={18} />
            <input
              className={`${inputClass} pl-10`}
              placeholder="Morador, transportadora ou rastreio..."
              value={query}
              onChange={(event) => {
                setQuery(event.target.value);
                setPage(1);
              }}
            />
          </div>
          <select
            className={inputClass}
            value={status}
            onChange={(event) => setStatus(event.target.value)}
          >
            {statuses.map((item) => (
              <option key={item}>{item}</option>
            ))}
          </select>
          <select
            className={inputClass}
            value={block}
            onChange={(event) => {
              setBlock(event.target.value);
              setUnit("Todos");
            }}
          >
            <option>Todos</option>
            {blocks.map((item) => (
              <option key={item}>{item}</option>
            ))}
          </select>
          <select
            className={inputClass}
            value={unit}
            onChange={(event) => setUnit(event.target.value)}
          >
            <option>Todos</option>
            {units.map((item) => (
              <option key={item}>{item}</option>
            ))}
          </select>
          <select
            className={inputClass}
            value={period}
            onChange={(event) => setPeriod(event.target.value)}
          >
            <option value="7">Últimos 7 dias</option>
            <option value="30">Últimos 30 dias</option>
            <option value="365">Último ano</option>
          </select>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full min-w-[980px] text-left text-sm">
            <thead className="bg-slate-50 text-xs uppercase text-slate-400">
              <tr>
                {["Morador", "Unidade", "Transportadora", "Recebimento", "Status", "Ações"].map(
                  (title) => (
                    <th className="px-5 py-4" key={title}>
                      {title}
                    </th>
                  ),
                )}
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {visible.map((item) => (
                <tr key={item.id} className="hover:bg-slate-50/60">
                  <td className="px-5 py-4">
                    <p className="font-semibold">{item.resident}</p>
                    <p className="text-xs text-slate-400">{item.description}</p>
                  </td>
                  <td className="px-5 py-4">
                    Bloco {item.block} • {item.unit}
                  </td>
                  <td className="px-5 py-4">
                    <p>{item.carrier}</p>
                    <p className="text-xs text-slate-400">{item.trackingCode || "Sem rastreio"}</p>
                  </td>
                  <td className="px-5 py-4">{formatDateTime(item.receivedAt)}</td>
                  <td className="px-5 py-4">
                    <StatusBadge status={item.status} />
                  </td>
                  <td className="px-5 py-4">
                    <div className="flex gap-2">
                      <Button variant="ghost" size="sm" onClick={() => setSelected(item)}>
                        <Eye size={16} />
                      </Button>
                      {canUpdate && item.status !== "Retirada" && item.status !== "Cancelada" && (
                        <Button variant="secondary" size="sm" onClick={() => setPickupFor(item)}>
                          Registrar retirada
                        </Button>
                      )}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          {!visible.length && (
            <div className="p-10 text-center text-sm text-slate-500">
              Nenhuma encomenda encontrada.
            </div>
          )}
        </div>
        <div className="flex items-center justify-between border-t border-slate-100 p-4 text-sm text-slate-500">
          <span>{filtered.length} registros neste condomínio</span>
          <div className="flex items-center gap-2">
            <Button
              variant="secondary"
              size="sm"
              disabled={page === 1}
              onClick={() => setPage(page - 1)}
            >
              Anterior
            </Button>
            <span>
              {page} de {pageCount}
            </span>
            <Button
              variant="secondary"
              size="sm"
              disabled={page === pageCount}
              onClick={() => setPage(page + 1)}
            >
              Próxima
            </Button>
          </div>
        </div>
      </Card>
      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent
          title="Registrar encomenda"
          description="Selecione um morador cadastrado neste condomínio."
        >
          <PackageForm
            residents={residents}
            tenantId={tenantId}
            onSave={(item) => {
              setAllPackages([item, ...allPackages]);
              setNotifications([
                {
                  id: crypto.randomUUID(),
                  condominiumId: tenantId,
                  membershipId: item.residentId,
                  type: "encomenda",
                  title: "Nova encomenda recebida",
                  message: `${item.carrier} deixou uma encomenda aguardando retirada.`,
                  route: "encomendas",
                  createdAt: new Date().toISOString(),
                  read: false,
                },
                ...notifications,
              ]);
              setOpen(false);
              setToast("Encomenda registrada e notificação interna criada.");
            }}
          />
        </DialogContent>
      </Dialog>
      <Dialog open={!!pickupFor} onOpenChange={(value) => !value && setPickupFor(null)}>
        <DialogContent
          title="Registrar retirada"
          description={`Encomenda de ${pickupFor?.resident || ""}.`}
        >
          <form
            className="grid gap-4"
            onSubmit={(event) => {
              event.preventDefault();
              const data = new FormData(event.currentTarget);
              if (pickupFor)
                updatePackage(pickupFor.id, {
                  status: "Retirada",
                  pickedUpAt: new Date().toISOString(),
                  pickedUpBy: String(data.get("pickedUpBy")),
                });
              setPickupFor(null);
              setToast("Retirada registrada com data, horário e responsável.");
            }}
          >
            <Field label="Quem retirou?">
              <input name="pickedUpBy" required className={inputClass} />
            </Field>
            <div className="flex justify-end gap-2">
              <DialogClose asChild>
                <Button variant="secondary">Cancelar</Button>
              </DialogClose>
              <Button type="submit">Confirmar retirada</Button>
            </div>
          </form>
        </DialogContent>
      </Dialog>
      <Dialog open={!!selected} onOpenChange={(value) => !value && setSelected(null)}>
        <DialogContent
          title={`Encomenda #${selected?.id}`}
          description="Detalhes e histórico completo."
        >
          {selected && (
            <div className="grid gap-5">
              <div className="grid grid-cols-2 gap-4 rounded-xl bg-slate-50 p-4 text-sm">
                <Info label="Morador" value={selected.resident} />
                <Info label="Unidade" value={`${selected.block} • ${selected.unit}`} />
                <Info label="Transportadora" value={selected.carrier} />
                <Info label="Status" value={selected.status} />
              </div>
              <div>
                <h4 className="font-bold">Histórico</h4>
                <Timeline
                  title="Recebida na portaria"
                  detail={`${formatDateTime(selected.receivedAt)} • ${selected.receivedBy}`}
                />
                {selected.status === "Notificado" && (
                  <Timeline
                    title="Notificação demonstrativa registrada"
                    detail="Canal externo ainda não integrado"
                  />
                )}
                {selected.pickedUpAt && (
                  <Timeline
                    title="Retirada"
                    detail={`${formatDateTime(selected.pickedUpAt)} • ${selected.pickedUpBy}`}
                  />
                )}
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </>
  );
}

function PackageForm({
  residents,
  tenantId,
  onSave,
}: {
  residents: ReturnType<typeof useTenantData>["memberships"];
  tenantId: string;
  onSave: (item: Package) => void;
}) {
  const [residentId, setResidentId] = useState("");
  const resident = residents.find((item) => item.id === residentId);
  return (
    <form
      className="grid gap-4"
      onSubmit={(event) => {
        event.preventDefault();
        if (!resident) return;
        const data = new FormData(event.currentTarget);
        onSave({
          id: Date.now(),
          condominiumId: tenantId,
          residentId: resident.id,
          resident: resident.name,
          block: resident.block || "",
          unit: resident.unit || "",
          carrier: String(data.get("carrier")),
          trackingCode: String(data.get("trackingCode")),
          description: String(data.get("description")),
          notes: String(data.get("notes")),
          receivedAt: new Date(String(data.get("receivedAt"))).toISOString(),
          receivedBy: "Usuário da portaria",
          status: "Aguardando retirada",
        });
      }}
    >
      <Field label="Morador destinatário">
        <select
          required
          className={inputClass}
          value={residentId}
          onChange={(event) => setResidentId(event.target.value)}
        >
          <option value="">Selecione...</option>
          {residents.map((item) => (
            <option key={item.id} value={item.id}>
              {item.name} • {item.block}-{item.unit}
            </option>
          ))}
        </select>
      </Field>
      <div className="grid gap-4 sm:grid-cols-2">
        <Field label="Bloco">
          <input className={inputClass} value={resident?.block || ""} readOnly />
        </Field>
        <Field label="Unidade">
          <input className={inputClass} value={resident?.unit || ""} readOnly />
        </Field>
        <Field label="Transportadora">
          <input name="carrier" required className={inputClass} />
        </Field>
        <Field label="Código de rastreamento">
          <input name="trackingCode" className={inputClass} />
        </Field>
      </div>
      <Field label="Descrição">
        <input name="description" required className={inputClass} />
      </Field>
      <Field label="Observações">
        <textarea name="notes" className={`${inputClass} h-20 py-3`} />
      </Field>
      <Field label="Recebimento">
        <input
          name="receivedAt"
          type="datetime-local"
          required
          className={inputClass}
          defaultValue={new Date(Date.now() - new Date().getTimezoneOffset() * 60000)
            .toISOString()
            .slice(0, 16)}
        />
      </Field>
      <div className="flex justify-end gap-2">
        <DialogClose asChild>
          <Button variant="secondary">Cancelar</Button>
        </DialogClose>
        <Button type="submit">Salvar encomenda</Button>
      </div>
    </form>
  );
}

function StatusBadge({ status }: { status: PackageStatus }) {
  return (
    <Badge
      tone={
        status === "Retirada"
          ? "green"
          : status === "Cancelada"
            ? "red"
            : status === "Notificado"
              ? "blue"
              : "amber"
      }
    >
      {status}
    </Badge>
  );
}
function Info({ label, value }: { label: string; value: string }) {
  return (
    <div>
      <p className="text-xs text-slate-400">{label}</p>
      <p className="mt-1 font-semibold">{value}</p>
    </div>
  );
}
function Timeline({ title, detail }: { title: string; detail: string }) {
  return (
    <div className="mt-4 border-l-2 border-blue-200 pl-4">
      <p className="text-sm font-semibold">{title}</p>
      <p className="text-xs text-slate-400">{detail}</p>
    </div>
  );
}
function formatDateTime(value: string) {
  return new Date(value).toLocaleString("pt-BR", { dateStyle: "short", timeStyle: "short" });
}
