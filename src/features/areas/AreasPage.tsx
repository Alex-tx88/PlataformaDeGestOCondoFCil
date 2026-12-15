import { Plus, Power, Users } from "lucide-react";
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
} from "../../components/ui";
import { useTenant } from "../../contexts/TenantContext";
import { initialCommonAreas } from "../../data/mock";
import useLocalStorage from "../../hooks/useLocalStorage";
import { PageHeader } from "../../layouts/AppShell";
import type { CommonArea } from "../../types";

export default function AreasPage() {
  const { currentTenant } = useTenant();
  const [areas, setAreas] = useLocalStorage<CommonArea[]>(
    "condofacil-common-areas",
    initialCommonAreas,
  );
  const [open, setOpen] = useState(false);
  const tenantAreas = areas.filter((item) => item.condominiumId === currentTenant?.id);
  return (
    <>
      <PageHeader
        title="Áreas comuns"
        description="Cadastre os espaços utilizados nas reservas."
        action={
          <Button onClick={() => setOpen(true)}>
            <Plus size={16} />
            Nova área
          </Button>
        }
      />
      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
        {tenantAreas.map((area) => (
          <Card key={area.id} className="p-5">
            <div className="flex justify-between">
              <div>
                <h3 className="font-bold">{area.name}</h3>
                <p className="mt-1 text-sm text-slate-500">{area.description}</p>
              </div>
              <Badge tone={area.active ? "green" : "slate"}>
                {area.active ? "Ativa" : "Inativa"}
              </Badge>
            </div>
            <div className="mt-4 flex gap-4 text-xs text-slate-500">
              <span className="flex gap-1">
                <Users size={14} />
                {area.capacity} pessoas
              </span>
              <span>
                {area.openingTime} — {area.closingTime}
              </span>
            </div>
            <p className="mt-3 rounded-xl bg-slate-50 p-3 text-xs text-slate-500">{area.rules}</p>
            <Button
              variant="secondary"
              className="mt-4 w-full"
              onClick={() =>
                setAreas(
                  areas.map((item) =>
                    item.id === area.id ? { ...item, active: !item.active } : item,
                  ),
                )
              }
            >
              <Power size={15} />
              {area.active ? "Desativar" : "Ativar"}
            </Button>
          </Card>
        ))}
      </div>
      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent
          title="Cadastrar área comum"
          description="O espaço ficará disponível no módulo de reservas."
        >
          <form
            className="grid gap-4"
            onSubmit={(event) => {
              event.preventDefault();
              const data = new FormData(event.currentTarget);
              setAreas([
                ...areas,
                {
                  id: `area-${crypto.randomUUID()}`,
                  condominiumId: currentTenant?.id || "",
                  name: String(data.get("name")),
                  description: String(data.get("description")),
                  capacity: Number(data.get("capacity")),
                  rules: String(data.get("rules")),
                  openingTime: String(data.get("openingTime")),
                  closingTime: String(data.get("closingTime")),
                  active: true,
                  requiresApproval: data.get("approval") === "on",
                  maxReservationsPerUnit: Number(data.get("limit")),
                },
              ]);
              setOpen(false);
            }}
          >
            <Field label="Nome">
              <input name="name" required className={inputClass} />
            </Field>
            <Field label="Descrição">
              <input name="description" required className={inputClass} />
            </Field>
            <div className="grid grid-cols-2 gap-4">
              <Field label="Capacidade">
                <input name="capacity" type="number" min="1" required className={inputClass} />
              </Field>
              <Field label="Limite por unidade">
                <input
                  name="limit"
                  type="number"
                  min="1"
                  defaultValue="1"
                  required
                  className={inputClass}
                />
              </Field>
              <Field label="Abertura">
                <input name="openingTime" type="time" required className={inputClass} />
              </Field>
              <Field label="Encerramento">
                <input name="closingTime" type="time" required className={inputClass} />
              </Field>
            </div>
            <Field label="Regras">
              <textarea name="rules" required className={`${inputClass} h-24 py-3`} />
            </Field>
            <label className="flex gap-2 text-sm">
              <input name="approval" type="checkbox" className="accent-blue-600" />
              Exigir aprovação do síndico
            </label>
            <div className="flex justify-end gap-2">
              <DialogClose asChild>
                <Button variant="secondary">Cancelar</Button>
              </DialogClose>
              <Button type="submit">Cadastrar área</Button>
            </div>
          </form>
        </DialogContent>
      </Dialog>
    </>
  );
}
