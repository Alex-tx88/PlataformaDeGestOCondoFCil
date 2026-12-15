import { Edit3, Megaphone, Plus, Trash2 } from "lucide-react";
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
import { initialNotices } from "../data/mock";
import useLocalStorage from "../hooks/useLocalStorage";
import { PageHeader } from "../layouts/AppShell";
import type { Notice, Role } from "../types";
import { useOutletContext } from "react-router";

export default function NoticesPage() {
  const { role } = useOutletContext<{ role: Role }>();
  const [items, setItems] = useLocalStorage<Notice[]>("condofacil-notices", initialNotices);
  const [open, setOpen] = useState(false);
  const admin = role === "sindico" || role === "admin";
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
      <div className="grid gap-4 lg:grid-cols-2">
        {items.map((item) => (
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
                  <span className="text-xs text-slate-400">Publicado em {item.date}</span>
                  {admin && (
                    <div className="flex gap-1">
                      <Button variant="ghost" size="sm">
                        <Edit3 size={15} />
                      </Button>
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => setItems(items.filter((n) => n.id !== item.id))}
                      >
                        <Trash2 size={15} />
                      </Button>
                    </div>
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
                  title: String(f.get("title")),
                  description: String(f.get("description")),
                  priority: String(f.get("priority")) as Notice["priority"],
                  date: "18/06/2025",
                },
                ...items,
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
              <Field label="Prioridade">
                <select name="priority" className={inputClass}>
                  <option>Baixa</option>
                  <option>Média</option>
                  <option>Alta</option>
                </select>
              </Field>
              <Field label="Período de publicação">
                <input type="date" className={inputClass} defaultValue="2025-06-18" />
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
