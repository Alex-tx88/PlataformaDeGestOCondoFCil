import { CircleDot, Plus } from "lucide-react";
import { useState } from "react";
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
import { initialNotifications, initialRequests } from "../data/mock";
import useLocalStorage from "../hooks/useLocalStorage";
import { PageHeader } from "../layouts/AppShell";
import type { AppNotification, RequestStatus, ServiceRequest } from "../types";
import { useTenant } from "../contexts/TenantContext";

export default function RequestsPage() {
  const { currentTenant, currentMembership, activeRole, hasPermission } = useTenant();
  const [items, setItems] = useLocalStorage<ServiceRequest[]>(
    "condofacil-requests",
    initialRequests,
  );
  const [open, setOpen] = useState(false);
  const [notifications, setNotifications] = useLocalStorage<AppNotification[]>(
    "condofacil-notifications",
    initialNotifications,
  );
  const canCreate = activeRole === "morador" || activeRole === "sindico";
  const canUpdate = activeRole === "sindico" || hasPermission("requests.update");
  const tenantItems = items.filter(
    (item) =>
      item.condominiumId === currentTenant?.id &&
      (!currentMembership ||
        currentMembership.role !== "Morador" ||
        !item.residentId ||
        item.residentId === currentMembership.id),
  );
  const cycle = (status: RequestStatus): RequestStatus =>
    status === "Aberta" ? "Em andamento" : status === "Em andamento" ? "Concluída" : "Aberta";
  return (
    <>
      <PageHeader
        title="Solicitações"
        description="Registre ocorrências e acompanhe cada etapa do atendimento."
        action={
          canCreate ? (
            <Button onClick={() => setOpen(true)}>
              <Plus size={17} />
              Nova solicitação
            </Button>
          ) : undefined
        }
      />
      <div className="grid gap-4">
        {tenantItems.map((item) => (
          <Card key={item.id} className="p-5">
            <div className="flex flex-col justify-between gap-4 md:flex-row md:items-center">
              <div className="flex gap-4">
                <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-slate-100 text-slate-500">
                  <CircleDot size={18} />
                </span>
                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    <h3 className="font-bold text-slate-900">{item.title}</h3>
                    <Badge
                      tone={
                        item.status === "Concluída"
                          ? "green"
                          : item.status === "Em andamento"
                            ? "blue"
                            : "amber"
                      }
                    >
                      {item.status}
                    </Badge>
                  </div>
                  <p className="mt-1 text-sm text-slate-500">{item.description}</p>
                  <p className="mt-3 text-xs text-slate-400">
                    {item.category} • Aberta em {item.openedAt} • Responsável: {item.owner}
                  </p>
                </div>
              </div>
              {canUpdate && (
                <Button
                  variant="secondary"
                  size="sm"
                  onClick={() =>
                    setItems(
                      items.map((r) => (r.id === item.id ? { ...r, status: cycle(r.status) } : r)),
                    )
                  }
                >
                  Atualizar status
                </Button>
              )}
            </div>
          </Card>
        ))}
      </div>
      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent
          title="Nova solicitação"
          description="Descreva o que aconteceu para agilizar o atendimento."
        >
          <form
            className="grid gap-4"
            onSubmit={(e) => {
              e.preventDefault();
              const f = new FormData(e.currentTarget);
              setItems([
                {
                  id: Date.now(),
                  condominiumId: currentTenant?.id || "",
                  residentId:
                    currentMembership?.role === "Morador" ? currentMembership.id : undefined,
                  title: String(f.get("title")),
                  description: String(f.get("description")),
                  category: String(f.get("category")),
                  openedAt: new Date().toISOString(),
                  owner: "A definir",
                  status: "Aberta",
                  comments: [],
                },
                ...items,
              ]);
              setNotifications([
                {
                  id: crypto.randomUUID(),
                  condominiumId: currentTenant?.id || "",
                  type: "solicitacao",
                  title: "Nova solicitação",
                  message: String(f.get("title")),
                  route: "solicitacoes",
                  createdAt: new Date().toISOString(),
                  read: false,
                },
                ...notifications,
              ]);
              setOpen(false);
            }}
          >
            <Field label="Título">
              <input
                name="title"
                required
                className={inputClass}
                placeholder="Resuma a solicitação"
              />
            </Field>
            <Field label="Categoria">
              <select name="category" className={inputClass}>
                {["Manutenção", "Segurança", "Limpeza", "Problemas estruturais", "Outros"].map(
                  (c) => (
                    <option key={c}>{c}</option>
                  ),
                )}
              </select>
            </Field>
            <Field label="Descrição">
              <textarea
                name="description"
                required
                className={`${inputClass} h-28 py-3`}
                placeholder="Conte os detalhes..."
              />
            </Field>
            <div className="flex justify-end gap-2">
              <DialogClose asChild>
                <Button variant="secondary">Cancelar</Button>
              </DialogClose>
              <Button type="submit">Enviar solicitação</Button>
            </div>
          </form>
        </DialogContent>
      </Dialog>
    </>
  );
}
