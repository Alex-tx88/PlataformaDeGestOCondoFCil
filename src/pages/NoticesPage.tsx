import { Check, Megaphone, Plus, Search, Trash2 } from "lucide-react";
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
import { initialNotices, initialNotifications } from "../data/mock";
import useLocalStorage from "../hooks/useLocalStorage";
import { PageHeader } from "../layouts/AppShell";
import type { AppNotification, Notice, Role } from "../types";
import { useOutletContext } from "react-router";
import { useTenant } from "../contexts/TenantContext";

export default function NoticesPage() {
  const { role } = useOutletContext<{ role: Role }>();
  const { currentTenant, currentMembership, hasPermission } = useTenant();
  const [items, setItems] = useLocalStorage<Notice[]>("condofacil-notices", initialNotices);
  const [notifications, setNotifications] = useLocalStorage<AppNotification[]>(
    "condofacil-notifications",
    initialNotifications,
  );
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState("Todas");
  const admin = role === "admin" || hasPermission("notices.manage");
  const tenantItems = items
    .filter((item) => item.condominiumId === currentTenant?.id)
    .filter((item) => admin || item.status === "Publicado")
    .filter((item) => category === "Todas" || item.category === category)
    .filter((item) =>
      `${item.title} ${item.description}`.toLowerCase().includes(query.toLowerCase()),
    );
  return (
    <>
      <PageHeader
        title="Comunicados"
        description={
          admin
            ? "Publique informações importantes para os moradores."
            : "Fique por dentro das novidades do seu condomínio."
        }
        action={
          admin ? (
            <Button onClick={() => setOpen(true)}>
              <Plus size={17} />
              Novo comunicado
            </Button>
          ) : undefined
        }
      />
      <Card className="mb-4 grid gap-3 p-4 md:grid-cols-[1fr_220px]">
        <div className="relative">
          <Search className="absolute left-3 top-3 text-slate-400" size={17} />
          <input
            className={`${inputClass} pl-10`}
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Pesquisar comunicados..."
          />
        </div>
        <select
          className={inputClass}
          value={category}
          onChange={(event) => setCategory(event.target.value)}
        >
          <option>Todas</option>
          {["Geral", "Manutenção", "Segurança", "Eventos", "Financeiro", "Outros"].map((item) => (
            <option key={item}>{item}</option>
          ))}
        </select>
      </Card>
      <div className="grid gap-4 lg:grid-cols-2">
        {tenantItems.map((item) => (
          <Card key={item.id} className="p-5">
            <div className="flex items-start gap-4">
              <span className="grid size-11 shrink-0 place-items-center rounded-xl bg-blue-50 text-blue-600">
                <Megaphone size={20} />
              </span>
              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <h3 className="font-bold text-slate-900">{item.title}</h3>
                  <Badge
                    tone={
                      item.priority === "Alta"
                        ? "red"
                        : item.priority === "Média"
                          ? "amber"
                          : "slate"
                    }
                  >
                    Prioridade {item.priority.toLowerCase()}
                  </Badge>
                </div>
                <p className="mt-3 text-sm leading-relaxed text-slate-500">{item.description}</p>
                <div className="mt-4 flex items-center justify-between">
                  <span className="text-xs text-slate-400">
                    Publicado em {new Date(item.date).toLocaleDateString("pt-BR")}
                  </span>
                  {admin && (
                    <div className="flex gap-1">
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() =>
                          setItems(
                            items.map((notice) =>
                              notice.id === item.id ? { ...notice, status: "Arquivado" } : notice,
                            ),
                          )
                        }
                      >
                        <Trash2 size={15} />
                      </Button>
                    </div>
                  )}
                  {!admin && currentMembership && (
                    <Button
                      variant="ghost"
                      size="sm"
                      disabled={item.readBy?.includes(currentMembership.id)}
                      onClick={() =>
                        setItems(
                          items.map((notice) =>
                            notice.id === item.id
                              ? {
                                  ...notice,
                                  readBy: [...(notice.readBy || []), currentMembership.id],
                                }
                              : notice,
                          ),
                        )
                      }
                    >
                      <Check size={15} />
                      {item.readBy?.includes(currentMembership.id) ? "Lido" : "Marcar como lido"}
                    </Button>
                  )}
                </div>
              </div>
            </div>
          </Card>
        ))}
      </div>
      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent
          title="Novo comunicado"
          description="O comunicado ficará visível para todos os moradores."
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
                  title: String(f.get("title")),
                  description: String(f.get("description")),
                  category: String(f.get("category")) as Notice["category"],
                  priority: String(f.get("priority")) as Notice["priority"],
                  date: new Date().toISOString(),
                  expiresAt: String(f.get("expiresAt")),
                  audience: String(f.get("audience")),
                  status: "Publicado",
                  readBy: currentMembership ? [currentMembership.id] : [],
                },
                ...items,
              ]);
              setNotifications([
                {
                  id: crypto.randomUUID(),
                  condominiumId: currentTenant?.id || "",
                  type: "comunicado",
                  title: "Novo comunicado",
                  message: String(f.get("title")),
                  route: "comunicados",
                  createdAt: new Date().toISOString(),
                  read: false,
                },
                ...notifications,
              ]);
              setOpen(false);
            }}
          >
            <Field label="Título">
              <input required name="title" className={inputClass} />
            </Field>
            <Field label="Descrição">
              <textarea required name="description" className={`${inputClass} h-28 py-3`} />
            </Field>
            <div className="grid gap-4 sm:grid-cols-2">
              <Field label="Categoria">
                <select name="category" className={inputClass}>
                  {["Geral", "Manutenção", "Segurança", "Eventos", "Financeiro", "Outros"].map(
                    (category) => (
                      <option key={category}>{category}</option>
                    ),
                  )}
                </select>
              </Field>
              <Field label="Público">
                <select name="audience" className={inputClass}>
                  <option>Todos</option>
                  <option>Moradores</option>
                  <option>Funcionários</option>
                </select>
              </Field>
            </div>
            <div className="grid gap-4 sm:grid-cols-2">
              <Field label="Prioridade">
                <select name="priority" className={inputClass}>
                  <option>Baixa</option>
                  <option>Média</option>
                  <option>Alta</option>
                </select>
              </Field>
              <Field label="Período de publicação">
                <input
                  name="expiresAt"
                  type="date"
                  className={inputClass}
                  defaultValue={new Date(Date.now() + 7 * 86400000).toISOString().slice(0, 10)}
                />
              </Field>
            </div>
            <div className="flex justify-end gap-2">
              <DialogClose asChild>
                <Button variant="secondary">Cancelar</Button>
              </DialogClose>
              <Button type="submit">Publicar comunicado</Button>
            </div>
          </form>
        </DialogContent>
      </Dialog>
    </>
  );
}
